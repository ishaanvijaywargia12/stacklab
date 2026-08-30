import { ArrowDown, ArrowUp, Check } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/common/Button";
import { deterministicShuffle } from "@/lib/deterministicShuffle";
import type { OrderCheck as OrderCheckType } from "@/types/content";

/** Keyboard-accessible reordering via up/down buttons rather than drag-and-drop, which is hard to make reliably accessible. The learner's arrangement is compared against the data's authored (correct) order. */
export function OrderCheck({
  check,
  onComplete,
}: {
  check: OrderCheckType;
  onComplete: (correct: boolean) => void;
}) {
  const shuffled = useMemo(
    () => deterministicShuffle(check.items, check.id),
    [check],
  );
  const [order, setOrder] = useState(shuffled);
  const [submitted, setSubmitted] = useState(false);

  function move(index: number, direction: -1 | 1) {
    if (submitted) return;
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
  }

  function handleSubmit() {
    const correct = order.every(
      (item, index) => item.id === check.items[index].id,
    );
    setSubmitted(true);
    onComplete(correct);
  }

  const isCorrectPosition = (index: number) =>
    submitted && order[index].id === check.items[index].id;

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">{check.prompt}</p>
      <ol className="space-y-1.5">
        {order.map((item, index) => (
          <li
            key={item.id}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
              submitted
                ? isCorrectPosition(index)
                  ? "border-state-success bg-state-success/10"
                  : "border-state-failed bg-state-failed/10"
                : "border-border bg-surface"
            }`}
          >
            <span className="w-5 shrink-0 text-xs font-semibold text-muted">
              {index + 1}
            </span>
            <span className="flex-1">{item.label}</span>
            {submitted && isCorrectPosition(index) && (
              <Check
                size={14}
                className="text-state-success"
                aria-hidden="true"
              />
            )}
            {!submitted && (
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  aria-label={`Move "${item.label}" up`}
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-border disabled:opacity-30"
                >
                  <ArrowUp size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Move "${item.label}" down`}
                  onClick={() => move(index, 1)}
                  disabled={index === order.length - 1}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-border disabled:opacity-30"
                >
                  <ArrowDown size={13} aria-hidden="true" />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {!submitted ? (
        <Button variant="primary" size="sm" onClick={handleSubmit}>
          Check order
        </Button>
      ) : (
        <p className="text-sm text-muted">
          {order.every((item, index) => item.id === check.items[index].id)
            ? "Correct order."
            : "Not quite — the correct order is shown below."}
        </p>
      )}
      {submitted &&
        !order.every((item, index) => item.id === check.items[index].id) && (
          <ol className="space-y-1 border-t border-border pt-2 text-xs text-muted">
            {check.items.map((item, index) => (
              <li key={item.id}>
                {index + 1}. {item.label}
              </li>
            ))}
          </ol>
        )}
    </div>
  );
}
