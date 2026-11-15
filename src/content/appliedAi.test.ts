import { beforeAll, describe, expect, it } from "vitest";

import { getComponentStatesAtStep } from "@/simulation/engine";

import { getScenario, loadModuleContent } from "./registry";

beforeAll(async () => {
  await loadModuleContent("applied-ai");
});

function finalStates(scenarioId: string, key: string) {
  const scenario = getScenario(scenarioId)!;
  const variant = scenario.variants[key];
  return {
    variant,
    states: getComponentStatesAtStep(
      scenario,
      variant,
      variant.steps.length - 1,
    ),
  };
}

describe("Applied AI: RAG scenario outcomes", () => {
  it("a stale index ends in a failed LLM answer for every chunk size and top-k", () => {
    for (const chunk of ["small", "large"]) {
      for (const k of ["3", "10"]) {
        const { states } = finalStates(
          "ai-chapter1-rag",
          `${chunk}|${k}|stale`,
        );
        expect(states.llm).toBe("failed");
        expect(states["vector-store"]).toBe("warning");
      }
    }
  });

  it("small chunks with top-3 give a partial answer; widening to top-10 fixes it", () => {
    expect(finalStates("ai-chapter1-rag", "small|3|fresh").states.llm).toBe(
      "warning",
    );
    expect(finalStates("ai-chapter1-rag", "small|10|fresh").states.llm).toBe(
      "success",
    );
  });

  it("large chunks cost many more prompt tokens than small ones", () => {
    const tokens = (key: string) =>
      finalStates("ai-chapter1-rag", key)
        .variant.steps.map((s) => s.metrics?.promptTokens)
        .find((t) => t !== undefined)!;
    expect(tokens("large|3|fresh")).toBeGreaterThan(
      5 * tokens("small|3|fresh"),
    );
  });

  it("top-10 re-ranking costs more latency than top-3", () => {
    const rerank = (key: string) =>
      finalStates("ai-chapter1-rag", key)
        .variant.steps.map((s) => s.metrics?.rerankLatencyMs)
        .find((t) => t !== undefined)!;
    expect(rerank("small|10|fresh")).toBeGreaterThan(rerank("small|3|fresh"));
  });
});

describe("Applied AI: agent loop scenario", () => {
  it("a healthy tool finishes in two model turns", () => {
    const { variant, states } = finalStates(
      "ai-chapter2-agent-loop",
      "healthy|4",
    );
    expect(variant.steps.at(-1)!.metrics?.stepsUsed).toBe(2);
    expect(states.task).toBe("success");
  });

  it("a flaky tool costs three turns (one retry turn)", () => {
    const { variant } = finalStates("ai-chapter2-agent-loop", "flaky|4");
    expect(variant.steps.at(-1)!.metrics?.stepsUsed).toBe(3);
  });

  it("a down tool is cut off by the step limit and a larger limit costs proportionally more", () => {
    const four = finalStates("ai-chapter2-agent-loop", "down|4");
    const eight = finalStates("ai-chapter2-agent-loop", "down|8");
    expect(four.states.budget).toBe("failed");
    expect(eight.states.budget).toBe("failed");
    expect(four.variant.steps.at(-1)!.metrics?.stepsUsed).toBe(4);
    expect(eight.variant.steps.at(-1)!.metrics?.stepsUsed).toBe(8);
    expect(eight.variant.steps.at(-1)!.metrics!.tokensSpent).toBe(
      2 * four.variant.steps.at(-1)!.metrics!.tokensSpent,
    );
  });
});

describe("Applied AI: eval gate scenario", () => {
  it("an enforced gate blocks a regression and ships an improvement", () => {
    expect(
      finalStates("ai-chapter3-eval-gate", "regresses|enforced").states.gate,
    ).toBe("failed");
    expect(
      finalStates("ai-chapter3-eval-gate", "regresses|enforced").states.prod,
    ).toBe("success");
    expect(
      finalStates("ai-chapter3-eval-gate", "improves|enforced").states.gate,
    ).toBe("success");
  });

  it("a bypassed gate lets a regression reach production and online monitoring alerts later", () => {
    const { variant, states } = finalStates(
      "ai-chapter3-eval-gate",
      "regresses|bypassed",
    );
    expect(states.gate).toBe("bypassed");
    const alert = variant.steps.find((s) => s.metrics?.thumbsDownPct === 11);
    expect(alert?.metrics?.hoursExposed).toBe(6);
  });

  it("the reported scores in every variant are consistent with the gate threshold", () => {
    const scenario = getScenario("ai-chapter3-eval-gate")!;
    for (const variant of Object.values(scenario.variants)) {
      const m = variant.steps.find(
        (s) => s.metrics?.score !== undefined,
      )!.metrics!;
      expect(m.baseline).toBe(88);
      expect(m.threshold).toBeLessThan(m.baseline);
      const passes = m.score >= m.threshold;
      expect(passes).toBe(variant.id.startsWith("improves"));
    }
  });
});
