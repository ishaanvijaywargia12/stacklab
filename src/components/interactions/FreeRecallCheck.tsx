import { useState } from "react";

import { Button } from "@/components/common/Button";
import type { FreeRecallCheck as FreeRecallCheckType } from "@/types/content";

/** Self-assessed: the learner writes their own explanation, then compares it against the model answer's key points and honestly says whether they covered them. This mirrors "explain it in your own words" learning, which can't be auto-graded meaningfully. */
export function FreeRecallCheck({
  check,
  onComplete,
}: {
  check: FreeRecallCheckType;
  onComplete: (correct: boolean) => void;
}) {
  const [text, setText] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [answered, setAnswered] = useState(false);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">{check.prompt}</p>
      <p className="text-xs text-muted">{check.guidance}</p>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        disabled={revealed}
        rows={4}
        aria-label="Your explanation"
        placeholder="Type your explanation here…"
        className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-state-active"
      />
      {!revealed ? (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setRevealed(true)}
          disabled={text.trim().length < 10}
        >
          Compare with the model answer
        </Button>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg border border-border bg-canvas p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
              A strong explanation covers
            </p>
            <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-ink">
              {check.modelAnswerPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
          {!answered && (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setAnswered(true);
                  onComplete(true);
                }}
              >
                I covered the key points
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setAnswered(true);
                  onComplete(false);
                }}
              >
                I missed some of this
              </Button>
            </div>
          )}
          {answered && (
            <p className="text-sm text-muted">
              Noted — this is reflected in your progress.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
