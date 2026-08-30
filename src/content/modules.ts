import type { LearningModule } from "@/types/content";

import { chapter1 } from "./foundations/chapter1";
import { chapter2 } from "./foundations/chapter2";
import { chapter3 } from "./foundations/chapter3";
import { chapter4 } from "./foundations/chapter4";
import { chapter5 } from "./foundations/chapter5";
import { chapter6 } from "./foundations/chapter6";
import { chapter7 } from "./foundations/chapter7";
import { chapter8 } from "./foundations/chapter8";

export const foundationsModule: LearningModule = {
  id: "foundations",
  title: "Foundations",
  status: "active",
  tagline:
    "One evolving notes app, from a single browser request to a fully observable, resilient system.",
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

export const futureModules: LearningModule[] = [
  {
    id: "system-design",
    title: "System Design",
    status: "comingLater",
    tagline: "Designing systems from requirements to trade-offs.",
    chapters: [],
  },
  {
    id: "backend",
    title: "Backend",
    status: "comingLater",
    tagline: "Going deeper on backend architecture and patterns.",
    chapters: [],
  },
  {
    id: "databases",
    title: "Databases",
    status: "comingLater",
    tagline: "Deeper relational and non-relational database design.",
    chapters: [],
  },
  {
    id: "deployment",
    title: "Deployment",
    status: "comingLater",
    tagline: "CI/CD, containers, and orchestration.",
    chapters: [],
  },
  {
    id: "applied-ai",
    title: "Applied AI",
    status: "comingLater",
    tagline: "Building real systems around AI models.",
    chapters: [],
  },
  {
    id: "interview-gym",
    title: "Interview Gym",
    status: "comingLater",
    tagline: "Timed, mixed practice across every module.",
    chapters: [],
  },
];

export const allModules: LearningModule[] = [
  foundationsModule,
  ...futureModules,
];
