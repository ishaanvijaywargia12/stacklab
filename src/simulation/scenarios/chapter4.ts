import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Users",
    position: { x: 20, y: 180 },
    conceptId: "clientServer",
  },
  {
    id: "lb",
    kind: "loadBalancer",
    label: "Load balancer",
    position: { x: 280, y: 180 },
    conceptId: "loadBalancer",
  },
  {
    id: "server-a",
    kind: "server",
    label: "Server A",
    position: { x: 560, y: 60 },
    conceptId: "backend",
  },
  {
    id: "server-b",
    kind: "server",
    label: "Server B",
    position: { x: 560, y: 180 },
    conceptId: "backend",
  },
  {
    id: "server-c",
    kind: "server",
    label: "Server C",
    position: { x: 560, y: 300 },
    conceptId: "backend",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-lb", from: "client", to: "lb", label: "requests" },
  { id: "lb-a", from: "lb", to: "server-a", label: "" },
  { id: "lb-b", from: "lb", to: "server-b", label: "" },
  { id: "lb-c", from: "lb", to: "server-c", label: "" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const lowOne: SimulationStep[] = [
  s(
    {
      narration:
        "Traffic is light, and there's a single server. It handles every request comfortably.",
      componentStates: { client: "active", "server-a": "active" },
      activeEvents: [],
      logLine: "Traffic: ~20 req/s, one server",
    },
    0,
  ),
  s(
    {
      narration: "CPU and memory both have plenty of headroom.",
      componentStates: { "server-a": "success" },
      activeEvents: [],
      logLine: "Server A: CPU 18%, latency 40ms, 0 errors",
      metrics: { throughput: 20, queueLength: 0, errors: 0, latencyMs: 40 },
    },
    1,
  ),
];

const highOne: SimulationStep[] = [
  s(
    {
      narration:
        "Traffic spikes, but there's still only one server to handle it all.",
      componentStates: { client: "active", "server-a": "waiting" },
      activeEvents: [],
      logLine: "Traffic: ~400 req/s, one server",
    },
    0,
  ),
  s(
    {
      narration:
        "The single server becomes a bottleneck: CPU maxes out, requests queue up, latency climbs, and some start failing.",
      componentStates: { "server-a": "warning" },
      activeEvents: [],
      logLine: "Server A: CPU 98%, latency 1800ms, 12% errors",
      metrics: {
        throughput: 340,
        queueLength: 220,
        errors: 12,
        latencyMs: 1800,
      },
      highlightConceptId: "bottleneck",
    },
    1,
  ),
  s(
    {
      narration:
        "Without another server or a bigger one, this server stays overloaded — it's also a single point of failure.",
      componentStates: { "server-a": "failed" },
      activeEvents: [],
      logLine: "Server A: some requests now timing out entirely",
      metrics: {
        throughput: 300,
        queueLength: 400,
        errors: 22,
        latencyMs: 2600,
      },
      highlightConceptId: "singlePointOfFailure",
    },
    2,
  ),
];

const lowMultiple: SimulationStep[] = [
  s(
    {
      narration:
        "Traffic is light, but now there are three servers behind a load balancer.",
      componentStates: { client: "active", lb: "active" },
      activeEvents: [
        {
          id: "e1",
          label: "requests",
          kind: "http-request",
          edgeId: "client-lb",
          detail: {},
        },
      ],
      logLine: "Traffic: ~20 req/s, load balancer + 3 servers",
    },
    0,
  ),
  s(
    {
      narration:
        "The load balancer spreads the (already light) traffic across all three — comfortably underused, but correctly distributed.",
      componentStates: {
        "server-a": "success",
        "server-b": "success",
        "server-c": "success",
      },
      activeEvents: [],
      logLine: "Each server: CPU ~6%, latency 38ms",
      metrics: { throughput: 20, queueLength: 0, errors: 0, latencyMs: 38 },
    },
    1,
  ),
];

const highMultiple: SimulationStep[] = [
  s(
    {
      narration:
        "Traffic spikes to the same level that overloaded a single server — but now three servers share it.",
      componentStates: { client: "active", lb: "active" },
      activeEvents: [
        {
          id: "e1h",
          label: "requests",
          kind: "http-request",
          edgeId: "client-lb",
          detail: {},
        },
      ],
      logLine: "Traffic: ~400 req/s, load balancer + 3 servers",
    },
    0,
  ),
  s(
    {
      narration:
        "The load balancer distributes the load roughly evenly. Each server only sees about a third of the traffic.",
      componentStates: {
        "server-a": "active",
        "server-b": "active",
        "server-c": "active",
      },
      activeEvents: [],
      logLine: "Each server: CPU ~55%, latency 180ms",
      metrics: { throughput: 380, queueLength: 15, errors: 0, latencyMs: 180 },
    },
    1,
  ),
  s(
    {
      narration:
        "Server C develops a problem (say, a memory leak) and starts failing health checks.",
      componentStates: { "server-c": "warning" },
      activeEvents: [],
      logLine: "Health check failing for Server C (3 consecutive failures)",
      highlightConceptId: "healthCheck",
    },
    2,
  ),
  s(
    {
      narration:
        "The load balancer stops sending it traffic. The remaining two servers absorb the load; users see no outage.",
      componentStates: {
        "server-c": "bypassed",
        "server-a": "active",
        "server-b": "active",
      },
      activeEvents: [],
      logLine:
        "Server C removed from rotation. Server A/B: CPU ~72%, latency 240ms",
      metrics: { throughput: 375, queueLength: 30, errors: 0, latencyMs: 240 },
      highlightConceptId: "loadBalancer",
    },
    3,
  ),
];

export const chapter4Scenario: SimulationScenario = {
  id: "chapter4-scaling",
  title: "More users arrive",
  components,
  edges,
  parameters: [
    {
      id: "traffic",
      label: "Traffic",
      kind: "slider",
      defaultValue: "high",
      options: [
        { value: "low", label: "Light" },
        { value: "high", label: "Heavy" },
      ],
    },
    {
      id: "servers",
      label: "Servers",
      kind: "toggle",
      defaultValue: "multiple",
      options: [
        { value: "one", label: "One server" },
        { value: "multiple", label: "Load balanced (3)" },
      ],
    },
  ],
  defaultVariantKey: "high|multiple",
  variants: {
    "low|one": {
      id: "low|one",
      label: "Light traffic, one server",
      description: "Comfortable — nothing to fix yet.",
      steps: lowOne,
    },
    "high|one": {
      id: "high|one",
      label: "Heavy traffic, one server",
      description:
        "The single server becomes an overloaded bottleneck and a single point of failure.",
      steps: highOne,
    },
    "low|multiple": {
      id: "low|multiple",
      label: "Light traffic, load balanced",
      description:
        "More capacity than needed right now, but correctly distributed.",
      steps: lowMultiple,
    },
    "high|multiple": {
      id: "high|multiple",
      label: "Heavy traffic, load balanced",
      description:
        "Load is shared, and a health check removes a failing instance automatically.",
      steps: highMultiple,
    },
  },
};
