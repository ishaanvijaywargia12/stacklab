/**
 * Simulation types. The simulation is a deterministic state machine: a
 * scenario is a fixed, hand-authored sequence of steps. Learner-controlled
 * parameters (sliders, toggles) select which pre-authored deterministic
 * variant plays, rather than computing a result live from randomness or an
 * approximate formula. This is what keeps every explanation accurate for
 * exactly what the learner sees.
 */
import type { ComponentKind } from "./content";

export type ComponentState =
  | "idle"
  | "waiting"
  | "active"
  | "success"
  | "warning"
  | "failed"
  | "bypassed"
  | "recovering";

export type SimulationStatus =
  | "ready"
  | "predicting"
  | "running"
  | "paused"
  | "failed"
  | "completed"
  | "reviewing";

export interface SystemComponent {
  id: string;
  kind: ComponentKind;
  label: string;
  /** Canvas position. Fixed per scenario for determinism and predictable layout. */
  position: { x: number; y: number };
  conceptId: string;
}

export interface SystemEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

/** One meaningful moving object: a DNS lookup, a TCP handshake, a query, etc. */
export interface RequestEvent {
  id: string;
  label: string;
  kind:
    | "dns"
    | "tcp"
    | "http-request"
    | "http-response"
    | "db-query"
    | "cache-lookup"
    | "queue-message"
    | "file-transfer";
  edgeId: string;
  /** Simplified payload shown in the inspector/timeline when this event is selected. */
  detail: Record<string, string | number | boolean>;
}

/** A single frame of the deterministic timeline. */
export interface SimulationStep {
  index: number;
  narration: string;
  /** Component id -> state, for every component whose state changes at this step. */
  componentStates: Partial<Record<string, ComponentState>>;
  /** Request events visually in flight during this step. */
  activeEvents: RequestEvent[];
  /** Log/timeline line for this step. */
  logLine: string;
  /** Simplified, clearly-educational metrics shown for this step, if relevant. */
  metrics?: Record<string, number>;
  /** Concept id to highlight in the inspector, if any. */
  highlightConceptId?: string;
}

/** One fully deterministic, learner-selectable variant of a scenario. */
export interface ScenarioVariant {
  id: string;
  label: string;
  description: string;
  steps: SimulationStep[];
}

/** A parameter the learner can change, which selects a ScenarioVariant. */
export interface ScenarioParameter {
  id: string;
  label: string;
  kind: "slider" | "toggle" | "select";
  options: { value: string; label: string }[];
  defaultValue: string;
}

export interface SimulationScenario {
  id: string;
  title: string;
  components: SystemComponent[];
  edges: SystemEdge[];
  parameters: ScenarioParameter[];
  /** Maps a stable key built from parameter values (see buildVariantKey) to a variant. */
  variants: Record<string, ScenarioVariant>;
  defaultVariantKey: string;
}

export interface SimulationRuntimeState {
  status: SimulationStatus;
  scenarioId: string | null;
  variantKey: string;
  stepIndex: number;
  parameterValues: Record<string, string>;
  brokenComponentIds: string[];
}
