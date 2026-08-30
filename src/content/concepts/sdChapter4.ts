import type { Concept } from "@/types/content";

export const sdChapter4Concepts: Concept[] = [
  {
    id: "dataPartitioning",
    name: "Data partitioning",
    category: "Distributed systems",
    oneLiner:
      "Data partitioning splits a dataset across multiple machines, so no single machine has to hold or serve all of it.",
    simple: {
      explanation:
        "If one database can't hold or serve all your data fast enough, you split the data itself across several databases instead of trying to make one database infinitely big.",
      example:
        "Notes for users A–M live on one database; notes for users N–Z live on another.",
    },
    technical: {
      explanation:
        "Partitioning is the general concept of splitting data by some key; sharding is the common term for horizontally partitioning a database specifically. This is a different axis of scaling from horizontal scaling of stateless servers (Foundations Chapter 4) — here it's the data itself, which is stateful, that's being split.",
      tradeoffs: [
        "Partitioning unlocks scale beyond a single machine's capacity, but queries that need data from multiple partitions become slower and more complex (no longer a single-machine join).",
      ],
    },
    relatedConceptIds: ["sharding", "horizontalScaling"],
    resources: [
      {
        label: "PostgreSQL: Table partitioning",
        url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "sharding",
    name: "Sharding",
    category: "Distributed systems",
    oneLiner:
      "Sharding is splitting a database's rows across multiple independent database instances (shards), each holding a subset of the data.",
    simple: {
      explanation:
        "Instead of one giant database holding every user's notes, sharding splits users across several separate databases — each one only has to handle its own slice.",
      example:
        "Shard 1 holds users 0–999,999; shard 2 holds users 1,000,000–1,999,999.",
    },
    technical: {
      explanation:
        "A shard key determines which shard a given row belongs to. Range-based sharding (contiguous key ranges per shard) is simple but can create uneven load if activity isn't uniform across the range. Hash-based sharding (hash the key, mod by shard count) spreads load more evenly but makes range queries across the whole dataset harder and complicates adding/removing shards.",
      dataFlow:
        "Write/read request → a router/coordinator computes the shard key → request is directed to the specific shard responsible for that key → that shard alone handles it.",
      tradeoffs: [
        "Sharding unlocks write and storage scale far beyond one machine, at the cost of losing easy cross-shard transactions and joins, and adding real operational complexity (rebalancing, routing).",
      ],
      failureBehavior:
        "A poorly chosen shard key can create a 'hot' shard that gets disproportionate traffic while others sit idle — sharding doesn't automatically guarantee even load.",
    },
    componentKind: "database",
    responsibility:
      "Hold and serve one bounded slice of the overall dataset, identified by a shard key.",
    whyIntroduced:
      "A single database instance eventually hits a ceiling on storage size or write throughput that no amount of caching or read replicas can fix, because those don't help write scale.",
    input:
      "Reads/writes for the specific key range or hash bucket this shard owns",
    output: "Query results or write confirmations for its own slice of data",
    whereItRuns:
      "One of several independent database instances, coordinated by a router.",
    toolExamples: [
      {
        name: "PostgreSQL with application-level or extension-based sharding",
        category: "Sharded relational database",
        problemSolved:
          "Scaling write throughput and storage beyond a single database instance.",
        alternative:
          "A database with built-in native sharding, or simply a bigger single instance if scale doesn't yet require splitting.",
        whyNotAlwaysRequired:
          "Most applications never approach the scale where a single well-tuned database instance becomes the bottleneck — sharding adds real complexity that should be justified by an actual measured need.",
      },
    ],
    commonlyConfusedWith: [
      {
        conceptId: "replication",
        distinction:
          "Replication copies the same data to multiple machines for redundancy/read scale; sharding splits different data across multiple machines for write/storage scale. They solve different problems and are often used together.",
      },
    ],
    whenUnnecessary:
      "If a single database instance (possibly with read replicas and a cache in front) comfortably handles the estimated load, sharding is premature complexity.",
    commonFailure:
      "Choosing a shard key that correlates with activity level (e.g. sharding by signup date when recent signups are far more active), creating a permanently overloaded 'hot' shard.",
    relatedConceptIds: [
      "dataPartitioning",
      "hotPartition",
      "consistentHashing",
    ],
    resources: [
      {
        label: "PostgreSQL: Table partitioning",
        url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
        source: "PostgreSQL Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between range-based and hash-based sharding?",
      scenarioQuestion:
        "You shard a social app's posts by user signup date, and the shard holding the most recent signups is overloaded while older shards sit nearly idle. What went wrong, and how would you fix it?",
      commonWeakAnswer:
        "Just add more shards without changing the shard key, which likely just creates another hot shard for the newest range.",
      strongAnswerPoints: [
        "Signup date correlates strongly with activity level, so recent-signup shards absorb disproportionate load — this is a hot partition caused by a poorly chosen key",
        "A hash-based shard key (e.g. hash of user id) spreads load more evenly regardless of when users signed up",
        "Any resharding to fix this requires a real data-migration plan, which is exactly why shard key choice matters so much upfront",
      ],
    },
  },
  {
    id: "hotPartition",
    name: "Hot partition",
    category: "Distributed systems",
    oneLiner:
      "A hot partition (or hot shard/hot key) is a single partition receiving disproportionately more traffic than the others, becoming a bottleneck despite the system technically being 'scaled out.'",
    simple: {
      explanation:
        "Splitting data across many machines only helps if the traffic is actually spread out evenly too. If everyone's requests happen to land on the same one shard, that shard is just as overloaded as if you'd never split the data at all.",
      example:
        "A celebrity's account lands on one shard and receives far more traffic than every other shard combined.",
    },
    technical: {
      explanation:
        "Hot partitions typically arise from a shard key that correlates with activity (recency, popularity, tenant size). Mitigations include choosing a better key, splitting an individual hot key further (sub-sharding), or adding a cache in front of the hot shard specifically.",
    },
    relatedConceptIds: ["sharding", "cache"],
    resources: [
      {
        label: "PostgreSQL: Table partitioning",
        url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "consistentHashing",
    name: "Consistent hashing",
    category: "Distributed systems",
    oneLiner:
      "Consistent hashing is a way of assigning keys to shards so that adding or removing a shard only moves a small fraction of keys, instead of reshuffling almost everything.",
    simple: {
      explanation:
        "With a naive 'hash mod number of shards' approach, adding one more shard changes almost every key's assigned shard overnight. Consistent hashing is a smarter scheme where adding a shard only moves the keys that specifically belong to it, leaving everyone else untouched.",
      example:
        "Going from 4 shards to 5 with plain hash-mod reshuffles most keys; with consistent hashing, only about 1/5 of keys move.",
    },
    technical: {
      explanation:
        "Consistent hashing places both shards and keys on a conceptual ring (via a hash function); each key is owned by the next shard clockwise on the ring. Adding or removing a shard only affects the keys between it and its neighbor on the ring, not the whole keyspace — this is what makes rebalancing tractable at scale.",
      tradeoffs: [
        "It adds implementation complexity compared to naive hash-mod sharding, which is only worth it once shard count is expected to actually change over the system's lifetime.",
      ],
    },
    whenUnnecessary:
      "A fixed, rarely-changing number of shards doesn't need this — plain hash-mod is simpler and the rebalancing cost it avoids never gets paid.",
    relatedConceptIds: ["sharding"],
    resources: [
      {
        label: "MDN: Glossary (distributed systems context)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
  },
];
