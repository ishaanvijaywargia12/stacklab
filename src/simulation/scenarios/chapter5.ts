import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Browser",
    position: { x: 40, y: 160 },
    conceptId: "clientServer",
  },
  {
    id: "cache",
    kind: "cache",
    label: "Cache",
    position: { x: 360, y: 160 },
    conceptId: "cache",
  },
  {
    id: "database",
    kind: "database",
    label: "Database",
    position: { x: 680, y: 160 },
    conceptId: "database",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-cache", from: "client", to: "cache", label: "GET note:42" },
  {
    id: "cache-database",
    from: "cache",
    to: "database",
    label: "query on miss",
  },
  { id: "database-cache", from: "database", to: "cache", label: "row" },
  { id: "cache-client", from: "cache", to: "client", label: "response" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const miss: SimulationStep[] = [
  s(
    {
      narration: "A request comes in for note #42.",
      componentStates: { client: "active" },
      activeEvents: [],
      logLine: "GET note:42",
    },
    0,
  ),
  s(
    {
      narration:
        "The cache is checked first — it doesn't have this key yet. This is a cache miss.",
      componentStates: { cache: "warning" },
      activeEvents: [
        {
          id: "e1",
          label: "GET note:42",
          kind: "cache-lookup",
          edgeId: "client-cache",
          detail: { key: "note:42" },
        },
      ],
      logLine: "Cache MISS: note:42",
      highlightConceptId: "cacheMiss",
    },
    1,
  ),
  s(
    {
      narration: "The database is queried for the real data.",
      componentStates: { database: "waiting" },
      activeEvents: [
        {
          id: "e2",
          label: "SELECT note 42",
          kind: "db-query",
          edgeId: "cache-database",
          detail: {},
        },
      ],
      logLine: "SELECT * FROM notes WHERE id = 42",
      metrics: { latencyMs: 45 },
    },
    2,
  ),
  s(
    {
      narration: "The database returns the row.",
      componentStates: { database: "success" },
      activeEvents: [
        {
          id: "e3",
          label: "row",
          kind: "db-query",
          edgeId: "database-cache",
          detail: {},
        },
      ],
      logLine: "Row returned in 45ms",
    },
    3,
  ),
  s(
    {
      narration:
        "The cache stores this result under key note:42 for next time, then responds.",
      componentStates: { cache: "success" },
      activeEvents: [
        {
          id: "e4",
          label: "200 OK (from DB)",
          kind: "http-response",
          edgeId: "cache-client",
          detail: {},
        },
      ],
      logLine: "Cache updated: note:42 (TTL 60s). Response sent.",
      highlightConceptId: "cache",
    },
    4,
  ),
];

const hit: SimulationStep[] = [
  s(
    {
      narration:
        "A request comes in again for note #42, shortly after the last one.",
      componentStates: { client: "active" },
      activeEvents: [],
      logLine: "GET note:42",
    },
    0,
  ),
  s(
    {
      narration:
        "The cache already has this key. This is a cache hit — the database is never touched.",
      componentStates: { cache: "success" },
      activeEvents: [
        {
          id: "e1h",
          label: "GET note:42 (hit)",
          kind: "cache-lookup",
          edgeId: "client-cache",
          detail: { key: "note:42" },
        },
      ],
      logLine: "Cache HIT: note:42",
      metrics: { latencyMs: 2 },
      highlightConceptId: "cacheHit",
    },
    1,
  ),
  s(
    {
      narration:
        "The response returns almost instantly, and the database saw zero load for this request.",
      componentStates: { cache: "success", client: "success" },
      activeEvents: [
        {
          id: "e2h",
          label: "200 OK (from cache)",
          kind: "http-response",
          edgeId: "cache-client",
          detail: {},
        },
      ],
      logLine: "Response sent in 2ms (vs. 45ms on a miss)",
    },
    2,
  ),
];

const stale: SimulationStep[] = [
  s(
    {
      narration: "Note #42 is cached from an earlier read.",
      componentStates: { cache: "success" },
      activeEvents: [],
      logLine: 'Cache: note:42 = "Groceries" (cached 20s ago, TTL 60s)',
    },
    0,
  ),
  s(
    {
      narration:
        'The user edits note #42\'s title to "Groceries & pharmacy" — the database is updated, but nothing tells the cache.',
      componentStates: { database: "active" },
      activeEvents: [
        {
          id: "e1s",
          label: "UPDATE notes",
          kind: "db-query",
          edgeId: "cache-database",
          detail: { title: "Groceries & pharmacy" },
        },
      ],
      logLine: "UPDATE notes SET title = 'Groceries & pharmacy' WHERE id = 42",
    },
    1,
  ),
  s(
    {
      narration:
        "A request for note #42 arrives. The cache still has the old value and hasn't expired yet, so it's served — incorrectly.",
      componentStates: { cache: "warning" },
      activeEvents: [
        {
          id: "e2s",
          label: "GET note:42 (stale)",
          kind: "cache-lookup",
          edgeId: "client-cache",
          detail: {},
        },
      ],
      logLine:
        'Cache HIT: note:42 = "Groceries" ← stale! Real value is now "Groceries & pharmacy"',
      highlightConceptId: "staleData",
    },
    2,
  ),
];

export const chapter5Scenario: SimulationScenario = {
  id: "chapter5-caching",
  title: "Caching note reads",
  components,
  edges,
  parameters: [
    {
      id: "pattern",
      label: "Scenario",
      kind: "select",
      defaultValue: "miss",
      options: [
        { value: "miss", label: "First request (miss)" },
        { value: "hit", label: "Repeated request (hit)" },
        { value: "stale", label: "Updated after caching (stale)" },
      ],
    },
  ],
  defaultVariantKey: "miss",
  variants: {
    miss: {
      id: "miss",
      label: "Cache miss",
      description:
        "The first request for a key always misses and falls through to the database.",
      steps: miss,
    },
    hit: {
      id: "hit",
      label: "Cache hit",
      description:
        "A repeated request is served from the cache, skipping the database.",
      steps: hit,
    },
    stale: {
      id: "stale",
      label: "Stale read",
      description:
        "The underlying data changed, but the cache doesn't know yet.",
      steps: stale,
    },
  },
};
