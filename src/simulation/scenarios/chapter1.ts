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
    id: "dns",
    kind: "dns",
    label: "DNS resolver",
    position: { x: 340, y: 40 },
    conceptId: "dns",
  },
  {
    id: "server",
    kind: "server",
    label: "Server",
    position: { x: 640, y: 160 },
    conceptId: "clientServer",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-dns", from: "client", to: "dns", label: "DNS query" },
  { id: "dns-client", from: "dns", to: "client", label: "DNS answer" },
  { id: "client-server", from: "client", to: "server", label: "HTTP request" },
  { id: "server-client", from: "server", to: "client", label: "HTTP response" },
];

function step(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const normalSteps: SimulationStep[] = [
  step(
    {
      narration: "The browser parses the URL: scheme, host, path.",
      componentStates: { client: "active" },
      activeEvents: [],
      logLine: "Parsed URL notes.example.com/notes",
    },
    0,
  ),
  step(
    {
      narration:
        "The browser asks DNS to resolve notes.example.com to an IP address.",
      componentStates: { client: "waiting", dns: "waiting" },
      activeEvents: [
        {
          id: "e1",
          label: "DNS query",
          kind: "dns",
          edgeId: "client-dns",
          detail: { query: "notes.example.com", type: "A" },
        },
      ],
      logLine: "DNS query: notes.example.com (A record)",
      highlightConceptId: "dns",
    },
    1,
  ),
  step(
    {
      narration: "DNS answers with the server's IP address.",
      componentStates: { dns: "success" },
      activeEvents: [
        {
          id: "e2",
          label: "DNS answer",
          kind: "dns",
          edgeId: "dns-client",
          detail: { answer: "203.0.113.42", ttl: 300 },
        },
      ],
      logLine: "DNS answer: 203.0.113.42 (TTL 300s)",
    },
    2,
  ),
  step(
    {
      narration:
        "The browser opens a TCP connection and sends an HTTP GET request to the server.",
      componentStates: { client: "active", server: "waiting" },
      activeEvents: [
        {
          id: "e3",
          label: "HTTP GET /notes",
          kind: "http-request",
          edgeId: "client-server",
          detail: { method: "GET", path: "/notes", port: 443 },
        },
      ],
      logLine: "GET /notes HTTP/1.1 → 203.0.113.42:443",
      highlightConceptId: "request",
    },
    3,
  ),
  step(
    {
      narration: "The server processes the request and sends back a response.",
      componentStates: { server: "success", client: "success" },
      activeEvents: [
        {
          id: "e4",
          label: "200 OK",
          kind: "http-response",
          edgeId: "server-client",
          detail: { status: 200, contentType: "text/html" },
        },
      ],
      logLine: "HTTP/1.1 200 OK (14 KB, 62ms)",
      metrics: { latencyMs: 62 },
      highlightConceptId: "statusCodes",
    },
    4,
  ),
  step(
    {
      narration: "The browser renders the page.",
      componentStates: { client: "success" },
      activeEvents: [],
      logLine: "Page rendered",
    },
    5,
  ),
];

const dnsFailureSteps: SimulationStep[] = [
  normalSteps[0],
  normalSteps[1],
  step(
    {
      narration:
        "No DNS server can find a record for this domain. The browser gives up before ever contacting a server.",
      componentStates: { dns: "failed" },
      activeEvents: [],
      logLine: "DNS_PROBE_FINISHED_NXDOMAIN: no record for notes.example.com",
      metrics: { latencyMs: 8 },
    },
    2,
  ),
];

const serverUnavailableSteps: SimulationStep[] = [
  normalSteps[0],
  normalSteps[1],
  normalSteps[2],
  step(
    {
      narration:
        "DNS resolved fine, but nothing is listening on the server at that address. The connection is refused.",
      componentStates: { client: "active", server: "failed" },
      activeEvents: [
        {
          id: "e3f",
          label: "Connection attempt",
          kind: "tcp",
          edgeId: "client-server",
          detail: { method: "GET", path: "/notes" },
        },
      ],
      logLine: "connect ECONNREFUSED 203.0.113.42:443",
      metrics: { latencyMs: 40 },
    },
    3,
  ),
];

const wrongPortSteps: SimulationStep[] = [
  normalSteps[0],
  normalSteps[1],
  normalSteps[2],
  step(
    {
      narration:
        "The URL specified the wrong port. Something else (or nothing) is listening there, so the connection fails immediately.",
      componentStates: { client: "active", server: "failed" },
      activeEvents: [
        {
          id: "e3p",
          label: "Connection attempt",
          kind: "tcp",
          edgeId: "client-server",
          detail: { port: 8080 },
        },
      ],
      logLine: "connect ECONNREFUSED 203.0.113.42:8080",
      metrics: { latencyMs: 35 },
    },
    3,
  ),
];

const notFoundSteps: SimulationStep[] = [
  normalSteps[0],
  normalSteps[1],
  normalSteps[2],
  normalSteps[3],
  step(
    {
      narration:
        "The server is reachable and answers, but there's nothing at this specific path — it returns 404.",
      componentStates: { server: "warning", client: "warning" },
      activeEvents: [
        {
          id: "e4nf",
          label: "404 Not Found",
          kind: "http-response",
          edgeId: "server-client",
          detail: { status: 404 },
        },
      ],
      logLine: "HTTP/1.1 404 Not Found (0.3 KB, 44ms)",
      metrics: { latencyMs: 44 },
      highlightConceptId: "statusCodes",
    },
    4,
  ),
];

const slowConnectionSteps: SimulationStep[] = [
  normalSteps[0],
  normalSteps[1],
  normalSteps[2],
  step(
    {
      narration:
        "The request is sent, but the network path to this server is unusually slow — the browser waits noticeably before anything comes back.",
      componentStates: { client: "waiting", server: "waiting" },
      activeEvents: [
        {
          id: "e3s",
          label: "HTTP GET /notes (slow)",
          kind: "http-request",
          edgeId: "client-server",
          detail: { method: "GET", path: "/notes" },
        },
      ],
      logLine: "GET /notes HTTP/1.1 → 203.0.113.42:443 (waiting…)",
      highlightConceptId: "latency",
    },
    3,
  ),
  step(
    {
      narration:
        "The response eventually arrives, but the total latency is high enough that a user would feel it.",
      componentStates: { server: "success", client: "success" },
      activeEvents: [
        {
          id: "e4s",
          label: "200 OK (slow)",
          kind: "http-response",
          edgeId: "server-client",
          detail: { status: 200 },
        },
      ],
      logLine: "HTTP/1.1 200 OK (14 KB, 2400ms)",
      metrics: { latencyMs: 2400 },
      highlightConceptId: "latency",
    },
    4,
  ),
];

export const chapter1Scenario: SimulationScenario = {
  id: "chapter1-url-to-response",
  title: "From URL to response",
  components,
  edges,
  parameters: [
    {
      id: "condition",
      label: "What happens?",
      kind: "select",
      defaultValue: "normal",
      options: [
        { value: "normal", label: "Everything works" },
        { value: "dnsFailure", label: "DNS cannot resolve the domain" },
        { value: "serverUnavailable", label: "The server is unavailable" },
        { value: "wrongPort", label: "The URL uses the wrong port" },
        { value: "notFound", label: "The server returns 404" },
        { value: "slowConnection", label: "The connection is slow" },
      ],
    },
  ],
  defaultVariantKey: "normal",
  variants: {
    normal: {
      id: "normal",
      label: "Everything works",
      description: "A normal successful request from URL to rendered response.",
      steps: normalSteps,
    },
    dnsFailure: {
      id: "dnsFailure",
      label: "DNS cannot resolve",
      description: "The domain has no DNS record.",
      steps: dnsFailureSteps,
    },
    serverUnavailable: {
      id: "serverUnavailable",
      label: "Server unavailable",
      description: "DNS resolves, but nothing answers at that address.",
      steps: serverUnavailableSteps,
    },
    wrongPort: {
      id: "wrongPort",
      label: "Wrong port",
      description: "The URL points at a port nothing is listening on.",
      steps: wrongPortSteps,
    },
    notFound: {
      id: "notFound",
      label: "Server returns 404",
      description: "The server is reachable but has nothing at this path.",
      steps: notFoundSteps,
    },
    slowConnection: {
      id: "slowConnection",
      label: "Slow connection",
      description: "The request succeeds, but only after a long delay.",
      steps: slowConnectionSteps,
    },
  },
};
