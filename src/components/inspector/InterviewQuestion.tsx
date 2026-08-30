import { useState } from "react";

import { Button } from "@/components/common/Button";
import type { InterviewSection } from "@/types/content";

export function InterviewQuestion({
  interview,
}: {
  interview: InterviewSection;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="space-y-3 rounded-lg border border-border bg-canvas p-3">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
          Foundational question
        </p>
        <p className="mt-1 text-sm text-ink">
          {interview.foundationalQuestion}
        </p>
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
          Scenario question
        </p>
        <p className="mt-1 text-sm text-ink">{interview.scenarioQuestion}</p>
      </div>
      {!revealed ? (
        <Button variant="secondary" size="sm" onClick={() => setRevealed(true)}>
          Reveal what a strong answer covers
        </Button>
      ) : (
        <div className="space-y-2 border-t border-border pt-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-state-warning">
              A common weak answer
            </p>
            <p className="mt-1 text-sm text-muted">
              {interview.commonWeakAnswer}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-state-success">
              A strong answer would discuss
            </p>
            <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-ink">
              {interview.strongAnswerPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
