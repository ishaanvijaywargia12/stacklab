import type { Concept } from "@/types/content";

export const sdChapter2Concepts: Concept[] = [
  {
    id: "rateLimiting",
    name: "Rate limiting",
    category: "System design",
    oneLiner:
      "Rate limiting caps how many requests a client can make in a given time window, protecting the system from being overwhelmed — accidentally or deliberately.",
    simple: {
      explanation:
        "Rate limiting is a bouncer that says 'you can only come in this many times per minute.' It protects the system from one client (or an attacker) hogging all the capacity everyone else needs.",
      analogy:
        "Like a theme park ride that only lets a certain number of people through the gate per minute, no matter how many are waiting.",
      example:
        "An API allows 100 requests per minute per user; the 101st request in that minute gets rejected with a 429 status.",
    },
    technical: {
      explanation:
        "Rate limiting is typically implemented with an algorithm like token bucket (a bucket refills at a fixed rate; each request consumes a token, and an empty bucket rejects requests) or sliding window counters. It's usually applied at the edge (a gateway or reverse proxy) before requests reach application servers, and identified per API key, user, or IP.",
      dataFlow:
        "Request arrives → rate limiter checks the caller's current usage against their limit → allowed (forward to backend) or rejected (429 Too Many Requests, often with a Retry-After header).",
      tradeoffs: [
        "Too strict a limit frustrates legitimate high-usage clients; too loose a limit fails to protect the system — the right limit depends on real observed usage patterns, not a guess.",
      ],
      exampleConfig: {
        language: "text",
        code: "// Token bucket, conceptually:\nbucket.capacity = 100\nbucket.refillRate = 100 per 60s\nonRequest(): if bucket.tokens > 0: consume 1, allow\n             else: reject (429)",
      },
    },
    componentKind: "loadBalancer",
    responsibility:
      "Reject or delay requests that exceed an allowed rate, before they can overwhelm downstream systems.",
    whyIntroduced:
      "Without it, a single misbehaving client (a buggy retry loop, a scraper, or an attacker) can consume capacity meant for everyone else, or trigger cascading overload downstream.",
    input: "An incoming request, identified by caller (API key/user/IP)",
    output:
      "The request forwarded normally, or rejected with a 429 and a retry hint",
    whereItRuns:
      "Usually at the edge — an API gateway or reverse proxy — before requests reach application servers.",
    toolExamples: [
      {
        name: "Cloudflare Rate Limiting",
        category: "Edge rate limiter",
        problemSolved:
          "Applying rate limits at the network edge, before traffic reaches origin servers at all.",
        alternative:
          "An in-application rate limiter (e.g. backed by Redis counters) when edge-level control isn't available.",
        whyNotAlwaysRequired:
          "An internal tool with a small, trusted set of callers may not need enforced limits at all.",
      },
    ],
    commonlyConfusedWith: [
      {
        conceptId: "circuitBreaker",
        distinction:
          "Rate limiting controls how much a caller is allowed to send; a circuit breaker protects a caller from a struggling downstream dependency. They solve opposite-direction problems.",
      },
    ],
    commonFailure:
      "Rate limiting by IP address alone, which unfairly throttles many legitimate users behind a shared corporate NAT or mobile carrier IP.",
    relatedConceptIds: ["throttling", "api", "loadBalancer"],
    resources: [
      {
        label: "Cloudflare: What is rate limiting?",
        url: "https://www.cloudflare.com/learning/bots/what-is-rate-limiting/",
        source: "Cloudflare Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Describe the token bucket algorithm for rate limiting in your own words.",
      scenarioQuestion:
        "Your API's rate limiter is IP-based, and legitimate users behind a large company's shared IP are getting throttled together. How would you fix this?",
      commonWeakAnswer:
        "Just raise the limit for everyone, which reopens the system to the abuse the limiter was meant to prevent.",
      strongAnswerPoints: [
        "Key the rate limit by authenticated user or API key instead of IP, when authentication is available",
        "Consider a higher shared limit for known-shared IP ranges, if identifiable",
        "Recognize the trade-off: any keying strategy has some failure mode; pick the one that matches your actual callers",
      ],
    },
  },
  {
    id: "throttling",
    name: "Throttling",
    category: "System design",
    oneLiner:
      "Throttling slows down or queues excess requests instead of outright rejecting them, smoothing a burst rather than dropping it.",
    simple: {
      explanation:
        "Instead of turning people away when there's a rush, throttling makes them wait their turn — like a queue outside a popular restaurant instead of just closing the door.",
      example:
        "A batch job's requests are delayed and spread out over a minute instead of firing all at once and getting rejected.",
    },
    technical: {
      explanation:
        "Throttling and rate limiting are closely related; the distinction is what happens to excess requests — throttling delays/queues them to smooth demand, while strict rate limiting simply rejects them once a limit is exceeded. Systems often combine both: reject far beyond the limit, throttle moderately over it.",
    },
    whenUnnecessary:
      "For strictly abuse-prevention use cases (stopping a malicious scraper), outright rejection (rate limiting) is usually more appropriate than smoothing their traffic.",
    relatedConceptIds: ["rateLimiting"],
    resources: [
      {
        label: "MDN: HTTP 429 status code",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429",
        source: "MDN",
      },
    ],
  },
  {
    id: "pagination",
    name: "Pagination",
    category: "System design",
    oneLiner:
      "Pagination splits a large result set into smaller pages, so a single request never has to return (or the client render) everything at once.",
    simple: {
      explanation:
        "If an API could return a million rows in one response, that would be slow and wasteful. Pagination returns them a page at a time instead.",
      example: "GET /notes?page=2&pageSize=20 returns notes 21–40.",
    },
    technical: {
      explanation:
        "Offset-based pagination (page/pageSize, or limit/offset) is simple but degrades on large offsets and can skip/duplicate rows if data changes between requests. Cursor-based pagination (a stable pointer, like 'give me everything after id 1042') avoids that instability and scales better on large, frequently-changing tables, at the cost of not supporting arbitrary 'jump to page 50' navigation.",
      tradeoffs: [
        "Offset pagination is easier to implement and supports arbitrary page jumps; cursor pagination is more correct and performant at scale but only supports sequential paging.",
      ],
    },
    relatedConceptIds: ["api", "endpoint", "index"],
    resources: [
      {
        label: "PostgreSQL: LIMIT and OFFSET",
        url: "https://www.postgresql.org/docs/current/queries-limit.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "apiVersioning",
    name: "API versioning",
    category: "System design",
    oneLiner:
      "API versioning lets an API's contract evolve without breaking clients that depend on the previous version.",
    simple: {
      explanation:
        "Once other people or apps depend on an API, you can't just change how it works overnight — versioning lets you introduce a new version while the old one keeps working for existing users.",
      example:
        "/api/v1/notes continues working while /api/v2/notes ships a changed response shape.",
    },
    technical: {
      explanation:
        "Common strategies: URL path versioning (/v1/, /v2/), header-based versioning (an Accept or custom header), or none at all for internal-only APIs where client and server always deploy together. The right strategy depends on how many independent consumers exist and how much control you have over when they upgrade.",
      tradeoffs: [
        "Supporting multiple live versions simultaneously adds real maintenance cost — every version needs to keep working until it's formally deprecated and its consumers have migrated.",
      ],
    },
    whenUnnecessary:
      "An internal API where the frontend and backend are always deployed together in lockstep often doesn't need formal versioning at all.",
    relatedConceptIds: ["api", "endpoint"],
    resources: [
      {
        label:
          "MDN: HTTP content negotiation (used in some versioning strategies)",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation",
        source: "MDN",
      },
    ],
  },
];
