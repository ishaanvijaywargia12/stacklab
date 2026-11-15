import type { LearningModule } from "@/types/content";
import type { ModuleContent } from "@/content/moduleContent";
import { moduleHeader } from "@/content/moduleMeta";
import { aiChapter1Concepts } from "@/content/concepts/aiChapter1";
import { aiChapter2Concepts } from "@/content/concepts/aiChapter2";
import { aiChapter3Concepts } from "@/content/concepts/aiChapter3";
import { aiChapter1Scenario } from "@/simulation/scenarios/aiChapter1";
import { aiChapter2Scenario } from "@/simulation/scenarios/aiChapter2";
import { aiChapter3Scenario } from "@/simulation/scenarios/aiChapter3";

import { aiChapter1 } from "./chapter1";
import { aiChapter2 } from "./chapter2";
import { aiChapter3 } from "./chapter3";

export const appliedAiModule: LearningModule = {
  ...moduleHeader("applied-ai"),
  chapters: [aiChapter1, aiChapter2, aiChapter3],
};

export const moduleContent: ModuleContent = {
  module: appliedAiModule,
  concepts: [
    ...aiChapter1Concepts,
    ...aiChapter2Concepts,
    ...aiChapter3Concepts,
  ],
  scenarios: [aiChapter1Scenario, aiChapter2Scenario, aiChapter3Scenario],
};
