import type { Concept } from "@/types/content";

export const chapter5Concepts: Concept[] = [
  {
    id: "cache",
    name: "Cache",
    category: "Caching",
    oneLiner:
      "A cache is a fast, small store that keeps a copy of frequently-needed data so you don't have to fetch it the slow way every time.",
    simple: {
      explanation:
        "A cache remembers the answer to a question you asked recently, so next time you ask, it can answer instantly instead of doing all the work again.",
      analogy:
        "Like keeping a sticky note with an answer you look up often, instead of looking it up from scratch every time.",
      example:
        "The 10 most recently viewed notes are kept in a cache for instant loading.",
    },
    technical: {
      explanation:
        "A cache trades some staleness risk and memory usage for dramatically lower latency on repeated reads. It sits between the application and the slower source of truth (usually a database).",
      tradeoffs: [
        "Faster reads, but the cached copy can become stale, and cache infrastructure adds operational complexity.",
      ],
    },
    componentKind: "cache",
    responsibility:
      "Serve frequently-requested data quickly without hitting the slower database every time.",
    whyIntroduced:
      "The database is correct but relatively slow under repeated identical reads — a cache removes that repeated cost.",
    input: 'A cache key (e.g. "note:42")',
    output: "The cached value, or a signal that it's not present (a miss)",
    whereItRuns:
      "Often a separate in-memory service, sometimes co-located with the application.",
    toolExamples: [
      {
        name: "Redis",
        category: "In-memory cache / key-value store",
        problemSolved:
          "Extremely fast key-based reads and writes, with optional expiration.",
        alternative:
          "Memcached, or an in-process cache for a single-server app.",
        whyNotAlwaysRequired:
          "A low-traffic app or one where the database is already fast enough for its access pattern doesn't need a cache yet.",
      },
    ],
    whenUnnecessary:
      "When the underlying data changes on nearly every read, or read volume is low enough that the database already handles it comfortably.",
    commonFailure:
      "Serving stale data after the underlying record changed but the cache was never invalidated.",
    relatedConceptIds: ["cacheHit", "cacheMiss", "cacheInvalidation"],
    resources: [
      {
        label: "Redis: What is caching?",
        url: "https://redis.io/glossary/database-caching/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "cacheKey",
    name: "Cache key",
    category: "Caching",
    oneLiner:
      "The cache key is the identifier used to look up (and later invalidate) a specific cached value.",
    simple: {
      explanation:
        "The key is how you name what you're storing, so you can ask for exactly that thing again later.",
      example: '"note:42" identifies the cached copy of note #42.',
    },
    technical: {
      explanation:
        "Cache keys should be designed deliberately — including enough context (e.g. a version or filter parameters) to avoid accidentally serving the wrong cached data for a different request shape.",
    },
    relatedConceptIds: ["cache", "cacheValue"],
    resources: [
      {
        label: "Redis: Keys",
        url: "https://redis.io/docs/latest/develop/use/keyspace/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "cacheValue",
    name: "Cache value",
    category: "Caching",
    oneLiner: "The cache value is the actual data stored under a cache key.",
    simple: {
      explanation:
        "Whatever you're remembering — the note's content, a computed result, anything worth not recomputing.",
      example: "The cached JSON for note #42.",
    },
    technical: {
      explanation:
        "Cache values are often serialized (e.g. JSON or a binary format) since most caches store simple byte strings rather than rich objects.",
    },
    relatedConceptIds: ["cacheKey", "cache"],
    resources: [
      {
        label: "Redis: Data types",
        url: "https://redis.io/docs/latest/develop/data-types/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "cacheHit",
    name: "Cache hit",
    category: "Caching",
    oneLiner:
      "A cache hit is when the requested data is found in the cache, avoiding a trip to the database.",
    simple: {
      explanation:
        'A hit means "good news, I already had that" — fast and cheap.',
      example:
        "Requesting note #42 twice in a row: the second request is a cache hit.",
    },
    technical: {
      explanation:
        "Cache hit rate (hits ÷ total requests) is a key metric — a low hit rate means the cache isn't earning its complexity for that workload.",
    },
    relatedConceptIds: ["cache", "cacheMiss"],
    resources: [
      {
        label: "Redis: Caching patterns",
        url: "https://redis.io/docs/latest/develop/get-started/document-database/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "cacheMiss",
    name: "Cache miss",
    category: "Caching",
    oneLiner:
      "A cache miss is when the requested data is not in the cache, so the system must fetch it from the real source.",
    simple: {
      explanation:
        'A miss means "I don\'t have that yet" — so the app has to go ask the database, then usually saves the answer in the cache for next time.',
      example: "The very first request for note #42 is always a cache miss.",
    },
    technical: {
      explanation:
        "On a miss, the standard pattern (cache-aside) is: query the database, return the result, and write it into the cache so subsequent requests hit.",
      dataFlow:
        "Request → cache lookup (miss) → database query → response returned → cache updated with the new value.",
    },
    relatedConceptIds: ["cacheHit", "database"],
    resources: [
      {
        label: "Redis: Caching patterns",
        url: "https://redis.io/docs/latest/develop/get-started/document-database/",
        source: "Redis Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Walk through what happens on a cache miss, end to end.",
      scenarioQuestion:
        'Right after a cache is deployed empty (a "cold cache"), what happens to database load?',
      commonWeakAnswer:
        '"The cache handles it" without acknowledging the cold-start spike.',
      strongAnswerPoints: [
        "Every request is a miss until the cache warms up, so the database sees full load initially",
        'A sudden burst of misses across many keys at once is sometimes called a "cache stampede"',
        "Mitigations include pre-warming, staggered expirations, or request coalescing",
      ],
    },
  },
  {
    id: "expiration",
    name: "Expiration",
    category: "Caching",
    oneLiner:
      "Expiration is a time limit after which a cached value is considered too old to trust and is discarded.",
    simple: {
      explanation:
        "A cached answer is only kept for a while, then it's thrown out automatically so the app doesn't rely on very old data forever.",
      example:
        "A cached note expires after 60 seconds; after that, the next request is a miss again.",
    },
    technical: {
      explanation:
        "Expiration (TTL — time to live) bounds staleness automatically without requiring explicit invalidation logic, at the cost of occasionally discarding still-valid data early.",
      tradeoffs: [
        "A short TTL limits staleness but increases database load; a long TTL reduces load but risks serving outdated data longer.",
      ],
    },
    relatedConceptIds: ["cache", "staleData", "eviction"],
    resources: [
      {
        label: "Redis: EXPIRE",
        url: "https://redis.io/docs/latest/commands/expire/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "eviction",
    name: "Eviction",
    category: "Caching",
    oneLiner:
      "Eviction is the cache removing an entry to make room, before its expiration time is even up.",
    simple: {
      explanation:
        "If the cache is full, it has to throw something out to make space — even if that thing hadn't technically expired yet.",
      example:
        "A memory-limited cache evicts the least-recently-used note to make room for a new one.",
    },
    technical: {
      explanation:
        "Eviction policies (like LRU — least recently used) decide what to remove under memory pressure. This is different from expiration: eviction happens because of capacity limits, not because time ran out.",
    },
    relatedConceptIds: ["expiration", "cache"],
    resources: [
      {
        label: "Redis: Eviction policies",
        url: "https://redis.io/docs/latest/develop/reference/eviction/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "staleData",
    name: "Stale data",
    category: "Caching",
    oneLiner:
      "Stale data is cached data that no longer matches the real, current data in the source of truth.",
    simple: {
      explanation:
        "If a note gets updated but the cache still has the old version, the cache is now lying — that's staleness.",
      example:
        "You edit a note's title, but the cache still returns the old title for a little while.",
    },
    technical: {
      explanation:
        "Staleness is an inherent tradeoff of caching, not a bug by itself — the real question is whether your invalidation strategy keeps it within an acceptable window for your use case.",
      failureBehavior:
        "Without any invalidation strategy, updates can be invisible to readers until the TTL naturally expires.",
    },
    relatedConceptIds: ["cacheInvalidation", "expiration"],
    resources: [
      {
        label: "Redis: Cache invalidation patterns",
        url: "https://redis.io/docs/latest/develop/get-started/document-database/",
        source: "Redis Docs",
      },
    ],
  },
  {
    id: "cacheInvalidation",
    name: "Cache invalidation",
    category: "Caching",
    oneLiner:
      "Cache invalidation is explicitly removing or updating a cached value the moment its source data changes.",
    simple: {
      explanation:
        'Instead of waiting for a cached answer to expire on its own, you actively tell the cache "that\'s outdated now" the moment the real data changes.',
      example:
        "When a note is edited, the app deletes that note's cache entry immediately.",
    },
    technical: {
      explanation:
        "Invalidation can be write-through (update the cache at write time), or a delete-on-write followed by a lazy re-population on the next read. Famously one of the harder problems in computer science because it requires reliably tracking every place a value could be cached.",
      tradeoffs: [
        "Precise invalidation reduces staleness but adds coupling between write paths and cache logic.",
      ],
    },
    whenUnnecessary:
      "If a short TTL already gives an acceptable staleness window for the use case, explicit invalidation may not be worth the complexity.",
    relatedConceptIds: ["staleData", "cache"],
    resources: [
      {
        label: "Redis: Caching",
        url: "https://redis.io/docs/latest/develop/get-started/document-database/",
        source: "Redis Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why is cache invalidation considered a genuinely hard problem?",
      scenarioQuestion:
        "A user edits a note and immediately reloads the page, but sees the old content. What are the possible causes?",
      commonWeakAnswer:
        '"The cache is broken" with no specific mechanism named.',
      strongAnswerPoints: [
        "The write path may not invalidate the specific cache key that the read path uses",
        "There could be multiple cache layers (CDN, app cache) and only one was invalidated",
        "A short TTL as a safety net limits how long this kind of bug stays visible",
      ],
    },
  },
  {
    id: "cacheNotReplaceDb",
    name: "Why a cache does not replace a database",
    category: "Caching",
    oneLiner:
      "A cache is not durable and not the source of truth — it can be wiped at any time without losing real data.",
    simple: {
      explanation:
        "If the cache disappears, nothing important is actually lost, because the database still has the real answer. That's the whole point of a cache.",
      example:
        "Restarting the cache loses everything in it, but every note is still safe in the database.",
    },
    technical: {
      explanation:
        "A cache typically has no durability guarantees and may not preserve data across a restart. Treating a cache as your only copy of data is a design mistake, not a caching strategy.",
      failureBehavior:
        "If application code accidentally treats cache-only data as durable, an eviction or restart silently loses it.",
    },
    relatedConceptIds: ["cache", "database"],
    resources: [
      {
        label: "Redis: Persistence (why it's optional)",
        url: "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/",
        source: "Redis Docs",
      },
    ],
  },
];
