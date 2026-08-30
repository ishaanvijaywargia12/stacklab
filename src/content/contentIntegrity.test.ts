import { describe, expect, it } from "vitest";

import { allConcepts, conceptsById } from "@/content/concepts";
import { foundationsModule } from "@/content/modules";
import { getScenario } from "@/simulation/scenarios";
import type { ConnectCheck, OrderCheck } from "@/types/content";

describe("content integrity: Foundations module", () => {
  it("has exactly 8 chapters", () => {
    expect(foundationsModule.chapters).toHaveLength(8);
  });

  it("every chapter has at least one lesson", () => {
    for (const chapter of foundationsModule.chapters) {
      expect(chapter.lessons.length).toBeGreaterThan(0);
    }
  });

  it("every lesson concept id refers to a real concept", () => {
    for (const chapter of foundationsModule.chapters) {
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
    for (const chapter of foundationsModule.chapters) {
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
    for (const chapter of foundationsModule.chapters) {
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
    for (const chapter of foundationsModule.chapters) {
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
    for (const chapter of foundationsModule.chapters) {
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
    for (const chapter of foundationsModule.chapters) {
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
    for (const chapter of foundationsModule.chapters) {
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

  it("OrderCheck items have at least 2 entries and no duplicate ids", () => {
    for (const chapter of foundationsModule.chapters) {
      for (const lesson of chapter.lessons) {
        for (const check of lesson.knowledgeChecks) {
          if (!["order", "trace", "reconstruct"].includes(check.kind)) continue;
          const orderCheck = check as OrderCheck;
          expect(orderCheck.items.length).toBeGreaterThanOrEqual(2);
          expect(new Set(orderCheck.items.map((item) => item.id)).size).toBe(
            orderCheck.items.length,
          );
        }
      }
    }
  });

  it("ConnectCheck answers map every left id to a real right id", () => {
    for (const chapter of foundationsModule.chapters) {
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

  it("every concept has at least one resource link", () => {
    for (const concept of allConcepts) {
      expect(
        concept.resources.length,
        `concept "${concept.id}" has no resources`,
      ).toBeGreaterThan(0);
    }
  });

  it("has no duplicate concept ids across all chapters", () => {
    const ids = allConcepts.map((concept) => concept.id);
    expect(new Set(ids).size).toBe(ids.length);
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
