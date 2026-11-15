import type { Concept, LearningModule } from "@/types/content";
import type { SimulationScenario } from "@/types/simulation";

/**
 * Everything one module needs at runtime, bundled so it can be loaded as a
 * single lazy chunk: the chapters/lessons, the concepts they teach, and the
 * simulation scenarios they play.
 */
export interface ModuleContent {
  module: LearningModule;
  concepts: Concept[];
  scenarios: SimulationScenario[];
}
