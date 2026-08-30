import type { Concept } from "@/types/content";

export const sdChapter3Concepts: Concept[] = [
  {
    id: "networkPartition",
    name: "Network partition",
    category: "Distributed systems",
    oneLiner:
      "A network partition is when part of a distributed system can't communicate with another part, even though both parts are still running.",
    simple: {
      explanation:
        "Imagine two offices of the same company suddenly lose their phone and internet connection to each other — both are still working fine internally, they just can't talk to each other anymore.",
      example:
        "A database's primary node in one data center loses its network link to a replica in another data center.",
    },
    technical: {
      explanation:
        "A partition is one specific kind of failure among many (nodes crashing, disks failing, partitions) that distributed systems must tolerate, and it's the specific failure the CAP theorem is about: when a partition happens, a system must choose between staying fully consistent or staying fully available.",
      failureBehavior:
        "During a partition, each isolated side can only see its own state — any decision made about what to do (accept writes anyway? refuse them?) has to be made without knowing what the other side is doing.",
    },
    relatedConceptIds: ["capTheorem"],
    resources: [
      {
        label: "MDN: Glossary (distributed systems context)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
  },
  {
    id: "capTheorem",
    name: "CAP theorem",
    category: "Distributed systems",
    oneLiner:
      "The CAP theorem says that during a network partition, a distributed system must choose between staying fully consistent or staying fully available — it can't guarantee both.",
    simple: {
      explanation:
        "If two parts of a system can't talk to each other, and a write comes in, you have two bad-ish choices: accept the write and risk the two sides disagreeing later (favor availability), or refuse the write until they can talk again (favor consistency). You can't have perfect versions of both at the same time during that outage.",
      analogy:
        "Two cashiers at a store whose registers can't sync with each other right now: either they both keep selling and risk overselling the last item (available but maybe inconsistent), or they both stop selling until the registers reconnect (consistent but unavailable).",
      example:
        "A leader-based database that refuses writes during a partition (choosing consistency) versus a multi-leader database that accepts writes on both sides and reconciles later (choosing availability).",
    },
    technical: {
      explanation:
        "CAP stands for Consistency, Availability, and Partition tolerance. Since network partitions are a fact of distributed systems (P is not really optional at scale), the real, practical trade-off in CAP is CP vs. AP: during a partition, a system either rejects some requests to preserve consistency (CP) or keeps serving all requests and accepts temporary inconsistency (AP). Outside of an actual partition, most systems can and do offer both.",
      dataFlow:
        "Write arrives while the cluster is partitioned → a CP system on the minority side rejects the write (unavailable for that write) → an AP system on either side accepts the write locally and reconciles/merges once the partition heals.",
      tradeoffs: [
        "This is a real, forced trade-off only during an actual partition — it's a common misconception that a system must permanently 'pick two of three' at all times.",
      ],
    },
    commonlyConfusedWith: [
      {
        conceptId: "eventualConsistency",
        distinction:
          "Eventual consistency is one specific consistency model a system might choose (often as part of an AP choice); CAP is the broader theorem describing the trade-off that leads a system to choose it.",
      },
    ],
    whenUnnecessary:
      "A single-node system, or a system where all replicas are always co-located with reliable networking, doesn't face this trade-off in practice — CAP is specifically about tolerating a partition.",
    commonFailure:
      "Treating CAP as 'pick 2 of 3 always' rather than 'during a partition, pick C or A' — the theorem is specifically about partition behavior, not a permanent architectural label.",
    relatedConceptIds: ["networkPartition", "eventualConsistency", "quorum"],
    resources: [
      {
        label: "MDN: Glossary (distributed systems context)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "Explain the CAP theorem, and be specific about what it actually claims.",
      scenarioQuestion:
        "A teammate says 'our system is both CP and AP, all the time.' What's wrong with that framing?",
      commonWeakAnswer:
        "Agreeing that a system can be fully consistent and fully available at all times with no caveat.",
      strongAnswerPoints: [
        "The trade-off only bites during an actual network partition — outside of a partition, a well-designed system can offer both",
        "A system has to have a defined behavior for what happens during a partition, and that behavior is what determines CP vs. AP",
        "CAP is often more usefully framed alongside latency trade-offs even without a partition (see: PACELC), but the core theorem is specifically about partition behavior",
      ],
    },
  },
  {
    id: "quorum",
    name: "Quorum",
    category: "Distributed systems",
    oneLiner:
      "A quorum is the minimum number of nodes that must agree before a read or write is considered successful, balancing consistency against availability.",
    simple: {
      explanation:
        "Instead of requiring every single copy of the data to agree (slow, fragile) or just one (fast, but risky), a quorum requires 'enough' of them — like requiring a majority vote instead of unanimous consent.",
      example:
        "With 5 replicas, a quorum write might require 3 acknowledgments before the write is considered successful.",
    },
    technical: {
      explanation:
        "A common configuration uses W (write quorum) + R (read quorum) > N (total replicas) to guarantee a read always overlaps with the most recent write. Larger quorums increase consistency guarantees and reduce availability (more nodes must be reachable); smaller quorums do the opposite.",
      tradeoffs: [
        "A quorum of 1 favors availability and latency but offers weak consistency guarantees; a quorum requiring all N nodes favors consistency but means any single node failure blocks the operation entirely.",
      ],
    },
    relatedConceptIds: ["capTheorem", "replication"],
    resources: [
      {
        label: "MDN: Glossary (distributed systems context)",
        url: "https://developer.mozilla.org/en-US/docs/Glossary",
        source: "MDN",
      },
    ],
  },
];
