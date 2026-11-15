#!/usr/bin/env node
// Counts what the app actually ships, straight from the content registry.
// Usage: node scripts/content-stats.mjs [--json docs/metrics-content.json]
import { writeFileSync } from "node:fs";
import { createServer } from "vite";

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "silent",
});
const registry = await vite.ssrLoadModule("/src/content/registry.ts");
const meta = await vite.ssrLoadModule("/src/content/moduleMeta.ts");
await registry.loadAllActiveModules();

const modules = registry
  .activeModuleIds()
  .map((id) => registry.getLoadedModule(id));
const perModule = modules.map((m) => {
  const lessons = m.chapters.flatMap((c) => c.lessons);
  return {
    id: m.id,
    chapters: m.chapters.length,
    lessons: lessons.length,
    simulationScenarios: lessons.filter((l) => l.scenario).length,
    customInteractive: lessons.filter((l) => l.customInteractiveId).length,
    knowledgeChecks: lessons.reduce((n, l) => n + l.knowledgeChecks.length, 0),
  };
});
const concepts = registry.allConcepts();
const kinds = new Set(
  modules.flatMap((m) =>
    m.chapters.flatMap((c) =>
      c.lessons.flatMap((l) => l.knowledgeChecks.map((k) => k.kind)),
    ),
  ),
);
const sum = (k) => perModule.reduce((n, m) => n + m[k], 0);
const stats = {
  modulesActive: modules.length,
  modulesComingLater: meta.moduleMetas.filter((m) => m.status !== "active")
    .length,
  chapters: sum("chapters"),
  lessons: sum("lessons"),
  simulationScenarios: sum("simulationScenarios"),
  customInteractiveLessons: sum("customInteractive"),
  interactiveLessons: sum("simulationScenarios") + sum("customInteractive"),
  concepts: concepts.length,
  conceptsWithInterviewSection: concepts.filter((c) => c.interview).length,
  knowledgeChecks: sum("knowledgeChecks"),
  knowledgeCheckKinds: kinds.size,
  perModule,
};
console.log(JSON.stringify(stats, null, 2));
const i = process.argv.indexOf("--json");
if (i > -1)
  writeFileSync(process.argv[i + 1], JSON.stringify(stats, null, 2) + "\n");
await vite.close();
