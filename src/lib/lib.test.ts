import { describe, expect, it } from "vitest";

import { cn } from "./cn";
import { deterministicShuffle } from "./deterministicShuffle";

describe("cn", () => {
  it("joins truthy class names and drops falsy ones", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });
});

describe("deterministicShuffle", () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8];
  it("is stable for the same seed and does not mutate its input", () => {
    const copy = [...items];
    expect(deterministicShuffle(items, "seed")).toEqual(
      deterministicShuffle(items, "seed"),
    );
    expect(items).toEqual(copy);
  });
  it("returns a permutation of the input", () => {
    expect([...deterministicShuffle(items, "x")].sort()).toEqual(items);
  });
  it("differs across seeds", () => {
    const orders = new Set(
      ["a", "b", "c", "d"].map((s) => deterministicShuffle(items, s).join()),
    );
    expect(orders.size).toBeGreaterThan(1);
  });
});
