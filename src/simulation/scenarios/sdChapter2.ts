import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "API caller",
    position: { x: 20, y: 160 },
    conceptId: "api",
  },
  {
    id: "limiter",
    kind: "rateLimiter",
    label: "Rate limiter",
    position: { x: 320, y: 160 },
    conceptId: "rateLimiting",
  },
  {
    id: "backend",
    kind: "server",
    label: "Backend",
    position: { x: 620, y: 160 },
    conceptId: "backend",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-limiter", from: "client", to: "limiter", label: "request" },
  { id: "limiter-backend", from: "limiter", to: "backend", label: "forwarded" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const underLimit: SimulationStep[] = [
  s(
    {
      narration:
        "The caller is well within its allowed rate (60 of 100 requests used this minute).",
      componentStates: { client: "active", limiter: "success" },
      activeEvents: [
        {
          id: "e1",
          label: "request (allowed)",
          kind: "http-request",
          edgeId: "client-limiter",
          detail: { tokensRemaining: 40 },
        },
      ],
      logLine: "Rate limiter: 60/100 used this minute — allowed",
      metrics: { tokensRemaining: 40 },
    },
    0,
  ),
  s(
    {
      narration: "The request is forwarded to the backend normally.",
      componentStates: { backend: "success", limiter: "success" },
      activeEvents: [
        {
          id: "e2",
          label: "forwarded",
          kind: "http-request",
          edgeId: "limiter-backend",
          detail: {},
        },
      ],
      logLine: "Forwarded to backend. 200 OK.",
    },
    1,
  ),
];

const overLimit: SimulationStep[] = [
  s(
    {
      narration:
        "The caller has already used all 100 of its allowed requests this minute.",
      componentStates: { client: "active", limiter: "warning" },
      activeEvents: [
        {
          id: "e1o",
          label: "request (over limit)",
          kind: "http-request",
          edgeId: "client-limiter",
          detail: { tokensRemaining: 0 },
        },
      ],
      logLine: "Rate limiter: 100/100 used this minute — over limit",
      metrics: { tokensRemaining: 0 },
      highlightConceptId: "rateLimiting",
    },
    0,
  ),
  s(
    {
      narration:
        "The rate limiter rejects the request before it ever reaches the backend — the backend does zero work for this request.",
      componentStates: { limiter: "failed", backend: "bypassed" },
      activeEvents: [],
      logLine: "429 Too Many Requests, Retry-After: 14",
      metrics: { latencyMs: 3 },
    },
    1,
  ),
];

const abusiveClient: SimulationStep[] = [
  s(
    {
      narration:
        "One caller sends a burst of 500 requests in a few seconds — far beyond any reasonable single-user rate.",
      componentStates: { client: "warning" },
      activeEvents: [],
      logLine: "Burst detected: 500 requests in 3 seconds from one caller",
    },
    0,
  ),
  s(
    {
      narration:
        "The rate limiter absorbs the abuse at the edge: it rejects almost all of the burst before it can reach the backend or affect other users.",
      componentStates: { limiter: "warning", backend: "success" },
      activeEvents: [
        {
          id: "e1a",
          label: "mostly rejected",
          kind: "http-request",
          edgeId: "client-limiter",
          detail: {},
        },
      ],
      logLine:
        "497 of 500 requests rejected (429); 3 within the allowed rate reached the backend",
      highlightConceptId: "rateLimiting",
    },
    1,
  ),
  s(
    {
      narration:
        "Other callers are unaffected — their own rate limits are tracked independently.",
      componentStates: { backend: "success" },
      activeEvents: [],
      logLine: "Other callers: normal traffic, unaffected",
    },
    2,
  ),
];

export const sdChapter2Scenario: SimulationScenario = {
  id: "sd-chapter2-rate-limiting",
  title: "Protecting the backend with a rate limiter",
  components,
  edges,
  parameters: [
    {
      id: "traffic",
      label: "Scenario",
      kind: "select",
      defaultValue: "underLimit",
      options: [
        { value: "underLimit", label: "Normal usage" },
        { value: "overLimit", label: "One caller exceeds the limit" },
        { value: "abusiveClient", label: "A burst / abusive client" },
      ],
    },
  ],
  defaultVariantKey: "underLimit",
  variants: {
    underLimit: {
      id: "underLimit",
      label: "Under limit",
      description: "Requests are comfortably within the allowed rate.",
      steps: underLimit,
    },
    overLimit: {
      id: "overLimit",
      label: "Over limit",
      description:
        "A caller exceeds their allowed rate and gets rejected before the backend.",
      steps: overLimit,
    },
    abusiveClient: {
      id: "abusiveClient",
      label: "Abusive burst",
      description:
        "A burst of requests is absorbed at the edge, protecting the backend and other users.",
      steps: abusiveClient,
    },
  },
};
