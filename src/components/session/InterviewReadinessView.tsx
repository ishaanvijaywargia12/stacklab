import { allConcepts } from "@/content/registry";
import { cn } from "@/lib/cn";
import { useProgressStore } from "@/progress/store";
import type { ConfidenceLevel } from "@/types/progress";

type ReadinessCategory =
  "Not started" | "Seen" | "Understood" | "Applied" | "Needs review";

const CATEGORY_STYLE: Record<ReadinessCategory, string> = {
  "Not started": "border-border text-muted",
  Seen: "border-state-waiting text-state-waiting",
  Understood: "border-state-active text-state-active",
  Applied: "border-state-success text-state-success",
  "Needs review": "border-state-failed text-state-failed",
};

function categoryFor(
  level: ConfidenceLevel | undefined,
  flaggedForReview: boolean,
): ReadinessCategory {
  if (flaggedForReview) return "Needs review";
  switch (level) {
    case "understood":
      return "Understood";
    case "appliedWithHelp":
    case "appliedIndependently":
      return "Applied";
    case "recognized":
      return "Seen";
    default:
      return "Not started";
  }
}

export function InterviewReadinessView() {
  const conceptProgress = useProgressStore((state) => state.conceptProgress);
  const reviewQueueConceptIds = useProgressStore(
    (state) => state.reviewQueueConceptIds,
  );

  const interviewConcepts = allConcepts().filter(
    (concept) => concept.interview,
  );
  const rows = interviewConcepts.map((concept) => ({
    concept,
    category: categoryFor(
      conceptProgress[concept.id]?.level,
      reviewQueueConceptIds.includes(concept.id),
    ),
  }));

  const counts = rows.reduce<Record<ReadinessCategory, number>>(
    (acc, row) => ({ ...acc, [row.category]: acc[row.category] + 1 }),
    { "Not started": 0, Seen: 0, Understood: 0, Applied: 0, "Needs review": 0 },
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-lg font-bold text-ink">Interview readiness</h1>
        <p className="text-sm text-muted">
          This reflects what you’ve seen and practiced in StackLab, not a
          guarantee of how any real interview will go — no tool can promise
          that.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(counts) as ReadinessCategory[]).map((category) => (
          <span
            key={category}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium",
              CATEGORY_STYLE[category],
            )}
          >
            {category}: {counts[category]}
          </span>
        ))}
      </div>

      <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
        {rows.map(({ concept, category }) => (
          <li
            key={concept.id}
            className="flex items-center justify-between gap-3 px-4 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {concept.name}
              </p>
              <p className="truncate text-xs text-muted">{concept.category}</p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                CATEGORY_STYLE[category],
              )}
            >
              {category}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
