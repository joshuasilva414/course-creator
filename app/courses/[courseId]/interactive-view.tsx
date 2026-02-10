"use client";

import { useState } from "react";
import { Check, X, RotateCcw, ChevronRight, ChevronDown } from "lucide-react";

type Exercise = {
  type: "multiple_choice" | "code_challenge" | "fill_in_the_blank";
  question: string;
  difficulty: "easy" | "medium" | "hard";
  context?: string | null;
  options?: { label: string; isCorrect: boolean; explanation: string }[] | null;
  starterCode?: string | null;
  solutionCode?: string | null;
  expectedAnswer?: string | null;
  hints?: string[] | null;
};

export function InteractiveView({ content }: { content: string }) {
  let data: { exercises?: Exercise[] } | null = null;

  try {
    data = JSON.parse(content);
  } catch {
    return <p className="text-muted">Unable to parse exercises.</p>;
  }

  if (!data?.exercises || data.exercises.length === 0) {
    return <p className="text-muted">No exercises available.</p>;
  }

  return (
    <div className="space-y-8">
      {data.exercises.map((exercise, i) => (
        <ExerciseItem key={i} exercise={exercise} />
      ))}
    </div>
  );
}

function ExerciseItem({ exercise }: { exercise: Exercise }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <span
          className={`text-xs px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
            exercise.difficulty === "easy"
              ? "bg-green-500/15 text-green-500"
              : exercise.difficulty === "medium"
                ? "bg-yellow-500/15 text-yellow-500"
                : "bg-red-500/15 text-red-500"
          }`}
        >
          {exercise.difficulty}
        </span>
        <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          {exercise.type.replace(/_/g, " ")}
        </span>
      </div>

      <h3 className="text-lg font-semibold mb-3">{exercise.question}</h3>

      {exercise.context && (
        <div className="bg-muted/30 rounded-lg p-4 mb-5 border border-border/50">
          <pre className="text-sm overflow-x-auto whitespace-pre-wrap font-mono text-muted-foreground">
            {exercise.context}
          </pre>
        </div>
      )}

      {exercise.type === "multiple_choice" && (
        <MultipleChoiceExercise exercise={exercise} />
      )}
      {exercise.type === "fill_in_the_blank" && (
        <FillInBlankExercise exercise={exercise} />
      )}
      {exercise.type === "code_challenge" && (
        <CodeChallengeExercise exercise={exercise} />
      )}
    </div>
  );
}

