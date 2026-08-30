import { useEffect } from "react";

import { useEffectiveReducedMotion } from "@/hooks/useEffectiveReducedMotion";

import { useSimulationStore } from "./useSimulationStore";

const STEP_INTERVAL_MS = 1400;
const REDUCED_MOTION_STEP_INTERVAL_MS = 500;

/** Advances the simulation one step at a fixed interval while status is "running". Purely a timer — all correctness lives in the deterministic engine/store. */
export function useAutoPlay() {
  const status = useSimulationStore((state) => state.status);
  const stepForward = useSimulationStore((state) => state.stepForward);
  const reducedMotion = useEffectiveReducedMotion();

  useEffect(() => {
    if (status !== "running") return;
    const interval = window.setInterval(
      () => {
        stepForward();
      },
      reducedMotion ? REDUCED_MOTION_STEP_INTERVAL_MS : STEP_INTERVAL_MS,
    );
    return () => window.clearInterval(interval);
  }, [status, stepForward, reducedMotion]);
}
