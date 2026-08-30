import { create } from "zustand";

import type { SimulationScenario, SimulationStatus } from "@/types/simulation";

import {
  buildVariantKey,
  clampStepIndex,
  defaultParameterValues,
  isAtEnd,
  isAtStart,
} from "./engine";

interface SimulationStoreState {
  scenario: SimulationScenario | null;
  status: SimulationStatus;
  variantKey: string;
  stepIndex: number;
  parameterValues: Record<string, string>;
  brokenComponentIds: string[];
  loadScenario: (scenario: SimulationScenario) => void;
  setParameter: (parameterId: string, value: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  restart: () => void;
  breakComponent: (componentId: string) => void;
  fixComponent: (componentId: string) => void;
  reset: () => void;
  markCompletedIfAtEnd: () => void;
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => ({
  scenario: null,
  status: "ready",
  variantKey: "",
  stepIndex: -1,
  parameterValues: {},
  brokenComponentIds: [],

  loadScenario: (scenario) => {
    const parameterValues = defaultParameterValues(scenario.parameters);
    set({
      scenario,
      parameterValues,
      variantKey:
        buildVariantKey(scenario.parameters, parameterValues) in
        scenario.variants
          ? buildVariantKey(scenario.parameters, parameterValues)
          : scenario.defaultVariantKey,
      stepIndex: -1,
      status: "ready",
      brokenComponentIds: [],
    });
  },

  setParameter: (parameterId, value) => {
    const { scenario, parameterValues } = get();
    if (!scenario) return;
    const nextValues = { ...parameterValues, [parameterId]: value };
    const key = buildVariantKey(scenario.parameters, nextValues);
    set({
      parameterValues: nextValues,
      variantKey: key in scenario.variants ? key : scenario.defaultVariantKey,
      stepIndex: -1,
      status: "ready",
      brokenComponentIds: [],
    });
  },

  play: () => set({ status: "running", stepIndex: -1 }),
  pause: () =>
    set((state) => (state.status === "running" ? { status: "paused" } : {})),
  resume: () =>
    set((state) => (state.status === "paused" ? { status: "running" } : {})),

  stepForward: () => {
    const { scenario, variantKey, stepIndex, status } = get();
    if (!scenario) return;
    const variant =
      scenario.variants[variantKey] ??
      scenario.variants[scenario.defaultVariantKey];
    const next = clampStepIndex(variant, stepIndex + 1);
    const reachedEnd = isAtEnd(variant, next);
    set({
      stepIndex: next,
      status: reachedEnd ? "completed" : status === "ready" ? "paused" : status,
    });
  },

  stepBackward: () => {
    const { scenario, variantKey, stepIndex } = get();
    if (!scenario) return;
    const variant =
      scenario.variants[variantKey] ??
      scenario.variants[scenario.defaultVariantKey];
    const next = clampStepIndex(variant, stepIndex - 1);
    set({ stepIndex: next, status: isAtStart(next) ? "ready" : "paused" });
  },

  restart: () => set({ stepIndex: -1, status: "ready" }),

  breakComponent: (componentId) =>
    set((state) => ({
      brokenComponentIds: state.brokenComponentIds.includes(componentId)
        ? state.brokenComponentIds
        : [...state.brokenComponentIds, componentId],
    })),

  fixComponent: (componentId) =>
    set((state) => ({
      brokenComponentIds: state.brokenComponentIds.filter(
        (id) => id !== componentId,
      ),
    })),

  reset: () => {
    const { scenario } = get();
    if (!scenario) return;
    const parameterValues = defaultParameterValues(scenario.parameters);
    set({
      parameterValues,
      variantKey: scenario.defaultVariantKey,
      stepIndex: -1,
      status: "ready",
      brokenComponentIds: [],
    });
  },

  markCompletedIfAtEnd: () => {
    const { scenario, variantKey, stepIndex, status } = get();
    if (!scenario || status !== "running") return;
    const variant =
      scenario.variants[variantKey] ??
      scenario.variants[scenario.defaultVariantKey];
    if (isAtEnd(variant, stepIndex)) set({ status: "completed" });
  },
}));
