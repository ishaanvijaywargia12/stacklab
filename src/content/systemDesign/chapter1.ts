import type { Chapter } from "@/types/content";

export const sdChapter1: Chapter = {
  id: "sd-chapter-1",
  number: 1,
  title: "Requirements and estimation",
  summary:
    "Before any component gets drawn, a real system-design answer starts with two questions: what does this actually need to do, and how big is the problem? This chapter builds that muscle with the notes app as the running example, now imagined at real scale.",
  introducesComponents: [],
  lessons: [
    {
      id: "sd-ch1-lesson-1",
      title: "Size the problem before you design the solution",
      motivation:
        "Someone asks you to 'design the notes app to handle scale.' Before drawing a single box, you need to know: scale of what, exactly — and how much?",
      conceptIds: [
        "functionalVsNonFunctional",
        "backOfEnvelopeEstimation",
        "qps",
        "readHeavyVsWriteHeavy",
      ],
      customInteractiveId: "estimation-workbench",
      knowledgeChecks: [
        {
          id: "sd-ch1-kc-order",
          kind: "order",
          prompt:
            "Put these steps of a back-of-envelope estimate in the order you'd actually do them.",
          conceptIds: ["backOfEnvelopeEstimation"],
          items: [
            {
              id: "s1",
              label: "Estimate daily active users and actions per user",
            },
            {
              id: "s2",
              label: "Convert daily volume to average QPS (divide by 86,400)",
            },
            { id: "s3", label: "Apply a peak multiplier to get peak QPS" },
            {
              id: "s4",
              label:
                "Separately estimate storage and bandwidth from payload size",
            },
          ],
        },
        {
          id: "sd-ch1-kc-compare",
          kind: "compare",
          prompt:
            "Your estimate shows 580 reads/sec and 12 writes/sec at peak. Where should design effort concentrate first?",
          conceptIds: ["readHeavyVsWriteHeavy"],
          options: [
            {
              id: "a",
              label: "Optimizing the write path (sharding, write buffering)",
              correct: false,
              feedback:
                "At a ~48:1 read-to-write ratio, the write path isn't the dominant cost — this effort wouldn't move the needle much yet.",
            },
            {
              id: "b",
              label:
                "Caching and read scaling, since reads dominate by a wide margin",
              correct: true,
              feedback:
                "Correct. The estimate directly points to where the real bottleneck risk is.",
            },
          ],
        },
        {
          id: "sd-ch1-kc-correct",
          kind: "correct",
          prompt:
            "A candidate in a system design interview jumps straight into drawing a load balancer, cache, and sharded database before stating any requirements.",
          conceptIds: ["functionalVsNonFunctional"],
          flawedStatement:
            "Starting with components is just as effective as starting with requirements.",
          options: [
            {
              id: "a",
              label:
                "That's a fine approach — components are components regardless of the requirements",
              correct: false,
              feedback:
                "Without stated requirements, there's no way to justify why a load balancer or shard is even needed yet — the design has nothing to be checked against.",
            },
            {
              id: "b",
              label:
                "That skips a step — every component choice should trace back to a stated requirement",
              correct: true,
              feedback:
                "Correct. This is the most common way a system-design answer loses direction.",
            },
          ],
        },
        {
          id: "sd-ch1-kc-explain",
          kind: "explain",
          prompt:
            "In your own words, explain why back-of-envelope estimates don't need to be precise to be useful.",
          conceptIds: ["backOfEnvelopeEstimation"],
          guidance:
            "Think about what decision the estimate is actually meant to inform.",
          modelAnswerPoints: [
            "The goal is the right order of magnitude, not a decimal-accurate number",
            "An estimate exists to reveal which non-functional requirement is the actual hard constraint (e.g. read scale vs. write scale)",
            "A wildly different order of magnitude (10 vs. 10,000 QPS) would lead to a completely different design, which is the real thing being tested",
          ],
        },
      ],
    },
  ],
};
