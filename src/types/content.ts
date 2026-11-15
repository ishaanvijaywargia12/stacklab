/**
 * Educational content types. These describe *what* StackLab teaches and are
 * completely independent of simulation logic, progress logic, or any React
 * component. Content lives in src/content as plain data conforming to these
 * shapes, so a new chapter is authored by writing data, not by writing UI.
 */

export type ComponentKind =
  | "client"
  | "dns"
  | "server"
  | "controller"
  | "service"
  | "repository"
  | "database"
  | "cache"
  | "loadBalancer"
  | "queue"
  | "worker"
  | "objectStorage"
  | "cdn"
  | "monitoring"
  | "externalProvider"
  | "rateLimiter"
  | "router"
  | "vectorStore"
  | "llm"
  | "tool"
  | "gate";

export type ExplanationLevel = "simple" | "technical";

/** A single teachable unit of vocabulary/idea, independent of any one lesson. */
export interface Concept {
  id: string;
  name: string;
  category: string;
  /** One sentence. Shown everywhere the concept is referenced compactly. */
  oneLiner: string;
  simple: {
    explanation: string;
    analogy?: string;
    example: string;
  };
  technical: {
    explanation: string;
    dataFlow?: string;
    tradeoffs?: string[];
    failureBehavior?: string;
    exampleConfig?: { language: string; code: string };
  };
  /** Populated only for concepts that map to an architectural component. */
  componentKind?: ComponentKind;
  responsibility?: string;
  whyIntroduced?: string;
  input?: string;
  output?: string;
  whereItRuns?: string;
  toolExamples?: ToolExample[];
  commonlyConfusedWith?: { conceptId: string; distinction: string }[];
  whenUnnecessary?: string;
  commonFailure?: string;
  relatedConceptIds: string[];
  interview?: InterviewSection;
  resources: Resource[];
}

/** A named product/tool presented only after the underlying category. */
export interface ToolExample {
  name: string;
  category: string;
  problemSolved: string;
  alternative: string;
  whyNotAlwaysRequired: string;
}

export interface Resource {
  label: string;
  url: string;
  source:
    | "MDN"
    | "PostgreSQL Docs"
    | "Redis Docs"
    | "Docker Docs"
    | "GitHub Docs"
    | "Cloudflare Docs"
    | "Spring Docs"
    | "Other";
}

export interface InterviewSection {
  foundationalQuestion: string;
  scenarioQuestion: string;
  commonWeakAnswer: string;
  strongAnswerPoints: string[];
}

export type InteractionKind =
  | "predict"
  | "trace"
  | "order"
  | "connect"
  | "findBottleneck"
  | "break"
  | "selectRecovery"
  | "compare"
  | "label"
  | "correct"
  | "explain"
  | "reconstruct";

export interface PredictOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface KnowledgeCheckBase {
  id: string;
  kind: InteractionKind;
  prompt: string;
  conceptIds: string[];
}

export interface PredictCheck extends KnowledgeCheckBase {
  kind: "predict" | "selectRecovery" | "compare";
  options: PredictOption[];
}

export interface OrderCheck extends KnowledgeCheckBase {
  kind: "order" | "trace" | "reconstruct";
  /** Correct order, top to bottom. Items are shuffled deterministically for display. */
  items: { id: string; label: string }[];
}

export interface ConnectCheck extends KnowledgeCheckBase {
  kind: "connect" | "label";
  left: { id: string; label: string }[];
  right: { id: string; label: string }[];
  /** left id -> right id */
  answer: Record<string, string>;
}

export interface ClickTargetCheck extends KnowledgeCheckBase {
  kind: "findBottleneck" | "break";
  targetComponentIds: string[];
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

export interface CorrectionCheck extends KnowledgeCheckBase {
  kind: "correct";
  flawedStatement: string;
  options: PredictOption[];
}

export interface FreeRecallCheck extends KnowledgeCheckBase {
  kind: "explain";
  guidance: string;
  modelAnswerPoints: string[];
}

export type KnowledgeCheck =
  | PredictCheck
  | OrderCheck
  | ConnectCheck
  | ClickTargetCheck
  | CorrectionCheck
  | FreeRecallCheck;

/** A single "what if" prediction posed before running a scenario branch. */
export interface Prediction {
  id: string;
  question: string;
  options: PredictOption[];
}

/** One learner-drivable interactive experience within a lesson. */
export interface Scenario {
  id: string;
  title: string;
  description: string;
  /** Key into the simulation scenario registry (src/simulation/scenarios). */
  simulationId: string;
  predictions?: Prediction[];
}

export interface FailureScenario {
  id: string;
  componentId: string;
  title: string;
  description: string;
  predictions: Prediction[];
  /** Key into the simulation scenario registry describing the failure + recovery. */
  simulationId: string;
}

export interface Lesson {
  id: string;
  title: string;
  /** Why this lesson exists: the problem the evolving app just hit. */
  motivation: string;
  conceptIds: string[];
  scenario?: Scenario;
  /**
   * Escape hatch for the rare lesson whose interactive experience genuinely
   * isn't a request-flow simulation (e.g. capacity estimation is a
   * calculator exercise, not components/edges/steps). LessonView renders a
   * specific bespoke component for a known id instead of ScenarioPlayer.
   * Deliberately not a generic plugin system — one concrete exception,
   * not an abstraction for hypothetical future ones.
   */
  customInteractiveId?: "estimation-workbench";
  knowledgeChecks: KnowledgeCheck[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  /** Component kinds newly introduced in this chapter, in the order they appear. */
  introducesComponents: ComponentKind[];
  lessons: Lesson[];
  failureScenarios?: FailureScenario[];
}

export type ModuleStatus = "active" | "comingLater" | "partial";

export interface LearningModule {
  id: string;
  title: string;
  status: ModuleStatus;
  tagline: string;
  chapters: Chapter[];
}
