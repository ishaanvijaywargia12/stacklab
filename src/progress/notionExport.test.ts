import { describe, expect, it } from "vitest";

import type { Chapter, Concept } from "@/types/content";
import type { ProgressRecord } from "@/types/progress";

import { buildSessionSummary, toMarkdown } from "./notionExport";

const chapters: Chapter[] = [
  {
    id: "chapter-1",
    number: 1,
    title: "From URL to response",
    summary: "",
    introducesComponents: [],
    lessons: [
      {
        id: "l1",
        title: "Lesson 1",
        motivation: "",
        conceptIds: ["dns"],
        knowledgeChecks: [],
      },
      {
        id: "l2",
        title: "Lesson 2",
        motivation: "",
        conceptIds: ["url"],
        knowledgeChecks: [],
      },
    ],
  },
];

const concepts: Concept[] = [
  {
    id: "dns",
    name: "DNS",
    category: "Networking",
    oneLiner: "",
    simple: { explanation: "", example: "" },
    technical: { explanation: "" },
    relatedConceptIds: [],
    resources: [],
  },
  {
    id: "url",
    name: "URL",
    category: "Web",
    oneLiner: "",
    simple: { explanation: "", example: "" },
    technical: { explanation: "" },
    relatedConceptIds: [],
    resources: [],
  },
];

function progress(overrides: Partial<ProgressRecord> = {}): ProgressRecord {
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

describe("buildSessionSummary", () => {
  it("lists only chapters with at least one completed lesson", () => {
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({ completedLessonIds: ["l1"] }),
    );
    expect(summary.chaptersVisited).toEqual(["From URL to response"]);
  });

  it("lists understood concepts by name, not id", () => {
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({
        conceptProgress: {
          dns: {
            conceptId: "dns",
            level: "understood",
            timesEncountered: 1,
            timesAppliedCorrectly: 1,
            timesAppliedIncorrectly: 0,
            lastSeenAt: "2026-01-01T00:00:00Z",
          },
        },
      }),
    );
    expect(summary.conceptsUnderstood).toEqual(["DNS"]);
  });

  it("suggests a sooner review date when there are many weak areas", () => {
    const fewWeak = buildSessionSummary(
      chapters,
      concepts,
      progress({ reviewQueueConceptIds: ["dns"] }),
    );
    const manyWeak = buildSessionSummary(
      chapters,
      concepts,
      progress({ reviewQueueConceptIds: ["dns", "url", "a", "b"] }),
    );
    expect(new Date(manyWeak.suggestedReviewDate).getTime()).toBeLessThan(
      new Date(fewWeak.suggestedReviewDate).getTime(),
    );
  });

  it("points to the first not-yet-completed lesson as the exact next lesson", () => {
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({ completedLessonIds: ["l1"] }),
    );
    expect(summary.exactNextLesson).toContain("Lesson 2");
  });

  it("congratulates the learner when every lesson is complete", () => {
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({ completedLessonIds: ["l1", "l2"] }),
    );
    expect(summary.exactNextLesson).toMatch(/completed/i);
  });
});

describe("toMarkdown", () => {
  it("produces headers for every required section", () => {
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({ completedLessonIds: ["l1"] }),
    );
    const markdown = toMarkdown(summary);
    for (const heading of [
      "Chapters visited",
      "Concepts understood",
      "Interactions completed",
      "Incorrect predictions",
      "Correct mental models",
      "Weak areas",
      "Suggested review date",
      "Exact next lesson",
    ]) {
      expect(markdown).toContain(heading);
    }
  });

  it("is a concise digest, not a full transcript: does not include a raw dump of every completed interaction", () => {
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({
        completedInteractions: Array.from({ length: 50 }, (_, i) => ({
          id: `${i}`,
          knowledgeCheckId: `k${i}`,
          chapterId: "chapter-1",
          kind: "predict",
          correct: true,
          at: "2026-01-01T00:00:00Z",
        })),
      }),
    );
    const markdown = toMarkdown(summary);
    // The count is reported as a single number, not one line per interaction.
    expect(markdown).toContain("Interactions completed: 50");
    expect(markdown.split("\n").length).toBeLessThan(40);
  });

  it("shows only the most recent incorrect predictions, not an unbounded list", () => {
    const manyMistakes = Array.from({ length: 20 }, (_, i) => ({
      id: `p${i}`,
      conceptIds: ["dns"],
      chapterId: "chapter-1",
      question: `Q${i}`,
      chosenLabel: "wrong",
      correctLabel: "right",
      at: "2026-01-01T00:00:00Z",
    }));
    const summary = buildSessionSummary(
      chapters,
      concepts,
      progress({ incorrectPredictions: manyMistakes }),
    );
    expect(summary.incorrectPredictions.length).toBeLessThan(20);
    const markdown = toMarkdown(summary);
    expect(markdown.match(/^- \*\*Q/gm)?.length ?? 0).toBe(
      summary.incorrectPredictions.length,
    );
  });
});
