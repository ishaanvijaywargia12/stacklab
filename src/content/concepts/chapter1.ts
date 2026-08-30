import type { Concept } from "@/types/content";

export const chapter1Concepts: Concept[] = [
  {
    id: "url",
    name: "URL",
    category: "Web fundamentals",
    oneLiner:
      "A URL is the address you give a browser to say exactly what you want and where to get it.",
    simple: {
      explanation:
        "A URL (Uniform Resource Locator) is like a full postal address for something on the web: it names the protocol, the place, and the specific thing you want there.",
      analogy:
        "Think of it like an address on an envelope: which delivery service, which building, which apartment number, which room.",
      example: "https://notes.example.com:443/api/notes?sort=recent",
    },
    technical: {
      explanation:
        "A URL is composed of a scheme (https), a host (notes.example.com), an optional port, a path (/api/notes), and an optional query string (?sort=recent). The browser parses each part separately before doing anything else.",
      dataFlow:
        "Browser parses URL → extracts host for DNS → extracts scheme for protocol/port → extracts path+query for the request line.",
      tradeoffs: [
        "A very long query string is readable and cacheable by URL but leaks state into logs and browser history.",
      ],
      failureBehavior:
        "A malformed URL never leaves the browser — it fails during parsing, before any network request is attempted.",
    },
    relatedConceptIds: ["domain", "dns", "port", "http"],
    resources: [
      {
        label: "MDN: What is a URL?",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What are the parts of a URL, and what is each part for?",
      scenarioQuestion:
        "A teammate pastes a URL with no https:// and no port. What will the browser assume, and why might that be wrong?",
      commonWeakAnswer:
        '"It just goes to the website" — without naming the parts or explaining what the browser fills in by default.',
      strongAnswerPoints: [
        "Names scheme, host, port, path, and query explicitly",
        "Explains the browser defaults the port from the scheme (80 for http, 443 for https)",
        "Notes that a missing scheme is usually treated as a relative path or triggers a search, not a network request",
      ],
    },
  },
  {
    id: "domain",
    name: "Domain name",
    category: "Web fundamentals",
    oneLiner:
      "A domain name is a human-friendly name that stands in for a numeric IP address.",
    simple: {
      explanation:
        "Computers find each other using numbers (IP addresses), but people remember words better, so we use domain names instead.",
      analogy:
        'A domain name is like a contact name in your phone — you tap "Mom", the phone still dials a number underneath.',
      example: "notes.example.com stands in for something like 93.184.216.34.",
    },
    technical: {
      explanation:
        "A domain name is a hierarchical, dot-separated label registered under a top-level domain (.com, .org) and resolved to one or more IP addresses via DNS records (typically A or AAAA records).",
      dataFlow:
        "Domain name → DNS resolver → DNS record lookup → IP address returned to the client.",
      tradeoffs: [
        "Domains can point to different IPs over time (useful for failover/scaling) — code should never hardcode an IP instead of a domain.",
      ],
    },
    relatedConceptIds: ["url", "dns", "ipAddress"],
    resources: [
      {
        label: "MDN: What is a domain name?",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name",
        source: "MDN",
      },
    ],
  },
  {
    id: "dns",
    name: "DNS",
    category: "Networking",
    oneLiner:
      "DNS is the phonebook of the internet: it translates a domain name into the IP address to actually connect to.",
    simple: {
      explanation:
        'Before your browser can talk to a server, it needs the server\'s numeric address. DNS is the lookup service that turns "notes.example.com" into that number.',
      analogy:
        "Like calling directory assistance for a phone number before you can actually call someone.",
      example: "You type notes.example.com; DNS answers with 93.184.216.34.",
    },
    technical: {
      explanation:
        "DNS resolution walks a hierarchy: the OS/browser cache, a recursive resolver, root servers, TLD servers, and finally the authoritative name server for the domain, which returns the record (commonly an A record for IPv4).",
      dataFlow:
        "Client → recursive resolver → (cache miss) → root → TLD → authoritative server → IP returned and cached at each hop per its TTL.",
      tradeoffs: [
        "DNS answers are cached (TTL-controlled) for speed, which means a changed IP is not visible everywhere instantly.",
      ],
      failureBehavior:
        "If no server in the chain can answer, the browser reports a DNS resolution error before any HTTP request is attempted — the server is never contacted.",
      exampleConfig: {
        language: "text",
        code: "notes.example.com.  300  IN  A  93.184.216.34",
      },
    },
    componentKind: "dns",
    responsibility:
      "Translate a domain name into an IP address the client can connect to.",
    whyIntroduced:
      "The browser cannot open a connection to a name, only to an address — something has to do that translation.",
    input: "A domain name (e.g. notes.example.com)",
    output: "An IP address (or an error if none exists)",
    whereItRuns:
      "A distributed hierarchy of servers outside your application, usually managed by your DNS provider.",
    toolExamples: [
      {
        name: "Cloudflare DNS",
        category: "Managed DNS provider",
        problemSolved:
          "Hosting and quickly answering DNS records for your domain, often with added DDoS protection.",
        alternative: "Route 53, your domain registrar's built-in DNS.",
        whyNotAlwaysRequired:
          "Any DNS provider works for a simple app; you only need Cloudflare-specific features (like their CDN or Workers) if you use them.",
      },
    ],
    commonlyConfusedWith: [
      {
        conceptId: "ipAddress",
        distinction:
          "DNS is the lookup service; the IP address is the answer it returns.",
      },
    ],
    whenUnnecessary:
      "If you only ever connect by raw IP address (rare, and fragile if the IP ever changes).",
    commonFailure:
      "DNS propagation delay after changing a record — old IPs can still be cached by resolvers until their TTL expires.",
    relatedConceptIds: ["domain", "ipAddress", "latency"],
    resources: [
      {
        label: "MDN: DNS",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/DNS",
        source: "MDN",
      },
      {
        label: "Cloudflare: What is DNS?",
        url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
        source: "Cloudflare Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "What does DNS do, step by step, when you type a domain into a browser?",
      scenarioQuestion:
        "You changed your server's IP address an hour ago, but some users still can't connect. What's the likely cause?",
      commonWeakAnswer: '"DNS is broken" — with no mention of caching or TTL.',
      strongAnswerPoints: [
        "Explains DNS caching at multiple layers (browser, OS, ISP resolver)",
        "Names TTL as the control for how long an old answer can be served",
        "Suggests lowering TTL in advance of planned IP changes",
      ],
    },
  },
  {
    id: "ipAddress",
    name: "IP address",
    category: "Networking",
    oneLiner:
      "An IP address is the actual numeric location a device uses to send data to another device.",
    simple: {
      explanation:
        "Every device on a network has a number that identifies it, similar to a street address, so data knows exactly where to go.",
      example: "93.184.216.34 is an IPv4 address.",
    },
    technical: {
      explanation:
        "IPv4 addresses are 32-bit numbers (written as four dot-separated octets); IPv6 addresses are 128-bit, written in hexadecimal groups, introduced because IPv4 addresses are effectively exhausted.",
      tradeoffs: [
        "IPv6 has vastly more address space but not every network path supports it yet, so dual-stack setups are common.",
      ],
    },
    relatedConceptIds: ["dns", "port"],
    resources: [
      {
        label: "MDN: IP address",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/IP_Address",
        source: "MDN",
      },
    ],
  },
  {
    id: "clientServer",
    name: "Client and server",
    category: "Web fundamentals",
    oneLiner:
      "The client asks for something; the server is the program that answers.",
    simple: {
      explanation:
        "Your browser is a client: it asks questions. A server is a program running elsewhere, waiting to answer those questions.",
      analogy:
        "A client is a customer ordering at a counter; the server is the kitchen preparing and returning the order.",
      example: "Your browser (client) requests a page from a web server.",
    },
    technical: {
      explanation:
        "Client-server is an architectural style where one role initiates communication (client) and the other listens and responds (server). A single machine can play both roles for different connections.",
      failureBehavior:
        "If the server process isn't running or isn't listening on the expected port, the client's connection attempt is refused.",
    },
    relatedConceptIds: ["request", "response", "port"],
    resources: [
      {
        label: "MDN: Client-Server overview",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview",
        source: "MDN",
      },
    ],
  },
  {
    id: "port",
    name: "Port",
    category: "Networking",
    oneLiner:
      "A port number tells a shared IP address which specific program on that machine should handle the connection.",
    simple: {
      explanation:
        "One computer can run many programs that each want network traffic. A port number is how the operating system knows which program a particular message is for.",
      analogy:
        "The IP address is the building; the port number is the apartment number.",
      example: "https://notes.example.com:443 explicitly targets port 443.",
    },
    technical: {
      explanation:
        "A port is a 16-bit number (0-65535). Well-known ports are conventional, not enforced: 80 for HTTP, 443 for HTTPS. A browser fills these in automatically based on scheme when omitted.",
      failureBehavior:
        "Connecting to the wrong port either gets refused immediately (nothing listening) or gets a response the client can't understand (wrong protocol listening there).",
    },
    componentKind: "client",
    relatedConceptIds: ["clientServer", "url"],
    whenUnnecessary:
      "You rarely specify a port explicitly in a URL because the scheme's default is almost always correct.",
    resources: [
      {
        label: "MDN: identifying resources on the web",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why do we need port numbers if we already have IP addresses?",
      scenarioQuestion:
        'A user reports "connection refused" when hitting your API on port 8080. What are the likely causes?',
      commonWeakAnswer: '"The server is down" as the only hypothesis.',
      strongAnswerPoints: [
        "Nothing is listening on that port at all",
        "A firewall or security group is blocking that port",
        "The service is bound to localhost only, not the public interface",
      ],
    },
  },
  {
    id: "request",
    name: "Request",
    category: "HTTP",
    oneLiner:
      "A request is the message a client sends asking a server to do or return something.",
    simple: {
      explanation:
        'When your browser wants a page, it sends a request: "please give me this."',
      example: "GET /notes HTTP/1.1",
    },
    technical: {
      explanation:
        "An HTTP request has a method, a path, headers, and optionally a body. It travels over an already-established TCP (or QUIC) connection.",
      dataFlow:
        "Client composes request line + headers (+ body) → sends over the open connection → server parses it.",
    },
    relatedConceptIds: ["response", "http", "headers", "requestBody"],
    resources: [
      {
        label: "MDN: HTTP requests",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages",
        source: "MDN",
      },
    ],
  },
  {
    id: "response",
    name: "Response",
    category: "HTTP",
    oneLiner:
      "A response is what the server sends back after handling a request.",
    simple: {
      explanation:
        "After the server does the work, it sends an answer back — the actual page, data, or an error explaining what went wrong.",
      example: "HTTP/1.1 200 OK, followed by the page content.",
    },
    technical: {
      explanation:
        "An HTTP response has a status line (status code + reason), headers, and an optional body. The client uses the status code to decide how to proceed.",
    },
    relatedConceptIds: ["request", "statusCodes", "headers"],
    resources: [
      {
        label: "MDN: HTTP responses",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages",
        source: "MDN",
      },
    ],
  },
  {
    id: "http",
    name: "HTTP",
    category: "HTTP",
    oneLiner:
      "HTTP is the shared language browsers and servers use to ask for and deliver things on the web.",
    simple: {
      explanation:
        "HTTP is a set of agreed-upon rules for how a request should look and how a response should look, so any browser can talk to any server.",
      example:
        "Every normal web page load is one or more HTTP requests and responses.",
    },
    technical: {
      explanation:
        'HTTP is a stateless, text-based (in HTTP/1.1; binary-framed in HTTP/2+) application-layer protocol built on top of TCP (or QUIC for HTTP/3). "Stateless" means the server doesn\'t automatically remember previous requests from the same client.',
      tradeoffs: [
        "Statelessness simplifies scaling servers horizontally, at the cost of needing an explicit mechanism (cookies, tokens) for anything that needs continuity.",
      ],
    },
    componentKind: "client",
    relatedConceptIds: ["request", "response", "https"],
    resources: [
      {
        label: "MDN: An overview of HTTP",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
        source: "MDN",
      },
    ],
  },
  {
    id: "https",
    name: "HTTPS and TLS",
    category: "HTTP",
    oneLiner:
      "HTTPS is HTTP sent over an encrypted connection, so nobody in between can read or tamper with it.",
    simple: {
      explanation:
        "HTTPS scrambles the conversation between your browser and the server so that anyone listening in on the network only sees gibberish, not your data.",
      analogy:
        "Like sending a letter in a locked box instead of a postcard anyone can read in transit.",
      example:
        "The padlock icon in the address bar means the connection is HTTPS.",
    },
    technical: {
      explanation:
        "HTTPS wraps HTTP inside TLS. Before any HTTP data is sent, the client and server perform a TLS handshake: they agree on encryption algorithms, the server proves its identity with a certificate, and they establish shared session keys.",
      dataFlow:
        "TCP connection opens → TLS handshake (certificate exchange, key agreement) → encrypted HTTP request/response exchanged inside that tunnel.",
      failureBehavior:
        "An invalid or expired certificate causes the browser to block the connection with a warning, before any HTTP request is sent.",
    },
    relatedConceptIds: ["http", "clientServer"],
    whenUnnecessary:
      "Almost never in production for anything public-facing today — browsers actively warn on plain HTTP for many features.",
    resources: [
      {
        label: "MDN: TLS",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/TLS",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "At a high level, what does TLS add on top of plain HTTP?",
      scenarioQuestion:
        "A user sees a certificate warning on your site. What are the possible causes?",
      commonWeakAnswer:
        '"Their internet is broken" without considering the certificate itself.',
      strongAnswerPoints: [
        "Expired certificate",
        "Certificate for the wrong domain name",
        "Incomplete certificate chain",
        "Clock skew on the client",
      ],
    },
  },
  {
    id: "statusCodes",
    name: "Status codes",
    category: "HTTP",
    oneLiner:
      "A status code is a short number that tells the client, in one glance, whether the request succeeded, was redirected, or failed.",
    simple: {
      explanation:
        'Instead of reading an entire response to know if something worked, the server puts a quick numeric summary at the front: 200 means "all good," 404 means "not found."',
      example: "200 OK, 404 Not Found, 500 Internal Server Error.",
    },
    technical: {
      explanation:
        "Status codes are grouped by first digit: 2xx success, 3xx redirection, 4xx client error, 5xx server error. Clients and intermediaries (caches, proxies) make real behavioral decisions based on the class of code, not just display it.",
      exampleConfig: { language: "text", code: "HTTP/1.1 404 Not Found" },
    },
    relatedConceptIds: ["response", "http"],
    resources: [
      {
        label: "MDN: HTTP response status codes",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between a 4xx and a 5xx status code?",
      scenarioQuestion:
        "Your API starts returning 500s for a specific request. What does that tell you versus a 400?",
      commonWeakAnswer:
        '"Something went wrong" without distinguishing whose fault it is.',
      strongAnswerPoints: [
        "4xx implies the client sent something the server considers invalid",
        "5xx implies the server failed while handling an otherwise valid request",
        "This distinction drives whether the client should retry or fix its request",
      ],
    },
  },
  {
    id: "headers",
    name: "Headers",
    category: "HTTP",
    oneLiner:
      "Headers are metadata attached to a request or response — information about the message, not the message itself.",
    simple: {
      explanation:
        "Headers are like the information on the outside of a package: what's inside, who it's from, how it should be handled — separate from the contents.",
      example:
        "Content-Type: application/json tells the receiver how to interpret the body.",
    },
    technical: {
      explanation:
        "Headers are key-value pairs sent before the body. They control caching, content negotiation, authentication, cookies, and more, and are read by both endpoints and intermediaries like proxies and CDNs.",
    },
    relatedConceptIds: ["request", "response"],
    resources: [
      {
        label: "MDN: HTTP headers",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers",
        source: "MDN",
      },
    ],
  },
  {
    id: "requestBody",
    name: "Request body",
    category: "HTTP",
    oneLiner:
      "The request body is the actual data payload a client sends, separate from the headers describing it.",
    simple: {
      explanation:
        "If a request needs to send real content (like a new note's text), that content goes in the body — the headers just describe it.",
      example:
        "A POST request creating a note carries the note's title and content in its body, often as JSON.",
    },
    technical: {
      explanation:
        "Not all methods conventionally carry a body — GET requests typically don't, POST/PUT/PATCH typically do. The Content-Type header tells the server how to parse the body.",
    },
    relatedConceptIds: ["request", "json"],
    resources: [
      {
        label: "MDN: HTTP request body",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages",
        source: "MDN",
      },
    ],
  },
  {
    id: "latency",
    name: "Latency",
    category: "Performance",
    oneLiner:
      "Latency is the delay between asking for something and getting the first bit of the answer back.",
    simple: {
      explanation:
        "Latency is how long you wait. Even a fast connection has some unavoidable delay just from the physical distance data has to travel.",
      analogy:
        "Like the time between shouting a question across a canyon and hearing the first word of the echo back.",
      example:
        "A server on the other side of the planet adds real, physics-bound delay compared to one nearby.",
    },
    technical: {
      explanation:
        "Latency accumulates from DNS lookup, TCP/TLS handshake time, server processing time, and network propagation delay. It is distinct from bandwidth (how much data per second) — a high-bandwidth, high-latency link is still slow to start.",
      tradeoffs: [
        "Reducing latency often means moving computation or data physically closer to the user (see CDN, edge locations) rather than just adding more server power.",
      ],
    },
    relatedConceptIds: ["dns", "http"],
    resources: [
      {
        label: "MDN: Understanding latency",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Understanding_latency",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What's the difference between latency and bandwidth?",
      scenarioQuestion:
        "Users on another continent report your app feels slow even though your server has plenty of CPU and bandwidth headroom. Why?",
      commonWeakAnswer:
        '"Just upgrade the server" without considering physical distance.',
      strongAnswerPoints: [
        "Distance-driven propagation delay is a floor that more server power cannot fix",
        "A CDN or regional deployment moves content/compute physically closer",
        "Round trips (not just total data) matter — reducing round trips helps too",
      ],
    },
  },
];
