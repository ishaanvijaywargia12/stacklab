import { Check, RefreshCw } from "lucide-react";

import { cn } from "@/lib/cn";
import { useProgressStore } from "@/progress/store";
import type { Chapter } from "@/types/content";

export function RoadmapSidebar({
  chapters,
  moduleTitle,
  activeChapterId,
  onSelectChapter,
  onReviewWeakAreas,
  reviewAvailable,
}: {
  chapters: Chapter[];
  moduleTitle: string;
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onReviewWeakAreas: () => void;
  reviewAvailable: boolean;
}) {
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );

  return (
    <nav
      aria-label={`${moduleTitle} roadmap`}
      className="flex h-full flex-col overflow-y-auto p-3"
    >
      <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
        {moduleTitle} roadmap
      </p>
      <ul className="space-y-1">
        {chapters.map((chapter) => {
          const totalLessons = chapter.lessons.length;
          const doneLessons = chapter.lessons.filter((lesson) =>
            completedLessonIds.includes(lesson.id),
          ).length;
          const isActive = chapter.id === activeChapterId;
          const isComplete = totalLessons > 0 && doneLessons === totalLessons;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                onClick={() => onSelectChapter(chapter.id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "flex w-full min-h-[44px] items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                  isActive
                    ? "bg-canvas font-semibold text-ink"
                    : "text-muted hover:bg-canvas hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                    isComplete
                      ? "border-state-success bg-state-success/10 text-state-success"
                      : "border-border text-muted",
                  )}
                >
                  {isComplete ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    chapter.number
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate">{chapter.title}</span>
                {totalLessons > 0 && (
                  <span className="shrink-0 text-[10px] text-muted">
                    {doneLessons}/{totalLessons}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onReviewWeakAreas}
        disabled={!reviewAvailable}
        className="mt-4 flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-canvas disabled:opacity-40"
      >
        <RefreshCw size={13} aria-hidden="true" />
        Review my weak areas
      </button>
    </nav>
  );
}
