import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import type { LessonPlan } from "./lesson-agent";

export async function generateMarkdownLesson(input: {
  courseTopic: string;
  unitTitle: string;
  lesson: LessonPlan["lessons"][number];
}) {
  "use step";

  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are an expert technical writer creating course lesson content in Markdown.

Rules:
- Write clear, engaging prose — not just bullet points
- Use proper Markdown formatting: headers, code blocks, blockquotes, lists
- Explain concepts step-by-step with analogies where helpful
- Include all provided examples and code snippets naturally in the flow
- Add practical tips in blockquotes
- End with a brief summary section
- Target length: 800-1500 words
- Do NOT include exercise/quiz sections — those are handled separately
- Do NOT include the lesson title as a heading — it is rendered by the UI`,
    prompt: `Write a complete Markdown lesson for "${input.lesson.title}" in the unit "${input.unitTitle}" of the course "${input.courseTopic}".

Key concepts to cover:
${input.lesson.keyConcepts.map((c) => `- **${c.concept}**: ${c.explanation}`).join("\n")}

Examples to include:
${input.lesson.examples.map((e) => `- **${e.title}**: ${e.description}${e.codeSnippet ? `\nCode: ${e.codeSnippet}` : ""}`).join("\n")}`,
  });

  return text;
}
