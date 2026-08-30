import type { LearningModule } from "@/types/content";

import { sdChapter1 } from "./chapter1";
import { sdChapter2 } from "./chapter2";
import { sdChapter3 } from "./chapter3";
import { sdChapter4 } from "./chapter4";
import { sdChapter5 } from "./chapter5";

export const systemDesignModule: LearningModule = {
  id: "system-design",
  title: "System Design",
  status: "active",
  tagline:
    "Take the Foundations building blocks and learn to combine them deliberately: sizing a problem, designing an API and its guardrails, choosing consistency trade-offs, splitting data at scale, and defending a full design end to end.",
  chapters: [sdChapter1, sdChapter2, sdChapter3, sdChapter4, sdChapter5],
};
