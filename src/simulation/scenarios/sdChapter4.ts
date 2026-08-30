import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Requests",
    position: { x: 20, y: 180 },
    conceptId: "clientServer",
  },
  {
    id: "router",
    kind: "router",
    label: "Shard router",
    position: { x: 300, y: 180 },
    conceptId: "sharding",
  },
  {
    id: "shard-a",
    kind: "database",
    label: "Shard A",
    position: { x: 600, y: 40 },
    conceptId: "dataPartitioning",
  },
  {
    id: "shard-b",
    kind: "database",
    label: "Shard B",
    position: { x: 600, y: 180 },
    conceptId: "dataPartitioning",
  },
  {
    id: "shard-c",
    kind: "database",
    label: "Shard C",
    position: { x: 600, y: 320 },
    conceptId: "dataPartitioning",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-router", from: "client", to: "router", label: "request" },
  { id: "router-a", from: "router", to: "shard-a", label: "" },
  { id: "router-b", from: "router", to: "shard-b", label: "" },
  { id: "router-c", from: "router", to: "shard-c", label: "" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const balanced: SimulationStep[] = [
  s(
    {
      narration:
        "Requests are hashed by user id and spread evenly across all three shards.",
      componentStates: { client: "active", router: "success" },
      activeEvents: [
        {
          id: "e1",
          label: "hash(user) → shard",
          kind: "db-query",
          edgeId: "client-router",
          detail: {},
        },
      ],
      logLine: "Router: hash-based sharding, evenly distributed",
    },
    0,
  ),
  s(
    {
      narration:
        "Each shard sees roughly a third of the total load — no single machine is a bottleneck.",
      componentStates: {
        "shard-a": "success",
        "shard-b": "success",
        "shard-c": "success",
      },
      activeEvents: [
        {
          id: "e2",
          label: "~33% load",
          kind: "db-query",
          edgeId: "router-a",
          detail: {},
        },
        {
          id: "e3",
          label: "~33% load",
          kind: "db-query",
          edgeId: "router-b",
          detail: {},
        },
        {
          id: "e4",
          label: "~33% load",
          kind: "db-query",
          edgeId: "router-c",
          detail: {},
        },
      ],
      logLine: "Shard A: 34% · Shard B: 33% · Shard C: 33% of total load",
      metrics: { shardALoad: 34, shardBLoad: 33, shardCLoad: 33 },
    },
    1,
  ),
];

const hotShard: SimulationStep[] = [
  s(
    {
      narration:
        "This system shards by signup date instead of a hash — and one popular account happened to sign up in Shard A's range.",
      componentStates: { client: "active", router: "warning" },
      activeEvents: [
        {
          id: "e1h",
          label: "range-based → Shard A",
          kind: "db-query",
          edgeId: "client-router",
          detail: {},
        },
      ],
      logLine: "Router: range-based sharding by signup date",
      highlightConceptId: "hotPartition",
    },
    0,
  ),
  s(
    {
      narration:
        "Shard A absorbs a huge, disproportionate share of traffic, while B and C sit nearly idle — the data is 'sharded,' but the load isn't actually balanced.",
      componentStates: {
        "shard-a": "warning",
        "shard-b": "idle",
        "shard-c": "idle",
      },
      activeEvents: [
        {
          id: "e2h",
          label: "78% of all load",
          kind: "db-query",
          edgeId: "router-a",
          detail: {},
        },
      ],
      logLine: "Shard A: 78% of total load · Shard B: 11% · Shard C: 11%",
      metrics: { shardALoad: 78, shardBLoad: 11, shardCLoad: 11 },
      highlightConceptId: "hotPartition",
    },
    1,
  ),
  s(
    {
      narration:
        "Shard A becomes a real bottleneck and its latency climbs — sharding alone didn't help, because the shard key correlated with activity.",
      componentStates: { "shard-a": "failed" },
      activeEvents: [],
      logLine: "Shard A: latency 1900ms, timeouts rising",
      metrics: { latencyMs: 1900 },
    },
    2,
  ),
];

const rebalancing: SimulationStep[] = [
  s(
    {
      narration:
        "A fourth shard is added to relieve Shard A. With plain hash-mod sharding, this would reshuffle almost every key.",
      componentStates: { router: "warning" },
      activeEvents: [],
      logLine: "Adding Shard D — naive hash-mod would remap ~75% of all keys",
    },
    0,
  ),
  s(
    {
      narration:
        "With consistent hashing instead, only the keys that specifically move to the new shard are affected — the rest stay exactly where they were.",
      componentStates: {
        router: "success",
        "shard-a": "success",
        "shard-b": "success",
        "shard-c": "success",
      },
      activeEvents: [],
      logLine: "Consistent hashing: only ~25% of keys move to the new shard",
      highlightConceptId: "consistentHashing",
    },
    1,
  ),
];

export const sdChapter4Scenario: SimulationScenario = {
  id: "sd-chapter4-sharding",
  title: "Splitting data across shards",
  components,
  edges,
  parameters: [
    {
      id: "scenario",
      label: "Scenario",
      kind: "select",
      defaultValue: "balanced",
      options: [
        { value: "balanced", label: "Hash-based, balanced" },
        { value: "hotShard", label: "Range-based, hot shard" },
        { value: "rebalancing", label: "Adding a shard" },
      ],
    },
  ],
  defaultVariantKey: "balanced",
  variants: {
    balanced: {
      id: "balanced",
      label: "Balanced",
      description: "Hash-based sharding spreads load evenly.",
      steps: balanced,
    },
    hotShard: {
      id: "hotShard",
      label: "Hot shard",
      description:
        "A shard key that correlates with activity creates a hot, overloaded shard.",
      steps: hotShard,
    },
    rebalancing: {
      id: "rebalancing",
      label: "Rebalancing",
      description:
        "Consistent hashing limits how many keys move when a shard is added.",
      steps: rebalancing,
    },
  },
};
