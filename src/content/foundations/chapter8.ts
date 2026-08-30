import type { Chapter } from "@/types/content";

export const chapter8: Chapter = {
  id: "chapter-8",
  number: 8,
  title: "Reliability and observability",
  summary:
    "The notes app now has a server, cache, database, queue, and CDN. This final Foundations chapter is a failure laboratory: break each one, predict the blast radius first, then see what actually happens.",
  introducesComponents: ["monitoring"],
  lessons: [
    {
      id: "ch8-lesson-1",
      title: "Break it on purpose, and predict the damage first",
      motivation:
        "Every component introduced so far can fail. Before you find that out the hard way in production, what would you predict happens when each one does?",
      conceptIds: [
        "availability",
        "redundancy",
        "replication",
        "failover",
        "backup",
        "timeout",
        "retry",
        "circuitBreaker",
        "logs",
        "metrics",
        "traces",
        "alerts",
        "healthCheck",
        "rollback",
        "deploySuccessVsHealth",
        "slaSloErrorBudget",
      ],
      scenario: {
        id: "ch8-scenario-1",
        title: "Failure laboratory",
        description:
          "Break one component at a time and see who is affected, what still works, and how the failure is detected and recovered from. The same five questions apply no matter which component you break.",
        simulationId: "chapter8-failure-lab",
        predictions: [
          {
            id: "predict-affected",
            question:
              "Before breaking the server: which users would be affected?",
            options: [
              {
                id: "a",
                label:
                  "Only users whose requests were mid-flight at the exact moment of the crash",
                correct: false,
                feedback:
                  "In a single-server setup, it's broader than that — every subsequent request has nowhere healthy to go until recovery.",
              },
              {
                id: "b",
                label:
                  "Every user, until a health check removes it or it's replaced (in a single-server setup)",
                correct: true,
                feedback:
                  "Correct. With no redundancy, one server failing is a single point of failure affecting everyone.",
              },
            ],
          },
          {
            id: "predict-still-works",
            question:
              "Before breaking the server: what, if anything, still works?",
            options: [
              {
                id: "a",
                label: "Nothing at all",
                correct: false,
                feedback:
                  "Content already cached at the CDN edge, for example, can keep being served independent of the backend server.",
              },
              {
                id: "b",
                label:
                  "Anything not dependent on this specific server, like already-cached CDN content",
                correct: true,
                feedback:
                  "Correct. Failures are rarely truly total — identifying what still works is exactly how you scope the real impact.",
              },
            ],
          },
          {
            id: "predict-data-loss",
            question:
              "Before breaking the server: is any already-saved data lost?",
            options: [
              {
                id: "a",
                label: "Yes, everything in the database is lost too",
                correct: false,
                feedback:
                  "The server crashing doesn't touch the database's already-committed data — those are separate components with separate failure domains.",
              },
              {
                id: "b",
                label:
                  "No — durably stored data survives; only in-flight requests are affected",
                correct: true,
                feedback:
                  "Correct. This is exactly why persistence (Chapter 3) matters: a stateless server crashing doesn't threaten data that was already durably written.",
              },
            ],
          },
          {
            id: "predict-signal",
            question:
              "Before breaking the server: what signal would first reveal this problem?",
            options: [
              {
                id: "a",
                label: "A user complaint on social media",
                correct: false,
                feedback:
                  "That's a real signal eventually, but it's slow and unreliable compared to automated monitoring.",
              },
              {
                id: "b",
                label:
                  "A spike in error rate or failed health checks in monitoring",
                correct: true,
                feedback:
                  "Correct. Automated metrics and health checks are designed to surface this before — or instead of — relying on users to notice and report it.",
              },
            ],
          },
          {
            id: "predict-recovery",
            question:
              "Before breaking the server: what's the appropriate recovery action?",
            options: [
              {
                id: "a",
                label: "Manually investigate for an hour before doing anything",
                correct: false,
                feedback:
                  "For a crashed instance, the fast, safe default is usually automatic — restart or replace it — while investigation happens in parallel.",
              },
              {
                id: "b",
                label:
                  "Automatically restart/replace the instance and let the load balancer route around it",
                correct: true,
                feedback:
                  "Correct. Fast, automated recovery for a known failure mode beats a slow manual investigation as the first response.",
              },
            ],
          },
        ],
      },
      knowledgeChecks: [
        {
          id: "ch8-kc-selectRecovery-cache",
          kind: "selectRecovery",
          prompt:
            "The cache goes down. What's the correct way to think about this failure?",
          conceptIds: ["cacheNotReplaceDb", "availability"],
          options: [
            {
              id: "a",
              label:
                "This is a full outage — treat it with the same urgency as the database going down",
              correct: false,
              feedback:
                "A cache outage degrades performance; it doesn't threaten correctness or data, unlike a database outage.",
            },
            {
              id: "b",
              label:
                "This is degraded performance, not an outage — requests get slower but still correct",
              correct: true,
              feedback:
                'Correct. Distinguishing "slower" from "broken" is exactly the judgment reliability work requires.',
            },
          ],
        },
        {
          id: "ch8-kc-compare-replication",
          kind: "compare",
          prompt:
            "Which protects you if a bad migration silently corrupts data across the whole database?",
          conceptIds: ["backup", "replication"],
          options: [
            {
              id: "a",
              label: "Database replication",
              correct: false,
              feedback:
                "Replication faithfully copies the corruption to the replica just as accurately as the good data — it doesn't protect against this.",
            },
            {
              id: "b",
              label: "A point-in-time backup taken before the migration",
              correct: true,
              feedback:
                "Correct. Only a backup lets you roll back to a state before the corruption happened.",
            },
          ],
        },
        {
          id: "ch8-kc-correct-deploy",
          kind: "correct",
          prompt:
            "A deploy pipeline shows a green checkmark two minutes before customers start reporting errors. What was wrong with trusting that checkmark alone?",
          conceptIds: ["deploySuccessVsHealth"],
          flawedStatement:
            "A successful deployment means the application is healthy.",
          options: [
            {
              id: "a",
              label:
                "Nothing was wrong — deploy pipelines verify the app works",
              correct: false,
              feedback:
                "Most deploy pipelines only verify the artifact was built and shipped, not that it's serving traffic correctly at runtime.",
            },
            {
              id: "b",
              label:
                "The pipeline only confirmed the code shipped, not that it was running correctly",
              correct: true,
              feedback:
                "Correct. Post-deploy health checks, metrics, and alerts are what actually confirm application health — not the deploy step itself.",
            },
          ],
        },
        {
          id: "ch8-kc-sla",
          kind: "compare",
          prompt:
            "The notes app has a 99.9% monthly SLO and is already at 0.08% errors with two weeks left in the month. What should that change about how the team operates?",
          conceptIds: ["slaSloErrorBudget"],
          options: [
            {
              id: "a",
              label:
                "Nothing — 0.08% is still under the 0.1% allowed, so there's no reason to change anything",
              correct: false,
              feedback:
                "Being under the limit isn't the same as having room left — 0.08% against a 0.1% budget means the error budget for the month is nearly spent.",
            },
            {
              id: "b",
              label:
                "Treat the error budget as nearly exhausted and slow down risky releases until it resets or reliability improves",
              correct: true,
              feedback:
                "Correct. This is the practical point of an error budget: it turns an abstract reliability target into a concrete signal for release decisions, not just a number to watch.",
            },
          ],
        },
        {
          id: "ch8-kc-reconstruct",
          kind: "reconstruct",
          prompt:
            "From memory, reconstruct the order these components were introduced across the Foundations module.",
          conceptIds: [
            "dns",
            "database",
            "cache",
            "loadBalancer",
            "messageQueue",
            "objectStorage",
          ],
          items: [
            { id: "c1", label: "DNS (Chapter 1)" },
            { id: "c2", label: "Database (Chapter 3)" },
            { id: "c3", label: "Load balancer (Chapter 4)" },
            { id: "c4", label: "Cache (Chapter 5)" },
            { id: "c5", label: "Message queue (Chapter 6)" },
            { id: "c6", label: "Object storage / CDN (Chapter 7)" },
          ],
        },
      ],
    },
  ],
};
