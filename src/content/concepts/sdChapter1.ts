import type { Concept } from "@/types/content";

export const sdChapter1Concepts: Concept[] = [
  {
    id: "functionalVsNonFunctional",
    name: "Functional vs. non-functional requirements",
    category: "System design",
    oneLiner:
      "Functional requirements describe what a system does; non-functional requirements describe how well it has to do it.",
    simple: {
      explanation:
        "A functional requirement is a feature: 'users can shorten a URL.' A non-functional requirement is a quality bar on top of that: 'redirects must respond in under 100ms' or 'the system must survive one data center going down.'",
      analogy:
        "Functional is 'the car can drive you to the store.' Non-functional is 'it should do that in under 20 minutes and not break down more than once a year.'",
      example:
        "Functional: create, read, and delete short URLs. Non-functional: 100 million redirects/day, 99.9% availability, redirect latency under 100ms.",
    },
    technical: {
      explanation:
        "Interview-style system design almost always starts by explicitly separating these two: functional requirements scope the feature set (often deliberately narrowed — 'let's skip custom aliases for now'), while non-functional requirements (scale, latency, availability, consistency needs) are what actually drive every architecture decision that follows.",
      tradeoffs: [
        "Skipping this step and jumping straight to components is the single most common reason a system-design answer feels directionless — every later choice needs to trace back to a stated requirement.",
      ],
    },
    relatedConceptIds: ["backOfEnvelopeEstimation"],
    resources: [
      {
        label: "MDN: Glossary (general software quality attributes)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between a functional and a non-functional requirement, and why does the distinction matter?",
      scenarioQuestion:
        "You're asked to design a URL shortener. What's the first thing you should clarify before naming any components?",
      commonWeakAnswer:
        "Immediately drawing boxes for a load balancer, database, and cache without stating any requirements first.",
      strongAnswerPoints: [
        "Clarify functional scope: create/redirect only, or also analytics, expiration, custom aliases?",
        "Clarify non-functional targets: expected scale (reads vs writes), latency expectations, availability needs",
        "Every component chosen later should be justifiable by one of these stated requirements",
      ],
    },
  },
  {
    id: "backOfEnvelopeEstimation",
    name: "Back-of-envelope estimation",
    category: "System design",
    oneLiner:
      "Back-of-envelope estimation is quickly sizing a system's scale — traffic, storage, bandwidth — using rough, order-of-magnitude math instead of precise figures.",
    simple: {
      explanation:
        "Before designing anything, it helps to roughly estimate how big the problem actually is: how many requests per second, how much data, how much traffic. These don't need to be exact — just close enough to know whether you need one server or a thousand.",
      analogy:
        "Like estimating how many boxes you'll need to move house — you don't count every book, you estimate 'about 30 boxes' and that's good enough to plan the truck.",
      example:
        "10 million daily active users, each creating 1 short URL and clicking 5 redirects a day, gives roughly 116 writes/sec and 580 reads/sec on average.",
    },
    technical: {
      explanation:
        "The standard approach: estimate daily active users → derive requests per user per day for each operation → convert to average QPS (divide by 86,400 seconds) → multiply by a peak factor (commonly 2–3×) for peak QPS → separately estimate storage (rows × row size × retention) and bandwidth (requests × average payload size). The goal is the right order of magnitude, not decimal precision.",
      exampleConfig: {
        language: "text",
        code: "10,000,000 DAU × 1 write/day = 10,000,000 writes/day\n10,000,000 / 86,400 ≈ 116 writes/sec (average)\n116 × 3 (peak factor) ≈ 350 writes/sec (peak)",
      },
      tradeoffs: [
        "Precision is not the goal — the estimate exists to reveal which non-functional requirement is actually the hard constraint (e.g. 'this is read-heavy, so caching matters more than write throughput').",
      ],
    },
    whenUnnecessary:
      "For a system with obviously tiny, well-known scale (an internal tool for 20 employees), formal estimation is overkill — the answer is 'small enough that almost any reasonable design works.'",
    commonFailure:
      "Treating the estimate as a precise requirement to hit exactly, rather than a sanity check that should just get the right order of magnitude.",
    relatedConceptIds: ["functionalVsNonFunctional", "qps"],
    resources: [
      {
        label: "MDN: Glossary (general estimation/perf context)",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "Walk through how you'd estimate QPS for a system given daily active users and actions per user.",
      scenarioQuestion:
        "Your estimate says the system needs to handle 350 writes/sec at peak. How does that number actually change your design decisions?",
      commonWeakAnswer:
        "Producing a number and never referring back to it again during the rest of the design.",
      strongAnswerPoints: [
        "350 writes/sec is comfortably within a single well-tuned relational database — this doesn't yet justify sharding",
        "The estimate should be revisited whenever a design choice is proposed, to check whether it's solving a real scale problem or an imagined one",
        "A very different number (e.g. 350,000 writes/sec) would justify a completely different set of trade-offs",
      ],
    },
  },
  {
    id: "qps",
    name: "QPS (queries per second)",
    category: "System design",
    oneLiner:
      "QPS is the rate of requests a system needs to handle per second — the core unit back-of-envelope estimation converts everything into.",
    simple: {
      explanation:
        "QPS is just 'how many requests show up every second.' It's the number that tells you whether one server is plenty or whether you need many.",
      example: "580 reads/sec and 116 writes/sec at average load.",
    },
    technical: {
      explanation:
        "Average QPS is derived from daily volume divided by seconds in a day; peak QPS applies a multiplier (traffic is never perfectly uniform across 24 hours). Read QPS and write QPS are almost always estimated and reasoned about separately, since they drive different design decisions (read-heavy systems lean on caching/replicas; write-heavy systems lean on partitioning/queuing).",
      tradeoffs: [
        "Designing only for average QPS under-provisions for real traffic; designing only for a very high peak multiplier over-provisions and wastes cost — the right peak factor depends on the actual traffic pattern (steady vs. spiky).",
      ],
    },
    relatedConceptIds: ["backOfEnvelopeEstimation", "horizontalScaling"],
    resources: [
      {
        label: "MDN: Web performance",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance",
        source: "MDN",
      },
    ],
  },
  {
    id: "readHeavyVsWriteHeavy",
    name: "Read-heavy vs. write-heavy workloads",
    category: "System design",
    oneLiner:
      "Whether a system does far more reads than writes (or vice versa) is one of the biggest factors driving its architecture.",
    simple: {
      explanation:
        "Some systems are mostly people looking things up (like a URL shortener redirecting clicks); others are mostly people creating data (like a logging pipeline). Knowing which one you're building changes almost everything.",
      example:
        "A URL shortener is heavily read-heavy: far more redirects happen than new short URLs get created.",
    },
    technical: {
      explanation:
        "Read-heavy systems benefit disproportionately from caching, read replicas, and CDNs, since the same data is fetched repeatedly. Write-heavy systems benefit more from partitioning/sharding, write buffering (queues), and choosing storage engines optimized for write throughput. Most real systems are one or the other by a wide margin, which should directly shape where design effort goes.",
    },
    relatedConceptIds: ["qps", "cache", "sharding"],
    resources: [
      {
        label: "Redis: Caching for read-heavy workloads",
        url: "https://redis.io/glossary/database-caching/",
        source: "Redis Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why does knowing a system is read-heavy vs. write-heavy change your design early on?",
      scenarioQuestion:
        "You estimate 580 reads/sec but only 12 writes/sec for a system. Where should your design effort concentrate first?",
      commonWeakAnswer:
        "Spending equal design effort on read and write paths regardless of the actual ratio.",
      strongAnswerPoints: [
        "With a ~50:1 read-to-write ratio, caching and read replicas address the dominant cost far more than optimizing the write path",
        "Write-side complexity (sharding, queuing) may not be justified yet at this volume",
        "The ratio should be revisited if the estimate or requirements change",
      ],
    },
  },
];
