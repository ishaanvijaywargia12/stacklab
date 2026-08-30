import { describe, expect, it } from "vitest";

import type {
  ScenarioParameter,
  SimulationScenario,
  SimulationStep,
} from "@/types/simulation";

import {
  applyBrokenOverrides,
  buildVariantKey,
  clampStepIndex,
  getComponentStatesAtStep,
  getStepAt,
  getVisibleLog,
  isAtEnd,
  isAtStart,
} from "./engine";

const parameters: ScenarioParameter[] = [
  {
    id: "mode",
    label: "Mode",
    kind: "toggle",
    defaultValue: "a",
    options: [
      { value: "a", label: "A" },
      { value: "b", label: "B" },
    ],
  },
];

const steps: SimulationStep[] = [
  {
    index: 0,
    narration: "step 0",
    componentStates: { x: "active" },
    activeEvents: [],
    logLine: "log 0",
  },
  {
    index: 1,
    narration: "step 1",
    componentStates: { y: "success" },
    activeEvents: [],
    logLine: "log 1",
  },
  {
    index: 2,
    narration: "step 2",
    componentStates: { x: "success", y: "warning" },
    activeEvents: [],
    logLine: "log 2",
  },
];

const scenario: SimulationScenario = {
  id: "test-scenario",
  title: "Test",
  components: [
    {
      id: "x",
      kind: "client",
      label: "X",
      position: { x: 0, y: 0 },
      conceptId: "x",
    },
    {
      id: "y",
      kind: "server",
      label: "Y",
      position: { x: 100, y: 0 },
      conceptId: "y",
    },
  ],
  edges: [],
  parameters,
  defaultVariantKey: "a",
  variants: { a: { id: "a", label: "A", description: "", steps } },
};

describe("buildVariantKey", () => {
  it("is deterministic for the same parameter values", () => {
    const key1 = buildVariantKey(parameters, { mode: "a" });
    const key2 = buildVariantKey(parameters, { mode: "a" });
    expect(key1).toBe(key2);
  });

  it("falls back to each parameter default when a value is missing", () => {
    expect(buildVariantKey(parameters, {})).toBe("a");
  });

  it("changes when parameter values change", () => {
    expect(buildVariantKey(parameters, { mode: "a" })).not.toBe(
      buildVariantKey(parameters, { mode: "b" }),
    );
  });
});

describe("getComponentStatesAtStep", () => {
  const variant = scenario.variants.a;

  it("defaults every component to idle before any step has run", () => {
    const states = getComponentStatesAtStep(scenario, variant, -1);
    expect(states).toEqual({ x: "idle", y: "idle" });
  });

  it("merges partial updates cumulatively across steps", () => {
    const states = getComponentStatesAtStep(scenario, variant, 1);
    expect(states).toEqual({ x: "active", y: "success" });
  });

  it("is deterministic: computing the same step index twice gives identical results", () => {
    const a = getComponentStatesAtStep(scenario, variant, 2);
    const b = getComponentStatesAtStep(scenario, variant, 2);
    expect(a).toEqual(b);
  });

  it("reflects the final overriding state when a component changes more than once", () => {
    const states = getComponentStatesAtStep(scenario, variant, 2);
    expect(states.x).toBe("success");
    expect(states.y).toBe("warning");
  });
});

describe("applyBrokenOverrides", () => {
  it("forces broken components to failed regardless of computed state", () => {
    const states = { x: "success" as const, y: "success" as const };
    expect(applyBrokenOverrides(states, ["x"])).toEqual({
      x: "failed",
      y: "success",
    });
  });

  it("returns the same states object reference when nothing is broken", () => {
    const states = { x: "success" as const };
    expect(applyBrokenOverrides(states, [])).toBe(states);
  });
});

describe("step index helpers", () => {
  const variant = scenario.variants.a;

  it("clampStepIndex keeps the index within [-1, steps.length - 1]", () => {
    expect(clampStepIndex(variant, -5)).toBe(-1);
    expect(clampStepIndex(variant, 99)).toBe(2);
    expect(clampStepIndex(variant, 1)).toBe(1);
  });

  it("isAtStart / isAtEnd report the boundaries correctly", () => {
    expect(isAtStart(-1)).toBe(true);
    expect(isAtStart(0)).toBe(false);
    expect(isAtEnd(variant, 2)).toBe(true);
    expect(isAtEnd(variant, 1)).toBe(false);
  });

  it("getStepAt returns undefined before the sequence starts", () => {
    expect(getStepAt(variant, -1)).toBeUndefined();
    expect(getStepAt(variant, 0)?.logLine).toBe("log 0");
  });

  it("getVisibleLog returns only steps up to and including the current index", () => {
    expect(getVisibleLog(variant, 1)).toHaveLength(2);
    expect(getVisibleLog(variant, -1)).toHaveLength(0);
  });
});
