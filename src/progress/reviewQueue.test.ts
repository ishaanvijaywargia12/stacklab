import { describe, expect, it } from "vitest";

import type { Chapter } from "@/types/content";
import type { ProgressRecord } from "@/types/progress";

import {
  getWeakConceptIds,
  isReviewQueueEmpty,
  selectReviewLessons,
} from "./reviewQueue";

function emptyProgress(
  overrides: Partial<ProgressRecord> = {},
): ProgressRecord {
  return {
    currentChapterId: "chapter-1",
    completedLessonIds: [],
    conceptProgress: {},
    incorrectPredictions: [],
    completedInteractions: [],
    reviewQueueConceptIds: [],
    lastVisitedAt: null,
    sessionStartedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("getWeakConceptIds", () => {
  it("is empty when nothing has gone wrong and nothing is low confidence", () => {
    expect(getWeakConceptIds(emptyProgress())).toEqual([]);
  });

  it("includes explicitly queued concepts from wrong answers", () => {
    const ids = getWeakConceptIds(
      emptyProgress({ reviewQueueConceptIds: ["dns"] }),
    );
    expect(ids).toContain("dns");
  });

  it('includes concepts still at "new" or "recognized" confidence', () => {
    const progress = emptyProgress({
      conceptProgress: {
        dns: {
          conceptId: "dns",
          level: "recognized",
          timesEncountered: 1,
          timesAppliedCorrectly: 0,
          timesAppliedIncorrectly: 0,
          lastSeenAt: "2026-01-01T00:00:00Z",
        },
        cache: {
          conceptId: "cache",
          level: "appliedIndependently",
          timesEncountered: 3,
          timesAppliedCorrectly: 3,
          timesAppliedIncorrectly: 0,
          lastSeenAt: "2026-01-01T00:00:00Z",
        },
      },
    });
    const ids = getWeakConceptIds(progress);
    expect(ids).toContain("dns");
    expect(ids).not.toContain("cache");
  });

  it("never returns duplicate ids even if a concept is both queued and low-confidence", () => {
    const progress = emptyProgress({
      reviewQueueConceptIds: ["dns"],
      conceptProgress: {
        dns: {
          conceptId: "dns",
          level: "new",
          timesEncountered: 1,
          timesAppliedCorrectly: 0,
          timesAppliedIncorrectly: 0,
          lastSeenAt: "2026-01-01T00:00:00Z",
        },
      },
    });
    const ids = getWeakConceptIds(progress);
    expect(ids.filter((id) => id === "dns")).toHaveLength(1);
  });
});

describe("isReviewQueueEmpty", () => {
  it("mirrors getWeakConceptIds", () => {
    expect(isReviewQueueEmpty(emptyProgress())).toBe(true);
    expect(
      isReviewQueueEmpty(emptyProgress({ reviewQueueConceptIds: ["dns"] })),
    ).toBe(false);
  });
});

describe("selectReviewLessons", () => {
  const chapters: Chapter[] = [
    {
      id: "chapter-1",
      number: 1,
      title: "Chapter 1",
      summary: "",
      introducesComponents: [],
      lessons: [
        {
          id: "l1",
          title: "Lesson 1",
          motivation: "",
          conceptIds: ["dns", "url"],
          knowledgeChecks: [],
        },
        {
          id: "l2",
          title: "Lesson 2",
          motivation: "",
          conceptIds: ["cache"],
          knowledgeChecks: [],
        },
      ],
    },
  ];

  it("returns nothing when there are no weak concepts", () => {
    expect(selectReviewLessons(chapters, emptyProgress())).toEqual([]);
  });

  it("selects lessons whose concepts overlap the weak set", () => {
    const lessons = selectReviewLessons(
      chapters,
      emptyProgress({ reviewQueueConceptIds: ["dns"] }),
    );
    expect(lessons.map((lesson) => lesson.id)).toEqual(["l1"]);
  });

  it("orders lessons by how many weak concepts they cover, most first", () => {
    const lessons = selectReviewLessons(
      chapters,
      emptyProgress({ reviewQueueConceptIds: ["dns", "url", "cache"] }),
    );
    expect(lessons[0].id).toBe("l1"); // covers 2 weak concepts vs. l2's 1
  });
});
