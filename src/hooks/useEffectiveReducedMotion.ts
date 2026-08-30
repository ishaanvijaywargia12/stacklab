import { usePreferencesStore } from "./usePreferencesStore";
import { usePrefersReducedMotion } from "./useMediaQuery";

/** True if the OS says to reduce motion, OR the learner explicitly chose to in StackLab's own settings. */
export function useEffectiveReducedMotion(): boolean {
  const systemReducedMotion = usePrefersReducedMotion();
  const motionPreference = usePreferencesStore((state) => state.motion);
  return systemReducedMotion || motionPreference === "reduced";
}
