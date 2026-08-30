import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  CompletedInteraction,
  ConceptProgress,
  ConfidenceLevel,
  IncorrectPrediction,
  ProgressRecord,
} from "@/types/progress";

function nowIso(): string {
  return new Date().toISOString();
}

function emptyProgress(): ProgressRecord {
  return {
    currentChapterId: "chapter-1",
    completedLessonIds: [],
    conceptProgress: {},
    incorrectPredictions: [],
    completedInteractions: [],
    reviewQueueConceptIds: [],
    lastVisitedAt: null,
    sessionStartedAt: nowIso(),
  };
}

interface ProgressStoreState extends ProgressRecord {
  setCurrentChapter: (chapterId: string) => void;
  completeLesson: (lessonId: string) => void;
  encounterConcept: (conceptId: string) => void;
  setConceptLevel: (conceptId: string, level: ConfidenceLevel) => void;
  recordInteractionResult: (input: {
    knowledgeCheckId: string;
    chapterId: string;
    kind: string;
    correct: boolean;
    conceptIds: string[];
  }) => void;
  recordIncorrectPrediction: (
    input: Omit<IncorrectPrediction, "id" | "at">,
  ) => void;
  addToReviewQueue: (conceptIds: string[]) => void;
  removeFromReviewQueue: (conceptId: string) => void;
  touchLastVisited: () => void;
  resetProgress: () => void;
}

/** Order matters: this is the progression a concept can move through. A level can only advance forward from correct applications, never jump straight to "mastered" from merely opening a lesson. */
export const CONFIDENCE_ORDER: ConfidenceLevel[] = [
  "new",
  "recognized",
  "understood",
  "appliedWithHelp",
  "appliedIndependently",
  "readyForReview",
];

function advanceLevel(
  current: ConfidenceLevel,
  correct: boolean,
): ConfidenceLevel {
  const currentIndex = CONFIDENCE_ORDER.indexOf(current);
  if (!correct) {
    // A wrong answer never erases prior demonstrated understanding below "understood", but it does prevent claiming independent mastery.
    return currentIndex >= CONFIDENCE_ORDER.indexOf("appliedWithHelp")
      ? "appliedWithHelp"
      : current;
  }
  const next = Math.min(
    currentIndex + 1,
    CONFIDENCE_ORDER.indexOf("appliedIndependently"),
  );
  return CONFIDENCE_ORDER[Math.max(next, currentIndex)];
}

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set) => ({
      ...emptyProgress(),

      setCurrentChapter: (chapterId) =>
        set({ currentChapterId: chapterId, lastVisitedAt: nowIso() }),

      completeLesson: (lessonId) =>
        set((state) => ({
          completedLessonIds: state.completedLessonIds.includes(lessonId)
            ? state.completedLessonIds
            : [...state.completedLessonIds, lessonId],
          lastVisitedAt: nowIso(),
        })),

      encounterConcept: (conceptId) =>
        set((state) => {
          const existing = state.conceptProgress[conceptId];
          const updated: ConceptProgress = existing
            ? {
                ...existing,
                timesEncountered: existing.timesEncountered + 1,
                lastSeenAt: nowIso(),
              }
            : {
                conceptId,
                level: "recognized",
                timesEncountered: 1,
                timesAppliedCorrectly: 0,
                timesAppliedIncorrectly: 0,
                lastSeenAt: nowIso(),
              };
          return {
            conceptProgress: { ...state.conceptProgress, [conceptId]: updated },
          };
        }),

      setConceptLevel: (conceptId, level) =>
        set((state) => {
          const existing = state.conceptProgress[conceptId] ?? {
            conceptId,
            level: "new",
            timesEncountered: 0,
            timesAppliedCorrectly: 0,
            timesAppliedIncorrectly: 0,
            lastSeenAt: nowIso(),
          };
          return {
            conceptProgress: {
              ...state.conceptProgress,
              [conceptId]: { ...existing, level, lastSeenAt: nowIso() },
            },
          };
        }),

      recordInteractionResult: ({
        knowledgeCheckId,
        chapterId,
        kind,
        correct,
        conceptIds,
      }) =>
        set((state) => {
          const interaction: CompletedInteraction = {
            id: `${knowledgeCheckId}-${Date.now()}`,
            knowledgeCheckId,
            chapterId,
            kind,
            correct,
            at: nowIso(),
          };
          const nextConceptProgress = { ...state.conceptProgress };
          for (const conceptId of conceptIds) {
            const existing = nextConceptProgress[conceptId] ?? {
              conceptId,
              level: "new" as ConfidenceLevel,
              timesEncountered: 0,
              timesAppliedCorrectly: 0,
              timesAppliedIncorrectly: 0,
              lastSeenAt: nowIso(),
            };
            nextConceptProgress[conceptId] = {
              ...existing,
              level: advanceLevel(existing.level, correct),
              timesAppliedCorrectly:
                existing.timesAppliedCorrectly + (correct ? 1 : 0),
              timesAppliedIncorrectly:
                existing.timesAppliedIncorrectly + (correct ? 0 : 1),
              lastSeenAt: nowIso(),
            };
          }
          const reviewAdditions = correct
            ? []
            : conceptIds.filter(
                (id) => !state.reviewQueueConceptIds.includes(id),
              );
          return {
            completedInteractions: [
              ...state.completedInteractions,
              interaction,
            ],
            conceptProgress: nextConceptProgress,
            reviewQueueConceptIds: [
              ...state.reviewQueueConceptIds,
              ...reviewAdditions,
            ],
            lastVisitedAt: nowIso(),
          };
        }),

      recordIncorrectPrediction: (input) =>
        set((state) => ({
          incorrectPredictions: [
            ...state.incorrectPredictions,
            { ...input, id: `${input.chapterId}-${Date.now()}`, at: nowIso() },
          ],
          reviewQueueConceptIds: [
            ...state.reviewQueueConceptIds,
            ...input.conceptIds.filter(
              (id) => !state.reviewQueueConceptIds.includes(id),
            ),
          ],
        })),

      addToReviewQueue: (conceptIds) =>
        set((state) => ({
          reviewQueueConceptIds: [
            ...new Set([...state.reviewQueueConceptIds, ...conceptIds]),
          ],
        })),

      removeFromReviewQueue: (conceptId) =>
        set((state) => ({
          reviewQueueConceptIds: state.reviewQueueConceptIds.filter(
            (id) => id !== conceptId,
          ),
        })),

      touchLastVisited: () => set({ lastVisitedAt: nowIso() }),

      resetProgress: () => set(emptyProgress()),
    }),
    { name: "stacklab-progress-v1" },
  ),
);
