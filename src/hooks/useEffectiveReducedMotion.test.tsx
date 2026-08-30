import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { usePreferencesStore } from "./usePreferencesStore";
import { useEffectiveReducedMotion } from "./useEffectiveReducedMotion";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

describe("useEffectiveReducedMotion", () => {
  afterEach(() => {
    usePreferencesStore.getState().setMotion("system");
    mockMatchMedia(false);
  });

  it("is false when the OS has no preference and the learner hasn't opted in", () => {
    mockMatchMedia(false);
    usePreferencesStore.getState().setMotion("system");
    const { result } = renderHook(() => useEffectiveReducedMotion());
    expect(result.current).toBe(false);
  });

  it("is true when the OS prefers reduced motion, regardless of the in-app setting", () => {
    mockMatchMedia(true);
    usePreferencesStore.getState().setMotion("system");
    const { result } = renderHook(() => useEffectiveReducedMotion());
    expect(result.current).toBe(true);
  });

  it("is true when the learner explicitly opts in, even if the OS has no preference", () => {
    mockMatchMedia(false);
    usePreferencesStore.getState().setMotion("reduced");
    const { result } = renderHook(() => useEffectiveReducedMotion());
    expect(result.current).toBe(true);
  });
});
