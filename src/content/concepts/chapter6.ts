import type { Concept } from "@/types/content";

export const chapter6Concepts: Concept[] = [
  {
    id: "syncVsAsync",
    name: "Synchronous versus asynchronous work",
    category: "Asynchronous systems",
    oneLiner:
      "Synchronous work makes the caller wait for it to finish; asynchronous work happens in the background while the caller moves on.",
    simple: {
      explanation:
        "Synchronous is like waiting on the phone until someone finishes a task. Asynchronous is like leaving a message and getting on with your day — they'll get to it.",
      example:
        "Sending an email inside the request makes the user wait for it; queuing the email lets the response return immediately.",
    },
    technical: {
      explanation:
        'Synchronous work adds its full latency to the request-response cycle. Asynchronous work decouples "accepted the task" from "completed the task," usually via a queue, trading immediate confirmation for better responsiveness and resilience.',
      tradeoffs: [
        "Async improves perceived speed and resilience to slow dependencies, but means the caller no longer knows immediately whether the work actually succeeded.",
      ],
    },
    relatedConceptIds: ["messageQueue", "eventualConsistency"],
    resources: [
      {
        label: "MDN: Asynchronous JavaScript concepts",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing",
        source: "MDN",
      },
    ],
  },
  {
    id: "messageQueue",
    name: "Message queue",
    category: "Asynchronous systems",
    oneLiner:
      "A message queue holds tasks to be processed later, decoupling the work of accepting a task from the work of doing it.",
    simple: {
      explanation:
        "A queue is a waiting line for jobs. One part of the system drops a job in the line; another part picks jobs up and does them, at its own pace.",
      example:
        '"Send a notification email" gets dropped into a queue instead of being sent immediately inline.',
    },
    technical: {
      explanation:
        "A queue provides buffering (absorbing bursts), decoupling (producer and consumer don't need to be available at the same time), and often at-least-once delivery guarantees, which is why idempotent processing matters downstream.",
      dataFlow:
        "Producer → queue (durable storage of pending messages) → consumer/worker pulls and processes → acknowledgment removes it from the queue.",
      failureBehavior:
        "A message that fails processing is typically redelivered (retried) rather than silently dropped, which is exactly why duplicate processing is a real risk to design for.",
    },
    componentKind: "queue",
    responsibility:
      "Hold pending units of work durably until a worker is available to process them.",
    whyIntroduced:
      "Sending an email inline made every note-share request slow and made the whole request fail if the email provider was down — the queue removes that coupling.",
    input: 'A message describing work to do (e.g. "send this email")',
    output: "The message delivered to a consumer, at least once",
    whereItRuns:
      "A separate managed service or self-hosted broker, outside the request path.",
    toolExamples: [
      {
        name: "RabbitMQ",
        category: "Message queue",
        problemSolved:
          "Reliable task queuing and delivery between producers and consumers.",
        alternative:
          "Kafka (better suited for high-throughput event streaming), a managed cloud queue.",
        whyNotAlwaysRequired:
          "If background work is rare and can tolerate being done inline, a queue adds operational complexity with little benefit yet.",
      },
    ],
    commonlyConfusedWith: [
      {
        conceptId: "worker",
        distinction:
          "The queue holds the work; the worker is what actually performs it.",
      },
    ],
    commonFailure:
      "Assuming exactly-once delivery when most queues actually guarantee at-least-once, leading to unhandled duplicate processing.",
    relatedConceptIds: ["producer", "consumer", "worker"],
    resources: [
      {
        label:
          "GitHub Docs: reusable workflows as an analogy for decoupled work (queues generally)",
        url: "https://docs.github.com/en/actions",
        source: "GitHub Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why introduce a message queue instead of just doing the work inline?",
      scenarioQuestion:
        "The email provider your app uses goes down for ten minutes. What happens to note-sharing with and without a queue?",
      commonWeakAnswer: '"The app just breaks either way."',
      strongAnswerPoints: [
        "Without a queue, note-sharing itself fails because it's waiting on the email call inline",
        "With a queue, note-sharing still succeeds immediately; the email message just waits in the queue until the provider recovers",
        "This is the core benefit: decoupling an unreliable dependency from the user-facing request",
      ],
    },
  },
  {
    id: "producer",
    name: "Producer",
    category: "Asynchronous systems",
    oneLiner: "A producer is whatever puts a message onto the queue.",
    simple: {
      explanation:
        'The producer is the part of the app that says "this needs to happen" and hands it off to the queue.',
      example:
        'The backend, right after saving a shared note, produces an "send email" message.',
    },
    technical: {
      explanation:
        "A producer only needs to know how to publish to the queue — it has no knowledge of who consumes the message or how.",
    },
    relatedConceptIds: ["messageQueue", "consumer"],
    resources: [
      {
        label: "RabbitMQ: Publishers",
        url: "https://www.rabbitmq.com/tutorials",
        source: "Other",
      },
    ],
  },
  {
    id: "consumer",
    name: "Consumer",
    category: "Asynchronous systems",
    oneLiner:
      "A consumer is whatever reads messages off the queue to process them.",
    simple: {
      explanation:
        "The consumer is the part that actually picks up the waiting job and does it.",
      example:
        'A worker process that reads "send email" messages and sends them.',
    },
    technical: {
      explanation:
        "A consumer is often implemented as a worker process. Multiple consumers can read from the same queue to process messages in parallel.",
    },
    relatedConceptIds: ["messageQueue", "worker"],
    resources: [
      {
        label: "RabbitMQ: Consumers",
        url: "https://www.rabbitmq.com/tutorials",
        source: "Other",
      },
    ],
  },
  {
    id: "worker",
    name: "Worker",
    category: "Asynchronous systems",
    oneLiner:
      "A worker is a process dedicated to pulling tasks off a queue and executing them.",
    simple: {
      explanation:
        "A worker is like a dedicated employee whose whole job is to keep taking the next item off the to-do pile and finishing it.",
      example: "A background process that sends queued emails one at a time.",
    },
    technical: {
      explanation:
        "Workers run independently of the request-handling servers and can be scaled separately based on queue depth rather than HTTP traffic.",
      failureBehavior:
        "A worker that crashes mid-task typically leaves the message unacknowledged, so it gets redelivered — which is exactly the source of duplicate-processing risk.",
    },
    componentKind: "worker",
    responsibility:
      "Consume queued messages and execute the actual work they describe.",
    whyIntroduced:
      "Once work is queued instead of done inline, something has to actually pick it up and do it.",
    input: "A message from the queue",
    output:
      "The completed side effect (e.g. an email sent) and an acknowledgment back to the queue",
    whereItRuns:
      "A separate process or fleet, scaled independently from web servers.",
    commonFailure:
      "Processing a message and crashing before acknowledging it, causing the same message to be redelivered and processed again.",
    relatedConceptIds: ["consumer", "retry", "idempotency"],
    resources: [
      {
        label: "RabbitMQ: Reliability guide",
        url: "https://www.rabbitmq.com/docs/reliability",
        source: "Other",
      },
    ],
  },
  {
    id: "retry",
    name: "Retry",
    category: "Reliability",
    oneLiner:
      "A retry is re-attempting a failed operation, on the assumption the failure might be temporary.",
    simple: {
      explanation:
        "If something fails, try again — the problem (a brief network hiccup, a temporarily-down service) might already be gone.",
      example: "A failed email send is retried a few times before giving up.",
    },
    technical: {
      explanation:
        "Retries should generally use backoff (waiting longer between each attempt) to avoid hammering an already-struggling dependency, and should be bounded — infinite retries without limits can mask permanent failures.",
      tradeoffs: [
        "Retries improve resilience to transient failures but can cause duplicate side effects if the original attempt actually succeeded and only the acknowledgment was lost.",
      ],
    },
    relatedConceptIds: ["worker", "deadLetterQueue", "idempotency"],
    resources: [
      {
        label: "MDN: Retry strategies (general reliability)",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API",
        source: "MDN",
      },
    ],
  },
  {
    id: "deadLetterQueue",
    name: "Dead-letter queue",
    category: "Reliability",
    oneLiner:
      "A dead-letter queue holds messages that failed too many times, so they can be inspected instead of retried forever.",
    simple: {
      explanation:
        "If a job keeps failing no matter how many times it's retried, it gets set aside in its own pile for a human to look at, instead of clogging the main line forever.",
      example:
        "An email that fails 5 times in a row moves to a dead-letter queue for manual review.",
    },
    technical: {
      explanation:
        "A dead-letter queue prevents a permanently-broken message from consuming worker capacity indefinitely, and gives operators a place to see and diagnose systemic failures.",
    },
    relatedConceptIds: ["retry", "messageQueue"],
    resources: [
      {
        label: "RabbitMQ: Dead lettering",
        url: "https://www.rabbitmq.com/docs/dlx",
        source: "Other",
      },
    ],
  },
  {
    id: "duplicateProcessing",
    name: "Duplicate processing",
    category: "Reliability",
    oneLiner:
      "Duplicate processing is when the same message is handled more than once, usually because of a retry after an unclear failure.",
    simple: {
      explanation:
        'If a worker finishes a task but crashes right before saying "done," the system may think it failed and hand the same task out again — doing it twice.',
      example: 'A user receives the same "your note was shared" email twice.',
    },
    technical: {
      explanation:
        'Most real-world queues guarantee at-least-once delivery, not exactly-once, precisely because distinguishing "failed" from "succeeded but the acknowledgment was lost" is not reliably possible in a distributed system. Duplicate processing is the expected consequence unless the consumer is made idempotent.',
    },
    relatedConceptIds: ["idempotency", "retry"],
    resources: [
      {
        label: "RabbitMQ: Reliability guide",
        url: "https://www.rabbitmq.com/docs/reliability",
        source: "Other",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why do most message queues guarantee at-least-once delivery instead of exactly-once?",
      scenarioQuestion:
        "A worker successfully sends an email but crashes before acknowledging the message. What happens next, and why?",
      commonWeakAnswer:
        '"The queue should know it already succeeded" without explaining why that\'s hard.',
      strongAnswerPoints: [
        'The queue has no reliable way to distinguish "worker crashed before finishing" from "worker crashed after finishing but before acking"',
        "So it redelivers the message to be safe, which can cause the email to send twice",
        "The real fix lives in the consumer: make processing idempotent",
      ],
    },
  },
  {
    id: "idempotency",
    name: "Idempotency",
    category: "Reliability",
    oneLiner:
      "An idempotent operation produces the same end result no matter how many times it's performed.",
    simple: {
      explanation:
        "If doing something once or doing it three times leads to exactly the same outcome, it's idempotent — safe to retry without worrying.",
      example:
        'Using a unique "share ID" so that even if the "send email" job runs twice, the second run recognizes it already happened and skips sending again.',
    },
    technical: {
      explanation:
        "A common pattern is an idempotency key: the consumer records that it already processed a given key, and skips (or safely no-ops) if it sees that key again — turning at-least-once delivery into effectively-once processing from the caller's perspective.",
      exampleConfig: {
        language: "text",
        code: "if (processedKeys.has(message.idempotencyKey)) return; // already handled\nsendEmail(message); processedKeys.add(message.idempotencyKey);",
      },
    },
    relatedConceptIds: ["duplicateProcessing", "httpMethods"],
    resources: [
      {
        label: "MDN: Idempotent methods",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Idempotent",
        source: "MDN",
      },
    ],
  },
  {
    id: "eventualConsistency",
    name: "Eventual consistency",
    category: "Asynchronous systems",
    oneLiner:
      "Eventual consistency means the system will become correct and up to date, just not necessarily the instant a change happens.",
    simple: {
      explanation:
        "Because some work happens asynchronously, there can be a brief window where different parts of the system don't yet agree — but it settles out shortly after.",
      example:
        'Right after sharing a note, the "notification sent" status might briefly say "pending" before flipping to "sent."',
    },
    technical: {
      explanation:
        "Eventual consistency is a deliberate tradeoff for the availability and responsiveness benefits of asynchronous processing. It's appropriate for effects that don't need to be confirmed synchronously (like a notification), and inappropriate for things that must be immediately consistent (like an account balance check before allowing a purchase).",
    },
    whenUnnecessary:
      "When the caller genuinely needs an immediate, guaranteed-consistent answer before proceeding.",
    relatedConceptIds: ["syncVsAsync", "messageQueue"],
    resources: [
      {
        label:
          "MDN: Eventual consistency (general distributed systems concept)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
  },
];
