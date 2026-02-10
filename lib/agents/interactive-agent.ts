import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import type { LessonPlan } from "./lesson-agent";

const interactiveContentSchema = z.object({
  exercises: z.array(
    z.object({
      type: z.enum(["multiple_choice", "code_challenge", "fill_in_the_blank"]),
      question: z.string(),
      context: z
        .string()
        .nullable()
        .describe("Context or code snippet shown before the question, or null"),
      options: z
        .array(
          z.object({
            label: z.string(),
            isCorrect: z.boolean(),
            explanation: z
              .string()
              .describe("Why this answer is correct or incorrect"),
          }),
        )
        .nullable()
        .describe("For multiple choice questions, or null"),
      starterCode: z
        .string()
        .nullable()
        .describe("Starter code for code challenges, or null"),
      solutionCode: z
        .string()
        .nullable()
        .describe("Solution code for code challenges, or null"),
      expectedAnswer: z
        .string()
        .nullable()
        .describe("Expected answer for fill-in-the-blank, or null"),
      hints: z.array(z.string()).nullable(),
      difficulty: z.enum(["easy", "medium", "hard"]),
    }),
  ),
});

export type InteractiveContent = z.infer<typeof interactiveContentSchema>;

export async function generateInteractiveContent(input: {
  courseTopic: string;
  unitTitle: string;
  lesson: LessonPlan["lessons"][number];
}) {
  "use step";

  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: interactiveContentSchema,
    system: `You are an expert at creating interactive educational exercises. Create engaging, challenging exercises that test understanding.

Rules:
- Create 3-5 exercises per lesson
- Mix difficulty levels (at least one easy, one medium, one hard)
- Multiple choice questions should have plausible distractors with explanations
- Code challenges should have clear starter code and a working solution
- All exercises should directly test the lesson's key concepts
- Hints should guide without giving away the answer
- For programming topics, prefer code challenges; for conceptual topics, prefer multiple choice`,
    prompt: `Create interactive exercises for the lesson "${input.lesson.title}" in unit "${input.unitTitle}" of the course "${input.courseTopic}".

Key concepts tested:
${input.lesson.keyConcepts.map((c) => `- ${c.concept}`).join("\n")}

Related exercises from the lesson plan:
${input.lesson.exercises.map((e) => `- [${e.type}] ${e.question}`).join("\n")}`,
  });

  return object;
}
