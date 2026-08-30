import type { Chapter } from "@/types/content";

export const sdChapter5: Chapter = {
  id: "sd-chapter-5",
  number: 5,
  title: "Designing a real system end to end",
  summary:
    "Everything so far — estimation, API design, consistency trade-offs, sharding — comes together in one worked example: a URL shortener, designed from a blank page to a system that can actually hold up at scale.",
  introducesComponents: [],
  lessons: [
    {
      id: "sd-ch5-lesson-1",
      title: "From a naive first draft to a defensible design",
      motivation:
        "You've been asked to design a URL shortener: create a short link, redirect it to the original URL, billions of redirects a day. A first draft that 'just works' looks nothing like a design that can actually take that load.",
      conceptIds: [
        "tradeoffAnalysis",
        "cdn",
        "cache",
        "sharding",
        "messageQueue",
        "singlePointOfFailure",
      ],
      scenario: {
        id: "sd-ch5-scenario-1",
        title: "Designing a URL shortener end to end",
        description:
          "Toggle between a naive single-server design and one using CDN caching, an application cache, sharding, and an async analytics queue.",
        simulationId: "sd-chapter5-url-shortener",
      },
      knowledgeChecks: [
        {
          id: "sd-ch5-kc-correct",
          kind: "correct",
          prompt:
            "The naive design logs analytics synchronously, inside the redirect request, before responding to the user.",
          conceptIds: ["messageQueue", "tradeoffAnalysis"],
          flawedStatement:
            "Logging analytics inline has no real downside as long as the write is fast.",
          options: [
            {
              id: "a",
              label:
                "Correct — a fast write adds negligible latency either way",
              correct: false,
              feedback:
                "Even a fast write adds real, avoidable latency to every single user-facing redirect, and ties the redirect's success to the analytics write succeeding too.",
            },
            {
              id: "b",
              label:
                "Incorrect — it adds unnecessary latency and coupling to something the user doesn't need to wait for",
              correct: true,
              feedback:
                "Correct. Moving it to a queue (Chapter 6 of Foundations) removes both problems.",
            },
          ],
        },
        {
          id: "sd-ch5-kc-compare",
          kind: "compare",
          prompt:
            "For an extremely popular short link requested millions of times a day, which single change has the biggest impact on both latency and database load?",
          conceptIds: ["cdn", "cache"],
          options: [
            {
              id: "a",
              label: "Sharding the database further",
              correct: false,
              feedback:
                "Sharding helps distribute load across the dataset, but a single extremely hot key still concentrates traffic — it doesn't address a hot, popular redirect the way caching does.",
            },
            {
              id: "b",
              label:
                "Caching the redirect (ideally all the way at the CDN edge)",
              correct: true,
              feedback:
                "Correct. For a read that's identical millions of times over, caching (especially at the edge) removes almost all of the repeated cost.",
            },
          ],
        },
        {
          id: "sd-ch5-kc-reconstruct",
          kind: "reconstruct",
          prompt:
            "From memory, reconstruct the path a cache-miss redirect request takes through the designed system, in order.",
          conceptIds: ["cdn", "loadBalancer", "cache", "sharding"],
          items: [
            { id: "p1", label: "CDN edge (cache miss)" },
            { id: "p2", label: "Load balancer" },
            { id: "p3", label: "Redirect server" },
            { id: "p4", label: "Cache (checked first)" },
            { id: "p5", label: "Sharded database (on cache miss)" },
          ],
        },
        {
          id: "sd-ch5-kc-explain",
          kind: "explain",
          prompt:
            "Explain why the design's queue and cache are each justified by a specific requirement, rather than being included just because they're common in system design answers.",
          conceptIds: ["tradeoffAnalysis"],
          guidance:
            "Name the specific problem each one solves for this system.",
          modelAnswerPoints: [
            "The cache is justified by an extremely read-heavy, highly repeated access pattern (the same popular redirects requested constantly)",
            "The queue is justified by decoupling a side effect (analytics) that the user doesn't need to wait for from the user-facing critical path",
            "Neither is included just because it's 'best practice' — each addresses a specific, named requirement of this system",
          ],
        },
      ],
    },
  ],
};
