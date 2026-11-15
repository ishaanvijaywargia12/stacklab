import { describe, expect, it } from "vitest";

import { moduleMetas } from "./moduleMeta";
import {
  activeModuleIds,
  allActiveChapters,
  allConcepts,
  getConcept,
  getLoadedModule,
  getScenario,
  isModuleLoaded,
  loadAllActiveModules,
  loadModuleContent,
  moduleIdForChapter,
} from "./registry";

describe("module registry (code-split content)", () => {
  it("lists every module with status active in manifest order", () => {
    expect(activeModuleIds()).toEqual([
      "foundations",
      "system-design",
      "applied-ai",
    ]);
  });

  it("maps a chapter id to its module without loading any content", () => {
    expect(moduleIdForChapter("chapter-3")).toBe("foundations");
    expect(moduleIdForChapter("sd-chapter-2")).toBe("system-design");
    expect(moduleIdForChapter("ai-chapter-1")).toBe("applied-ai");
    expect(moduleIdForChapter("does-not-exist")).toBe("foundations");
  });

  it("rejects an unknown module id", async () => {
    await expect(loadModuleContent("nope")).rejects.toThrow(/Unknown module/);
  });

  it("loads a module's dependencies with it, and is idempotent", async () => {
    const first = await loadModuleContent("applied-ai");
    expect(isModuleLoaded("foundations")).toBe(true);
    expect(await loadModuleContent("applied-ai")).toBe(first);
    expect(getLoadedModule("applied-ai")?.chapters).toHaveLength(3);
  });

  it("shares one in-flight load between concurrent callers", async () => {
    const [a, b] = await Promise.all([
      loadModuleContent("system-design"),
      loadModuleContent("system-design"),
    ]);
    expect(a).toBe(b);
  });

  it("resolves concepts and scenarios across loaded modules", async () => {
    await loadAllActiveModules();
    expect(getConcept("dns")?.name).toBeTruthy();
    expect(getConcept("rag")?.category).toBe("Applied AI");
    expect(getConcept("missing")).toBeUndefined();
    expect(getScenario("ai-chapter1-rag")?.components.length).toBeGreaterThan(
      3,
    );
    expect(getScenario("missing")).toBeUndefined();
  });

  it("aggregates chapters and concepts across all active modules", async () => {
    await loadAllActiveModules();
    expect(allActiveChapters()).toHaveLength(16);
    expect(allConcepts().length).toBeGreaterThanOrEqual(140);
  });

  it("never marks a coming-later module active", () => {
    for (const meta of moduleMetas.filter((m) => m.status !== "active")) {
      expect(meta.chapterIds).toEqual([]);
    }
  });
});
