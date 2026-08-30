/**
 * Progress types. Everything here is persisted to localStorage only —
 * see src/progress/store.ts. Nothing here depends on simulation or UI types.
 */

export type ConfidenceLevel =
  | "new"
  | "recognized"
  | "understood"
  | "appliedWithHelp"
  | "appliedIndependently"
  | "readyForReview";

export interface ConceptProgress {
  conceptId: string;
  level: ConfidenceLevel;
  timesEncountered: number;
  timesAppliedCorrectly: number;
  timesAppliedIncorrectly: number;
  lastSeenAt: string; // ISO date
}

export interface IncorrectPrediction {
  id: string;
  conceptIds: string[];
  chapterId: string;
  question: string;
  chosenLabel: string;
  correctLabel: string;
  at: string; // ISO date
}

export interface CompletedInteraction {
  id: string;
  knowledgeCheckId: string;
  chapterId: string;
  kind: string;
  correct: boolean;
  at: string;
}

export interface ProgressRecord {
  currentChapterId: string;
  completedLessonIds: string[];
  conceptProgress: Record<string, ConceptProgress>;
  incorrectPredictions: IncorrectPrediction[];
  completedInteractions: CompletedInteraction[];
  reviewQueueConceptIds: string[];
  lastVisitedAt: string | null;
  sessionStartedAt: string;
}

export interface SessionSummary {
  date: string;
  chaptersVisited: string[];
  conceptsUnderstood: string[];
  interactionsCompleted: number;
  incorrectPredictions: {
    question: string;
    chosenLabel: string;
    correctLabel: string;
  }[];
  correctMentalModels: string[];
  weakAreas: string[];
  suggestedReviewDate: string;
  exactNextLesson: string;
}
