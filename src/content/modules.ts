import type { LearningModule } from "@/types/content";

import { chapter1 } from "./foundations/chapter1";
import { chapter2 } from "./foundations/chapter2";
import { chapter3 } from "./foundations/chapter3";
import { chapter4 } from "./foundations/chapter4";
import { chapter5 } from "./foundations/chapter5";
import { chapter6 } from "./foundations/chapter6";
import { chapter7 } from "./foundations/chapter7";
import { chapter8 } from "./foundations/chapter8";
import { systemDesignModule } from "./systemDesign";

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

export const activeModules: LearningModule[] = [
  foundationsModule,
  systemDesignModule,
];

export const allModules: LearningModule[] = [
  foundationsModule,
  systemDesignModule,
  ...futureModules,
];

export { systemDesignModule };

/** Every chapter across every active (non-"coming later") module, used by cross-module views like review/summary that shouldn't care which module a lesson belongs to. */
export function allActiveChapters() {
  return activeModules.flatMap((module) => module.chapters);
}

export function getModuleById(moduleId: string): LearningModule | undefined {
  return allModules.find((module) => module.id === moduleId);
}

export function moduleIdForChapter(chapterId: string): string {
  return (
    activeModules.find((module) =>
      module.chapters.some((chapter) => chapter.id === chapterId),
    )?.id ?? foundationsModule.id
  );
}
