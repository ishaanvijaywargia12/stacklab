import { beforeEach, describe, expect, it } from "vitest";

import type { SimulationScenario, SimulationStep } from "@/types/simulation";

import { useSimulationStore } from "./useSimulationStore";

const steps: SimulationStep[] = [
  {
    index: 0,
    narration: "s0",
    componentStates: { x: "active" },
    activeEvents: [],
    logLine: "l0",
  },
  {
    index: 1,
    narration: "s1",
    componentStates: { x: "success" },
    activeEvents: [],
    logLine: "l1",
  },
];

const failSteps: SimulationStep[] = [
  {
    index: 0,
    narration: "fail",
    componentStates: { x: "failed" },
    activeEvents: [],
    logLine: "l-fail",
  },
];

const scenario: SimulationScenario = {
  id: "store-test-scenario",
  title: "Store test",
  components: [
    {
      id: "x",
      kind: "client",
      label: "X",
      position: { x: 0, y: 0 },
      conceptId: "x",
    },
  ],
  edges: [],
  parameters: [
    {
      id: "mode",
      label: "Mode",
      kind: "toggle",
      defaultValue: "ok",
      options: [
        { value: "ok", label: "OK" },
        { value: "broken", label: "Broken" },
      ],
    },
  ],
  defaultVariantKey: "ok",
  variants: {
    ok: { id: "ok", label: "OK", description: "", steps },
    broken: {
      id: "broken",
      label: "Broken",
      description: "",
      steps: failSteps,
    },
  },
};

describe("useSimulationStore", () => {
  beforeEach(() => {
    useSimulationStore.getState().loadScenario(scenario);
  });

  it("starts in the ready state at step -1", () => {
    const state = useSimulationStore.getState();
    expect(state.status).toBe("ready");
    expect(state.stepIndex).toBe(-1);
    expect(state.variantKey).toBe("ok");
  });

  it("play() starts running from the beginning", () => {
    useSimulationStore.getState().play();
    expect(useSimulationStore.getState().status).toBe("running");
    expect(useSimulationStore.getState().stepIndex).toBe(-1);
  });

  it("pause() only takes effect while running", () => {
    useSimulationStore.getState().pause();
    expect(useSimulationStore.getState().status).toBe("ready");
    useSimulationStore.getState().play();
    useSimulationStore.getState().pause();
    expect(useSimulationStore.getState().status).toBe("paused");
  });

  it("resume() only takes effect while paused", () => {
    useSimulationStore.getState().resume();
    expect(useSimulationStore.getState().status).toBe("ready");
    useSimulationStore.getState().play();
    useSimulationStore.getState().pause();
    useSimulationStore.getState().resume();
    expect(useSimulationStore.getState().status).toBe("running");
  });

  it("stepForward advances one step at a time and marks completed at the end", () => {
    useSimulationStore.getState().stepForward();
    expect(useSimulationStore.getState().stepIndex).toBe(0);
    expect(useSimulationStore.getState().status).toBe("paused");
    useSimulationStore.getState().stepForward();
    expect(useSimulationStore.getState().stepIndex).toBe(1);
    expect(useSimulationStore.getState().status).toBe("completed");
  });

  it("stepForward never advances past the last step", () => {
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().stepForward();
    expect(useSimulationStore.getState().stepIndex).toBe(1);
  });

  it("stepBackward retreats and returns to ready at the very start", () => {
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().stepBackward();
    expect(useSimulationStore.getState().stepIndex).toBe(0);
    expect(useSimulationStore.getState().status).toBe("paused");
    useSimulationStore.getState().stepBackward();
    expect(useSimulationStore.getState().stepIndex).toBe(-1);
    expect(useSimulationStore.getState().status).toBe("ready");
  });

  it("restart resets to step -1 and status ready without touching parameters", () => {
    useSimulationStore.getState().setParameter("mode", "broken");
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().restart();
    expect(useSimulationStore.getState().stepIndex).toBe(-1);
    expect(useSimulationStore.getState().status).toBe("ready");
    expect(useSimulationStore.getState().variantKey).toBe("broken");
  });

  it("setParameter switches the active variant deterministically and resets progress", () => {
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().setParameter("mode", "broken");
    const state = useSimulationStore.getState();
    expect(state.variantKey).toBe("broken");
    expect(state.stepIndex).toBe(-1);
    expect(state.status).toBe("ready");
  });

  it("breakComponent and fixComponent toggle membership without duplicates", () => {
    useSimulationStore.getState().breakComponent("x");
    useSimulationStore.getState().breakComponent("x");
    expect(useSimulationStore.getState().brokenComponentIds).toEqual(["x"]);
    useSimulationStore.getState().fixComponent("x");
    expect(useSimulationStore.getState().brokenComponentIds).toEqual([]);
  });

  it("reset clears broken components and returns parameters to their defaults", () => {
    useSimulationStore.getState().setParameter("mode", "broken");
    useSimulationStore.getState().breakComponent("x");
    useSimulationStore.getState().stepForward();
    useSimulationStore.getState().reset();
    const state = useSimulationStore.getState();
    expect(state.brokenComponentIds).toEqual([]);
    expect(state.variantKey).toBe("ok");
    expect(state.stepIndex).toBe(-1);
    expect(state.status).toBe("ready");
  });
});
