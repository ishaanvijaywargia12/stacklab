import type { SimulationScenario } from "@/types/simulation";

import { chapter1Scenario } from "./chapter1";
import { chapter2Scenario } from "./chapter2";
import { chapter3Scenario } from "./chapter3";
import { chapter4Scenario } from "./chapter4";
import { chapter5Scenario } from "./chapter5";
import { chapter6Scenario } from "./chapter6";
import { chapter7Scenario } from "./chapter7";
import { chapter8Scenario } from "./chapter8";
import { sdChapter2Scenario } from "./sdChapter2";
import { sdChapter3Scenario } from "./sdChapter3";
import { sdChapter4Scenario } from "./sdChapter4";
import { sdChapter5Scenario } from "./sdChapter5";

export const scenariosById: Record<string, SimulationScenario> = {
  [chapter1Scenario.id]: chapter1Scenario,
  [chapter2Scenario.id]: chapter2Scenario,
  [chapter3Scenario.id]: chapter3Scenario,
  [chapter4Scenario.id]: chapter4Scenario,
  [chapter5Scenario.id]: chapter5Scenario,
  [chapter6Scenario.id]: chapter6Scenario,
  [chapter7Scenario.id]: chapter7Scenario,
  [chapter8Scenario.id]: chapter8Scenario,
  [sdChapter2Scenario.id]: sdChapter2Scenario,
  [sdChapter3Scenario.id]: sdChapter3Scenario,
  [sdChapter4Scenario.id]: sdChapter4Scenario,
  [sdChapter5Scenario.id]: sdChapter5Scenario,
};

export function getScenario(id: string): SimulationScenario | undefined {
  return scenariosById[id];
}
