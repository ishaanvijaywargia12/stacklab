import type { LearningModule } from "@/types/content";
import type { ModuleContent } from "@/content/moduleContent";
import { moduleHeader } from "@/content/moduleMeta";
import { chapter1Concepts } from "@/content/concepts/chapter1";
import { chapter2Concepts } from "@/content/concepts/chapter2";
import { chapter3Concepts } from "@/content/concepts/chapter3";
import { chapter4Concepts } from "@/content/concepts/chapter4";
import { chapter5Concepts } from "@/content/concepts/chapter5";
import { chapter6Concepts } from "@/content/concepts/chapter6";
import { chapter7Concepts } from "@/content/concepts/chapter7";
import { chapter8Concepts } from "@/content/concepts/chapter8";
import { chapter1Scenario } from "@/simulation/scenarios/chapter1";
import { chapter2Scenario } from "@/simulation/scenarios/chapter2";
import { chapter3Scenario } from "@/simulation/scenarios/chapter3";
import { chapter4Scenario } from "@/simulation/scenarios/chapter4";
import { chapter5Scenario } from "@/simulation/scenarios/chapter5";
import { chapter6Scenario } from "@/simulation/scenarios/chapter6";
import { chapter7Scenario } from "@/simulation/scenarios/chapter7";
import { chapter8Scenario } from "@/simulation/scenarios/chapter8";

import { chapter1 } from "./chapter1";
import { chapter2 } from "./chapter2";
import { chapter3 } from "./chapter3";
import { chapter4 } from "./chapter4";
import { chapter5 } from "./chapter5";
import { chapter6 } from "./chapter6";
import { chapter7 } from "./chapter7";
import { chapter8 } from "./chapter8";

export const foundationsModule: LearningModule = {
  ...moduleHeader("foundations"),
  chapters: [
    chapter1,
    chapter2,
    chapter3,
    chapter4,
    chapter5,
    chapter6,
    chapter7,
    chapter8,
  ],
};

export const moduleContent: ModuleContent = {
  module: foundationsModule,
  concepts: [
    ...chapter1Concepts,
    ...chapter2Concepts,
    ...chapter3Concepts,
    ...chapter4Concepts,
    ...chapter5Concepts,
    ...chapter6Concepts,
    ...chapter7Concepts,
    ...chapter8Concepts,
  ],
  scenarios: [
    chapter1Scenario,
    chapter2Scenario,
    chapter3Scenario,
    chapter4Scenario,
    chapter5Scenario,
    chapter6Scenario,
    chapter7Scenario,
    chapter8Scenario,
  ],
};
