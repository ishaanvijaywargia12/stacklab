import type { Concept } from "@/types/content";

import { chapter1Concepts } from "./chapter1";
import { chapter2Concepts } from "./chapter2";
import { chapter3Concepts } from "./chapter3";
import { chapter4Concepts } from "./chapter4";
import { chapter5Concepts } from "./chapter5";
import { chapter6Concepts } from "./chapter6";
import { chapter7Concepts } from "./chapter7";
import { chapter8Concepts } from "./chapter8";

export const allConcepts: Concept[] = [
  ...chapter1Concepts,
  ...chapter2Concepts,
  ...chapter3Concepts,
  ...chapter4Concepts,
  ...chapter5Concepts,
  ...chapter6Concepts,
  ...chapter7Concepts,
  ...chapter8Concepts,
];

export const conceptsById: Record<string, Concept> = Object.fromEntries(
  allConcepts.map((concept) => [concept.id, concept]),
);

export function getConcept(id: string): Concept | undefined {
  return conceptsById[id];
}
