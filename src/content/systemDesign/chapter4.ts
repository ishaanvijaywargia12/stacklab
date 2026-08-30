import type { Chapter } from "@/types/content";

export const sdChapter4: Chapter = {
  id: "sd-chapter-4",
  number: 4,
  title: "Partitioning and sharding",
  summary:
    "A single database instance is now the actual limit on how much data the notes app can hold and how fast it can write. This chapter splits the data itself across multiple machines — and finds out that splitting data isn't the same as balancing load.",
  introducesComponents: ["router"],
  lessons: [
    {
      id: "sd-ch4-lesson-1",
      title: "Sharding only helps if the shard key actually spreads the load",
      motivation:
        "The database is too big and too busy for one machine. Splitting it into shards sounds like the fix — but the choice of shard key turns out to matter more than the fact of sharding itself.",
      conceptIds: [
        "dataPartitioning",
        "sharding",
        "hotPartition",
        "consistentHashing",
      ],
      scenario: {
        id: "sd-ch4-scenario-1",
        title: "Splitting data across shards",
        description:
          "Compare hash-based balanced sharding, range-based sharding that creates a hot shard, and adding a shard with consistent hashing.",
        simulationId: "sd-chapter4-sharding",
      },
      knowledgeChecks: [
        {
          id: "sd-ch4-kc-findBottleneck",
          kind: "findBottleneck",
          prompt:
            "In the hot-shard scenario, click the component that has become the actual bottleneck.",
          conceptIds: ["hotPartition"],
          targetComponentIds: ["shard-a"],
          feedbackCorrect:
            "Right — Shard A is absorbing 78% of all load because the shard key (signup date) correlates with activity.",
          feedbackIncorrect:
            "Look for the shard receiving a disproportionate share of traffic, not just any shard.",
        },
        {
          id: "sd-ch4-kc-correct",
          kind: "correct",
          prompt:
            'A teammate says: "We sharded the database, so it\'s automatically load-balanced now."',
          conceptIds: ["sharding", "hotPartition"],
          flawedStatement:
            "Splitting data into shards automatically guarantees even load distribution.",
          options: [
            {
              id: "a",
              label: "Agree — sharding and load balancing are the same thing",
              correct: false,
              feedback:
                "Sharding only splits the data; whether load ends up balanced depends entirely on whether the shard key correlates with activity.",
            },
            {
              id: "b",
              label:
                "Disagree — a poorly chosen shard key can still create a hot, overloaded shard",
              correct: true,
              feedback:
                "Correct. This is exactly the hot-partition problem — sharding is necessary but not sufficient for balanced load.",
            },
          ],
        },
        {
          id: "sd-ch4-kc-compare",
          kind: "compare",
          prompt:
            "Which shard key is more likely to spread load evenly across shards: hashing the user id, or the user's raw signup date?",
          conceptIds: ["sharding", "consistentHashing"],
          options: [
            {
              id: "a",
              label: "Raw signup date",
              correct: false,
              feedback:
                "Signup date correlates with account age and often activity level, which is exactly the kind of correlation that creates hot shards.",
            },
            {
              id: "b",
              label: "A hash of the user id",
              correct: true,
              feedback:
                "Correct. Hashing removes the correlation between the key and any real-world pattern, spreading load much more evenly.",
            },
          ],
        },
        {
          id: "sd-ch4-kc-explain",
          kind: "explain",
          prompt:
            "Explain why consistent hashing moves fewer keys than naive hash-mod sharding when a shard is added.",
          conceptIds: ["consistentHashing"],
          guidance:
            "Think about what naive hash-mod does to almost every key's assignment when the shard count changes.",
          modelAnswerPoints: [
            "Naive hash-mod computes hash(key) % shardCount — changing shardCount changes the result for nearly every key",
            "Consistent hashing places shards and keys on a ring, so a key only moves if its specific position on the ring is affected by the new shard",
            "This is what makes adding or removing a shard practical at scale, instead of requiring a near-total data migration",
          ],
        },
      ],
    },
  ],
};
