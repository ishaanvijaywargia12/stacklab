import type { LearningModule } from "@/types/content";
import type { ModuleContent } from "@/content/moduleContent";
import { moduleHeader } from "@/content/moduleMeta";
import { sdChapter1Concepts } from "@/content/concepts/sdChapter1";
import { sdChapter2Concepts } from "@/content/concepts/sdChapter2";
import { sdChapter3Concepts } from "@/content/concepts/sdChapter3";
import { sdChapter4Concepts } from "@/content/concepts/sdChapter4";
import { sdChapter5Concepts } from "@/content/concepts/sdChapter5";
import { sdChapter2Scenario } from "@/simulation/scenarios/sdChapter2";
import { sdChapter3Scenario } from "@/simulation/scenarios/sdChapter3";
import { sdChapter4Scenario } from "@/simulation/scenarios/sdChapter4";
import { sdChapter5Scenario } from "@/simulation/scenarios/sdChapter5";

import { sdChapter1 } from "./chapter1";
import { sdChapter2 } from "./chapter2";
import { sdChapter3 } from "./chapter3";
import { sdChapter4 } from "./chapter4";
import { sdChapter5 } from "./chapter5";

export const systemDesignModule: LearningModule = {
  ...moduleHeader("system-design"),
  chapters: [sdChapter1, sdChapter2, sdChapter3, sdChapter4, sdChapter5],
};

export const moduleContent: ModuleContent = {
  module: systemDesignModule,
  concepts: [
    ...sdChapter1Concepts,
    ...sdChapter2Concepts,
    ...sdChapter3Concepts,
    ...sdChapter4Concepts,
    ...sdChapter5Concepts,
  ],
  scenarios: [
    sdChapter2Scenario,
    sdChapter3Scenario,
    sdChapter4Scenario,
    sdChapter5Scenario,
  ],
};
