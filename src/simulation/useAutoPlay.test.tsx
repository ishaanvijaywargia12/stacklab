import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chapter1Scenario } from "@/simulation/scenarios/chapter1";

import { useAutoPlay } from "./useAutoPlay";
import { useSimulationStore } from "./useSimulationStore";

describe("useAutoPlay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useSimulationStore.getState().loadScenario(chapter1Scenario);
  });
  afterEach(() => vi.useRealTimers());

  it("advances one step per interval while running, and stops when paused", () => {
    renderHook(() => useAutoPlay());
    act(() => useSimulationStore.getState().play());
    const start = useSimulationStore.getState().stepIndex;
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(useSimulationStore.getState().stepIndex).toBe(start + 1);
    act(() => useSimulationStore.getState().pause());
    const paused = useSimulationStore.getState().stepIndex;
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(useSimulationStore.getState().stepIndex).toBe(paused);
  });

  it("never advances when the simulation is not running", () => {
    renderHook(() => useAutoPlay());
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(useSimulationStore.getState().stepIndex).toBe(-1);
  });
});
