import { AlertTriangle, RotateCw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/common/Button";
import { SystemCanvas } from "@/components/canvas/SystemCanvas";
import { ParameterSelector } from "@/components/controls/ParameterSelector";
import { SimulationControls } from "@/components/controls/SimulationControls";
import { RequestTimeline } from "@/components/layout/RequestTimeline";
import {
  applyBrokenOverrides,
  getComponentStatesAtStep,
  getStepAt,
  getVisibleLog,
  isAtEnd,
  isAtStart,
} from "@/simulation/engine";
import { useAutoPlay } from "@/simulation/useAutoPlay";
import { useSimulationStore } from "@/simulation/useSimulationStore";
import type { SimulationScenario } from "@/types/simulation";

export function ScenarioPlayer({
  scenario,
  onSelectComponent,
}: {
  scenario: SimulationScenario;
  onSelectComponent: (conceptId: string, componentId: string) => void;
}) {
  const store = useSimulationStore();
  useAutoPlay();

  useEffect(() => {
    store.loadScenario(scenario);
    // Only reload when the scenario identity changes — not on every store update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario.id]);

  if (!store.scenario || store.scenario.id !== scenario.id) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">
        Loading scenario…
      </div>
    );
  }

  const variant =
    store.scenario.variants[store.variantKey] ??
    store.scenario.variants[store.scenario.defaultVariantKey];
  const rawStates = getComponentStatesAtStep(
    store.scenario,
    variant,
    store.stepIndex,
  );
  const componentStates = applyBrokenOverrides(
    rawStates,
    store.brokenComponentIds,
  );
  const currentStep = getStepAt(variant, store.stepIndex);
  const visibleSteps = getVisibleLog(variant, store.stepIndex);

  function handleSelectComponent(componentId: string) {
    const component = store.scenario!.components.find(
      (item) => item.id === componentId,
    );
    if (component) onSelectComponent(component.conceptId, componentId);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
        <SimulationControls
          status={store.status}
          onPlay={store.play}
          onPause={store.pause}
          onResume={store.resume}
          onStepForward={store.stepForward}
          onStepBackward={store.stepBackward}
          onRestart={store.restart}
          canStepBack={!isAtStart(store.stepIndex)}
          canStepForward={!isAtEnd(variant, store.stepIndex)}
        />
        <div className="flex items-center gap-2">
          <ParameterSelector
            parameters={store.scenario.parameters}
            values={store.parameterValues}
            onChange={store.setParameter}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={store.reset}
            icon={<RotateCw size={13} aria-hidden="true" />}
          >
            Reset system
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border px-3 py-2">
        <span className="text-xs font-medium text-muted">
          Break a component:
        </span>
        {store.scenario.components.map((component) => {
          const isBroken = store.brokenComponentIds.includes(component.id);
          return (
            <button
              key={component.id}
              type="button"
              onClick={() =>
                isBroken
                  ? store.fixComponent(component.id)
                  : store.breakComponent(component.id)
              }
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 text-xs font-medium ${
                isBroken
                  ? "border-state-failed bg-state-failed/10 text-state-failed"
                  : "border-border text-muted hover:text-ink"
              }`}
            >
              <AlertTriangle size={11} aria-hidden="true" />
              {component.label}
            </button>
          );
        })}
      </div>

      {currentStep && (
        <div
          className="border-b border-border bg-canvas px-4 py-2.5 text-sm text-ink"
          aria-live="polite"
        >
          {currentStep.narration}
        </div>
      )}

      <div className="min-h-[340px] flex-1">
        <SystemCanvas
          scenario={store.scenario}
          componentStates={componentStates}
          activeEvents={currentStep?.activeEvents ?? []}
          selectedComponentId={null}
          onSelectComponent={handleSelectComponent}
        />
      </div>

      <RequestTimeline steps={visibleSteps} currentIndex={store.stepIndex} />
    </div>
  );
}
