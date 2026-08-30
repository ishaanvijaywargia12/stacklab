import type { Chapter } from "@/types/content";

export const chapter5: Chapter = {
  id: "chapter-5",
  number: 5,
  title: "Caching",
  summary:
    "The database is correct but slower than it needs to be for the same popular note being read over and over. This chapter introduces a cache — and its sharpest edge case.",
  introducesComponents: ["cache"],
  lessons: [
    {
      id: "ch5-lesson-1",
      title: "A cache speeds up repeats — and can lie if you're not careful",
      motivation:
        "The same popular note gets requested constantly. Hitting the database every single time is correct, but wasteful. Is there a faster path for data that hasn't changed?",
      conceptIds: [
        "cache",
        "cacheKey",
        "cacheValue",
        "cacheHit",
        "cacheMiss",
        "expiration",
        "eviction",
        "staleData",
        "cacheInvalidation",
        "cacheNotReplaceDb",
      ],
      scenario: {
        id: "ch5-scenario-1",
        title: "Caching note reads",
        description:
          "Switch between a first request (miss), a repeated request (hit), and a request right after an update (stale).",
        simulationId: "chapter5-caching",
      },
      knowledgeChecks: [
        {
          id: "ch5-kc-explain-stale",
          kind: "explain",
          prompt:
            'In the "stale" scenario, the cache returned an outdated title. Explain exactly why that happened.',
          conceptIds: ["staleData", "cacheInvalidation"],
          guidance:
            "Point to the specific gap between the database write and the cache's knowledge.",
          modelAnswerPoints: [
            "The database was updated directly, but nothing told the cache that its stored copy was now outdated",
            "The cache entry hadn't hit its TTL yet, so it was still served as if valid",
            "Fixing this requires either invalidating the cache entry on write, or accepting a bounded staleness window via a shorter TTL",
          ],
        },
        {
          id: "ch5-kc-compare",
          kind: "compare",
          prompt:
            "Which change reduces staleness risk the most directly, without adding write-path complexity?",
          conceptIds: ["expiration", "cacheInvalidation"],
          options: [
            {
              id: "a",
              label: "Shortening the cache's expiration (TTL)",
              correct: true,
              feedback:
                "Correct — a shorter TTL bounds how long stale data can be served, without needing to touch the write path at all.",
            },
            {
              id: "b",
              label: "Increasing the cache's memory size",
              correct: false,
              feedback:
                "More memory reduces evictions, but has nothing to do with how long a value is trusted after the real data changes.",
            },
          ],
        },
        {
          id: "ch5-kc-correct",
          kind: "correct",
          prompt:
            "A teammate says: \"Let's just store all our notes in the cache instead of the database — it's faster.\" What's wrong with this plan?",
          conceptIds: ["cacheNotReplaceDb"],
          flawedStatement:
            "A cache can safely replace a database as the only copy of important data.",
          options: [
            {
              id: "a",
              label: "Nothing — caches are fast, so this is a good idea",
              correct: false,
              feedback:
                "A cache typically has no durability guarantee; an eviction or restart can lose data with no way to recover it.",
            },
            {
              id: "b",
              label:
                "A cache isn't durable — data can be evicted or lost on restart with nothing to recover it from",
              correct: true,
              feedback:
                "Correct. The database (or another durable store) needs to remain the source of truth; the cache only ever holds a disposable copy.",
            },
          ],
        },
        {
          id: "ch5-kc-connect",
          kind: "connect",
          prompt: "Match each caching term to its definition.",
          conceptIds: ["cacheHit", "cacheMiss", "eviction", "expiration"],
          left: [
            { id: "cacheHit", label: "Cache hit" },
            { id: "cacheMiss", label: "Cache miss" },
            { id: "eviction", label: "Eviction" },
            { id: "expiration", label: "Expiration" },
          ],
          right: [
            { id: "r1", label: "The requested data was found in the cache" },
            {
              id: "r2",
              label:
                "The requested data was not in the cache, so the real source was queried",
            },
            {
              id: "r3",
              label:
                "An entry is removed early to make room for something else",
            },
            {
              id: "r4",
              label:
                "An entry is removed automatically after a set amount of time",
            },
          ],
          answer: {
            cacheHit: "r1",
            cacheMiss: "r2",
            eviction: "r3",
            expiration: "r4",
          },
        },
      ],
    },
  ],
};
