import type { Concept } from "@/types/content";

export const chapter4Concepts: Concept[] = [
  {
    id: "bottleneck",
    name: "Bottleneck",
    category: "Scaling",
    oneLiner:
      "A bottleneck is the single slowest or most constrained part of a system that limits how fast the whole thing can go.",
    simple: {
      explanation:
        "No matter how fast the rest of the system is, everything is limited by its slowest part.",
      analogy:
        "A highway with four lanes that narrows to one — traffic speed is set by that one lane, not the other four.",
      example:
        "One overloaded server can make an entire app feel slow even if the database is fine.",
    },
    technical: {
      explanation:
        "Identifying a bottleneck requires measuring, not guessing — CPU, memory, database connections, or network can each be the constraint depending on the workload.",
      tradeoffs: [
        "Fixing the wrong bottleneck (e.g. scaling servers when the database is the real limit) wastes effort and money.",
      ],
    },
    relatedConceptIds: ["cpuMemory", "horizontalScaling"],
    resources: [
      {
        label: "MDN: Performance",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance",
        source: "MDN",
      },
    ],
  },
  {
    id: "cpuMemory",
    name: "CPU and memory",
    category: "Scaling",
    oneLiner:
      "CPU is how much computation a server can do at once; memory is how much data it can hold ready for fast access.",
    simple: {
      explanation:
        'CPU is the "thinking speed," memory is the "how much can it keep in its head at once." A server can run out of either.',
      example:
        "A server handling many requests at once can run out of CPU even with plenty of memory free, or vice versa.",
    },
    technical: {
      explanation:
        "CPU exhaustion causes requests to queue and latency to rise; memory exhaustion can cause crashes or the OS killing the process. Each requires different fixes (more/faster cores vs. more RAM or less per-request memory use).",
    },
    relatedConceptIds: ["bottleneck", "verticalScaling"],
    resources: [
      {
        label: "MDN: Performance fundamentals",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance",
        source: "MDN",
      },
    ],
  },
  {
    id: "verticalScaling",
    name: "Vertical scaling",
    category: "Scaling",
    oneLiner:
      "Vertical scaling means making one server bigger — more CPU, more memory.",
    simple: {
      explanation:
        "Instead of adding more servers, you upgrade the one you have to a more powerful machine.",
      analogy: "Replacing a small delivery van with a bigger truck.",
      example: "Moving from a 2-CPU server to an 8-CPU server.",
    },
    technical: {
      explanation:
        "Vertical scaling is simple (no architecture change) but has a hard ceiling (the biggest machine available) and a single point of failure — that one bigger machine.",
      tradeoffs: [
        "Simpler to operate than horizontal scaling, but does not improve availability and eventually hits a hardware ceiling.",
      ],
    },
    whenUnnecessary:
      "If the real bottleneck is a slow query or missing cache, a bigger server just delays the same problem.",
    relatedConceptIds: ["horizontalScaling", "bottleneck"],
    resources: [
      {
        label: "MDN: Scalability",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Scalability",
        source: "MDN",
      },
    ],
  },
  {
    id: "horizontalScaling",
    name: "Horizontal scaling",
    category: "Scaling",
    oneLiner:
      "Horizontal scaling means adding more servers to share the load, instead of making one bigger.",
    simple: {
      explanation:
        "Instead of one bigger machine, you run several ordinary machines side by side, splitting the work between them.",
      analogy:
        "Adding more checkout lanes at a store instead of making one lane faster.",
      example:
        "Running three identical copies of the backend server instead of one large one.",
    },
    technical: {
      explanation:
        "Horizontal scaling requires something to distribute requests across instances (a load balancer) and requires servers to not depend on local, in-memory state that another instance can't see (statelessness).",
      tradeoffs: [
        "Scales further and improves fault tolerance (one instance dying doesn't take down the whole system), at the cost of needing a load balancer and stateless design.",
      ],
    },
    componentKind: "server",
    relatedConceptIds: ["loadBalancer", "statelessServer", "verticalScaling"],
    resources: [
      {
        label: "MDN: Scalability",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Scalability",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between vertical and horizontal scaling?",
      scenarioQuestion:
        "Your app stores logged-in sessions in each server's local memory. What breaks when you scale horizontally, and why?",
      commonWeakAnswer:
        '"Just add a load balancer" without addressing the session problem.',
      strongAnswerPoints: [
        "A user's session may live only on the one instance that handled their login",
        "The load balancer can route their next request to a different instance that has never heard of them",
        "Fix: shared/external session storage, or stateless auth tokens instead of server-held sessions",
      ],
    },
  },
  {
    id: "loadBalancer",
    name: "Load balancer",
    category: "Scaling",
    oneLiner:
      "A load balancer sits in front of multiple servers and distributes incoming requests across them.",
    simple: {
      explanation:
        "The load balancer is like a host seating customers at whichever open table is free, instead of everyone crowding one table.",
      example:
        "Requests to your app get spread across three backend servers instead of hitting just one.",
    },
    technical: {
      explanation:
        "A load balancer distributes traffic using a strategy (round robin, least connections, etc.) and typically runs health checks to stop sending traffic to unhealthy instances.",
      dataFlow:
        "Client → load balancer → one of several backend instances chosen by its strategy → response back through the same path.",
      failureBehavior:
        "The load balancer itself can become a single point of failure unless it, too, is redundant.",
    },
    componentKind: "loadBalancer",
    responsibility:
      "Distribute incoming requests across multiple servers and stop sending traffic to unhealthy ones.",
    whyIntroduced:
      "Once there's more than one server, something needs to decide which server handles each incoming request.",
    input: "Incoming client requests",
    output: "The request forwarded to one chosen healthy backend instance",
    whereItRuns:
      "In front of the backend server fleet, often at the edge of your infrastructure.",
    toolExamples: [
      {
        name: "Nginx",
        category: "Load balancer / reverse proxy",
        problemSolved:
          "Distributing HTTP traffic across backend instances with health checks.",
        alternative:
          "A managed cloud load balancer (e.g. a cloud provider's L7 load balancer).",
        whyNotAlwaysRequired:
          "A single-server app with low traffic has nothing to balance across yet.",
      },
    ],
    commonlyConfusedWith: [
      {
        conceptId: "horizontalScaling",
        distinction:
          "Horizontal scaling is having multiple servers; the load balancer is what makes that useful by distributing traffic to them.",
      },
    ],
    commonFailure:
      "Sending traffic to an instance that's actually unhealthy because health checks are missing or too slow to react.",
    relatedConceptIds: ["horizontalScaling", "healthCheck"],
    resources: [
      {
        label: "Cloudflare: What is load balancing?",
        url: "https://www.cloudflare.com/learning/performance/what-is-load-balancing/",
        source: "Cloudflare Docs",
      },
    ],
  },
  {
    id: "statelessServer",
    name: "Stateless server",
    category: "Scaling",
    oneLiner:
      "A stateless server keeps no per-user memory between requests, so any instance can handle any request.",
    simple: {
      explanation:
        'A stateless server doesn\'t "remember" you from one request to the next by itself — anything it needs to know is passed in or fetched from shared storage.',
      example:
        "Any of your three backend instances can handle any user's request, because none of them privately remembers that user.",
    },
    technical: {
      explanation:
        "Statelessness is what makes horizontal scaling and load balancing work cleanly: since no instance holds unique state, losing or adding an instance doesn't strand anyone's data.",
      tradeoffs: [
        "Requires moving state that used to live in server memory (like sessions) into a shared store (database, cache) or into the client (a token).",
      ],
    },
    relatedConceptIds: ["session", "horizontalScaling"],
    resources: [
      {
        label: "MDN: HTTP is stateless",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview#http_is_stateless_but_not_sessionless",
        source: "MDN",
      },
    ],
  },
  {
    id: "session",
    name: "Session",
    category: "Scaling",
    oneLiner:
      "A session is the mechanism that lets a stateless protocol still remember a user across multiple requests.",
    simple: {
      explanation:
        'Since HTTP forgets you after every request, a session is how the app still knows "this is the same logged-in user" on the next request.',
      example:
        "After logging in, a session cookie identifies you on every following request.",
    },
    technical: {
      explanation:
        "A session can be stored server-side (with an ID given to the client) or entirely client-side (a signed/encrypted token like a JWT). Server-side sessions need to be in shared storage, not one instance's memory, once you scale horizontally.",
      failureBehavior:
        'A session stored only in one server instance\'s memory "disappears" for a user whose next request lands on a different instance.',
    },
    relatedConceptIds: ["statelessServer", "authNvsAuthZ"],
    resources: [
      {
        label: "MDN: Session",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies",
        source: "MDN",
      },
    ],
  },
  {
    id: "healthCheck",
    name: "Health check",
    category: "Reliability",
    oneLiner:
      'A health check is a periodic probe that asks "are you still working?" so unhealthy instances can be removed from rotation.',
    simple: {
      explanation:
        'The load balancer keeps quietly asking each server "you okay?" If one stops answering properly, it stops sending it traffic.',
      example:
        "A load balancer pings /health every few seconds and removes any server that fails to respond.",
    },
    technical: {
      explanation:
        "Health checks can be shallow (is the process responding at all) or deep (can it actually reach its database). Too aggressive a check can flap a healthy-but-briefly-slow instance out of rotation; too lax a check leaves broken instances serving traffic.",
      tradeoffs: [
        "A deep health check catches more real problems but can itself become a source of false failures under load.",
      ],
    },
    componentKind: "monitoring",
    relatedConceptIds: ["loadBalancer", "singlePointOfFailure"],
    resources: [
      {
        label: "Cloudflare: Load balancer health checks",
        url: "https://developers.cloudflare.com/load-balancing/understand-basics/health-checks/",
        source: "Cloudflare Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "What is a health check, and who typically consumes it?",
      scenarioQuestion:
        "A backend instance can accept TCP connections but its database connection is broken. Should a shallow health check catch this?",
      commonWeakAnswer: '"Yes, any health check would catch that."',
      strongAnswerPoints: [
        "A shallow (process-alive) check would report healthy while the instance is actually broken",
        "A deep check that verifies the database dependency would catch it",
        "There's a real tradeoff: deep checks are more accurate but slower and can have their own failure modes",
      ],
    },
  },
  {
    id: "singlePointOfFailure",
    name: "Single point of failure",
    category: "Reliability",
    oneLiner:
      "A single point of failure is any one component whose failure takes down the whole system.",
    simple: {
      explanation:
        "If there's only one of something critical, and it breaks, everything depending on it breaks too.",
      example:
        "One server with no backup: if it goes down, the entire app is unreachable.",
    },
    technical: {
      explanation:
        "Eliminating a single point of failure means adding redundancy (multiple instances, replicas) plus a mechanism to route around a failed one (load balancer, failover). Redundancy without failover doesn't actually help.",
    },
    relatedConceptIds: ["loadBalancer", "redundancy"],
    resources: [
      {
        label: "MDN: Availability",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Availability",
        source: "MDN",
      },
    ],
  },
];
