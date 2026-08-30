import type { Concept } from "@/types/content";

export const chapter2Concepts: Concept[] = [
  {
    id: "frontend",
    name: "Frontend",
    category: "Architecture",
    oneLiner:
      "The frontend is the part of an application that runs in the user's browser and renders what they see.",
    simple: {
      explanation:
        'The frontend is everything you actually see and click: the notes list, the "add note" button, the layout.',
      example: "The React app rendering your notes list is the frontend.",
    },
    technical: {
      explanation:
        "The frontend executes in the client (browser), handles presentation and local interaction, and communicates with a backend over HTTP to read/write real data.",
      tradeoffs: [
        "Frontend code is visible to anyone using the app, so it must never hold secrets like API keys with write access to sensitive data.",
      ],
    },
    componentKind: "client",
    relatedConceptIds: ["backend", "api"],
    resources: [
      {
        label: "MDN: Client-side web APIs",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs",
        source: "MDN",
      },
    ],
  },
  {
    id: "backend",
    name: "Backend",
    category: "Architecture",
    oneLiner:
      "The backend is the server-side program that holds the real logic and data the frontend depends on.",
    simple: {
      explanation:
        "The backend is the part nobody sees directly: it checks whether an action is allowed, stores the data, and decides what the right answer is.",
      example:
        "When you save a note, a backend program decides whether that's allowed and where to actually store it.",
    },
    technical: {
      explanation:
        "The backend runs on a server, exposes an API the frontend (or other clients) calls, applies business rules, and is the only place that should have direct access to the database and other trusted resources.",
      failureBehavior:
        "If the backend is unreachable, the frontend can still render its last-known UI, but any action requiring real data will fail.",
    },
    componentKind: "server",
    relatedConceptIds: ["frontend", "api", "controller"],
    resources: [
      {
        label: "MDN: Server-side website programming",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side",
        source: "MDN",
      },
    ],
  },
  {
    id: "api",
    name: "API",
    category: "Architecture",
    oneLiner:
      "An API is the defined set of requests one program is allowed to make to another.",
    simple: {
      explanation:
        "An API is a menu of things you're allowed to ask for, and exactly how to ask — so the frontend knows precisely how to talk to the backend.",
      analogy:
        "Like a restaurant menu: you don't walk into the kitchen, you order from a defined list in a defined way.",
      example: 'POST /api/notes is one item on that menu: "create a note."',
    },
    technical: {
      explanation:
        "An API is a contract: a set of endpoints, methods, expected inputs, and outputs. A well-designed API hides internal implementation so the backend can change internally without breaking callers.",
      tradeoffs: [
        "A stable API contract lets frontend and backend teams work independently, at the cost of needing versioning discipline when the contract must change.",
      ],
    },
    relatedConceptIds: ["endpoint", "frontend", "backend", "json"],
    resources: [
      {
        label: "MDN: What is a web API?",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs/Introduction",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion: "What is an API, in your own words?",
      scenarioQuestion:
        "Two teams own the frontend and backend separately. How does a well-defined API let them work in parallel?",
      commonWeakAnswer:
        '"It\'s how they talk to each other" with no mention of a contract or independence.',
      strongAnswerPoints: [
        "A shared contract (endpoints, request/response shapes) can be agreed on before either side finishes implementation",
        "Each side can be built and tested against that contract independently",
        "The backend can change its internals freely as long as the contract holds",
      ],
    },
  },
  {
    id: "endpoint",
    name: "Endpoint",
    category: "Architecture",
    oneLiner:
      "An endpoint is one specific URL + method combination the API exposes, tied to one specific action.",
    simple: {
      explanation:
        "Each thing you can ask an API to do has its own address. That address is an endpoint.",
      example:
        "GET /api/notes lists notes; POST /api/notes creates one — two different endpoints.",
    },
    technical: {
      explanation:
        "An endpoint is typically identified by a path plus an HTTP method, since the same path can mean different things depending on method (GET /notes/1 reads, DELETE /notes/1 removes).",
    },
    relatedConceptIds: ["api", "httpMethods"],
    resources: [
      {
        label: "MDN: HTTP request methods",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods",
        source: "MDN",
      },
    ],
  },
  {
    id: "json",
    name: "JSON",
    category: "Data formats",
    oneLiner:
      "JSON is a simple, human-readable text format almost every API uses to exchange structured data.",
    simple: {
      explanation:
        "JSON is just text organized as keys and values, so both the frontend and backend — even written in different languages — can read and write the same shape of data.",
      example: '{"title": "Groceries", "content": "Milk, eggs"}',
    },
    technical: {
      explanation:
        "JSON (JavaScript Object Notation) supports objects, arrays, strings, numbers, booleans, and null. It has no native date or binary type, which is a real, common source of bugs (dates are usually sent as ISO 8601 strings).",
      exampleConfig: {
        language: "json",
        code: '{\n  "id": 1,\n  "title": "Groceries",\n  "createdAt": "2026-01-04T10:00:00Z"\n}',
      },
    },
    relatedConceptIds: ["requestBody", "api"],
    resources: [
      {
        label: "MDN: Working with JSON",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON",
        source: "MDN",
      },
    ],
  },
  {
    id: "httpMethods",
    name: "HTTP methods",
    category: "HTTP",
    oneLiner:
      "The HTTP method states the intent of a request: read, create, replace, update, or delete.",
    simple: {
      explanation:
        'The method is the verb of the request: GET means "give me," POST means "create," DELETE means "remove."',
      example:
        "GET /notes (read), POST /notes (create), DELETE /notes/1 (remove).",
    },
    technical: {
      explanation:
        "GET should be safe and idempotent (no side effects, repeatable). POST typically creates and is not idempotent. PUT replaces and is idempotent. PATCH partially updates. DELETE removes and is idempotent. These are conventions enforced by developer discipline, not the network.",
      tradeoffs: [
        "Using GET for something with side effects breaks caching and prefetching assumptions that browsers and proxies rely on.",
      ],
    },
    relatedConceptIds: ["endpoint", "request"],
    resources: [
      {
        label: "MDN: HTTP request methods",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What does it mean for an HTTP method to be idempotent, and which methods are?",
      scenarioQuestion:
        "A flaky network causes a client to retry a POST request automatically. What could go wrong, and how would you prevent it?",
      commonWeakAnswer:
        '"POST is fine to retry" without recognizing duplication risk.',
      strongAnswerPoints: [
        "A retried POST can create a duplicate resource because POST is not idempotent",
        "An idempotency key lets the server recognize and safely ignore a retried create",
        "This connects directly to the same idempotency idea used with queues/workers",
      ],
    },
  },
  {
    id: "controller",
    name: "Controller",
    category: "Backend architecture",
    oneLiner:
      "A controller receives an incoming request, decides what it means, and delegates the real work.",
    simple: {
      explanation:
        "The controller is the front desk: it takes the request, checks it looks reasonable, and hands it to the right person to actually do the work.",
      example:
        'A NotesController receives "create a note" and passes it to the logic that actually creates one.',
    },
    technical: {
      explanation:
        "A controller's job is thin: parse input, call a service for the actual business logic, and shape the response. Controllers should not contain business rules or direct database access — that's the service and repository's job.",
      exampleConfig: {
        language: "java",
        code: '@PostMapping("/api/notes")\npublic ResponseEntity<Note> create(@RequestBody NoteRequest req) {\n  return ResponseEntity.ok(noteService.create(req));\n}',
      },
    },
    componentKind: "controller",
    responsibility:
      "Translate an HTTP request into a call to the right business logic, and shape the result back into an HTTP response.",
    whyIntroduced:
      'Something has to sit between "raw HTTP request" and "actual business logic" — mixing the two makes both harder to test and change.',
    input: "An HTTP request (method, path, headers, body)",
    output: "A call into a service, and eventually an HTTP response",
    whereItRuns: "Inside the backend server process",
    toolExamples: [
      {
        name: "Spring @RestController",
        category: "Controller framework annotation",
        problemSolved:
          "Wires an HTTP route directly to a Java method with automatic request/response (de)serialization.",
        alternative: "Express.js route handlers, Django views.",
        whyNotAlwaysRequired:
          "A tiny script can handle requests inline, but that stops scaling once there's real business logic to separate out.",
      },
    ],
    commonFailure:
      "Putting business logic or database queries directly in the controller, making it untestable without spinning up the whole HTTP stack.",
    relatedConceptIds: ["service", "backend", "validation"],
    resources: [
      {
        label: "Spring: Web MVC",
        url: "https://docs.spring.io/spring-framework/reference/web/webmvc.html",
        source: "Spring Docs",
      },
    ],
  },
  {
    id: "service",
    name: "Service",
    category: "Backend architecture",
    oneLiner:
      "A service holds the actual business logic: the rules about what is allowed to happen and how.",
    simple: {
      explanation:
        'The service is where the real decisions happen — like "a note must have a title" or "only the owner can delete their note."',
      example:
        "NoteService checks the note is valid, then asks the repository to save it.",
    },
    technical: {
      explanation:
        "The service layer contains business rules and orchestrates repositories (and other services). It should be usable independent of HTTP — e.g., callable from a scheduled job or a message consumer, not only a controller.",
      tradeoffs: [
        "A thin service that just forwards to the repository is a sign there is genuinely no business logic yet — that's fine and doesn't need to be forced to look complex.",
      ],
    },
    componentKind: "service",
    responsibility:
      "Apply business rules and coordinate the steps needed to fulfill a request.",
    whyIntroduced:
      "As soon as there's a real rule (\"titles can't be empty\"), it needs a home that isn't the controller (HTTP-specific) or the repository (storage-specific).",
    input: "Validated data from a controller (or another caller)",
    output: "A result or an error, independent of any HTTP concept",
    whereItRuns: "Inside the backend server process",
    commonlyConfusedWith: [
      {
        conceptId: "controller",
        distinction:
          "The controller knows about HTTP; the service should not need to.",
      },
    ],
    commonFailure:
      "Business logic leaking into the controller or repository instead of living in one clear place.",
    relatedConceptIds: ["controller", "repository", "validation"],
    resources: [
      {
        label: "Spring: Service layer conventions",
        url: "https://docs.spring.io/spring-framework/reference/core/beans/introduction.html",
        source: "Spring Docs",
      },
    ],
  },
  {
    id: "repository",
    name: "Repository",
    category: "Backend architecture",
    oneLiner:
      "A repository is the layer that knows how to actually read and write data storage, and nothing else.",
    simple: {
      explanation:
        "The repository is the only part of the code that actually talks to the database. Everyone else asks it for data instead of writing storage code themselves.",
      example:
        "NoteRepository.save(note) is the only place that knows the SQL (or storage details) for saving a note.",
    },
    technical: {
      explanation:
        "The repository pattern isolates persistence details (SQL, ORM calls, a specific database's quirks) behind a simple interface, so the service layer works with plain objects instead of storage-specific code.",
      tradeoffs: [
        "This indirection can feel unnecessary for a tiny app, but it pays off the moment storage needs to change or be tested with a fake implementation.",
      ],
    },
    componentKind: "repository",
    responsibility:
      "Translate between application objects and however data is actually stored.",
    whyIntroduced:
      "Once there's a real database, something needs to own talking to it so that logic doesn't get scattered with SQL everywhere.",
    input: "Application-level objects (e.g. a Note) or query parameters",
    output: "Stored/retrieved data, translated back into application objects",
    whereItRuns:
      "Inside the backend server process, calling out to the database",
    whenUnnecessary:
      "For extremely small scripts with one throwaway query, a repository layer can be overkill — but it becomes valuable quickly as an app grows.",
    relatedConceptIds: ["service", "database"],
    resources: [
      {
        label: "Spring Data repositories",
        url: "https://docs.spring.io/spring-data/jpa/reference/repositories.html",
        source: "Spring Docs",
      },
    ],
  },
  {
    id: "validation",
    name: "Validation",
    category: "Backend architecture",
    oneLiner:
      "Validation checks that incoming data is well-formed and acceptable before anything acts on it.",
    simple: {
      explanation:
        "Before saving a note, the backend checks: does it have a title? Is the content too long? Validation catches bad input early.",
      example:
        "Rejecting a note-creation request that has an empty title with a 400 response.",
    },
    technical: {
      explanation:
        "Validation should happen server-side regardless of any client-side checks, since a client can always be bypassed (a different frontend, a direct API call, a malicious actor). It typically returns a 4xx status with a clear reason.",
      failureBehavior:
        "Skipping server-side validation means malformed or malicious data can reach the service/database layer.",
    },
    relatedConceptIds: ["controller", "service", "statusCodes"],
    resources: [
      {
        label: "MDN: Client-side form validation",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why is client-side validation not enough on its own?",
      scenarioQuestion:
        "Your frontend validates that a note title isn't empty. Why might invalid notes still show up in the database?",
      commonWeakAnswer: '"The frontend validation must be broken."',
      strongAnswerPoints: [
        "Any client-side check can be bypassed by calling the API directly",
        "The server is the actual trust boundary and must re-validate",
        "Client-side validation is a UX convenience, not a security or correctness guarantee",
      ],
    },
  },
  {
    id: "authNvsAuthZ",
    name: "Authentication versus authorization",
    category: "Security",
    oneLiner:
      "Authentication proves who you are; authorization decides what you're allowed to do.",
    simple: {
      explanation:
        'Authentication is "prove it\'s really you" (like logging in). Authorization is "okay, now what are you allowed to touch?" (like whether you can delete someone else\'s note).',
      analogy:
        "Authentication is showing ID at the door; authorization is whether your ticket lets you into this particular room.",
      example:
        "Logging in is authentication. Being blocked from deleting another user's note is authorization.",
    },
    technical: {
      explanation:
        "Authentication establishes identity (sessions, tokens like JWTs, OAuth). Authorization enforces permissions on top of a known identity (roles, ownership checks, access control lists). A system can authenticate correctly and still authorize incorrectly.",
      failureBehavior:
        'A common real bug: checking authentication ("is this a valid logged-in user?") but forgetting authorization ("is this specific user allowed to touch this specific resource?").',
    },
    relatedConceptIds: ["api", "validation"],
    resources: [
      {
        label: "MDN: Authentication vs. authorization",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Authentication",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What is the difference between authentication and authorization?",
      scenarioQuestion:
        "A logged-in user can delete another user's notes by changing an ID in the request URL. What kind of bug is this?",
      commonWeakAnswer: '"An authentication bug" — conflating the two.',
      strongAnswerPoints: [
        "This is an authorization failure (specifically an insecure direct object reference)",
        "The user was correctly authenticated but the server never checked ownership",
        "The fix is a per-resource authorization check on the server, not stronger login",
      ],
    },
  },
  {
    id: "cors",
    name: "CORS",
    category: "Security",
    oneLiner:
      "CORS is the browser rule that blocks a page from one origin reading responses from a different origin, unless that origin explicitly allows it.",
    simple: {
      explanation:
        "If the notes frontend runs at notes.example.com and the backend API runs at api.example.com, the browser treats those as different websites by default and blocks the frontend's JavaScript from reading the API's response — unless the API says it's okay.",
      analogy:
        "Like a building that won't let a courier from one company drop off a package for another company's tenant unless that tenant has pre-approved that courier by name.",
      example:
        "A fetch() from notes.example.com to api.example.com fails in the browser console with a CORS error until the API adds an Access-Control-Allow-Origin header.",
    },
    technical: {
      explanation:
        "CORS (Cross-Origin Resource Sharing) is enforced entirely by the browser, not the server — the request often still reaches the server and can even execute, but the browser withholds the response from the calling JavaScript unless the server's response headers explicitly permit that origin. For non-simple requests (custom headers, non-GET/POST methods), the browser first sends an OPTIONS preflight request to check permission before sending the real one.",
      dataFlow:
        "Browser JS calls fetch() across origins → browser sends an OPTIONS preflight (if needed) → server responds with Access-Control-Allow-Origin (and related headers) → browser either allows or blocks the actual request/response from reaching the calling code.",
      tradeoffs: [
        "CORS is a browser-enforced client-side protection — it does nothing to stop a non-browser client (like a server-to-server call or curl) from reaching the same endpoint, so it is not a substitute for real server-side authentication and authorization.",
      ],
      failureBehavior:
        "A missing or misconfigured CORS header doesn't fail the request on the server — the server can log it as a normal, successful response — the browser simply refuses to hand that response to the page's JavaScript, which is why CORS errors are often confusing to debug from the backend alone.",
    },
    commonlyConfusedWith: [
      {
        conceptId: "authNvsAuthZ",
        distinction:
          "CORS controls which origins a browser will let read a response at all; it says nothing about who the request is coming from or what they're allowed to do — that's still authentication and authorization's job.",
      },
    ],
    whenUnnecessary:
      "When the frontend and backend are served from the same origin (same scheme, host, and port), CORS never comes into play.",
    commonFailure:
      "Setting Access-Control-Allow-Origin: * on an endpoint that also relies on cookies for authentication — wildcard origins cannot be combined with credentialed requests, so this silently breaks logged-in API calls.",
    relatedConceptIds: ["frontend", "backend", "http", "headers"],
    resources: [
      {
        label: "MDN: Cross-Origin Resource Sharing (CORS)",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS",
        source: "MDN",
      },
    ],
    interview: {
      foundationalQuestion:
        "What is CORS, and which side — client or server — actually enforces it?",
      scenarioQuestion:
        "A teammate says a CORS error means the backend is down. Is that right?",
      commonWeakAnswer:
        '"Yes, a CORS error means the server rejected the request" — treating it as a server-side failure.',
      strongAnswerPoints: [
        "The server may have processed the request completely normally",
        "CORS is enforced by the browser, which withholds the response from the page's JavaScript",
        "The fix lives in the server's response headers (Access-Control-Allow-Origin and related), not in restarting anything",
      ],
    },
  },
];
