import type { ModuleStatus } from "@/types/content";

/**
 * Lightweight, synchronous description of every module. This is the only
 * module data that ships in the entry bundle; chapters, concepts and
 * scenarios live in per-module chunks loaded on demand (see registry.ts).
 */
export interface ModuleMeta {
  id: string;
  title: string;
  status: ModuleStatus;
  tagline: string;
  /** Chapter ids in order. contentIntegrity.test.ts checks these match the real chapters. */
  chapterIds: string[];
  /** Modules whose concepts must be loaded alongside this one (scenarios reuse their vocabulary). */
  dependsOn: string[];
}

export const moduleMetas: ModuleMeta[] = [
  {
    id: "foundations",
    title: "Foundations",
    status: "active",
    tagline:
      "One evolving notes app, from a single browser request to a fully observable, resilient system.",
    chapterIds: [
      "chapter-1",
      "chapter-2",
      "chapter-3",
      "chapter-4",
      "chapter-5",
      "chapter-6",
      "chapter-7",
      "chapter-8",
    ],
    dependsOn: [],
  },
  {
    id: "system-design",
    title: "System Design",
    status: "active",
    tagline:
      "Take the Foundations building blocks and learn to combine them deliberately: sizing a problem, designing an API and its guardrails, choosing consistency trade-offs, splitting data at scale, and defending a full design end to end.",
    chapterIds: [
      "sd-chapter-1",
      "sd-chapter-2",
      "sd-chapter-3",
      "sd-chapter-4",
      "sd-chapter-5",
    ],
    dependsOn: ["foundations"],
  },
  {
    id: "applied-ai",
    title: "Applied AI",
    status: "active",
    tagline:
      "Build and ship real systems around language models: retrieval over your own documents, agents that call tools, and the evals and guardrails that keep both honest. The same simulation engine, applied to AI systems.",
    chapterIds: ["ai-chapter-1", "ai-chapter-2", "ai-chapter-3"],
    dependsOn: ["foundations"],
  },
  {
    id: "backend",
    title: "Backend",
    status: "comingLater",
    tagline: "Going deeper on backend architecture and patterns.",
    chapterIds: [],
    dependsOn: [],
  },
  {
    id: "databases",
    title: "Databases",
    status: "comingLater",
    tagline: "Deeper relational and non-relational database design.",
    chapterIds: [],
    dependsOn: [],
  },
  {
    id: "deployment",
    title: "Deployment",
    status: "comingLater",
    tagline: "CI/CD, containers, and orchestration.",
    chapterIds: [],
    dependsOn: [],
  },
  {
    id: "interview-gym",
    title: "Interview Gym",
    status: "comingLater",
    tagline: "Timed, mixed practice across every module.",
    chapterIds: [],
    dependsOn: [],
  },
];

export const moduleMetaById: Record<string, ModuleMeta> = Object.fromEntries(
  moduleMetas.map((meta) => [meta.id, meta]),
);

/** The id/title/status/tagline fields of a LearningModule, taken from the manifest so they are defined once. */
export function moduleHeader(id: string) {
  const { title, status, tagline } = moduleMetaById[id];
  return { id, title, status, tagline };
}
