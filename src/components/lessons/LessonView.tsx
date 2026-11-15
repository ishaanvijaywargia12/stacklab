import { Button } from "@/components/common/Button";
import { KnowledgeCheckRenderer } from "@/components/interactions/KnowledgeCheckRenderer";
import { PredictionPrompt } from "@/components/interactions/ChoiceCheck";
import { getConcept, getScenario } from "@/content/registry";
import { useProgressStore } from "@/progress/store";
import type { Chapter, Lesson } from "@/types/content";

import { EstimationWorkbench } from "./EstimationWorkbench";
import { ScenarioPlayer } from "./ScenarioPlayer";

function SectionLabel({ step, title }: { step: string; title: string }) {
  return (
    <div className="flex items-center gap-2 px-1">
      <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
        {step}
      </span>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
    </div>
  );
}

export function LessonView({
  chapter,
  lesson,
  onInspectConcept,
}: {
  chapter: Chapter;
  lesson: Lesson;
  onInspectConcept: (conceptId: string) => void;
}) {
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );
  const completeLesson = useProgressStore((state) => state.completeLesson);
  const recordIncorrectPrediction = useProgressStore(
    (state) => state.recordIncorrectPrediction,
  );
  const encounterConcept = useProgressStore((state) => state.encounterConcept);

  const scenario = lesson.scenario
    ? getScenario(lesson.scenario.simulationId)
    : undefined;
  const isComplete = completedLessonIds.includes(lesson.id);

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-4 pb-16 sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Chapter {chapter.number} · Lesson
        </p>
        <h1 className="mt-1 text-xl font-bold text-ink sm:text-2xl">
          {lesson.title}
        </h1>
      </div>

      <section className="space-y-2">
        <SectionLabel step="See" title="What just happened" />
        <p className="rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed text-ink">
          {lesson.motivation}
        </p>
      </section>

      {lesson.scenario?.predictions &&
        lesson.scenario.predictions.length > 0 && (
          <section className="space-y-3">
            <SectionLabel
              step="Predict"
              title="Before you run it, predict what happens"
            />
            <div className="space-y-3">
              {lesson.scenario.predictions.map((prediction) => (
                <PredictionPrompt
                  key={prediction.id}
                  question={prediction}
                  onComplete={(result) => {
                    if (!result.correct) {
                      recordIncorrectPrediction({
                        conceptIds: lesson.conceptIds,
                        chapterId: chapter.id,
                        question: prediction.question,
                        chosenLabel: result.chosenLabel,
                        correctLabel: result.correctLabel,
                      });
                    }
                  }}
                />
              ))}
            </div>
          </section>
        )}

      {lesson.customInteractiveId === "estimation-workbench" && (
        <section className="space-y-3">
          <SectionLabel
            step="Interact & Observe"
            title="Estimation workbench"
          />
          <EstimationWorkbench />
        </section>
      )}

      {scenario && (
        <section className="space-y-3">
          <SectionLabel
            step="Interact & Observe"
            title={lesson.scenario!.title}
          />
          <p className="px-1 text-sm text-muted">
            {lesson.scenario!.description}
          </p>
          <div
            data-testid="scenario-panel"
            className="overflow-hidden rounded-xl border border-border bg-surface"
          >
            <ScenarioPlayer
              scenario={scenario}
              onSelectComponent={(conceptId) => {
                encounterConcept(conceptId);
                onInspectConcept(conceptId);
              }}
            />
          </div>
        </section>
      )}

      {lesson.knowledgeChecks.length > 0 && (
        <section className="space-y-3">
          <SectionLabel
            step="Explain & Recall"
            title="Check your understanding"
          />
          <div className="space-y-4">
            {lesson.knowledgeChecks.map((check) => (
              <div
                key={check.id}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <KnowledgeCheckRenderer
                  check={check}
                  chapterId={chapter.id}
                  scenario={scenario}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-center justify-between border-t border-border pt-6">
        <div className="flex flex-wrap gap-1.5">
          {lesson.conceptIds.slice(0, 6).map((conceptId) => {
            const concept = getConcept(conceptId);
            if (!concept) return null;
            return (
              <button
                key={conceptId}
                type="button"
                onClick={() => {
                  encounterConcept(conceptId);
                  onInspectConcept(conceptId);
                }}
                className="rounded-full border border-border px-2 py-1 text-[11px] text-muted hover:text-ink"
              >
                {concept.name}
              </button>
            );
          })}
        </div>
        <Button
          variant={isComplete ? "secondary" : "primary"}
          onClick={() => completeLesson(lesson.id)}
          disabled={isComplete}
        >
          {isComplete ? "Lesson complete" : "Mark lesson complete"}
        </Button>
      </div>
    </div>
  );
}
