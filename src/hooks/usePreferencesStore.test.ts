import { beforeEach, describe, expect, it } from "vitest";

import { usePreferencesStore } from "./usePreferencesStore";

describe("usePreferencesStore", () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferencesStore.setState({
      theme: "light",
      motion: "system",
      explanationLevel: "simple",
    });
  });

  it("toggles and sets the theme", () => {
    usePreferencesStore.getState().toggleTheme();
    expect(usePreferencesStore.getState().theme).toBe("dark");
    usePreferencesStore.getState().toggleTheme();
    expect(usePreferencesStore.getState().theme).toBe("light");
    usePreferencesStore.getState().setTheme("dark");
    expect(usePreferencesStore.getState().theme).toBe("dark");
  });

  it("stores motion and explanation-level preferences and persists them", () => {
    usePreferencesStore.getState().setMotion("reduced");
    usePreferencesStore.getState().setExplanationLevel("technical");
    const saved = JSON.parse(localStorage.getItem("stacklab-preferences-v1")!);
    expect(saved.state.motion).toBe("reduced");
    expect(saved.state.explanationLevel).toBe("technical");
  });
});
