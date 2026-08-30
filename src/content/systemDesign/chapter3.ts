import type { Chapter } from "@/types/content";

export const sdChapter3: Chapter = {
  id: "sd-chapter-3",
  number: 3,
  title: "Consistency and the CAP theorem",
  summary:
    "The notes app now replicates data across two locations for redundancy. This chapter asks the uncomfortable question: what should happen when they can't talk to each other?",
  introducesComponents: [],
  lessons: [
    {
      id: "sd-ch3-lesson-1",
      title: "When the network splits, something has to give",
      motivation:
        "The leader and its replica just lost their network connection to each other. Both are still running fine on their own — but now what should happen to writes and reads?",
      conceptIds: ["networkPartition", "capTheorem", "quorum"],
      scenario: {
        id: "sd-ch3-scenario-1",
        title: "A partition forces a choice",
        description:
          "Compare a healthy network against choosing consistency (CP) or availability (AP) during a partition.",
        simulationId: "sd-chapter3-cap",
        predictions: [
          {
            id: "predict-cp",
            question:
              "If this system chooses consistency (CP) during the partition, what happens to the isolated replica's requests?",
            options: [
              {
                id: "a",
                label: "It keeps serving reads and writes normally",
                correct: false,
                feedback:
                  "A CP choice means the isolated side must refuse requests it can't guarantee are consistent — serving them normally would risk stale or conflicting data.",
              },
              {
                id: "b",
                label: "It refuses requests until the partition heals",
                correct: true,
                feedback:
                  "Correct — this is exactly the availability that's traded away to preserve consistency.",
              },
            ],
          },
          {
            id: "predict-ap",
            question:
              "If this system instead chooses availability (AP), what's the real cost once the partition heals?",
            options: [
              {
                id: "a",
                label: "Nothing — both sides were always in perfect agreement",
                correct: false,
                feedback:
                  "Both sides accepted writes independently during the partition, so they very likely diverged and now need reconciling.",
              },
              {
                id: "b",
                label:
                  "The system needs to reconcile conflicting writes that happened on both sides",
                correct: true,
                feedback:
                  "Correct — this reconciliation step (e.g. last-write-wins, or an app-specific merge) is the practical price of choosing availability.",
              },
            ],
          },
        ],
      },
      knowledgeChecks: [
        {
          id: "sd-ch3-kc-correct",
          kind: "correct",
          prompt:
            'A teammate says: "Our system is CP and AP at the same time, always."',
          conceptIds: ["capTheorem"],
          flawedStatement:
            "A system can guarantee full consistency and full availability simultaneously, at all times.",
          options: [
            {
              id: "a",
              label:
                "That's right — a well-built system avoids the trade-off entirely",
              correct: false,
              feedback:
                "The trade-off is forced specifically during an actual network partition — no amount of good engineering removes that forced choice once a partition is happening.",
            },
            {
              id: "b",
              label:
                "That's only true outside of an actual partition — during one, a choice is forced",
              correct: true,
              feedback:
                "Correct. CAP is specifically about partition behavior, not a permanent, all-the-time label.",
            },
          ],
        },
        {
          id: "sd-ch3-kc-compare",
          kind: "compare",
          prompt:
            "For a system tracking a bank account balance, which choice is almost always more appropriate during a partition?",
          conceptIds: ["capTheorem"],
          options: [
            {
              id: "a",
              label:
                "Availability (AP) — keep accepting transactions on both sides",
              correct: false,
              feedback:
                "Accepting conflicting balance-changing transactions on both sides of a partition risks real financial inconsistency that may not be safely reconcilable after the fact.",
            },
            {
              id: "b",
              label:
                "Consistency (CP) — refuse transactions that can't be guaranteed consistent",
              correct: true,
              feedback:
                "Correct. This is exactly why financial systems usually lean CP, while something like a social media 'like' counter usually leans AP.",
            },
          ],
        },
        {
          id: "sd-ch3-kc-connect",
          kind: "connect",
          prompt: "Match each term to its role in this scenario.",
          conceptIds: ["networkPartition", "capTheorem", "quorum"],
          left: [
            { id: "networkPartition", label: "Network partition" },
            { id: "capTheorem", label: "CAP theorem" },
            { id: "quorum", label: "Quorum" },
          ],
          right: [
            {
              id: "r1",
              label:
                "The actual failure event: two healthy parts of the system can't reach each other",
            },
            {
              id: "r2",
              label:
                "The forced trade-off a system must resolve once that failure happens",
            },
            {
              id: "r3",
              label:
                "A middle-ground mechanism requiring 'enough' nodes to agree, rather than all or just one",
            },
          ],
          answer: { networkPartition: "r1", capTheorem: "r2", quorum: "r3" },
        },
      ],
    },
  ],
};
