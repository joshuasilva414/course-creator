import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { courses, units, lessons, lessonContent } from "@/lib/db/schema";
import { eq, asc, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId } = await params;

    const course = await db.query.courses.findFirst({
      where: and(eq(courses.id, courseId), eq(courses.userId, session.user.id)),
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const courseUnits = await db.query.units.findMany({
      where: eq(units.courseId, courseId),
      orderBy: [asc(units.order)],
    });

    const unitsWithLessons = await Promise.all(
      courseUnits.map(async (unit) => {
        const unitLessons = await db.query.lessons.findMany({
          where: eq(lessons.unitId, unit.id),
          orderBy: [asc(lessons.order)],
        });

        const lessonsWithContent = await Promise.all(
          unitLessons.map(async (lesson) => {
            const content = await db.query.lessonContent.findMany({
              where: eq(lessonContent.lessonId, lesson.id),
            });

            return {
              ...lesson,
              content,
            };
          }),
        );

        return {
          ...unit,
          lessons: lessonsWithContent,
        };
      }),
    );

    return NextResponse.json({
      ...course,
      units: unitsWithLessons,
    });
  } catch (error) {
    console.error("Failed to fetch course:", error);
    return NextResponse.json(
      { error: "Failed to fetch course" },
      { status: 500 },
    );
  }
}
