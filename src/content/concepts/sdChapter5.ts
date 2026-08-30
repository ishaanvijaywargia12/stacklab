import type { Concept } from "@/types/content";

export const sdChapter5Concepts: Concept[] = [
  {
    id: "tradeoffAnalysis",
    name: "Trade-off analysis",
    category: "System design",
    oneLiner:
      "Trade-off analysis is explicitly weighing what a design choice gains against what it costs, against the actual stated requirements — not picking the 'best' component in the abstract.",
    simple: {
      explanation:
        "Almost nothing in system design is free. Every choice — adding a cache, sharding a database, choosing availability over consistency — buys you something and costs you something else. Trade-off analysis is being explicit about both sides, for this specific system's actual needs.",
      analogy:
        "Choosing a car isn't about which one is 'best' in general — it's about which trade-offs (price, speed, cargo space) match what you actually need it for.",
      example:
        "Adding a cache in front of the database trades some staleness risk for a large latency win — worth it for a read-heavy redirect service, less obviously worth it for something that must always be perfectly current.",
    },
    technical: {
      explanation:
        "A strong system-design answer names the requirement a component addresses, the trade-off it introduces, and why that trade-off is acceptable given the stated non-functional requirements — rather than including a component because it's 'best practice' in isolation. This is also where a design is meaningfully critiqued: by asking whether each component's trade-off is actually justified here.",
      tradeoffs: [
        "Skipping explicit trade-off analysis is how systems accumulate components (Kafka, Kubernetes, microservices, a NoSQL store) that aren't actually justified by the system's real requirements.",
      ],
    },
    whenUnnecessary:
      "For a genuinely simple system with generous requirements and no real scale, most trade-offs are negligible — the analysis matters most exactly where requirements are tight or in tension.",
    relatedConceptIds: ["functionalVsNonFunctional"],
    resources: [
      {
        label: "MDN: Glossary (general engineering decision-making)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "How do you decide whether a component belongs in a system design, versus being unnecessary complexity?",
      scenarioQuestion:
        "An interviewer asks why you added a message queue to your design. What does a strong answer sound like?",
      commonWeakAnswer:
        '"Queues are good for scalability" with no connection to this system\'s specific requirements.',
      strongAnswerPoints: [
        "Names the specific requirement the queue addresses (e.g. decoupling a slow or unreliable downstream call from the user-facing request)",
        "States the trade-off introduced (eventual consistency, added operational complexity, need for idempotent consumers)",
        "Explains why that trade-off is acceptable for this system, given its stated non-functional requirements",
      ],
    },
  },
];
