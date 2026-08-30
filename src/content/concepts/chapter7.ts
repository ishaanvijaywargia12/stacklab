import type { Concept } from "@/types/content";

export const chapter7Concepts: Concept[] = [
  {
    id: "fileStorage",
    name: "File storage",
    category: "Files and content delivery",
    oneLiner:
      "File storage is any place that holds raw files, as opposed to structured rows in a database.",
    simple: {
      explanation:
        'Some things aren\'t really "database data" — like an uploaded image. They need a place built for storing files.',
      example:
        "A note's attached image is a file, not a row in the notes table.",
    },
    technical: {
      explanation:
        "Files can be stored on a server's local disk (simple but doesn't scale across multiple servers or survive that one server dying) or in a dedicated storage system built for exactly this.",
    },
    relatedConceptIds: ["objectStorage", "dbVsObjectStorage"],
    resources: [
      {
        label: "MDN: Sending form data (file uploads)",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Sending_forms_through_JavaScript",
        source: "MDN",
      },
    ],
  },
  {
    id: "objectStorage",
    name: "Object storage",
    category: "Files and content delivery",
    oneLiner:
      "Object storage is a system built specifically to store and serve large files reliably at scale.",
    simple: {
      explanation:
        "Object storage is a dedicated, very reliable warehouse for files, separate from your database and your servers, that any server can pull from.",
      example:
        "Uploaded note images are stored in object storage rather than on a single server's disk.",
    },
    technical: {
      explanation:
        'Object storage stores each file as an opaque "object" (data + metadata) addressed by a key, without the folder-hierarchy or partial-edit semantics of a traditional filesystem. It scales independently of application servers and is usually the origin an CDN pulls from.',
      dataFlow:
        "Client uploads file → backend generates/validates a storage key → file written to object storage → key referenced from the database.",
    },
    componentKind: "objectStorage",
    responsibility:
      "Durably store and serve large binary files (images, attachments) outside of application servers and the database.",
    whyIntroduced:
      "Storing image uploads on the backend server's own disk breaks the moment there's more than one server instance, and bloats the database if stored there instead.",
    input: "A file to store, addressed by a key",
    output: "The stored file bytes, served back by key",
    whereItRuns: "A separate, dedicated storage service.",
    toolExamples: [
      {
        name: "Cloudflare R2",
        category: "Object storage",
        problemSolved:
          "Durable, scalable file storage decoupled from application servers.",
        alternative: "Amazon S3, or local disk for a single-server prototype.",
        whyNotAlwaysRequired:
          "A prototype with no real file uploads, or one running on a single server that never needs to scale, can defer this.",
      },
    ],
    commonlyConfusedWith: [
      {
        conceptId: "database",
        distinction:
          "A database is for structured, queryable records; object storage is for large opaque files referenced by structured records.",
      },
    ],
    relatedConceptIds: ["dbVsObjectStorage", "cdn"],
    resources: [
      {
        label: "Cloudflare: What is object storage?",
        url: "https://www.cloudflare.com/learning/cloud/what-is-object-storage/",
        source: "Cloudflare Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why not just store uploaded images directly in the database?",
      scenarioQuestion:
        "Your app stores image uploads as binary blobs in the database. What problems will you hit as usage grows?",
      commonWeakAnswer:
        '"Databases can\'t store files" (not quite true — the real issue is fitness for purpose).',
      strongAnswerPoints: [
        "Large blobs bloat the database, slow down backups, and hurt cache efficiency for actual query data",
        "Object storage is purpose-built for large files and typically far cheaper per GB",
        "The database should hold a reference (key/URL) to the file, not the file itself",
      ],
    },
  },
  {
    id: "dbVsObjectStorage",
    name: "Database versus object storage",
    category: "Files and content delivery",
    oneLiner:
      "Use a database for structured, queryable data; use object storage for large files referenced by that data.",
    simple: {
      explanation:
        'The database keeps track of "what exists and how it relates," while object storage holds the actual big files those records point to.',
      example:
        'The notes table has an "image_key" column pointing to the actual image sitting in object storage.',
    },
    technical: {
      explanation:
        "This split keeps the database small, fast, and easy to back up, while letting file storage scale and be served (often via a CDN) independently.",
    },
    relatedConceptIds: ["database", "objectStorage"],
    resources: [
      {
        label: "PostgreSQL: Large objects (and why they're a special case)",
        url: "https://www.postgresql.org/docs/current/largeobjects.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "origin",
    name: "Origin",
    category: "Files and content delivery",
    oneLiner:
      "The origin is the original, authoritative server or storage location a CDN fetches content from.",
    simple: {
      explanation:
        "The origin is where a file actually lives for real — the CDN's copies are just fast, temporary duplicates of it.",
      example: "Your object storage bucket is the origin for uploaded images.",
    },
    technical: {
      explanation:
        "On a CDN cache miss, the request is forwarded to the origin, the response is cached at the edge per its cache headers, and returned. The origin sees dramatically less traffic once the CDN is warm.",
    },
    relatedConceptIds: ["cdn", "objectStorage"],
    resources: [
      {
        label: "Cloudflare: Origin server",
        url: "https://www.cloudflare.com/learning/cdn/glossary/origin-server/",
        source: "Cloudflare Docs",
      },
    ],
  },
  {
    id: "cdn",
    name: "CDN",
    category: "Files and content delivery",
    oneLiner:
      "A CDN caches content at many locations around the world, so users get it from somewhere physically close to them.",
    simple: {
      explanation:
        "Instead of every user in the world fetching a file from one server far away, a CDN keeps copies scattered around the globe, so people get it from nearby.",
      example:
        "A user in Tokyo requesting an image gets it from a nearby edge location instead of a server in Virginia.",
    },
    technical: {
      explanation:
        "A CDN is a network of edge locations that cache origin content close to users, guided by cache-control headers set by the origin. This reduces latency (physical distance) and reduces load on the origin.",
      dataFlow:
        "User request → nearest edge location → cache hit (serve immediately) or cache miss (fetch from origin, cache it, then serve).",
      tradeoffs: [
        "Dramatically reduces latency and origin load for cacheable content, but adds another layer where stale content or cache-control misconfiguration can hide bugs.",
      ],
    },
    componentKind: "cdn",
    responsibility:
      "Serve cacheable content from a location physically close to the requesting user.",
    whyIntroduced:
      "A single origin server far from some users adds real, physics-bound latency that no amount of server power fixes — a CDN addresses distance directly.",
    input: "A content request, routed to the nearest edge location",
    output:
      "The cached content, or a freshly-fetched-and-now-cached copy on a miss",
    whereItRuns:
      "A globally distributed network of edge locations, typically operated by a managed provider.",
    toolExamples: [
      {
        name: "Cloudflare CDN",
        category: "Content delivery network",
        problemSolved:
          "Serving static/cacheable content from edge locations near users worldwide.",
        alternative: "A cloud provider's built-in CDN service.",
        whyNotAlwaysRequired:
          "An app with users all in one region, or with mostly non-cacheable dynamic content, gets little benefit.",
      },
    ],
    whenUnnecessary:
      "Purely dynamic, per-user content that can't be cached gains little from a CDN.",
    commonFailure:
      "Serving stale content because cache-control headers were set too generously for content that changes.",
    relatedConceptIds: ["origin", "edgeLocation", "cacheControl"],
    resources: [
      {
        label: "Cloudflare: What is a CDN?",
        url: "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/",
        source: "Cloudflare Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "How does a CDN reduce latency for users far from your servers?",
      scenarioQuestion:
        "Users report seeing an old version of an image after you replaced it. What's the likely cause and fix?",
      commonWeakAnswer: '"Clear their browser cache" as the only answer.',
      strongAnswerPoints: [
        "The CDN edge is likely still serving a cached copy per its TTL/cache-control",
        "Fix options: cache-busting via a versioned URL/filename, or explicitly purging the CDN cache",
        "Distinguish browser cache from CDN edge cache as two separate layers",
      ],
    },
  },
  {
    id: "edgeLocation",
    name: "Edge location",
    category: "Files and content delivery",
    oneLiner:
      "An edge location is one physical point of presence in a CDN's network, close to a group of users.",
    simple: {
      explanation:
        "Think of edge locations as the CDN's many small warehouses spread around the world, each serving nearby customers.",
      example:
        "A CDN might have edge locations in Tokyo, Frankfurt, and São Paulo.",
    },
    technical: {
      explanation:
        "A user's request is routed (often via DNS/Anycast) to the nearest edge location with acceptable health/capacity, which serves from its local cache or fetches from origin on a miss.",
    },
    relatedConceptIds: ["cdn", "origin"],
    resources: [
      {
        label: "Cloudflare: Anycast network",
        url: "https://www.cloudflare.com/learning/cdn/glossary/anycast-network/",
        source: "Cloudflare Docs",
      },
    ],
  },
  {
    id: "cacheControl",
    name: "Cache-Control",
    category: "Files and content delivery",
    oneLiner:
      "Cache-Control is the HTTP header that tells caches (browsers, CDNs) how long and how they're allowed to keep a response.",
    simple: {
      explanation:
        'It\'s an instruction from the server: "you can keep this for an hour" or "never cache this, it changes constantly."',
      example:
        "Cache-Control: max-age=3600 tells caches this response is good for one hour.",
    },
    technical: {
      explanation:
        "Directives include max-age (freshness lifetime), no-store (never cache), no-cache (revalidate before use), and private/public (who's allowed to cache it). Every caching layer in the path is expected to respect these directives.",
      exampleConfig: {
        language: "text",
        code: "Cache-Control: public, max-age=86400, immutable",
      },
    },
    relatedConceptIds: ["cdn", "headers"],
    resources: [
      {
        label: "MDN: Cache-Control",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control",
        source: "MDN",
      },
    ],
  },
  {
    id: "bandwidth",
    name: "Bandwidth",
    category: "Files and content delivery",
    oneLiner:
      "Bandwidth is how much data can be transferred per second, distinct from latency (how long the first byte takes).",
    simple: {
      explanation:
        "Bandwidth is the size of the pipe; latency is how long before anything starts flowing through it. A wide pipe that takes a while to start is still slow to begin with.",
      example:
        "A high-bandwidth connection still feels slow for tiny requests if latency is high.",
    },
    technical: {
      explanation:
        "Large file transfers are bandwidth-bound; small, frequent requests are latency-bound. Optimizing one doesn't fix the other — a CDN mainly reduces latency and origin bandwidth cost, not a client's own last-mile bandwidth.",
    },
    relatedConceptIds: ["latency", "cdn"],
    resources: [
      {
        label: "MDN: Understanding latency and bandwidth",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Understanding_latency",
        source: "MDN",
      },
    ],
  },
  {
    id: "uploadFlow",
    name: "Upload flow",
    category: "Files and content delivery",
    oneLiner:
      "The upload flow is the path a file takes from the user's device into durable storage.",
    simple: {
      explanation:
        "When you attach an image to a note, it travels from your device, through the backend, into storage — that path is the upload flow.",
      example:
        "Browser → backend → object storage, with the database updated to reference the new file.",
    },
    technical: {
      explanation:
        "A simple flow routes the file through the backend; a common optimization at scale has the backend issue a short-lived signed URL so the client uploads directly to object storage, skipping the backend for the large transfer itself.",
    },
    relatedConceptIds: ["objectStorage", "downloadFlow"],
    resources: [
      {
        label: "MDN: Sending files with fetch",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
        source: "MDN",
      },
    ],
  },
  {
    id: "downloadFlow",
    name: "Download flow",
    category: "Files and content delivery",
    oneLiner:
      "The download flow is the path a file takes from storage back to a requesting user.",
    simple: {
      explanation:
        "When someone views an attached image, it travels from storage (ideally via a nearby CDN edge) back to their browser.",
      example:
        "CDN edge (cache hit) → user, or CDN edge → origin (object storage) → user on a miss.",
    },
    technical: {
      explanation:
        "A well-designed download flow puts a CDN in front of object storage so repeat downloads are served from the edge instead of hitting origin storage every time.",
    },
    relatedConceptIds: ["cdn", "uploadFlow"],
    resources: [
      {
        label: "Cloudflare: Caching static assets",
        url: "https://developers.cloudflare.com/cache/",
        source: "Cloudflare Docs",
      },
    ],
  },
];
