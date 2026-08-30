import { useState } from "react";

import { cn } from "@/lib/cn";
import type { CorrectionCheck, PredictCheck } from "@/types/content";

function OptionButton({
  label,
  state,
  onClick,
  disabled,
}: {
  label: string;
  state:
    "default" | "selected-correct" | "selected-incorrect" | "reveal-correct";
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full min-h-[44px] rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
        state === "default" && "border-border bg-surface hover:bg-canvas",
        state === "selected-correct" &&
          "border-state-success bg-state-success/10 text-state-success",
        state === "selected-incorrect" &&
          "border-state-failed bg-state-failed/10 text-state-failed",
        state === "reveal-correct" &&
          "border-state-success bg-state-success/10 text-state-success",
      )}
    >
      {label}
    </button>
  );
}

export function ChoiceCheck({
  check,
  onComplete,
}: {
  check: PredictCheck | CorrectionCheck;
  onComplete: (result: {
    correct: boolean;
    chosenLabel: string;
    correctLabel: string;
  }) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const correctOption = check.options.find((option) => option.correct);

  function handleSelect(optionId: string) {
    if (submitted) return;
    setSelectedId(optionId);
    setSubmitted(true);
    const chosen = check.options.find((option) => option.id === optionId)!;
    onComplete({
      correct: chosen.correct,
      chosenLabel: chosen.label,
      correctLabel: correctOption?.label ?? "",
    });
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">{check.prompt}</p>
      {check.kind === "correct" && (
        <p className="rounded-lg bg-canvas p-2.5 text-xs italic text-muted">
          "{(check as CorrectionCheck).flawedStatement}"
        </p>
      )}
      <div className="space-y-2">
        {check.options.map((option) => {
          let state:
            | "default"
            | "selected-correct"
            | "selected-incorrect"
            | "reveal-correct" = "default";
          if (submitted) {
            if (option.id === selectedId)
              state = option.correct
                ? "selected-correct"
                : "selected-incorrect";
            else if (option.correct) state = "reveal-correct";
          }
          return (
            <OptionButton
              key={option.id}
              label={option.label}
              state={state}
              disabled={submitted}
              onClick={() => handleSelect(option.id)}
            />
          );
        })}
      </div>
      {submitted && selectedId && (
        <p className="text-sm text-muted">
          {check.options.find((option) => option.id === selectedId)?.feedback}
        </p>
      )}
    </div>
  );
}

export function PredictionPrompt({
  question,
  onComplete,
}: {
  question: { id: string; question: string; options: PredictCheck["options"] };
  onComplete: (result: {
    correct: boolean;
    chosenLabel: string;
    correctLabel: string;
  }) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const correctOption = question.options.find((option) => option.correct);

  return (
    <div className="space-y-3 rounded-lg border border-border bg-canvas p-3">
      <p className="text-sm font-medium text-ink">{question.question}</p>
      <div className="space-y-2">
        {question.options.map((option) => {
          let state:
            | "default"
            | "selected-correct"
            | "selected-incorrect"
            | "reveal-correct" = "default";
          if (selectedId) {
            if (option.id === selectedId)
              state = option.correct
                ? "selected-correct"
                : "selected-incorrect";
            else if (option.correct) state = "reveal-correct";
          }
          return (
            <OptionButton
              key={option.id}
              label={option.label}
              state={state}
              disabled={Boolean(selectedId)}
              onClick={() => {
                setSelectedId(option.id);
                onComplete({
                  correct: option.correct,
                  chosenLabel: option.label,
                  correctLabel: correctOption?.label ?? "",
                });
              }}
            />
          );
        })}
      </div>
      {selectedId && (
        <p className="text-sm text-muted">
          {
            question.options.find((option) => option.id === selectedId)
              ?.feedback
          }
        </p>
      )}
    </div>
  );
}
