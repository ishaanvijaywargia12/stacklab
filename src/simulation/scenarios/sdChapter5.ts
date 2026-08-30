import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "User",
    position: { x: 20, y: 200 },
    conceptId: "clientServer",
  },
  {
    id: "cdn",
    kind: "cdn",
    label: "CDN edge",
    position: { x: 260, y: 60 },
    conceptId: "cdn",
  },
  {
    id: "lb",
    kind: "loadBalancer",
    label: "Load balancer",
    position: { x: 260, y: 340 },
    conceptId: "loadBalancer",
  },
  {
    id: "server",
    kind: "server",
    label: "Redirect server",
    position: { x: 500, y: 340 },
    conceptId: "backend",
  },
  {
    id: "cache",
    kind: "cache",
    label: "Cache",
    position: { x: 740, y: 220 },
    conceptId: "cache",
  },
  {
    id: "database",
    kind: "database",
    label: "Sharded DB",
    position: { x: 740, y: 420 },
    conceptId: "sharding",
  },
  {
    id: "queue",
    kind: "queue",
    label: "Analytics queue",
    position: { x: 500, y: 480 },
    conceptId: "messageQueue",
  },
  {
    id: "worker",
    kind: "worker",
    label: "Analytics worker",
    position: { x: 740, y: 560 },
    conceptId: "worker",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-cdn", from: "client", to: "cdn", label: "GET /abc123" },
  { id: "client-lb", from: "client", to: "lb", label: "GET /abc123" },
  { id: "lb-server", from: "lb", to: "server", label: "" },
  { id: "server-cache", from: "server", to: "cache", label: "lookup" },
  { id: "cache-database", from: "cache", to: "database", label: "on miss" },
  { id: "server-queue", from: "server", to: "queue", label: "log click" },
  { id: "queue-worker", from: "queue", to: "worker", label: "" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const naive: SimulationStep[] = [
  s(
    {
      narration:
        "A naive design: every redirect request goes straight to a single server, which queries the database directly, and also writes an analytics row inline before responding.",
      componentStates: { client: "active", lb: "bypassed", cdn: "bypassed" },
      activeEvents: [
        {
          id: "e1",
          label: "GET /abc123",
          kind: "http-request",
          edgeId: "client-lb",
          detail: {},
        },
      ],
      logLine: "Request → single server (no LB, no CDN, no cache)",
    },
    0,
  ),
  s(
    {
      narration:
        "The server queries the database on every single request — even for the same, extremely popular short link requested a million times a day.",
      componentStates: {
        server: "waiting",
        database: "waiting",
        cache: "bypassed",
      },
      activeEvents: [
        {
          id: "e2",
          label: "SELECT destination",
          kind: "db-query",
          edgeId: "cache-database",
          detail: {},
        },
      ],
      logLine: "Direct DB query on every request",
      metrics: { latencyMs: 85 },
    },
    1,
  ),
  s(
    {
      narration:
        "The analytics write happens inline, adding to the user-facing latency, and this one server is a single point of failure for the entire service.",
      componentStates: { server: "warning" },
      activeEvents: [],
      logLine:
        "Inline analytics write adds latency; single server = single point of failure",
      metrics: { latencyMs: 140 },
      highlightConceptId: "singlePointOfFailure",
    },
    2,
  ),
];

const designed: SimulationStep[] = [
  s(
    {
      narration:
        "A popular short link's redirect is already cached at a nearby CDN edge — most requests never reach the origin at all.",
      componentStates: { client: "active", cdn: "success" },
      activeEvents: [
        {
          id: "e1d",
          label: "GET /abc123 (cache hit)",
          kind: "http-request",
          edgeId: "client-cdn",
          detail: {},
        },
      ],
      logLine: "CDN edge: cache hit — served without reaching origin",
      metrics: { latencyMs: 15 },
      highlightConceptId: "cdn",
    },
    0,
  ),
  s(
    {
      narration:
        "A less popular (or brand-new) link isn't cached at the edge, so the request reaches the load balancer, which routes it to a healthy server.",
      componentStates: { lb: "success", server: "waiting" },
      activeEvents: [
        {
          id: "e2d",
          label: "GET /xyz999",
          kind: "http-request",
          edgeId: "client-lb",
          detail: {},
        },
      ],
      logLine: "CDN miss → load balancer → server",
    },
    1,
  ),
  s(
    {
      narration:
        "The server checks the cache first — a hot key like this is almost always found there, skipping the database entirely.",
      componentStates: { server: "success", cache: "success" },
      activeEvents: [
        {
          id: "e3d",
          label: "lookup (hit)",
          kind: "cache-lookup",
          edgeId: "server-cache",
          detail: {},
        },
      ],
      logLine: "Cache hit — database not touched",
      metrics: { latencyMs: 22 },
      highlightConceptId: "cache",
    },
    2,
  ),
  s(
    {
      narration:
        "The click is logged asynchronously through a queue, so recording analytics never adds latency to the user's redirect.",
      componentStates: { queue: "success", worker: "success" },
      activeEvents: [
        {
          id: "e4d",
          label: "log click",
          kind: "queue-message",
          edgeId: "server-queue",
          detail: {},
        },
      ],
      logLine: "Analytics event queued; user already redirected",
      highlightConceptId: "messageQueue",
    },
    3,
  ),
  s(
    {
      narration:
        "Because the underlying data is sharded, both the cold-cache and hot-cache paths scale horizontally as traffic grows — no single machine holds all the data or all the load.",
      componentStates: { database: "success" },
      activeEvents: [],
      logLine:
        "Database sharded across multiple instances; no single point of failure",
      highlightConceptId: "sharding",
    },
    4,
  ),
];

export const sdChapter5Scenario: SimulationScenario = {
  id: "sd-chapter5-url-shortener",
  title: "Designing a URL shortener end to end",
  components,
  edges,
  parameters: [
    {
      id: "design",
      label: "Design",
      kind: "toggle",
      defaultValue: "designed",
      options: [
        { value: "naive", label: "Naive (single server, no cache)" },
        { value: "designed", label: "CDN + cache + sharding + queue" },
      ],
    },
  ],
  defaultVariantKey: "designed",
  variants: {
    naive: {
      id: "naive",
      label: "Naive design",
      description: "Every request hits one server and the database directly.",
      steps: naive,
    },
    designed: {
      id: "designed",
      label: "Designed for scale",
      description:
        "CDN caching, a cache in front of a sharded database, and async analytics.",
      steps: designed,
    },
  },
};
