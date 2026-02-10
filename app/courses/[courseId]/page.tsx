"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type LessonContentItem = {
  id: string;
  lessonId: string;
  type: "markdown" | "video_script" | "interactive";
  content: string;
  status: string;
};

type Lesson = {
  id: string;
  title: string;
  objectives: string;
  order: number;
  content: LessonContentItem[];
};

type Unit = {
  id: string;
  title: string;
  summary: string;
  order: number;
  lessons: Lesson[];
};

type Course = {
  id: string;
  title: string;
  description: string;
  topic: string;
  status: string;
  units: Unit[];
};

export default function CoursePage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "markdown" | "video_script" | "interactive"
  >("markdown");

  useEffect(() => {
    async function fetchCourse() {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        if (!res.ok) throw new Error("Course not found");
        const data = await res.json();
        setCourse(data);

        // Auto-select first lesson
        if (data.units?.[0]?.lessons?.[0]) {
          setActiveLesson(data.units[0].lessons[0].id);
        }
      } catch {
        setError("Failed to load course");
      } finally {
        setLoading(false);
      }
    }

    fetchCourse();

    // Poll if course is still generating
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setCourse(data);

          // Auto-select first lesson if none is selected yet
          setActiveLesson((current) => {
            if (!current && data.units?.[0]?.lessons?.[0]) {
              return data.units[0].lessons[0].id;
            }
            return current;
          });

          if (data.status === "completed" || data.status === "failed") {
            clearInterval(interval);
          }
        }
      } catch {
        // silently ignore polling errors
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [courseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <svg
            className="animate-spin h-8 w-8 mx-auto text-accent"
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
          <p className="mt-4 text-muted">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold">{error || "Course not found"}</p>
          <a href="/" className="mt-4 inline-block text-accent hover:underline">
            ← Back to home
          </a>
        </div>
      </div>
    );
  }

  const currentLesson = course.units
    .flatMap((u) => u.lessons)
    .find((l) => l.id === activeLesson);

  const currentContent = currentLesson?.content.find(
    (c) => c.type === activeTab,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="text-lg font-semibold tracking-tight">
            CourseForge AI
          </a>
          <div className="flex items-center gap-3">
            {course.status === "generating" && (
              <span className="flex items-center gap-2 text-sm text-accent">
                <svg
                  className="animate-spin h-4 w-4"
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
                Generating...
              </span>
            )}
            {course.status === "completed" && (
              <span className="text-sm text-green-400">✓ Complete</span>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex">
        {/* Sidebar */}
        <aside className="w-72 shrink-0 border-r border-border p-4 min-h-[calc(100vh-65px)] overflow-y-auto">
          <h2 className="font-bold text-lg mb-1 leading-tight">
            {course.title}
          </h2>
          <p className="text-sm text-muted mb-6 leading-relaxed">
            {course.description}
          </p>

          {course.units.map((unit) => (
            <div key={unit.id} className="mb-5">
              <h3 className="text-xs uppercase tracking-wider text-muted font-semibold mb-2">
                {unit.title}
              </h3>
              <ul className="space-y-1">
                {unit.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <button
                      onClick={() => setActiveLesson(lesson.id)}
                      className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                        activeLesson === lesson.id
                          ? "bg-accent/15 text-accent font-medium"
                          : "text-muted hover:text-foreground hover:bg-card"
                      }`}
                    >
                      {lesson.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 min-h-[calc(100vh-65px)] overflow-y-auto">
          {currentLesson ? (
            <>
              <h1 className="text-3xl font-bold mb-2">{currentLesson.title}</h1>

              {/* Content type tabs */}
              <div className="flex gap-1 mb-8 border-b border-border">
                {(
                  [
                    { key: "markdown", label: "📖 Lesson" },
                    { key: "video_script", label: "🎬 Video Script" },
                    { key: "interactive", label: "🧪 Exercises" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer -mb-px ${
                      activeTab === tab.key
                        ? "border-b-2 border-accent text-accent"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              {currentContent ? (
                <div className="prose prose-invert max-w-none">
                  {activeTab === "markdown" && (
                    <div className="prose-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {currentContent.content}
                      </ReactMarkdown>
                    </div>
                  )}
                  {activeTab === "video_script" && (
                    <VideoScriptView content={currentContent.content} />
                  )}
                  {activeTab === "interactive" && (
                    <InteractiveView content={currentContent.content} />
                  )}
                </div>
              ) : (
                <div className="text-center py-20 text-muted">
                  <p className="text-lg">Content is being generated...</p>
                  <p className="text-sm mt-2">Check back in a moment.</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-muted">
              <p className="text-lg">Select a lesson to get started</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function VideoScriptView({ content }: { content: string }) {
  try {
    const script = JSON.parse(content);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{script.title}</h2>
          <span className="text-sm text-muted">
            ~{script.estimatedDurationMinutes} min
          </span>
        </div>

        {/* Intro */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-xs uppercase tracking-wider text-accent font-semibold mb-2">
            Intro
          </h3>
          <p className="text-sm leading-relaxed">{script.intro.narration}</p>
          <p className="text-xs text-muted mt-2 italic">
            Visual: {script.intro.visualDescription}
          </p>
        </div>

        {/* Sections */}
        {script.sections?.map(
          (
            section: {
              heading: string;
              narration: string;
              visuals: {
                type: string;
                description: string;
                duration: string;
              }[];
            },
            i: number,
          ) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-5"
            >
              <h3 className="font-semibold mb-2">{section.heading}</h3>
              <p className="text-sm leading-relaxed mb-3">
                {section.narration}
              </p>
              <div className="space-y-2">
                {section.visuals?.map(
                  (
                    v: {
                      type: string;
                      description: string;
                      duration: string;
                    },
                    j: number,
                  ) => (
                    <div
                      key={j}
                      className="flex items-start gap-3 text-xs text-muted bg-background rounded-lg p-3"
                    >
                      <span className="px-2 py-0.5 rounded bg-card border border-border uppercase tracking-wider font-semibold shrink-0">
                        {v.type}
                      </span>
                      <span className="flex-1">{v.description}</span>
                      <span className="shrink-0">{v.duration}</span>
                    </div>
                  ),
                )}
              </div>
            </div>
          ),
        )}

        {/* Outro */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-xs uppercase tracking-wider text-accent font-semibold mb-2">
            Outro
          </h3>
          <p className="text-sm leading-relaxed">{script.outro.narration}</p>
        </div>
      </div>
    );
  } catch {
    return <p className="text-muted">Unable to parse video script.</p>;
  }
}

function InteractiveView({ content }: { content: string }) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  let data: {
    exercises?: {
      type: string;
      question: string;
      difficulty: string;
      context?: string;
      options?: { label: string; isCorrect: boolean; explanation: string }[];
      starterCode?: string;
      solutionCode?: string;
      expectedAnswer?: string;
      hints?: string[];
    }[];
  } | null = null;

  try {
    data = JSON.parse(content);
  } catch {
    return <p className="text-muted">Unable to parse exercises.</p>;
  }

  if (!data?.exercises) {
    return <p className="text-muted">No exercises available.</p>;
  }

  return (
    <div className="space-y-6">
      {data.exercises.map((exercise, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span
              className={`text-xs px-2 py-0.5 rounded font-semibold uppercase tracking-wider ${
                exercise.difficulty === "easy"
                  ? "bg-green-500/15 text-green-400"
                  : exercise.difficulty === "medium"
                    ? "bg-yellow-500/15 text-yellow-400"
                    : "bg-red-500/15 text-red-400"
              }`}
            >
              {exercise.difficulty}
            </span>
            <span className="text-xs text-muted uppercase tracking-wider">
              {exercise.type.replace("_", " ")}
            </span>
          </div>

          <p className="font-medium mb-3">{exercise.question}</p>

          {exercise.context && (
            <pre className="bg-background rounded-lg p-3 text-sm mb-3 overflow-x-auto border border-border">
              <code>{exercise.context}</code>
            </pre>
          )}

          {exercise.options && (
            <ul className="space-y-2 mb-3">
              {exercise.options.map((opt, j) => (
                <li
                  key={j}
                  className={`text-sm p-3 rounded-lg border ${
                    revealed[i] && opt.isCorrect
                      ? "border-green-500/40 bg-green-500/10"
                      : "border-border"
                  }`}
                >
                  {opt.label}
                  {revealed[i] && (
                    <p className="text-xs text-muted mt-1">{opt.explanation}</p>
                  )}
                </li>
              ))}
            </ul>
          )}

          {exercise.starterCode && (
            <div className="mb-3">
              <p className="text-xs text-muted mb-1 uppercase tracking-wider font-semibold">
                Starter Code
              </p>
              <pre className="bg-background rounded-lg p-3 text-sm overflow-x-auto border border-border">
                <code>{exercise.starterCode}</code>
              </pre>
            </div>
          )}

          {revealed[i] && exercise.solutionCode && (
            <div className="mb-3">
              <p className="text-xs text-muted mb-1 uppercase tracking-wider font-semibold">
                Solution
              </p>
              <pre className="bg-background rounded-lg p-3 text-sm overflow-x-auto border border-border">
                <code>{exercise.solutionCode}</code>
              </pre>
            </div>
          )}

          {exercise.hints && !revealed[i] && (
            <details className="text-sm text-muted mb-3">
              <summary className="cursor-pointer hover:text-foreground">
                Show hints
              </summary>
              <ul className="mt-2 space-y-1 pl-4 list-disc">
                {exercise.hints.map((h, j) => (
                  <li key={j}>{h}</li>
                ))}
              </ul>
            </details>
          )}

          <button
            onClick={() => setRevealed((prev) => ({ ...prev, [i]: !prev[i] }))}
            className="text-sm text-accent hover:underline cursor-pointer"
          >
            {revealed[i] ? "Hide answer" : "Reveal answer"}
          </button>
        </div>
      ))}
    </div>
  );
}
