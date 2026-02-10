import { generateCourseOutline } from "@/lib/agents/outline-agent";
import { generateLessonPlans } from "@/lib/agents/lesson-agent";
import { generateMarkdownLesson } from "@/lib/agents/markdown-agent";
import { generateVideoScript } from "@/lib/agents/video-agent";
import { generateInteractiveContent } from "@/lib/agents/interactive-agent";
import {
  updateCourseStatus,
  createUnit,
  createLesson,
  saveLessonContent,
} from "@/lib/workflows/course-generation/db-operations";

export async function courseGenerationWorkflow(
  input: { detailedTopic: string; contentTypes: string[] },
  courseId: string,
) {
  "use workflow";

  const { detailedTopic, contentTypes } = input;

  // 1. Generate course outline
  const outline = await generateCourseOutline(detailedTopic);

  // 2. Update course with generated title/description
  await updateCourseStatus(
    courseId,
    "generating",
    outline.title,
    outline.description,
  );

  // 3. Create ALL units and lessons in DB immediately so the sidebar shows them
  const unitRecords: { unitId: string; unitDef: (typeof outline.units)[0] }[] =
    [];

  for (let unitIndex = 0; unitIndex < outline.units.length; unitIndex++) {
    const unitDef = outline.units[unitIndex];
    const unitId = await createUnit(
      courseId,
      unitDef.title,
      unitDef.summary,
      unitIndex,
    );

    // Create stub lesson records for this unit
    for (
      let lessonIndex = 0;
      lessonIndex < unitDef.lessons.length;
      lessonIndex++
    ) {
      await createLesson(
        unitId,
        unitDef.lessons[lessonIndex].title,
        "",
        lessonIndex,
      );
    }

    unitRecords.push({ unitId, unitDef });
  }

  // 4. Now generate content for each unit sequentially
  const unitSummaries: string[] = [];

  for (const { unitDef } of unitRecords) {
    // Generate lesson plans for this unit (with context from previous units)
    const lessonPlans = await generateLessonPlans({
      courseTopic: detailedTopic,
      unitTitle: unitDef.title,
      unitSummary: unitDef.summary,
      lessons: unitDef.lessons,
      previousUnitSummaries: unitSummaries,
    });

    // Process each lesson — modality agents run in parallel if selected
    for (
      let lessonIndex = 0;
      lessonIndex < lessonPlans.lessons.length;
      lessonIndex++
    ) {
      const lessonPlan = lessonPlans.lessons[lessonIndex];

      // Find the lesson ID
      const lessonId = await getLessonIdByOrder(unitDef, lessonIndex, courseId);

      // Prepare promises for parallel execution based on contentTypes
      const tasks: Promise<any>[] = [];

      // Markdown (Reading Materials)
      if (contentTypes.includes("markdown")) {
        tasks.push(
          generateMarkdownLesson({
            courseTopic: detailedTopic,
            unitTitle: unitDef.title,
            lesson: lessonPlan,
          }).then((content) =>
            saveLessonContent(lessonId, "markdown", content),
          ),
        );
      }

      // Video Script
      if (contentTypes.includes("video")) {
        tasks.push(
          generateVideoScript({
            courseTopic: detailedTopic,
            unitTitle: unitDef.title,
            lesson: lessonPlan,
          }).then((script) =>
            saveLessonContent(lessonId, "video_script", JSON.stringify(script)),
          ),
        );
      }

      // Interactive / Quiz
      if (contentTypes.includes("quiz")) {
        tasks.push(
          generateInteractiveContent({
            courseTopic: detailedTopic,
            unitTitle: unitDef.title,
            lesson: lessonPlan,
          }).then((content) =>
            saveLessonContent(lessonId, "interactive", JSON.stringify(content)),
          ),
        );
      }

      await Promise.all(tasks);
    }

    // Collect summaries for next unit's context
    const unitSummary = lessonPlans.lessons.map((l) => l.summary).join(" ");
    unitSummaries.push(`${unitDef.title}: ${unitSummary}`);
  }

  // 5. Mark course as completed
  await updateCourseStatus(courseId, "completed");

  return { courseId };
}

async function getLessonIdByOrder(
  unitDef: {
    title: string;
    summary: string;
    lessons: { title: string; objectives: string[] }[];
  },
  lessonIndex: number,
  courseId: string,
): Promise<string> {
  "use step";

  const { db } = await import("@/lib/db");
  const { units, lessons } = await import("@/lib/db/schema");
  const { eq, and, asc } = await import("drizzle-orm");

  // Find the unit by title and courseId
  const unit = await db.query.units.findFirst({
    where: and(eq(units.courseId, courseId), eq(units.title, unitDef.title)),
  });

  if (!unit) throw new Error(`Unit not found: ${unitDef.title}`);

  // Get lessons ordered by their index
  const unitLessons = await db.query.lessons.findMany({
    where: eq(lessons.unitId, unit.id),
    orderBy: [asc(lessons.order)],
  });

  if (!unitLessons[lessonIndex]) {
    throw new Error(`Lesson not found at index ${lessonIndex}`);
  }

  return unitLessons[lessonIndex].id;
}
