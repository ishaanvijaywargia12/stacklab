import type { Chapter, Lesson } from "@/types/content";
import type { ProgressRecord } from "@/types/progress";

const LOW_CONFIDENCE_LEVELS = new Set(["new", "recognized"]);

/**
 * Weak concepts are: anything explicitly queued from a wrong answer, plus
 * anything encountered but still at a low confidence level. Ordered with
 * explicit review-queue entries first (they came from a concrete mistake),
 * then low-confidence concepts by recency so the most recently touched —
 * and therefore most memorable — weak spot surfaces first.
 */
export function getWeakConceptIds(progress: ProgressRecord): string[] {
  const lowConfidence = Object.values(progress.conceptProgress)
    .filter((entry) => LOW_CONFIDENCE_LEVELS.has(entry.level))
    .sort((a, b) => (a.lastSeenAt < b.lastSeenAt ? 1 : -1))
    .map((entry) => entry.conceptId);

  return [...new Set([...progress.reviewQueueConceptIds, ...lowConfidence])];
}

/** Selects lessons whose concepts overlap the weak set, most-overlapping first. */
export function selectReviewLessons(
  chapters: Chapter[],
  progress: ProgressRecord,
): Lesson[] {
  const weakIds = new Set(getWeakConceptIds(progress));
  if (weakIds.size === 0) return [];

  const candidates = chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      lesson,
      overlap: lesson.conceptIds.filter((id) => weakIds.has(id)).length,
    })),
  );
  return candidates
    .filter((candidate) => candidate.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .map((candidate) => candidate.lesson);
}

export function isReviewQueueEmpty(progress: ProgressRecord): boolean {
  return getWeakConceptIds(progress).length === 0;
}
