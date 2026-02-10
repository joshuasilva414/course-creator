"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import Link from "next/link";

const features = [
  {
    icon: "📐",
    title: "AI-Powered Curriculum",
    description:
      "Generate structured modules, lessons, and learning objectives tailored to any skill level.",
  },
  {
    icon: "📝",
    title: "Content Generation",
    description:
      "Draft quizzes, assignments, video scripts, and reading materials automatically.",
  },
  {
    icon: "🚀",
    title: "One-Click Launch",
    description:
      "Publish to your platform or export to popular formats — ready to teach in seconds.",
  },
];

const steps = [
  {
    number: "01",
    title: "Describe your topic",
    description:
      "Enter what you want to teach — anything from Python basics to astrophysics.",
  },
  {
    number: "02",
    title: "AI builds your course",
    description:
      "CourseForge generates a full curriculum with lessons, quizzes, and materials.",
  },
  {
    number: "03",
    title: "Refine & publish",
    description:
      "Edit anything you like, then publish or export with one click.",
  },
];

export default function Home() {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { data: session } = useSession();

  async function handleGenerate() {
    if (!session) {
      router.push("/auth");
      return;
    }

    if (!topic.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/courses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim() }),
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
      setIsGenerating(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setIsGenerating(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !isGenerating) {
      handleGenerate();
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="animate-fade-in-up flex items-center justify-between px-6 py-5 max-w-5xl mx-auto">
        <span className="text-lg font-semibold tracking-tight">
          CourseForge AI
        </span>
        <div className="flex items-center gap-6 text-sm text-muted">
          <Link
            href="/courses"
            className="hover:text-foreground transition-colors"
          >
            My Courses
          </Link>
          <a
            href="#features"
            className="hover:text-foreground transition-colors hidden sm:block"
          >
            Features
          </a>
          {session ? (
            <div className="flex items-center gap-4">
              <span className="text-foreground hidden sm:inline-block">
                {session.user.name}
              </span>
              <button
                onClick={() => signOut()}
                className="hover:text-foreground transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="rounded-lg border border-border px-4 py-2 text-foreground hover:bg-card transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center px-6 pt-28 pb-24 max-w-3xl mx-auto">
        <h1 className="animate-fade-in-up text-5xl sm:text-6xl font-bold tracking-tight leading-[1.1]">
          What do you want
          <br />
          to teach?
        </h1>
        <p className="animate-fade-in-up delay-100 mt-5 text-lg text-muted max-w-md">
          Instantly generate comprehensive courses with AI.
          <br />
          Just describe your topic.
        </p>

        {/* Input */}
        <div className="animate-fade-in-up delay-200 mt-10 flex w-full max-w-lg items-center gap-3 relative">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., Introduction to Quantum Computing"
            disabled={isGenerating}
            className="flex-1 rounded-xl border border-border bg-card px-5 py-3.5 text-foreground placeholder:text-muted/60 outline-none focus:border-muted transition-colors disabled:opacity-50"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="rounded-xl bg-accent px-6 py-3.5 font-medium text-white hover:bg-accent-hover transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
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
                Creating...
              </span>
            ) : (
              "Create Course"
            )}
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      </section>

      {/* Features */}
      <section id="features" className="px-6 pb-24 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className={`animate-fade-in-up delay-${(i + 1) * 100} rounded-xl border border-border bg-card p-6 hover:border-muted/40 transition-colors`}
            >
              <span className="text-2xl">{feature.icon}</span>
              <h3 className="mt-4 font-semibold text-base">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-6 pb-28 max-w-5xl mx-auto">
        <h2 className="animate-fade-in-up text-2xl font-bold tracking-tight text-center mb-14">
          How it works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className={`animate-fade-in-up delay-${(i + 1) * 100}`}
            >
              <span className="text-sm font-mono text-accent">
                {step.number}
              </span>
              <h3 className="mt-2 font-semibold text-base">{step.title}</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-28 max-w-3xl mx-auto text-center">
        <div className="animate-fade-in-up rounded-2xl border border-border bg-card p-12">
          <h2 className="text-2xl font-bold tracking-tight">
            Ready to build your course?
          </h2>
          <p className="mt-3 text-muted text-sm">
            Start for free — no credit card required.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3 max-w-lg mx-auto">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your course topic..."
              disabled={isGenerating}
              className="flex-1 rounded-xl border border-border bg-background px-5 py-3.5 text-foreground placeholder:text-muted/60 outline-none focus:border-muted transition-colors disabled:opacity-50"
            />
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="rounded-xl bg-accent px-6 py-3.5 font-medium text-white hover:bg-accent-hover transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? "Creating..." : "Get Started"}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 text-center text-sm text-muted border-t border-border">
        © 2026 CourseForge AI. All rights reserved.
      </footer>
    </div>
  );
}
