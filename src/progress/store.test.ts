import { beforeEach, describe, expect, it } from "vitest";

import { useProgressStore } from "./store";

describe("useProgressStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useProgressStore.getState().resetProgress();
  });

  it("starts with no completed lessons and an empty review queue", () => {
    const state = useProgressStore.getState();
    expect(state.completedLessonIds).toEqual([]);
    expect(state.reviewQueueConceptIds).toEqual([]);
  });

  it("completeLesson records a lesson id without duplicates", () => {
    useProgressStore.getState().completeLesson("lesson-1");
    useProgressStore.getState().completeLesson("lesson-1");
    expect(useProgressStore.getState().completedLessonIds).toEqual([
      "lesson-1",
    ]);
  });

  it('encounterConcept creates a new concept progress entry at "recognized"', () => {
    useProgressStore.getState().encounterConcept("dns");
    expect(useProgressStore.getState().conceptProgress.dns.level).toBe(
      "recognized",
    );
    expect(
      useProgressStore.getState().conceptProgress.dns.timesEncountered,
    ).toBe(1);
  });

  it("encounterConcept increments the counter on repeat encounters instead of resetting it", () => {
    useProgressStore.getState().encounterConcept("dns");
    useProgressStore.getState().encounterConcept("dns");
    expect(
      useProgressStore.getState().conceptProgress.dns.timesEncountered,
    ).toBe(2);
  });

  it("recordInteractionResult advances confidence level on a correct answer", () => {
    useProgressStore.getState().recordInteractionResult({
      knowledgeCheckId: "k1",
      chapterId: "chapter-1",
      kind: "predict",
      correct: true,
      conceptIds: ["dns"],
    });
    expect(useProgressStore.getState().conceptProgress.dns.level).not.toBe(
      "new",
    );
    expect(
      useProgressStore.getState().conceptProgress.dns.timesAppliedCorrectly,
    ).toBe(1);
  });

  it("recordInteractionResult on an incorrect answer adds the concept to the review queue", () => {
    useProgressStore.getState().recordInteractionResult({
      knowledgeCheckId: "k1",
      chapterId: "chapter-1",
      kind: "predict",
      correct: false,
      conceptIds: ["dns"],
    });
    expect(useProgressStore.getState().reviewQueueConceptIds).toContain("dns");
    expect(
      useProgressStore.getState().conceptProgress.dns.timesAppliedIncorrectly,
    ).toBe(1);
  });

  it("a wrong answer never marks a concept as independently mastered", () => {
    // Simulate several correct answers reaching a high level, then one wrong answer.
    for (let i = 0; i < 5; i += 1) {
      useProgressStore.getState().recordInteractionResult({
        knowledgeCheckId: `k${i}`,
        chapterId: "chapter-1",
        kind: "predict",
        correct: true,
        conceptIds: ["dns"],
      });
    }
    expect(useProgressStore.getState().conceptProgress.dns.level).toBe(
      "appliedIndependently",
    );
    useProgressStore.getState().recordInteractionResult({
      knowledgeCheckId: "k-wrong",
      chapterId: "chapter-1",
      kind: "predict",
      correct: false,
      conceptIds: ["dns"],
    });
    expect(useProgressStore.getState().conceptProgress.dns.level).not.toBe(
      "appliedIndependently",
    );
  });

  it("recordIncorrectPrediction stores the mistake and queues its concepts for review", () => {
    useProgressStore.getState().recordIncorrectPrediction({
      conceptIds: ["dns"],
      chapterId: "chapter-1",
      question: "What happens on DNS failure?",
      chosenLabel: "wrong",
      correctLabel: "right",
    });
    expect(useProgressStore.getState().incorrectPredictions).toHaveLength(1);
    expect(useProgressStore.getState().reviewQueueConceptIds).toContain("dns");
  });

  it("persists to localStorage under the expected key", () => {
    useProgressStore.getState().completeLesson("lesson-1");
    const raw = localStorage.getItem("stacklab-progress-v1");
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!).state.completedLessonIds).toEqual(["lesson-1"]);
  });
});
