import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import type { SimulationStep } from "@/types/simulation";

export function RequestTimeline({
  steps,
  currentIndex,
}: {
  steps: SimulationStep[];
  currentIndex: number;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-t border-border bg-surface">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="flex min-h-[44px] w-full items-center justify-between px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted"
        aria-expanded={expanded}
      >
        Request timeline
        {expanded ? (
          <ChevronDown size={14} aria-hidden="true" />
        ) : (
          <ChevronUp size={14} aria-hidden="true" />
        )}
      </button>
      {expanded && (
        <ol className="max-h-40 overflow-y-auto border-t border-border px-4 py-2 font-mono text-xs">
          {steps.length === 0 && (
            <li className="py-2 text-muted">
              No request has run yet. Press "Start request" to begin.
            </li>
          )}
          {steps.map((step, index) => (
            <li
              key={step.index}
              className={`flex items-start gap-2 py-1 ${index === currentIndex ? "text-ink" : "text-muted"}`}
            >
              <span className="mt-0.5 shrink-0 text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={index === currentIndex ? "font-semibold" : ""}>
                {step.logLine}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
