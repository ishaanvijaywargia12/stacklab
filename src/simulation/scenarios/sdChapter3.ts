import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client-a",
    kind: "client",
    label: "Client A",
    position: { x: 20, y: 60 },
    conceptId: "clientServer",
  },
  {
    id: "client-b",
    kind: "client",
    label: "Client B",
    position: { x: 20, y: 300 },
    conceptId: "clientServer",
  },
  {
    id: "leader",
    kind: "database",
    label: "Leader",
    position: { x: 360, y: 60 },
    conceptId: "capTheorem",
  },
  {
    id: "replica",
    kind: "database",
    label: "Replica",
    position: { x: 360, y: 300 },
    conceptId: "replication",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "a-leader", from: "client-a", to: "leader", label: "write" },
  { id: "b-replica", from: "client-b", to: "replica", label: "write" },
  { id: "leader-replica", from: "leader", to: "replica", label: "replicate" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const normal: SimulationStep[] = [
  s(
    {
      narration: "The network is healthy. Client A writes to the leader.",
      componentStates: { "client-a": "active", leader: "success" },
      activeEvents: [
        {
          id: "e1",
          label: "write: title='X'",
          kind: "db-query",
          edgeId: "a-leader",
          detail: {},
        },
      ],
      logLine: "Write accepted by leader",
    },
    0,
  ),
  s(
    {
      narration: "The leader replicates the write to the replica normally.",
      componentStates: { replica: "success" },
      activeEvents: [
        {
          id: "e2",
          label: "replicate",
          kind: "db-query",
          edgeId: "leader-replica",
          detail: {},
        },
      ],
      logLine: "Replica in sync with leader",
    },
    1,
  ),
  s(
    {
      narration:
        "Client B reads from the replica and sees the same, consistent data.",
      componentStates: { "client-b": "success" },
      activeEvents: [],
      logLine: "Client B reads title='X' — consistent",
    },
    2,
  ),
];

const cpChoice: SimulationStep[] = [
  s(
    {
      narration: "A network partition separates the leader from the replica.",
      componentStates: { leader: "warning", replica: "warning" },
      activeEvents: [],
      logLine: "Network partition detected between leader and replica",
      highlightConceptId: "networkPartition",
    },
    0,
  ),
  s(
    {
      narration:
        "This system chooses consistency (CP): the replica, unable to confirm it has the latest data, refuses writes and reads until the partition heals.",
      componentStates: { replica: "failed", leader: "success" },
      activeEvents: [],
      logLine:
        "Replica: refusing requests during partition (favoring consistency)",
      highlightConceptId: "capTheorem",
    },
    1,
  ),
  s(
    {
      narration:
        "The leader keeps accepting writes normally — only the isolated replica's side of the system is unavailable.",
      componentStates: { "client-a": "success", leader: "success" },
      activeEvents: [
        {
          id: "e1c",
          label: "write: title='Y'",
          kind: "db-query",
          edgeId: "a-leader",
          detail: {},
        },
      ],
      logLine: "Leader continues accepting writes",
    },
    2,
  ),
  s(
    {
      narration:
        "Client B, only able to reach the replica, is rejected rather than served possibly-stale data.",
      componentStates: { "client-b": "warning" },
      activeEvents: [],
      logLine: "Client B: request refused — no guarantee of latest data",
    },
    3,
  ),
];

const apChoice: SimulationStep[] = [
  s(
    {
      narration: "The same network partition occurs.",
      componentStates: { leader: "warning", replica: "warning" },
      activeEvents: [],
      logLine: "Network partition detected between leader and replica",
      highlightConceptId: "networkPartition",
    },
    0,
  ),
  s(
    {
      narration:
        "This system instead chooses availability (AP): both sides keep accepting writes independently during the partition.",
      componentStates: { leader: "active", replica: "active" },
      activeEvents: [
        {
          id: "e1a",
          label: "write: title='Y'",
          kind: "db-query",
          edgeId: "a-leader",
          detail: {},
        },
        {
          id: "e2a",
          label: "write: title='Z'",
          kind: "db-query",
          edgeId: "b-replica",
          detail: {},
        },
      ],
      logLine: "Both sides accept writes independently",
      highlightConceptId: "capTheorem",
    },
    1,
  ),
  s(
    {
      narration:
        "The two sides now disagree: the leader has 'Y', the replica has 'Z'. Neither is wrong — they just diverged during the partition.",
      componentStates: { leader: "warning", replica: "warning" },
      activeEvents: [],
      logLine: "Divergence: leader='Y', replica='Z'",
      highlightConceptId: "eventualConsistency",
    },
    2,
  ),
  s(
    {
      narration:
        "Once the partition heals, the system reconciles the conflicting writes (e.g. last-write-wins, or an app-specific merge rule) — this is the practical cost of choosing availability.",
      componentStates: { leader: "success", replica: "success" },
      activeEvents: [
        {
          id: "e3a",
          label: "reconcile",
          kind: "db-query",
          edgeId: "leader-replica",
          detail: {},
        },
      ],
      logLine:
        "Partition healed. Reconciled to a single value via last-write-wins.",
    },
    3,
  ),
];

export const sdChapter3Scenario: SimulationScenario = {
  id: "sd-chapter3-cap",
  title: "A partition forces a choice",
  components,
  edges,
  parameters: [
    {
      id: "mode",
      label: "Scenario",
      kind: "select",
      defaultValue: "normal",
      options: [
        { value: "normal", label: "Healthy network" },
        { value: "cpChoice", label: "Partition — choose consistency (CP)" },
        { value: "apChoice", label: "Partition — choose availability (AP)" },
      ],
    },
  ],
  defaultVariantKey: "normal",
  variants: {
    normal: {
      id: "normal",
      label: "Healthy",
      description: "No partition; writes replicate normally.",
      steps: normal,
    },
    cpChoice: {
      id: "cpChoice",
      label: "CP choice",
      description:
        "During a partition, the isolated side refuses requests to stay consistent.",
      steps: cpChoice,
    },
    apChoice: {
      id: "apChoice",
      label: "AP choice",
      description:
        "During a partition, both sides keep accepting writes and reconcile afterward.",
      steps: apChoice,
    },
  },
};
