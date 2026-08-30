import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Users",
    position: { x: 20, y: 200 },
    conceptId: "clientServer",
  },
  {
    id: "lb",
    kind: "loadBalancer",
    label: "Load balancer",
    position: { x: 240, y: 200 },
    conceptId: "loadBalancer",
  },
  {
    id: "server",
    kind: "server",
    label: "Server",
    position: { x: 460, y: 80 },
    conceptId: "backend",
  },
  {
    id: "cache",
    kind: "cache",
    label: "Cache",
    position: { x: 680, y: 20 },
    conceptId: "cache",
  },
  {
    id: "database",
    kind: "database",
    label: "Database",
    position: { x: 680, y: 140 },
    conceptId: "database",
  },
  {
    id: "worker",
    kind: "worker",
    label: "Queue worker",
    position: { x: 460, y: 320 },
    conceptId: "worker",
  },
  {
    id: "cdn",
    kind: "cdn",
    label: "CDN / origin",
    position: { x: 680, y: 320 },
    conceptId: "cdn",
  },
  {
    id: "monitoring",
    kind: "monitoring",
    label: "Monitoring",
    position: { x: 900, y: 200 },
    conceptId: "metrics",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-lb", from: "client", to: "lb", label: "" },
  { id: "lb-server", from: "lb", to: "server", label: "" },
  { id: "server-cache", from: "server", to: "cache", label: "" },
  { id: "server-database", from: "server", to: "database", label: "" },
  { id: "server-worker", from: "server", to: "worker", label: "" },
  { id: "worker-cdn", from: "worker", to: "cdn", label: "" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

function baseline(): SimulationStep {
  return s(
    {
      narration:
        "Everything is healthy: requests flow through the load balancer, server, cache, database, and queue worker normally.",
      componentStates: {
        client: "success",
        lb: "success",
        server: "success",
        cache: "success",
        database: "success",
        worker: "success",
        cdn: "success",
        monitoring: "success",
      },
      activeEvents: [],
      logLine: "All systems nominal",
    },
    0,
  );
}

const none: SimulationStep[] = [baseline()];

const serverDown: SimulationStep[] = [
  baseline(),
  s(
    {
      narration: "The server crashes.",
      componentStates: { server: "failed" },
      activeEvents: [],
      logLine: "Server: process terminated unexpectedly",
    },
    1,
  ),
  s(
    {
      narration:
        "Affected: any user whose request the load balancer would have sent here. Unaffected: none of this app's users, if there are healthy peer servers — but in a single-server setup, everyone is affected.",
      componentStates: { lb: "warning" },
      activeEvents: [],
      logLine: "Load balancer: increasing error rate from this backend",
      highlightConceptId: "healthCheck",
    },
    2,
  ),
  s(
    {
      narration:
        "Monitoring fires an alert on error rate; the health check removes the server from rotation and (if configured) it's automatically restarted or replaced.",
      componentStates: { monitoring: "warning", server: "recovering" },
      activeEvents: [],
      logLine:
        "Alert: error rate > 5% for 2 minutes. Health check failing → removed from rotation.",
      highlightConceptId: "alerts",
    },
    3,
  ),
];

const cacheDown: SimulationStep[] = [
  baseline(),
  s(
    {
      narration: "The cache becomes unreachable.",
      componentStates: { cache: "failed" },
      activeEvents: [],
      logLine: "Cache: connection refused",
    },
    1,
  ),
  s(
    {
      narration:
        "Affected: nobody loses data — the cache never held the only copy of anything. Unaffected: correctness of responses. What does change: every request that used to be a fast cache hit now falls through to the database.",
      componentStates: { database: "warning" },
      activeEvents: [],
      logLine: "Database load rising: cache misses now hitting the DB directly",
      highlightConceptId: "cacheNotReplaceDb",
    },
    2,
  ),
  s(
    {
      narration:
        "Monitoring shows rising database latency and load, not an outage — a well-behaved app degrades (slower, but correct) rather than failing outright.",
      componentStates: { monitoring: "warning", server: "warning" },
      activeEvents: [],
      logLine: "Metrics: p99 latency up 4x, no errors — degraded, not down",
      highlightConceptId: "metrics",
    },
    3,
  ),
];

const databaseDown: SimulationStep[] = [
  baseline(),
  s(
    {
      narration: "The primary database becomes unreachable.",
      componentStates: { database: "failed" },
      activeEvents: [],
      logLine: "Database: connection timeout",
    },
    1,
  ),
  s(
    {
      narration:
        "Affected: every write (new/edited notes), and any read not already cached. Unaffected: reads that are still served from a warm cache, temporarily. No data already committed is lost — but nothing new can be saved.",
      componentStates: { server: "warning", cache: "warning" },
      activeEvents: [],
      logLine: "Writes failing: 500 Internal Server Error on note creation",
      highlightConceptId: "failover",
    },
    2,
  ),
  s(
    {
      narration:
        "If a replica exists, failover promotes it to primary; if not, this is a genuine outage for writes until the database recovers.",
      componentStates: { database: "recovering", monitoring: "warning" },
      activeEvents: [],
      logLine: "Alert: database unreachable. Failover to replica initiated.",
      highlightConceptId: "replication",
    },
    3,
  ),
];

const workerDown: SimulationStep[] = [
  baseline(),
  s(
    {
      narration: "The queue worker crashes.",
      componentStates: { worker: "failed" },
      activeEvents: [],
      logLine: "Worker: process terminated",
    },
    1,
  ),
  s(
    {
      narration:
        "Affected: background work (like sending emails) — it stops being processed. Unaffected: the main app keeps working fine; users can still read and write notes normally. No data is lost — messages simply wait in the queue.",
      componentStates: { server: "success" },
      activeEvents: [],
      logLine: "Queue depth growing; messages waiting, not lost",
      highlightConceptId: "messageQueue",
    },
    2,
  ),
  s(
    {
      narration:
        "Monitoring alerts on growing queue depth (a leading indicator) even before any user notices — the fix is restarting or scaling workers.",
      componentStates: { monitoring: "warning", worker: "recovering" },
      activeEvents: [],
      logLine: "Alert: queue depth > 1000 and rising",
      highlightConceptId: "alerts",
    },
    3,
  ),
];

const cdnOriginDown: SimulationStep[] = [
  baseline(),
  s(
    {
      narration: "The CDN's origin (object storage) becomes unreachable.",
      componentStates: { cdn: "warning" },
      activeEvents: [],
      logLine: "Origin fetch failing",
    },
    1,
  ),
  s(
    {
      narration:
        "Affected: only brand-new images the CDN hasn't cached yet. Unaffected: already-cached images keep being served from edge locations with zero disruption.",
      componentStates: { cdn: "warning" },
      activeEvents: [],
      logLine: "Cached images: unaffected. Uncached images: failing.",
      highlightConceptId: "origin",
    },
    2,
  ),
  s(
    {
      narration:
        "This is a good example of a system that is application-healthy overall but partially degraded — the signal to watch is origin-fetch error rate, not overall uptime.",
      componentStates: { monitoring: "warning" },
      activeEvents: [],
      logLine:
        "Metrics: origin fetch error rate elevated; edge hit ratio unaffected",
      highlightConceptId: "traces",
    },
    3,
  ),
];

const networkDown: SimulationStep[] = [
  baseline(),
  s(
    {
      narration:
        "The network path between users and the load balancer degrades badly (packet loss, not a clean failure).",
      componentStates: { lb: "warning" },
      activeEvents: [],
      logLine: "Elevated packet loss between users and the edge",
    },
    1,
  ),
  s(
    {
      narration:
        "Affected: users on the affected network path see timeouts and retries. Unaffected: the backend itself is healthy and would answer fine if the requests arrived. This is the hardest case to diagnose from the server side alone.",
      componentStates: { client: "warning" },
      activeEvents: [],
      logLine: "Client-side timeouts rising; server-side metrics look normal",
      highlightConceptId: "timeout",
    },
    2,
  ),
  s(
    {
      narration:
        "Server-side monitoring alone won't show this clearly — real-user monitoring or synthetic checks from multiple regions are what actually reveal a network-path problem.",
      componentStates: { monitoring: "warning" },
      activeEvents: [],
      logLine:
        "Synthetic check from affected region failing; server health checks passing",
      highlightConceptId: "traces",
    },
    3,
  ),
];

export const chapter8Scenario: SimulationScenario = {
  id: "chapter8-failure-lab",
  title: "Failure laboratory",
  components,
  edges,
  parameters: [
    {
      id: "broken",
      label: "Break something",
      kind: "select",
      defaultValue: "none",
      options: [
        { value: "none", label: "Nothing (healthy)" },
        { value: "server", label: "Server" },
        { value: "cache", label: "Cache" },
        { value: "database", label: "Database" },
        { value: "worker", label: "Queue worker" },
        { value: "cdn", label: "CDN origin" },
        { value: "network", label: "Network connection" },
      ],
    },
  ],
  defaultVariantKey: "none",
  variants: {
    none: {
      id: "none",
      label: "Healthy",
      description: "Nothing is broken.",
      steps: none,
    },
    server: {
      id: "server",
      label: "Server down",
      description: "The application server crashes.",
      steps: serverDown,
    },
    cache: {
      id: "cache",
      label: "Cache down",
      description: "The cache becomes unreachable.",
      steps: cacheDown,
    },
    database: {
      id: "database",
      label: "Database down",
      description: "The primary database becomes unreachable.",
      steps: databaseDown,
    },
    worker: {
      id: "worker",
      label: "Queue worker down",
      description: "The background worker crashes.",
      steps: workerDown,
    },
    cdn: {
      id: "cdn",
      label: "CDN origin down",
      description: "The CDN's origin becomes unreachable.",
      steps: cdnOriginDown,
    },
    network: {
      id: "network",
      label: "Network degraded",
      description: "The network path to users degrades.",
      steps: networkDown,
    },
  },
};
