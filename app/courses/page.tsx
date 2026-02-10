"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Course = {
  id: string;
  title: string;
  description: string | null;
  topic: string;
  status: string;
  createdAt: string;
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();

    // Poll for status updates
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
        }
      } catch {
        // silently ignore
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            CourseForge AI
          </Link>
          <Link href="/create" className="text-sm text-accent hover:underline">
            + New Course
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Your Courses</h1>
        <p className="text-muted mb-10">
          All courses you&apos;ve generated with CourseForge AI.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <svg
              className="animate-spin h-8 w-8 text-accent"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📚</div>
            <p className="text-lg text-muted mb-4">No courses yet</p>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 bg-accent text-white px-6 py-3 rounded-xl font-semibold hover:brightness-110 transition-all"
            >
              Create your first course
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.id}`}
                className="group block rounded-xl border border-border bg-card p-6 hover:border-accent/40 hover:bg-card/80 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-lg font-semibold group-hover:text-accent transition-colors truncate">
                        {course.title}
                      </h2>
                      <StatusBadge status={course.status} />
                    </div>
                    {course.description && (
                      <p className="text-sm text-muted line-clamp-2 mb-3">
                        {course.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted">
                      <span>Topic: {course.topic}</span>
                      <span>
                        Created{" "}
                        {new Date(course.createdAt).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )}
                      </span>
                    </div>
                  </div>
                  <svg
                    className="w-5 h-5 text-muted group-hover:text-accent transition-colors flex-shrink-0 mt-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    generating: {
      label: "Generating...",
      className: "bg-accent/15 text-accent",
    },
    completed: {
      label: "Completed",
      className: "bg-green-500/15 text-green-400",
    },
    failed: {
      label: "Failed",
      className: "bg-red-500/15 text-red-400",
    },
  };

  const { label, className } = config[status] ?? {
    label: status,
    className: "bg-muted/15 text-muted",
  };

  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${className}`}
    >
      {label}
    </span>
  );
}
