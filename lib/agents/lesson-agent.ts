import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

const lessonPlanSchema = z.object({
  lessons: z.array(
    z.object({
      title: z.string(),
      keyConcepts: z
        .array(
          z.object({
            concept: z.string(),
            explanation: z
              .string()
              .describe("Clear, detailed explanation of the concept"),
          }),
        )
        .describe("3-6 key concepts covered in this lesson"),
      examples: z
        .array(
          z.object({
            title: z.string(),
            description: z
              .string()
              .describe(
                "A concrete, real-world example illustrating a concept",
              ),
            codeSnippet: z
              .string()
              .nullable()
              .describe("Code example if applicable, or null"),
          }),
        )
        .describe("2-4 practical examples"),
      exercises: z
        .array(
          z.object({
            type: z.enum(["quiz", "coding", "reflection"]),
            question: z.string(),
            hints: z.array(z.string()).nullable(),
            answer: z.string().nullable(),
          }),
        )
        .describe("2-3 exercises for practice"),
      summary: z
        .string()
        .describe(
          "A concise summary of the lesson that can be passed as context to the next unit",
        ),
    }),
  ),
});

export type LessonPlan = z.infer<typeof lessonPlanSchema>;

export async function generateLessonPlans(input: {
  courseTopic: string;
  unitTitle: string;
  unitSummary: string;
  lessons: { title: string; objectives: string[] }[];
  previousUnitSummaries: string[];
}) {
  "use step";

  const previousContext =
    input.previousUnitSummaries.length > 0
      ? `\n\nPrevious units already covered:\n${input.previousUnitSummaries.map((s, i) => `Unit ${i + 1}: ${s}`).join("\n")}\n\nAvoid repeating information already covered. Build upon previous knowledge.`
      : "";

  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: lessonPlanSchema,
    system: `You are an expert course content creator. Create detailed, engaging lesson plans.

Rules:
- Each lesson should be self-contained but build on prior knowledge
- Provide concrete, real-world examples
- Include a mix of exercise types
- Explanations should be clear enough for a motivated beginner
- Avoid repeating information from previous units${previousContext}`,
    prompt: `Create detailed lesson plans for unit "${input.unitTitle}" (${input.unitSummary}) in the course "${input.courseTopic}".

Lessons to plan:
${input.lessons.map((l, i) => `${i + 1}. "${l.title}" — Objectives: ${l.objectives.join(", ")}`).join("\n")}`,
  });

  return object;
}
