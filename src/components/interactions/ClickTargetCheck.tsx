import { useState } from "react";

import { cn } from "@/lib/cn";
import type { ClickTargetCheck as ClickTargetCheckType } from "@/types/content";
import type { SimulationScenario } from "@/types/simulation";

/** A self-contained list of the scenario's components to click, rather than requiring a click on the live canvas — keeps the interaction reliably testable and usable on touch devices without depending on canvas layout. */
export function ClickTargetCheck({
  check,
  scenario,
  onComplete,
}: {
  check: ClickTargetCheckType;
  scenario: SimulationScenario;
  onComplete: (correct: boolean) => void;
}) {
  const [chosenId, setChosenId] = useState<string | null>(null);

  function handleClick(componentId: string) {
    if (chosenId) return;
    setChosenId(componentId);
    onComplete(check.targetComponentIds.includes(componentId));
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">{check.prompt}</p>
      <div className="flex flex-wrap gap-2">
        {scenario.components.map((component) => {
          const isChosen = chosenId === component.id;
          const isCorrectTarget = check.targetComponentIds.includes(
            component.id,
          );
          const showState = chosenId
            ? isChosen
              ? isCorrectTarget
                ? "correct"
                : "incorrect"
              : isCorrectTarget
                ? "reveal"
                : "default"
            : "default";
          return (
            <button
              key={component.id}
              type="button"
              onClick={() => handleClick(component.id)}
              disabled={Boolean(chosenId)}
              className={cn(
                "min-h-[44px] rounded-lg border px-3 py-2 text-sm font-medium",
                showState === "default" &&
                  "border-border bg-surface hover:bg-canvas",
                showState === "correct" &&
                  "border-state-success bg-state-success/10 text-state-success",
                showState === "incorrect" &&
                  "border-state-failed bg-state-failed/10 text-state-failed",
                showState === "reveal" &&
                  "border-state-success bg-state-success/10 text-state-success",
              )}
            >
              {component.label}
            </button>
          );
        })}
      </div>
      {chosenId && (
        <p className="text-sm text-muted">
          {check.targetComponentIds.includes(chosenId)
            ? check.feedbackCorrect
            : check.feedbackIncorrect}
        </p>
      )}
    </div>
  );
}
