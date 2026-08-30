/**
 * Deterministic simulation engine. Pure functions only — no React, no
 * randomness affecting outcomes. A scenario variant is a fixed array of
 * steps; the engine's job is purely to compute derived, cumulative state at
 * a given step index and to validate/step through it predictably.
 */
import type {
  ComponentState,
  ScenarioParameter,
  ScenarioVariant,
  SimulationScenario,
  SimulationStep,
} from "@/types/simulation";

/** Builds the deterministic key used to look up a variant from parameter values. */
export function buildVariantKey(
  parameters: ScenarioParameter[],
  values: Record<string, string>,
): string {
  return parameters
    .map((parameter) => values[parameter.id] ?? parameter.defaultValue)
    .join("|");
}

export function defaultParameterValues(
  parameters: ScenarioParameter[],
): Record<string, string> {
  return Object.fromEntries(
    parameters.map((parameter) => [parameter.id, parameter.defaultValue]),
  );
}

export function getVariant(
  scenario: SimulationScenario,
  variantKey: string,
): ScenarioVariant {
  return (
    scenario.variants[variantKey] ??
    scenario.variants[scenario.defaultVariantKey]
  );
}

/** Cumulative component state at stepIndex: every step's partial updates up to and including stepIndex, merged in order, layered on top of "idle" for anything never touched. */
export function getComponentStatesAtStep(
  scenario: SimulationScenario,
  variant: ScenarioVariant,
  stepIndex: number,
): Record<string, ComponentState> {
  const states: Record<string, ComponentState> = Object.fromEntries(
    scenario.components.map((component) => [
      component.id,
      "idle" as ComponentState,
    ]),
  );
  const clampedIndex = Math.max(
    -1,
    Math.min(stepIndex, variant.steps.length - 1),
  );
  for (let i = 0; i <= clampedIndex; i += 1) {
    const step = variant.steps[i];
    for (const [componentId, state] of Object.entries(step.componentStates)) {
      if (state) states[componentId] = state;
    }
  }
  return states;
}

/** Overlays a manually "broken" component onto computed states — used by the Break Component control. */
export function applyBrokenOverrides(
  states: Record<string, ComponentState>,
  brokenComponentIds: string[],
): Record<string, ComponentState> {
  if (brokenComponentIds.length === 0) return states;
  const next = { ...states };
  for (const id of brokenComponentIds) next[id] = "failed";
  return next;
}

export function getStepAt(
  variant: ScenarioVariant,
  stepIndex: number,
): SimulationStep | undefined {
  if (stepIndex < 0) return undefined;
  return variant.steps[Math.min(stepIndex, variant.steps.length - 1)];
}

export function getVisibleLog(
  variant: ScenarioVariant,
  stepIndex: number,
): SimulationStep[] {
  const clampedIndex = Math.max(
    -1,
    Math.min(stepIndex, variant.steps.length - 1),
  );
  return variant.steps.slice(0, clampedIndex + 1);
}

export function isAtEnd(variant: ScenarioVariant, stepIndex: number): boolean {
  return stepIndex >= variant.steps.length - 1;
}

export function isAtStart(stepIndex: number): boolean {
  return stepIndex <= -1;
}

export function clampStepIndex(
  variant: ScenarioVariant,
  stepIndex: number,
): number {
  return Math.max(-1, Math.min(stepIndex, variant.steps.length - 1));
}
