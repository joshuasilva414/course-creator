"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";
import { z } from "zod";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const TONES = ["Professional", "Casual", "Academic", "Creative", "Humorous"];
const CONTENT_TYPES = [
  { id: "video", label: "Video Scripts" },
  { id: "quiz", label: "Quizzes" },
  { id: "markdown", label: "Reading Materials (Markdown)" },
  { id: "assignment", label: "Assignments" },
];

export default function CreateCoursePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [tone, setTone] = useState("Professional");
  const [selectedContentTypes, setSelectedContentTypes] = useState<string[]>([
    "video",
    "quiz",
    "markdown",
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const topicParam = searchParams.get("topic");
    if (topicParam) {
      setTopic(topicParam);
    }
  }, [searchParams]);

  const toggleContentType = (id: string) => {
    setSelectedContentTypes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  async function handleGenerate() {
    if (!session) {
      router.push("/auth");
      return;
    }

    if (!topic.trim()) {
      setError("Please describe the topic you want to teach.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/courses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          level,
          tone,
          contentTypes: selectedContentTypes,
        }),
      });

      if (res.status === 401) {
        router.push("/auth");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to start generation");
      }

      router.push(`/courses/${data.courseId}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            CourseForge AI
          </Link>
          <Link
            href="/courses"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            My Courses
          </Link>
        </div>
      </nav>

      <main className="flex-1 px-6 py-12 max-w-3xl mx-auto w-full">
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-muted hover:text-foreground mb-4 inline-flex items-center gap-1"
          >
            ← Back
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">
            Create New Course
          </h1>
          <p className="text-muted mt-2">
            Customize how your course content is generated.
          </p>
        </div>

        <div className="space-y-8 animate-fade-in-up">
          {/* Topic */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              What do you want to teach?
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Introduction to Quantum Computing, focusing on qubits and superposition..."
              className="w-full h-32 rounded-xl border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted/60 outline-none focus:border-accent transition-colors resize-none"
              disabled={isGenerating}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Level */}
            <div className="space-y-3">
              <label className="block text-sm font-medium">
                Difficulty Level
              </label>
              <div className="flex flex-col gap-2">
                {LEVELS.map((l) => (
                  <label
                    key={l}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      level === l
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="level"
                      value={l}
                      checked={level === l}
                      onChange={(e) => setLevel(e.target.value)}
                      className="accent-accent"
                      disabled={isGenerating}
                    />
                    <span className="text-sm">{l}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Tone */}
            <div className="space-y-3">
              <label className="block text-sm font-medium">Tone & Style</label>
              <div className="grid grid-cols-1 gap-2">
                {TONES.map((t) => (
                  <label
                    key={t}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      tone === t
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="tone"
                      value={t}
                      checked={tone === t}
                      onChange={(e) => setTone(e.target.value)}
                      className="accent-accent"
                      disabled={isGenerating}
                    />
                    <span className="text-sm">{t}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Content Types (Optional for now, but good UI) */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Content Types</label>
            <div className="grid grid-cols-2 gap-3">
              {CONTENT_TYPES.map((type) => (
                <label
                  key={type.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedContentTypes.includes(type.id)
                      ? "border-accent bg-accent/5"
                      : "border-border hover:border-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedContentTypes.includes(type.id)}
                    onChange={() => toggleContentType(type.id)}
                    className="accent-accent rounded"
                    disabled={isGenerating}
                  />
                  <span className="text-sm">{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="w-full rounded-xl bg-accent px-6 py-4 font-medium text-white hover:bg-accent-hover transition-all shadow-lg hover:shadow-accent/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {isGenerating ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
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
                Generating Course Structure...
              </span>
            ) : (
              "Generate Course"
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
