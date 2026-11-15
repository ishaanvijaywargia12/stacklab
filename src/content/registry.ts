import { useEffect, useSyncExternalStore } from "react";

import type { Chapter, Concept, LearningModule } from "@/types/content";
import type { SimulationScenario } from "@/types/simulation";

import type { ModuleContent } from "./moduleContent";
import { moduleMetaById, moduleMetas } from "./moduleMeta";

/**
 * Per-module code-splitting. Each active module's chapters, concepts and
 * scenarios sit behind a dynamic import, so a learner only downloads the
 * modules they open. The synchronous lookups below (getConcept, getScenario,
 * allActiveChapters, ...) read from whatever has been loaded so far; React
 * components get re-rendered as modules arrive via useModuleContent().
 */
const loaders: Record<string, () => Promise<{ moduleContent: ModuleContent }>> =
  {
    foundations: () => import("./foundations"),
    "system-design": () => import("./systemDesign"),
    "applied-ai": () => import("./appliedAi"),
  };

const loaded = new Map<string, ModuleContent>();
const inflight = new Map<string, Promise<ModuleContent>>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version += 1;
  for (const listener of listeners) listener();
}

/** Ids of modules that are active (have real content), in display order. */
export function activeModuleIds(): string[] {
  return moduleMetas
    .filter((meta) => meta.status === "active")
    .map((meta) => meta.id);
}

export function loadModuleContent(id: string): Promise<ModuleContent> {
  const existing = loaded.get(id);
  if (existing) return Promise.resolve(existing);
  const pending = inflight.get(id);
  if (pending) return pending;
  const loader = loaders[id];
  if (!loader) return Promise.reject(new Error(`Unknown module "${id}"`));
  const promise = Promise.all([
    ...(moduleMetaById[id]?.dependsOn ?? []).map(loadModuleContent),
    loader(),
  ]).then((results) => {
    const content = (
      results[results.length - 1] as { moduleContent: ModuleContent }
    ).moduleContent;
    loaded.set(id, content);
    inflight.delete(id);
    emit();
    return content;
  });
  inflight.set(id, promise);
  return promise;
}

export function loadAllActiveModules(): Promise<ModuleContent[]> {
  return Promise.all(activeModuleIds().map(loadModuleContent));
}

export function isModuleLoaded(id: string): boolean {
  return loaded.has(id);
}

export function getLoadedModule(id: string): LearningModule | undefined {
  return loaded.get(id)?.module;
}

/** Loaded modules in manifest order. */
function loadedContents(): ModuleContent[] {
  return activeModuleIds()
    .map((id) => loaded.get(id))
    .filter((content): content is ModuleContent => Boolean(content));
}

export function allActiveChapters(): Chapter[] {
  return loadedContents().flatMap((content) => content.module.chapters);
}

export function allConcepts(): Concept[] {
  return loadedContents().flatMap((content) => content.concepts);
}

export function getConcept(id: string): Concept | undefined {
  for (const content of loaded.values()) {
    const found = content.concepts.find((concept) => concept.id === id);
    if (found) return found;
  }
  return undefined;
}

export function getScenario(id: string): SimulationScenario | undefined {
  for (const content of loaded.values()) {
    const found = content.scenarios.find((scenario) => scenario.id === id);
    if (found) return found;
  }
  return undefined;
}

export function moduleIdForChapter(chapterId: string): string {
  return (
    moduleMetas.find(
      (meta) => meta.status === "active" && meta.chapterIds.includes(chapterId),
    )?.id ?? "foundations"
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Loads the given modules (and their dependencies) and re-renders when they
 * arrive. Returns true once every one is available.
 */
export function useModulesLoaded(ids: string[]): boolean {
  useSyncExternalStore(subscribe, () => version);
  const key = ids.join("|");
  useEffect(() => {
    for (const id of key.split("|")) {
      if (id) void loadModuleContent(id);
    }
  }, [key]);
  return ids.every((id) => loaded.has(id));
}
