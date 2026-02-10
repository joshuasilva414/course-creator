import { NextResponse } from "next/server";
import { start } from "workflow/api";
import { courseGenerationWorkflow } from "@/lib/workflows/course-generation/workflow";
import { db } from "@/lib/db";
import { courses } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { topic, level, tone, contentTypes } = await request.json();

    if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    // Generate a course ID and create the record immediately
    // so the course page has something to show while the workflow runs
    const courseId = crypto.randomUUID();
    await db.insert(courses).values({
      id: courseId,
      topic: topic.trim(),
      title: topic.trim(),
      status: "generating",
      userId: session.user.id,
      level: level || "Beginner",
      tone: tone || "Professional",
    });

    // Create an enhanced prompt for the agents
    const enhancedTopic = `
Topic: ${topic.trim()}
Target Audience Level: ${level || "Beginner"}
Tone/Style: ${tone || "Professional"}
${contentTypes ? `Preferred Content Types: ${contentTypes.join(", ")}` : ""}
    `.trim();

    // Start the durable workflow (fire-and-forget)
    await start(courseGenerationWorkflow, [
      {
        detailedTopic: enhancedTopic,
        contentTypes: contentTypes || [
          "video",
          "quiz",
          "markdown",
          "assignment",
        ], // Default to all if not specified
      },
      courseId,
    ]);

    return NextResponse.json({
      courseId,
      message: "Course generation started",
    });
  } catch (error) {
    console.error("Failed to start course generation:", error);
    return NextResponse.json(
      { error: "Failed to start course generation" },
      { status: 500 },
    );
  }
}
