import { useMemo, useState } from "react";

import { Button } from "@/components/common/Button";
import { cn } from "@/lib/cn";
import { deterministicShuffle } from "@/lib/deterministicShuffle";
import type { ConnectCheck as ConnectCheckType } from "@/types/content";

/** Click a left item, then a right item, to pair them. Accessible via standard button focus/click — no drag-and-drop required. */
export function ConnectCheck({
  check,
  onComplete,
}: {
  check: ConnectCheckType;
  onComplete: (correct: boolean) => void;
}) {
  const shuffledRight = useMemo(
    () => deterministicShuffle(check.right, `${check.id}-right`),
    [check],
  );
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const pairedRightIds = new Set(Object.values(pairs));

  function handleLeftClick(leftId: string) {
    if (submitted) return;
    setSelectedLeft(leftId);
  }

  function handleRightClick(rightId: string) {
    if (submitted || !selectedLeft || pairedRightIds.has(rightId)) return;
    setPairs((current) => ({ ...current, [selectedLeft]: rightId }));
    setSelectedLeft(null);
  }

  function handleSubmit() {
    const correct = check.left.every(
      (item) => pairs[item.id] === check.answer[item.id],
    );
    setSubmitted(true);
    onComplete(correct);
  }

  const allPaired = check.left.every((item) => pairs[item.id]);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">{check.prompt}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          {check.left.map((item) => {
            const isPaired = Boolean(pairs[item.id]);
            const isCorrect =
              submitted && pairs[item.id] === check.answer[item.id];
            const isWrong = submitted && isPaired && !isCorrect;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLeftClick(item.id)}
                disabled={submitted}
                className={cn(
                  "w-full min-h-[44px] rounded-lg border px-2.5 py-2 text-left text-xs",
                  selectedLeft === item.id &&
                    "border-state-active bg-state-active/10",
                  isCorrect && "border-state-success bg-state-success/10",
                  isWrong && "border-state-failed bg-state-failed/10",
                  !selectedLeft &&
                    !isCorrect &&
                    !isWrong &&
                    "border-border bg-surface",
                )}
              >
                {item.label}
                {isPaired && !submitted && (
                  <span className="ml-1 text-muted">✓ matched</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="space-y-1.5">
          {shuffledRight.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleRightClick(item.id)}
              disabled={submitted || pairedRightIds.has(item.id)}
              className={cn(
                "w-full min-h-[44px] rounded-lg border px-2.5 py-2 text-left text-xs",
                pairedRightIds.has(item.id)
                  ? "border-border bg-canvas text-muted"
                  : "border-border bg-surface hover:bg-canvas",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {!submitted ? (
        <Button
          variant="primary"
          size="sm"
          onClick={handleSubmit}
          disabled={!allPaired}
        >
          Check matches
        </Button>
      ) : (
        <p className="text-sm text-muted">
          {check.left.every((item) => pairs[item.id] === check.answer[item.id])
            ? "All matched correctly."
            : "Some matches were incorrect — see highlights above."}
        </p>
      )}
    </div>
  );
}
