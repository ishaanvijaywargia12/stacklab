import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";
type MotionPreference = "system" | "reduced";
type ExplanationLevelPreference = "simple" | "technical";

interface PreferencesState {
  theme: Theme;
  motion: MotionPreference;
  explanationLevel: ExplanationLevelPreference;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setMotion: (motion: MotionPreference) => void;
  setExplanationLevel: (level: ExplanationLevelPreference) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme:
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
      motion: "system",
      explanationLevel: "simple",
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setMotion: (motion) => set({ motion }),
      setExplanationLevel: (explanationLevel) => set({ explanationLevel }),
    }),
    { name: "stacklab-preferences-v1" },
  ),
);
