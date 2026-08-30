import { Button } from "@/components/common/Button";
import { getConcept } from "@/content/concepts";
import { foundationsModule } from "@/content/modules";
import { getWeakConceptIds, selectReviewLessons } from "@/progress/reviewQueue";
import { useProgressStore } from "@/progress/store";
import type { Chapter, Lesson } from "@/types/content";

export function ReviewWeakAreasView({
  onOpenLesson,
}: {
  onOpenLesson: (chapter: Chapter, lesson: Lesson) => void;
}) {
  const progress = useProgressStore();
  const weakConceptIds = getWeakConceptIds(progress);
  const reviewLessons = selectReviewLessons(
    foundationsModule.chapters,
    progress,
  );

  if (weakConceptIds.length === 0) {
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <h1 className="text-lg font-bold text-ink">Review my weak areas</h1>
        <p className="mt-2 text-sm text-muted">
          Nothing flagged right now — no incorrect predictions or low-confidence
          concepts yet. Keep going.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-lg font-bold text-ink">Review my weak areas</h1>
        <p className="text-sm text-muted">
          Concepts you got wrong or haven’t fully understood yet, most recent
          first.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {weakConceptIds.map((conceptId) => {
          const concept = getConcept(conceptId);
          if (!concept) return null;
          return (
            <span
              key={conceptId}
              className="rounded-full border border-state-warning/40 bg-state-warning/10 px-2.5 py-1 text-xs font-medium text-state-warning"
            >
              {concept.name}
            </span>
          );
        })}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Suggested lessons to revisit
        </p>
        {reviewLessons.map((lesson) => {
          const chapter = foundationsModule.chapters.find((candidate) =>
            candidate.lessons.some((item) => item.id === lesson.id),
          )!;
          return (
            <div
              key={lesson.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {lesson.title}
                </p>
                <p className="truncate text-xs text-muted">
                  Chapter {chapter.number}: {chapter.title}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenLesson(chapter, lesson)}
              >
                Review
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
