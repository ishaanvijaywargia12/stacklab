import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "User",
    position: { x: 20, y: 180 },
    conceptId: "clientServer",
  },
  {
    id: "backend",
    kind: "server",
    label: "Backend",
    position: { x: 280, y: 180 },
    conceptId: "backend",
  },
  {
    id: "queue",
    kind: "queue",
    label: "Queue",
    position: { x: 540, y: 80 },
    conceptId: "messageQueue",
  },
  {
    id: "worker",
    kind: "worker",
    label: "Worker",
    position: { x: 780, y: 80 },
    conceptId: "worker",
  },
  {
    id: "email",
    kind: "externalProvider",
    label: "Email provider",
    position: { x: 540, y: 280 },
    conceptId: "worker",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-backend", from: "client", to: "backend", label: "share note" },
  {
    id: "backend-email-direct",
    from: "backend",
    to: "email",
    label: "send email (inline)",
  },
  { id: "backend-queue", from: "backend", to: "queue", label: "enqueue" },
  { id: "queue-worker", from: "queue", to: "worker", label: "deliver" },
  { id: "worker-email", from: "worker", to: "email", label: "send email" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const inline: SimulationStep[] = [
  s(
    {
      narration: "A user shares a note, which should notify someone by email.",
      componentStates: { client: "active", backend: "waiting" },
      activeEvents: [],
      logLine: "POST /notes/42/share",
    },
    0,
  ),
  s(
    {
      narration:
        "The backend sends the email itself, inline, as part of handling the request.",
      componentStates: { backend: "waiting", email: "waiting" },
      activeEvents: [
        {
          id: "e1",
          label: "send email",
          kind: "http-request",
          edgeId: "backend-email-direct",
          detail: {},
        },
      ],
      logLine: "Sending email inline… waiting on email provider",
    },
    1,
  ),
  s(
    {
      narration:
        "The email provider takes a noticeable moment to respond, and the user's request is stuck waiting the whole time.",
      componentStates: { email: "success" },
      activeEvents: [],
      logLine: "Email sent (took 1400ms)",
      metrics: { latencyMs: 1400 },
      highlightConceptId: "syncVsAsync",
    },
    2,
  ),
  s(
    {
      narration:
        "Only now does the share request finally complete — the user waited on an email send they don't even see.",
      componentStates: { backend: "success", client: "success" },
      activeEvents: [],
      logLine: "Response returned after 1400ms total",
    },
    3,
  ),
];

const queued: SimulationStep[] = [
  s(
    {
      narration:
        "The same share action happens, but this time email sending is queued instead of inline.",
      componentStates: { client: "active", backend: "active" },
      activeEvents: [],
      logLine: "POST /notes/42/share",
    },
    0,
  ),
  s(
    {
      narration:
        'The backend drops a "send email" message onto a queue and immediately responds — it doesn\'t wait for the email at all.',
      componentStates: {
        backend: "success",
        client: "success",
        queue: "success",
      },
      activeEvents: [
        {
          id: "e1q",
          label: "enqueue: send email",
          kind: "queue-message",
          edgeId: "backend-queue",
          detail: {},
        },
      ],
      logLine: "Message queued. Response returned in 12ms.",
      metrics: { latencyMs: 12 },
      highlightConceptId: "messageQueue",
    },
    1,
  ),
  s(
    {
      narration: "Independently, a worker picks the message off the queue.",
      componentStates: { worker: "waiting" },
      activeEvents: [
        {
          id: "e2q",
          label: "deliver",
          kind: "queue-message",
          edgeId: "queue-worker",
          detail: {},
        },
      ],
      logLine: "Worker picked up message",
    },
    2,
  ),
  s(
    {
      narration:
        "The worker sends the email in the background, on its own time — the user already moved on.",
      componentStates: { worker: "success", email: "success" },
      activeEvents: [
        {
          id: "e3q",
          label: "send email",
          kind: "http-request",
          edgeId: "worker-email",
          detail: {},
        },
      ],
      logLine:
        "Email sent by worker (1400ms), completely off the user's critical path",
    },
    3,
  ),
];

const failedRetry: SimulationStep[] = [
  s(
    {
      narration:
        "The share action is queued as usual, and the worker picks it up.",
      componentStates: {
        client: "active",
        backend: "success",
        queue: "success",
        worker: "waiting",
      },
      activeEvents: [],
      logLine: "Message queued, response returned; worker picked it up",
    },
    0,
  ),
  s(
    {
      narration:
        "The worker successfully sends the email, but crashes right before it can acknowledge the message as done.",
      componentStates: { worker: "failed", email: "success" },
      activeEvents: [
        {
          id: "e1f",
          label: "send email (success, but crash before ack)",
          kind: "http-request",
          edgeId: "worker-email",
          detail: {},
        },
      ],
      logLine:
        "Email sent — but worker crashed before acknowledging the message",
      highlightConceptId: "duplicateProcessing",
    },
    1,
  ),
  s(
    {
      narration:
        "Because the queue never got an acknowledgment, it assumes the message wasn't processed and redelivers it to another worker.",
      componentStates: { queue: "warning", worker: "recovering" },
      activeEvents: [
        {
          id: "e2f",
          label: "redeliver (retry)",
          kind: "queue-message",
          edgeId: "queue-worker",
          detail: {},
        },
      ],
      logLine: "Message redelivered (retry 1 of 3)",
      highlightConceptId: "retry",
    },
    2,
  ),
  s(
    {
      narration:
        "The new worker sends the email again — the user now receives the same notification twice.",
      componentStates: { worker: "warning", email: "warning" },
      activeEvents: [
        {
          id: "e3f",
          label: "send email (duplicate!)",
          kind: "http-request",
          edgeId: "worker-email",
          detail: {},
        },
      ],
      logLine: "Email sent a second time — duplicate delivery to the user",
      highlightConceptId: "idempotency",
    },
    3,
  ),
];

export const chapter6Scenario: SimulationScenario = {
  id: "chapter6-async",
  title: "Sharing a note and sending an email",
  components,
  edges,
  parameters: [
    {
      id: "mode",
      label: "Approach",
      kind: "select",
      defaultValue: "inline",
      options: [
        { value: "inline", label: "Send email inline" },
        { value: "queued", label: "Queue the email" },
        { value: "failedRetry", label: "Worker fails after sending" },
      ],
    },
  ],
  defaultVariantKey: "inline",
  variants: {
    inline: {
      id: "inline",
      label: "Inline",
      description: "The request waits for the email to send.",
      steps: inline,
    },
    queued: {
      id: "queued",
      label: "Queued",
      description:
        "The request returns immediately; a worker sends the email later.",
      steps: queued,
    },
    failedRetry: {
      id: "failedRetry",
      label: "Worker fails, retries",
      description:
        "A crash after success causes the message to be redelivered and the email sent twice.",
      steps: failedRetry,
    },
  },
};