function MultipleChoiceExercise({ exercise }: { exercise: Exercise }) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);

  if (!exercise.options) return null;

  const handleCheck = () => {
    if (selectedOption !== null) {
      setIsChecked(true);
    }
  };

  const handleReset = () => {
    setIsChecked(false);
    setSelectedOption(null);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {exercise.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          let containerClass =
            "w-full text-left p-4 rounded-lg border transition-all duration-200 flex items-start gap-3 relative";

          if (isChecked) {
            if (option.isCorrect) {
              containerClass +=
                " border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-300";
            } else if (isSelected && !option.isCorrect) {
              containerClass +=
                " border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-300";
            } else {
              containerClass += " border-border opacity-60";
            }
          } else {
            if (isSelected) {
              containerClass += " border-accent bg-accent/5 ring-1 ring-accent";
            } else {
              containerClass +=
                " border-border hover:bg-muted/50 hover:border-accent/50";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => !isChecked && setSelectedOption(idx)}
              disabled={isChecked}
              className={containerClass}
            >
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  isChecked
                    ? option.isCorrect
                      ? "border-green-500 bg-green-500 text-white"
                      : isSelected
                        ? "border-red-500 bg-red-500 text-white"
                        : "border-muted-foreground/30"
                    : isSelected
                      ? "border-accent bg-accent text-white"
                      : "border-muted-foreground/30"
                }`}
              >
                {isChecked ? (
                  option.isCorrect ? (
                    <Check className="w-3 h-3" />
                  ) : isSelected ? (
                    <X className="w-3 h-3" />
                  ) : null
                ) : isSelected ? (
                  <div className="w-2 h-2 rounded-full bg-white" />
                ) : null}
              </div>
              <div className="flex-1">
                <span className="text-sm font-medium">{option.label}</span>
                {isChecked && (isSelected || option.isCorrect) && (
                  <p className="text-xs mt-1 opacity-90 font-normal">
                    {option.explanation}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-2 flex justify-end">
        {!isChecked ? (
          <button
            onClick={handleCheck}
            disabled={selectedOption === null}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
          >
            Check Answer
          </button>
        ) : (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium px-4 py-2"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}

function FillInBlankExercise({ exercise }: { exercise: Exercise }) {
  const [answer, setAnswer] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const isCorrect =
    isChecked &&
    answer.trim().toLowerCase() ===
      (exercise.expectedAnswer || "").trim().toLowerCase();

  const handleCheck = () => {
    if (answer.trim()) {
      setIsChecked(true);
    }
  };

  const handleReset = () => {
    setIsChecked(false);
    setAnswer("");
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={isChecked}
          placeholder="Type your answer here..."
          className={`w-full p-3 rounded-lg border bg-background transition-all focus:outline-none focus:ring-2 ${
            isChecked
              ? isCorrect
                ? "border-green-500 focus:ring-green-500/20"
                : "border-red-500 focus:ring-red-500/20"
              : "border-border focus:border-accent focus:ring-accent/20"
          }`}
        />
        {isChecked && (
          <div className="absolute right-3 top-3">
            {isCorrect ? (
              <Check className="w-5 h-5 text-green-500" />
            ) : (
              <X className="w-5 h-5 text-red-500" />
            )}
          </div>
        )}
      </div>

      {isChecked && !isCorrect && (
        <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-3">
          <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
            Correct answer: {exercise.expectedAnswer}
          </p>
          {exercise.hints && exercise.hints.length > 0 && (
            <div className="mt-2 text-xs text-muted-foreground">
              <span className="font-semibold">Hint:</span> {exercise.hints[0]}
            </div>
          )}
        </div>
      )}

      {isChecked && isCorrect && (
        <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-3">
          <p className="text-sm text-green-700 dark:text-green-400 font-medium">
            Correct! Great job.
          </p>
        </div>
      )}

      <div className="flex justify-end pt-2">
        {!isChecked ? (
          <button
            onClick={handleCheck}
            disabled={!answer.trim()}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
          >
            Check Answer
          </button>
        ) : (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium px-4 py-2"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}

function CodeChallengeExercise({ exercise }: { exercise: Exercise }) {
  const [showSolution, setShowSolution] = useState(false);
  const [userCode, setUserCode] = useState(exercise.starterCode || "");

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Your Code
        </label>
        <textarea
          value={userCode}
          onChange={(e) => setUserCode(e.target.value)}
          className="w-full min-h-[150px] p-4 rounded-lg border border-border bg-muted/30 font-mono text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          spellCheck={false}
        />
      </div>

      {showSolution && (
        <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Solution
          </label>
          <div className="relative rounded-lg border border-border bg-muted/50 p-4 overflow-hidden">
            <pre className="text-sm font-mono overflow-x-auto text-muted-foreground">
              {exercise.solutionCode}
            </pre>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          onClick={() => setShowSolution(!showSolution)}
          className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors"
        >
          {showSolution ? (
            <>
              <ChevronDown className="w-4 h-4" /> Hide Solution
            </>
          ) : (
            <>
              <ChevronRight className="w-4 h-4" /> Show Solution
            </>
          )}
        </button>

        {/* Placeholder for future "Run Code" functionality */}
        {/* <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2">
          <Play className="w-4 h-4" /> Run Code
        </button> */}
      </div>
    </div>
  );
}
