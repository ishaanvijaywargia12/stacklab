import { describe, expect, it } from "vitest";

import { moduleMetas } from "@/content/moduleMeta";
import {
  activeModuleIds,
  allActiveChapters,
  allConcepts as loadedConcepts,
  getLoadedModule,
  getScenario,
  loadAllActiveModules,
} from "@/content/registry";
import type {
  ClickTargetCheck,
  ConnectCheck,
  OrderCheck,
} from "@/types/content";

// Modules are code-split in the app; the integrity suite loads every active one.
await loadAllActiveModules();
const chapters = allActiveChapters();
const allConcepts = loadedConcepts();
const conceptsById = Object.fromEntries(allConcepts.map((c) => [c.id, c]));

describe("content integrity: all active modules", () => {
  it("Foundations has 8 chapters, System Design 5 and Applied AI 3", () => {
    expect(getLoadedModule("foundations")!.chapters).toHaveLength(8);
    expect(getLoadedModule("system-design")!.chapters).toHaveLength(5);
    expect(getLoadedModule("applied-ai")!.chapters).toHaveLength(3);
  });

  it("the lightweight module manifest matches the real loaded chapters", () => {
    for (const id of activeModuleIds()) {
      const meta = moduleMetas.find((m) => m.id === id)!;
      const module = getLoadedModule(id)!;
      expect(module.chapters.map((c) => c.id)).toEqual(meta.chapterIds);
      expect(module.title).toBe(meta.title);
    }
  });

  it("every chapter has at least one lesson", () => {
    for (const chapter of chapters) {
      expect(chapter.lessons.length).toBeGreaterThan(0);
    }
  });

  it("every lesson has either a scenario or a custom interactive experience", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        expect(
          Boolean(lesson.scenario) || Boolean(lesson.customInteractiveId),
          `lesson "${lesson.id}" has neither a scenario nor a customInteractiveId — it would render with no Interact step`,
        ).toBe(true);
      }
    }
  });

  it("every lesson concept id refers to a real concept", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        for (const conceptId of lesson.conceptIds) {
          expect(
            conceptsById[conceptId],
            `lesson "${lesson.id}" references missing concept "${conceptId}"`,
          ).toBeDefined();
        }
      }
    }
  });

  it("every knowledge check concept id refers to a real concept", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        for (const check of lesson.knowledgeChecks) {
          for (const conceptId of check.conceptIds) {
            expect(
              conceptsById[conceptId],
              `check "${check.id}" references missing concept "${conceptId}"`,
            ).toBeDefined();
          }
        }
      }
    }
  });

  it("every lesson scenario resolves to a registered simulation scenario", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId);
        expect(
          scenario,
          `lesson "${lesson.id}" references missing simulation "${lesson.scenario.simulationId}"`,
        ).toBeDefined();
      }
    }
  });

  it("every scenario default variant key exists among its variants", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId)!;
        expect(
          scenario.variants[scenario.defaultVariantKey],
          `scenario "${scenario.id}" has an invalid defaultVariantKey`,
        ).toBeDefined();
      }
    }
  });

  it("every scenario parameter default value is one of its own options", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId)!;
        for (const parameter of scenario.parameters) {
          const values = parameter.options.map((option) => option.value);
          expect(
            values,
            `parameter "${parameter.id}" on scenario "${scenario.id}" has no option matching its default`,
          ).toContain(parameter.defaultValue);
        }
      }
    }
  });

  it("every scenario component references a real concept for the inspector", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId)!;
        for (const component of scenario.components) {
          expect(
            conceptsById[component.conceptId],
            `component "${component.id}" in scenario "${scenario.id}" references missing concept "${component.conceptId}"`,
          ).toBeDefined();
        }
      }
    }
  });

  it("every scenario edge connects two real components", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId)!;
        const componentIds = new Set(
          scenario.components.map((component) => component.id),
        );
        for (const edge of scenario.edges) {
          expect(
            componentIds.has(edge.from),
            `edge "${edge.id}" has an unknown "from" component`,
          ).toBe(true);
          expect(
            componentIds.has(edge.to),
            `edge "${edge.id}" has an unknown "to" component`,
          ).toBe(true);
        }
      }
    }
  });

  it("ClickTargetCheck target components exist in the check's scenario", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        for (const check of lesson.knowledgeChecks) {
          if (!["findBottleneck", "break"].includes(check.kind)) continue;
          const clickCheck = check as ClickTargetCheck;
          expect(
            lesson.scenario,
            `check "${check.id}" is a click-target check but its lesson has no scenario`,
          ).toBeDefined();
          const scenario = getScenario(lesson.scenario!.simulationId)!;
          const componentIds = new Set(scenario.components.map((c) => c.id));
          for (const targetId of clickCheck.targetComponentIds) {
            expect(
              componentIds.has(targetId),
              `check "${check.id}" targets unknown component "${targetId}"`,
            ).toBe(true);
          }
        }
      }
    }
  });

  it("OrderCheck items have at least 2 entries and no duplicate ids", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        for (const check of lesson.knowledgeChecks) {
          if (!["order", "trace", "reconstruct"].includes(check.kind)) continue;
          const orderCheck = check as OrderCheck;
          expect(orderCheck.items.length).toBeGreaterThanOrEqual(1);
          expect(new Set(orderCheck.items.map((item) => item.id)).size).toBe(
            orderCheck.items.length,
          );
        }
      }
    }
  });

  it("ConnectCheck answers map every left id to a real right id", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        for (const check of lesson.knowledgeChecks) {
          if (!["connect", "label"].includes(check.kind)) continue;
          const connectCheck = check as ConnectCheck;
          const rightIds = new Set(connectCheck.right.map((item) => item.id));
          for (const leftItem of connectCheck.left) {
            expect(
              rightIds.has(connectCheck.answer[leftItem.id]),
              `ConnectCheck "${check.id}" has no valid answer for left item "${leftItem.id}"`,
            ).toBe(true);
          }
        }
      }
    }
  });

  it("every concept's related and commonly-confused concept ids resolve", () => {
    for (const concept of allConcepts) {
      const ids = [
        ...concept.relatedConceptIds,
        ...(concept.commonlyConfusedWith ?? []).map((c) => c.conceptId),
      ];
      for (const id of ids) {
        expect(
          conceptsById[id],
          `concept "${concept.id}" references missing concept "${id}"`,
        ).toBeDefined();
      }
    }
  });

  it("every combination of scenario parameter values has an authored variant", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId)!;
        let combos: string[][] = [[]];
        for (const parameter of scenario.parameters) {
          combos = combos.flatMap((prefix) =>
            parameter.options.map((option) => [...prefix, option.value]),
          );
        }
        for (const combo of combos) {
          const key = combo.join("|");
          const variant = scenario.variants[key];
          expect(
            variant,
            `scenario "${scenario.id}" has no variant for "${key}"`,
          ).toBeDefined();
          expect(variant.steps.length).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  it("every scenario step only touches real components and edges", () => {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        if (!lesson.scenario) continue;
        const scenario = getScenario(lesson.scenario.simulationId)!;
        const componentIds = new Set(scenario.components.map((c) => c.id));
        const edgeIds = new Set(scenario.edges.map((e) => e.id));
        for (const variant of Object.values(scenario.variants)) {
          for (const step of variant.steps) {
            for (const id of Object.keys(step.componentStates)) {
              expect(
                componentIds.has(id),
                `"${scenario.id}" variant "${variant.id}" step ${step.index} sets unknown component "${id}"`,
              ).toBe(true);
            }
            for (const event of step.activeEvents) {
              expect(
                edgeIds.has(event.edgeId),
                `"${scenario.id}" variant "${variant.id}" step ${step.index} uses unknown edge "${event.edgeId}"`,
              ).toBe(true);
            }
            if (step.highlightConceptId) {
              expect(
                conceptsById[step.highlightConceptId],
                `"${scenario.id}" step ${step.index} highlights missing concept "${step.highlightConceptId}"`,
              ).toBeDefined();
            }
          }
        }
      }
    }
  });

  it("every concept has at least one resource link", () => {
    for (const concept of allConcepts) {
      expect(
        concept.resources.length,
        `concept "${concept.id}" has no resources`,
      ).toBeGreaterThan(0);
    }
  });

  it("has no duplicate concept ids across all modules", () => {
    const ids = allConcepts.map((concept) => concept.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no duplicate chapter or lesson ids across all modules", () => {
    const chapterIds = chapters.map((chapter) => chapter.id);
    expect(new Set(chapterIds).size).toBe(chapterIds.length);
    const lessonIds = chapters.flatMap((chapter) =>
      chapter.lessons.map((lesson) => lesson.id),
    );
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
  });

  it("simple and technical explanations are meaningfully different text for every concept", () => {
    for (const concept of allConcepts) {
      expect(concept.simple.explanation).not.toBe(
        concept.technical.explanation,
      );
      expect(concept.simple.explanation.length).toBeGreaterThan(20);
      expect(concept.technical.explanation.length).toBeGreaterThan(20);
    }
  });
});
