import { db } from "@/lib/db";
import { courses, units, lessons, lessonContent } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

function generateId() {
  return crypto.randomUUID();
}

export async function createCourse(id: string, topic: string) {
  "use step";
  await db.insert(courses).values({
    id,
    topic,
    title: topic, // placeholder until outline is generated
    status: "generating",
  });
  return id;
}

export async function updateCourseStatus(
  courseId: string,
  status: "generating" | "completed" | "failed",
  title?: string,
  description?: string,
) {
  "use step";
  const updateData: Record<string, unknown> = { status };
  if (title) updateData.title = title;
  if (description) updateData.description = description;

  await db.update(courses).set(updateData).where(eq(courses.id, courseId));
}

export async function createUnit(
  courseId: string,
  title: string,
  summary: string,
  order: number,
) {
  "use step";
  const id = generateId();
  await db.insert(units).values({ id, courseId, title, summary, order });
  return id;
}

export async function createLesson(
  unitId: string,
  title: string,
  objectives: string,
  order: number,
) {
  "use step";
  const id = generateId();
  await db.insert(lessons).values({ id, unitId, title, objectives, order });
  return id;
}

export async function saveLessonContent(
  lessonId: string,
  type: "markdown" | "video_script" | "interactive",
  content: string,
) {
  "use step";
  const id = generateId();
  await db.insert(lessonContent).values({
    id,
    lessonId,
    type,
    content,
    status: "completed",
  });
}
