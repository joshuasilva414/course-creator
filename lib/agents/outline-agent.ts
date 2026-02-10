import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

const courseOutlineSchema = z.object({
  title: z.string().describe("A compelling course title"),
  description: z
    .string()
    .describe("A 2-3 sentence course description for prospective students"),
  units: z.array(
    z.object({
      title: z.string().describe("Unit title"),
      summary: z
        .string()
        .describe("A brief summary of what this unit covers, 2-3 sentences"),
      lessons: z.array(
        z.object({
          title: z.string().describe("Lesson title"),
          objectives: z
            .array(z.string())
            .describe("3-5 specific learning objectives for this lesson"),
        }),
      ),
    }),
  ),
});

export type CourseOutline = z.infer<typeof courseOutlineSchema>;

export async function generateCourseOutline(topic: string) {
  "use step";

  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: courseOutlineSchema,
    system: `You are an expert curriculum designer. Create comprehensive, well-structured course outlines.
    
Rules:
- Create 3-6 units depending on topic complexity
- Each unit should have 2-4 lessons
- Lessons should build on each other progressively
- Learning objectives should be specific and measurable
- The course should take a student from beginner to competent`,
    prompt: `Create a detailed course outline for: "${topic}"`,
  });

  return object;
}
