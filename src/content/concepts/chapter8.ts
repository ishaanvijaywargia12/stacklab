import type { Concept } from "@/types/content";

export const chapter8Concepts: Concept[] = [
  {
    id: "availability",
    name: "Availability",
    category: "Reliability",
    oneLiner:
      "Availability is the proportion of time a system is actually usable when someone needs it.",
    simple: {
      explanation:
        "Availability asks: if I try to use this right now, does it work? A system that's down for maintenance every night has lower availability than one that never goes down.",
      example:
        '"Three nines" (99.9% availability) is about 8.7 hours of downtime allowed per year.',
    },
    technical: {
      explanation:
        "Availability is usually expressed as a percentage of uptime over a period, and is a product of redundancy, failure detection speed, and recovery speed — not any single component's reliability alone.",
      tradeoffs: [
        'Higher availability targets cost more (redundancy, on-call, automation) — the right target depends on what the system actually needs, not a universal "more is better."',
      ],
    },
    relatedConceptIds: ["redundancy", "failover"],
    resources: [
      {
        label: "MDN: Availability",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Availability",
        source: "MDN",
      },
    ],
  },
  {
    id: "redundancy",
    name: "Redundancy",
    category: "Reliability",
    oneLiner:
      "Redundancy means having more than one of something critical, so one failing doesn't take down the system.",
    simple: {
      explanation:
        "Keep a spare. If you have two servers instead of one, losing one doesn't mean losing everything.",
      example:
        "Three backend instances instead of one; if one crashes, two are still serving traffic.",
    },
    technical: {
      explanation:
        "Redundancy alone isn't enough — it needs to be paired with detection (health checks) and routing-around (load balancer, failover) to actually improve availability.",
    },
    relatedConceptIds: ["singlePointOfFailure", "replication"],
    resources: [
      {
        label: "MDN: Redundancy (general reliability concept)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Availability",
        source: "MDN",
      },
    ],
  },
  {
    id: "replication",
    name: "Replication",
    category: "Reliability",
    oneLiner:
      "Replication keeps continuously-updated copies of data on more than one machine.",
    simple: {
      explanation:
        "Instead of the database living on just one machine, a live copy is kept in sync on another machine too — so losing one doesn't lose the data.",
      example:
        "A primary database with a replica that stays in near-real-time sync.",
    },
    technical: {
      explanation:
        "Replication can be synchronous (the primary waits for the replica to confirm before acknowledging a write — stronger consistency, higher latency) or asynchronous (the primary doesn't wait — lower latency, small risk of losing the very latest writes on failover).",
      tradeoffs: [
        "Sync replication is safer but slower; async replication is faster but can lose a few of the most recent writes if the primary fails before they replicate.",
      ],
    },
    relatedConceptIds: ["redundancy", "failover", "database"],
    resources: [
      {
        label: "PostgreSQL: Replication",
        url: "https://www.postgresql.org/docs/current/high-availability.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "failover",
    name: "Failover",
    category: "Reliability",
    oneLiner:
      "Failover is automatically switching to a healthy backup when the primary fails.",
    simple: {
      explanation:
        "When the main thing breaks, the system automatically switches over to the backup instead of just staying broken.",
      example:
        "A database replica is promoted to primary automatically if the original primary goes down.",
    },
    technical: {
      explanation:
        "Failover requires reliable failure detection (false positives cause unnecessary failovers) and a clear, ideally automated, promotion process. The moment of failover itself can briefly disrupt in-flight requests.",
    },
    relatedConceptIds: ["replication", "healthCheck"],
    resources: [
      {
        label: "PostgreSQL: High availability",
        url: "https://www.postgresql.org/docs/current/high-availability.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "backup",
    name: "Backup",
    category: "Reliability",
    oneLiner:
      "A backup is a separate, point-in-time copy of data kept specifically so it can be restored after loss or corruption.",
    simple: {
      explanation:
        "A backup is your safety net for when something goes really wrong — accidental deletion, corruption — not just a server dying.",
      example:
        "A nightly database backup that can restore yesterday's data even if today's data gets corrupted.",
    },
    technical: {
      explanation:
        "Unlike replication (which faithfully copies mistakes too, in real time), a backup is a discrete snapshot you can roll back to — the main defense against logical corruption or accidental deletion, not just hardware failure.",
    },
    commonlyConfusedWith: [
      {
        conceptId: "replication",
        distinction:
          "Replication protects against hardware failure in real time; backups protect against corruption or mistakes by keeping a point-in-time copy you can roll back to.",
      },
    ],
    relatedConceptIds: ["replication", "rollback"],
    resources: [
      {
        label: "PostgreSQL: Backup and restore",
        url: "https://www.postgresql.org/docs/current/backup.html",
        source: "PostgreSQL Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between replication and backups?",
      scenarioQuestion:
        "A bad migration silently corrupts data across your database. Would replication alone have saved you? Why or why not?",
      commonWeakAnswer: '"Yes, the replica has the data too."',
      strongAnswerPoints: [
        "Replication copies the corruption to the replica just as faithfully as the good data",
        "A point-in-time backup taken before the migration is what actually lets you roll back",
        "This is why both are needed for different failure modes",
      ],
    },
  },
  {
    id: "timeout",
    name: "Timeout",
    category: "Reliability",
    oneLiner:
      "A timeout is a limit on how long to wait for a response before giving up and treating it as a failure.",
    simple: {
      explanation:
        "Instead of waiting forever for something that might never answer, you give up after a set time and handle it as an error.",
      example:
        "A database query that hasn't responded in 5 seconds is treated as failed rather than waited on indefinitely.",
    },
    technical: {
      explanation:
        "Without timeouts, a slow or hung dependency can tie up threads/connections indefinitely, cascading into resource exhaustion elsewhere in the system.",
      tradeoffs: [
        "A timeout that's too short causes false failures on slow-but-working calls; too long delays failure detection and ties up resources.",
      ],
    },
    relatedConceptIds: ["retry", "circuitBreaker"],
    resources: [
      {
        label: "MDN: AbortController (implementing timeouts)",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortController",
        source: "MDN",
      },
    ],
  },
  {
    id: "circuitBreaker",
    name: "Circuit breaker",
    category: "Reliability",
    oneLiner:
      "A circuit breaker stops calling a dependency that's clearly failing, to avoid making things worse.",
    simple: {
      explanation:
        "If something keeps failing, stop hammering it and fail fast instead — like an electrical circuit breaker tripping instead of letting a fault keep burning.",
      example:
        "After several failed calls to the email provider, the app stops trying for a while instead of queuing up more doomed attempts.",
    },
    technical: {
      explanation:
        'A circuit breaker tracks failure rate and "opens" (short-circuits calls immediately) once a threshold is crossed, then periodically allows a test call through ("half-open") to check if the dependency has recovered.',
      tradeoffs: [
        "Prevents pile-ups against a failing dependency and gives it room to recover, at the cost of temporarily rejecting calls that might have succeeded.",
      ],
    },
    whenUnnecessary:
      "For calls to highly reliable in-process code, or where a simple timeout and retry already suffice.",
    relatedConceptIds: ["timeout", "retry"],
    resources: [
      {
        label: "MDN: Resilience patterns (general)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What problem does a circuit breaker solve that a plain timeout doesn't?",
      scenarioQuestion:
        "A downstream service is completely down. Every request to it is timing out after 30 seconds, and your own service is now slow too. How does a circuit breaker help?",
      commonWeakAnswer:
        '"It restarts the failing service" (it doesn\'t — it protects the caller).',
      strongAnswerPoints: [
        "Without a breaker, every request still pays the full 30-second timeout, tying up resources",
        "An open circuit fails fast (near-instantly) instead of waiting out each timeout",
        "It also reduces load on the struggling downstream service, giving it room to recover",
      ],
    },
  },
  {
    id: "logs",
    name: "Logs",
    category: "Observability",
    oneLiner:
      "Logs are timestamped records of discrete events that happened in a system.",
    simple: {
      explanation:
        "Logs are the running diary of what the app did — this request came in, that error happened, this job finished.",
      example: '"2026-01-04T10:00:03Z ERROR failed to send email to user 42".',
    },
    technical: {
      explanation:
        'Logs are best for answering "what exactly happened, in detail, around this specific event" and are typically searched/filtered after the fact, unlike metrics which are aggregated.',
    },
    relatedConceptIds: ["metrics", "traces"],
    resources: [
      {
        label: "MDN: Console API (a form of logging)",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/console",
        source: "MDN",
      },
    ],
  },
  {
    id: "metrics",
    name: "Metrics",
    category: "Observability",
    oneLiner:
      "Metrics are numeric measurements tracked over time, like request rate, error rate, or latency.",
    simple: {
      explanation:
        "Metrics are the dashboard numbers: how many requests per second, how many errors, how slow things are — trends, not individual stories.",
      example: "A graph of requests-per-second over the last hour.",
    },
    technical: {
      explanation:
        "Metrics are cheap to store at high volume (compared to full logs) because they're pre-aggregated, making them well suited to alerting on thresholds and spotting trends.",
    },
    relatedConceptIds: ["logs", "alerts"],
    resources: [
      {
        label: "MDN: Performance metrics (general)",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance",
        source: "MDN",
      },
    ],
  },
  {
    id: "traces",
    name: "Traces",
    category: "Observability",
    oneLiner:
      "A trace follows a single request across every component it touched, showing where its time actually went.",
    simple: {
      explanation:
        "A trace is the full journey of one specific request: which parts of the system it visited, and how long each part took.",
      example:
        "A trace showing a request spent 2ms in the controller, 40ms in the database, and 1ms in the cache.",
    },
    technical: {
      explanation:
        "Distributed tracing stitches together spans from multiple services using a shared trace ID, which is essential once a single request crosses several components — logs and metrics alone can't easily show causality across services.",
    },
    relatedConceptIds: ["logs", "metrics"],
    resources: [
      {
        label: "MDN: Performance timing APIs (related concept)",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Performance",
        source: "MDN",
      },
    ],
  },
  {
    id: "alerts",
    name: "Alerts",
    category: "Observability",
    oneLiner:
      "Alerts are automatic notifications triggered when a metric crosses a threshold that indicates a real problem.",
    simple: {
      explanation:
        "Instead of someone staring at dashboards all day, the system pages a human automatically when something looks wrong.",
      example:
        "An alert fires when error rate exceeds 5% for more than 2 minutes.",
    },
    technical: {
      explanation:
        'Good alerts are actionable and rare enough to trust; too many low-signal alerts cause "alert fatigue" where real problems get ignored among noise.',
    },
    relatedConceptIds: ["metrics", "healthCheck"],
    resources: [
      {
        label: "MDN: Observability (general concept)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
  },
  {
    id: "rollback",
    name: "Rollback",
    category: "Reliability",
    oneLiner:
      "A rollback reverts a system to a previous, known-good version after a bad deployment.",
    simple: {
      explanation:
        "If a new release breaks things, roll it back to the last version that worked, rather than trying to fix forward under pressure.",
      example:
        "Deploying version 12 causes errors; rolling back to version 11 restores normal behavior.",
    },
    technical: {
      explanation:
        'Fast, reliable rollback is a core reliability tool — it requires deployments to be versioned and previous versions to remain deployable, not just "delete and redeploy old code manually."',
    },
    relatedConceptIds: ["deploySuccessVsHealth", "backup"],
    resources: [
      {
        label:
          "GitHub Docs: Reverting a workflow/deployment (general practice)",
        url: "https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs",
        source: "GitHub Docs",
      },
    ],
  },
  {
    id: "deploySuccessVsHealth",
    name: "Deployment success versus application health",
    category: "Reliability",
    oneLiner:
      'A deployment "succeeding" (the new code shipped) is not the same as the application actually being healthy afterward.',
    simple: {
      explanation:
        'The deploy tool can say "done!" even if the new version immediately starts crashing. Those are two different questions.',
      example:
        "A deploy finishes successfully, but the new version can't connect to the database and starts failing every request.",
    },
    technical: {
      explanation:
        "A deployment pipeline reports on whether the artifact was built and shipped; it usually has no idea whether the running application is actually serving traffic correctly. Real confidence requires post-deploy health checks, metrics, and often canary/gradual rollout, not just a green checkmark on the deploy step.",
      failureBehavior:
        'Treating "deploy succeeded" as "the app is fine" is a common cause of undetected outages immediately after a release.',
    },
    relatedConceptIds: ["healthCheck", "rollback"],
    resources: [
      {
        label: "GitHub Docs: GitHub Actions",
        url: "https://docs.github.com/en/actions",
        source: "GitHub Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        'Why isn\'t a green "deployment succeeded" checkmark enough to trust a release?',
      scenarioQuestion:
        "Your CI/CD pipeline reports a successful deploy, but customers start reporting errors two minutes later. What should have caught this earlier?",
      commonWeakAnswer:
        '"The pipeline should have failed" without saying what signal it was missing.',
      strongAnswerPoints: [
        "The pipeline only verified the build/ship step, not runtime health",
        "Post-deploy health checks and live metrics/alerts are what actually confirm the app is healthy",
        "Gradual rollout (canary) plus automated rollback on regression reduces blast radius",
      ],
    },
  },
  {
    id: "slaSloErrorBudget",
    name: "SLA, SLO, and error budgets",
    category: "Reliability",
    oneLiner:
      "An SLO is the reliability target you aim for internally; an SLA is the reliability promise you make externally, usually with consequences if you miss it.",
    simple: {
      explanation:
        "An SLO ('service level objective') is a goal like '99.9% of requests succeed this month.' An SLA ('service level agreement') is that same kind of promise made to a customer, often in a contract, with a penalty if it's broken. The gap between 100% and your target is called your error budget — how much failure you're allowed before you've broken your own goal.",
      analogy:
        "An SLO is like a personal goal to be on time 95% of the days you commute; an SLA is promising your boss the same thing in writing, with a real consequence if you fall short.",
      example:
        "A 99.9% monthly SLO for the notes app allows about 43 minutes of downtime a month before the target is missed.",
    },
    technical: {
      explanation:
        "An SLI (service level indicator) is the actual measured metric (e.g. successful-request ratio). An SLO is a target value for that SLI. An SLA wraps an SLO in a business/contractual commitment, typically with financial or contractual consequences for breach. The error budget is 100% minus the SLO, expressed as an allowed amount of failure over a time window.",
      dataFlow:
        "Metrics collection (SLI) → compared against a target (SLO) over a rolling window → burn-rate alerts fire well before the error budget is exhausted, ideally before an SLA is ever at risk.",
      tradeoffs: [
        "A stricter SLO demands more redundancy, testing, and operational rigor — and therefore more cost and slower release velocity — so the target should match what the system and its users actually need, not be maximized by default.",
      ],
      failureBehavior:
        "Once an error budget is exhausted for its window, many teams deliberately slow down risky releases until reliability recovers — the budget is meant to be spent deliberately, not just watched.",
    },
    commonlyConfusedWith: [
      {
        conceptId: "availability",
        distinction:
          "Availability is the underlying property being measured; an SLO is a specific numeric target for it, and an SLA is that target turned into an external commitment.",
      },
    ],
    whenUnnecessary:
      "An internal tool or an early-stage prototype with no paying customers usually doesn't need a formal SLA, and can operate with a loose or even undefined SLO until reliability actually matters to someone.",
    relatedConceptIds: ["availability", "metrics", "alerts"],
    resources: [
      {
        label: "MDN: Reliability engineering context (Glossary)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Availability",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between an SLI, an SLO, and an SLA?",
      scenarioQuestion:
        "Your team has a 99.9% SLO and you're already at 0.08% errors for the month with two weeks left. What should that change about how you operate?",
      commonWeakAnswer:
        '"Nothing, we\'re still under the target" — ignoring how close the budget is to being spent.',
      strongAnswerPoints: [
        "0.08% against a 0.1% allowed error budget means the budget is nearly exhausted",
        "Many teams would pause risky deploys or feature launches until the window resets or reliability improves",
        "This is the practical purpose of an error budget: it turns an abstract reliability goal into a concrete, actionable signal for release decisions",
      ],
    },
  },
];
