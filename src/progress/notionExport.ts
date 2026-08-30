import type { Chapter, Concept } from "@/types/content";
import type { ProgressRecord, SessionSummary } from "@/types/progress";

import { getWeakConceptIds } from "./reviewQueue";

const UNDERSTOOD_LEVELS = new Set([
  "understood",
  "appliedWithHelp",
  "appliedIndependently",
  "readyForReview",
]);

function conceptName(concepts: Concept[], id: string): string {
  return concepts.find((concept) => concept.id === id)?.name ?? id;
}

function chapterTitle(chapters: Chapter[], id: string): string {
  return chapters.find((chapter) => chapter.id === id)?.title ?? id;
}

/** Finds the first lesson, in chapter/lesson order, not yet marked complete — used as "exact next lesson." */
function findNextLesson(
  chapters: Chapter[],
  progress: ProgressRecord,
): { chapterTitle: string; lessonTitle: string } | null {
  for (const chapter of chapters) {
    for (const lesson of chapter.lessons) {
      if (!progress.completedLessonIds.includes(lesson.id)) {
        return { chapterTitle: chapter.title, lessonTitle: lesson.title };
      }
    }
  }
  return null;
}

export function buildSessionSummary(
  chapters: Chapter[],
  concepts: Concept[],
  progress: ProgressRecord,
): SessionSummary {
  const visitedChapterIds = new Set(
    chapters
      .filter((chapter) =>
        chapter.lessons.some((lesson) =>
          progress.completedLessonIds.includes(lesson.id),
        ),
      )
      .map((chapter) => chapter.id),
  );
  const understoodConceptIds = Object.values(progress.conceptProgress)
    .filter((entry) => UNDERSTOOD_LEVELS.has(entry.level))
    .map((entry) => entry.conceptId);

  const weakConceptIds = getWeakConceptIds(progress);
  const next = findNextLesson(chapters, progress);
  const reviewDate = new Date();
  reviewDate.setDate(
    reviewDate.getDate() + (weakConceptIds.length > 3 ? 2 : 4),
  );

  return {
    date: new Date().toISOString().slice(0, 10),
    chaptersVisited: [...visitedChapterIds].map((id) =>
      chapterTitle(chapters, id),
    ),
    conceptsUnderstood: understoodConceptIds.map((id) =>
      conceptName(concepts, id),
    ),
    interactionsCompleted: progress.completedInteractions.length,
    incorrectPredictions: progress.incorrectPredictions
      .slice(-8)
      .map((entry) => ({
        question: entry.question,
        chosenLabel: entry.chosenLabel,
        correctLabel: entry.correctLabel,
      })),
    correctMentalModels: understoodConceptIds
      .slice(0, 6)
      .map((id) => conceptName(concepts, id)),
    weakAreas: weakConceptIds.map((id) => conceptName(concepts, id)),
    suggestedReviewDate: reviewDate.toISOString().slice(0, 10),
    exactNextLesson: next
      ? `${next.chapterTitle} → ${next.lessonTitle}`
      : "All Foundations lessons completed — nice work.",
  };
}

/** Deliberately concise: a session digest, not a full transcript. */
export function toMarkdown(summary: SessionSummary): string {
  const lines: string[] = [];
  lines.push(`# StackLab session — ${summary.date}`);
  lines.push("");
  lines.push("## Chapters visited");
  lines.push(
    summary.chaptersVisited.length
      ? summary.chaptersVisited.map((title) => `- ${title}`).join("\n")
      : "- None yet",
  );
  lines.push("");
  lines.push("## Concepts understood");
  lines.push(
    summary.conceptsUnderstood.length
      ? summary.conceptsUnderstood.map((name) => `- ${name}`).join("\n")
      : "- None yet",
  );
  lines.push("");
  lines.push(`## Interactions completed: ${summary.interactionsCompleted}`);
  lines.push("");
  lines.push("## Incorrect predictions");
  lines.push(
    summary.incorrectPredictions.length
      ? summary.incorrectPredictions
          .map(
            (entry) =>
              `- **${entry.question}** — chose "${entry.chosenLabel}", correct answer was "${entry.correctLabel}"`,
          )
          .join("\n")
      : "- None — clean session.",
  );
  lines.push("");
  lines.push("## Correct mental models");
  lines.push(
    summary.correctMentalModels.length
      ? summary.correctMentalModels.map((name) => `- ${name}`).join("\n")
      : "- None recorded yet",
  );
  lines.push("");
  lines.push("## Weak areas");
  lines.push(
    summary.weakAreas.length
      ? summary.weakAreas.map((name) => `- ${name}`).join("\n")
      : "- None flagged right now.",
  );
  lines.push("");
  lines.push(`## Suggested review date: ${summary.suggestedReviewDate}`);
  lines.push("");
  lines.push(`## Exact next lesson: ${summary.exactNextLesson}`);
  lines.push("");
  return lines.join("\n");
}
