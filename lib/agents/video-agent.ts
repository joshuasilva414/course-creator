import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import type { LessonPlan } from "./lesson-agent";

const videoScriptSchema = z.object({
  title: z.string(),
  estimatedDurationMinutes: z.number(),
  intro: z.object({
    narration: z.string().describe("Opening narration text, 2-3 sentences"),
    visualDescription: z
      .string()
      .describe("What should be shown on screen during the intro"),
  }),
  sections: z.array(
    z.object({
      heading: z.string(),
      narration: z.string().describe("Full narration script for this section"),
      visuals: z.array(
        z.object({
          type: z.enum(["diagram", "animation", "code_walkthrough", "slide"]),
          description: z
            .string()
            .describe(
              "Detailed description of what should be displayed visually",
            ),
          duration: z.string().describe("Approximate duration, e.g. '30s'"),
        }),
      ),
    }),
  ),
  outro: z.object({
    narration: z.string().describe("Closing narration with key takeaways"),
    visualDescription: z.string(),
  }),
});

export type VideoScript = z.infer<typeof videoScriptSchema>;

export async function generateVideoScript(input: {
  courseTopic: string;
  unitTitle: string;
  lesson: LessonPlan["lessons"][number];
}) {
  "use step";

  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: videoScriptSchema,
    system: `You are an expert educational video scriptwriter. Create detailed video scripts with visual directions.

Rules:
- Write conversational, engaging narration — like a great YouTube educator
- Describe visuals in enough detail that an animator could create them
- Include diagrams for complex concepts
- Use code walkthroughs for programming topics
- Keep total estimated duration between 5-12 minutes
- Each section should focus on one concept
- Transitions between sections should feel natural`,
    prompt: `Create a video script for the lesson "${input.lesson.title}" in unit "${input.unitTitle}" of the course "${input.courseTopic}".

Concepts to cover:
${input.lesson.keyConcepts.map((c) => `- ${c.concept}: ${c.explanation}`).join("\n")}

Examples to illustrate:
${input.lesson.examples.map((e) => `- ${e.title}: ${e.description}`).join("\n")}`,
  });

  return object;
}
