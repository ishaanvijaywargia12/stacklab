import type { Chapter } from "@/types/content";

export const chapter1: Chapter = {
  id: "chapter-1",
  number: 1,
  title: "From URL to response",
  summary:
    "You type an address into a browser. Before anything appears, a whole chain of translation and communication has to happen — this chapter watches that chain, step by step.",
  introducesComponents: ["client", "dns", "server"],
  lessons: [
    {
      id: "ch1-lesson-1",
      title: "Watch a request travel from browser to server and back",
      motivation:
        "You want to open a fictional notes app by typing its address into a browser. Nothing shows up yet — what actually has to happen first?",
      conceptIds: [
        "url",
        "domain",
        "dns",
        "ipAddress",
        "clientServer",
        "port",
        "request",
        "response",
        "http",
        "https",
        "statusCodes",
        "headers",
        "requestBody",
        "latency",
      ],
      scenario: {
        id: "ch1-scenario-1",
        title: "From URL to response",
        description:
          "Enter a fictional URL and watch it resolve through DNS to a server, then trace the response back.",
        simulationId: "chapter1-url-to-response",
        predictions: [
          {
            id: "predict-dns",
            question: "What happens if DNS cannot resolve the domain?",
            options: [
              {
                id: "a",
                label:
                  "The browser contacts the server anyway using a cached IP",
                correct: false,
                feedback:
                  'Without a resolved IP, the browser has no address to contact at all — there\'s no fallback to "try anyway."',
              },
              {
                id: "b",
                label:
                  "The browser shows an error before any server is ever contacted",
                correct: true,
                feedback:
                  "Correct. DNS resolution happens before the HTTP request is even attempted, so a DNS failure stops things immediately.",
              },
              {
                id: "c",
                label:
                  "The request times out waiting for the server to respond",
                correct: false,
                feedback:
                  "A timeout implies the server was contacted. Here, the server is never reached at all — the failure is earlier, in DNS.",
              },
            ],
          },
          {
            id: "predict-server-down",
            question:
              "What happens if DNS resolves fine but the server is unavailable?",
            options: [
              {
                id: "a",
                label: "The connection is refused almost immediately",
                correct: true,
                feedback:
                  "Correct. If nothing is listening at that address/port, the OS on the client side reports connection refused quickly — it doesn't wait around.",
              },
              {
                id: "b",
                label: "The browser shows a 404 page",
                correct: false,
                feedback:
                  "A 404 requires a server that responded. If the server is unreachable, no HTTP response — including a 404 — is ever generated.",
              },
              {
                id: "c",
                label: "DNS automatically retries with a backup IP",
                correct: false,
                feedback:
                  "DNS already did its job by returning an IP. Whether anything answers at that IP is a separate, later step.",
              },
            ],
          },
          {
            id: "predict-wrong-port",
            question: "What happens if the URL specifies the wrong port?",
            options: [
              {
                id: "a",
                label:
                  "The browser automatically tries the correct port instead",
                correct: false,
                feedback:
                  "Browsers don't guess at alternate ports — they connect to exactly what the URL (or its scheme default) specifies.",
              },
              {
                id: "b",
                label:
                  "The connection fails, similar to the server being unavailable",
                correct: true,
                feedback:
                  'Correct. From the client\'s point of view, "nothing is listening on this port" looks just like "the server is down" — both refuse the connection.',
              },
              {
                id: "c",
                label: "The request succeeds but is slower",
                correct: false,
                feedback:
                  'A wrong port isn\'t a "slower" version of the right port — either something is listening there and answers, or nothing is and the connection is refused.',
              },
            ],
          },
          {
            id: "predict-404",
            question:
              "What happens if the server is reachable but returns a 404?",
            options: [
              {
                id: "a",
                label:
                  "The browser treats it identically to a successful response",
                correct: false,
                feedback:
                  "The browser distinguishes status codes — a 404 typically renders very differently from a 200, even though both are valid HTTP responses.",
              },
              {
                id: "b",
                label:
                  'The full request/response cycle completes normally; the content just says "not found"',
                correct: true,
                feedback:
                  "Correct. A 404 is a completely normal, successfully-delivered HTTP response — it just communicates that this specific resource doesn't exist.",
              },
              {
                id: "c",
                label: "DNS has to re-resolve the domain",
                correct: false,
                feedback:
                  "DNS already did its job earlier. A 404 is purely an application-level response from a server that was reached just fine.",
              },
            ],
          },
          {
            id: "predict-slow",
            question:
              "What happens if the connection is just slow, not broken?",
            options: [
              {
                id: "a",
                label:
                  "The browser eventually gets a normal response, just later than usual",
                correct: true,
                feedback:
                  "Correct. Slowness and failure are different things — the same successful response can simply take longer to arrive.",
              },
              {
                id: "b",
                label:
                  "The browser automatically shows a 500 error after a delay",
                correct: false,
                feedback:
                  "A 500 would mean the server itself failed while handling the request — slowness alone doesn't imply the server failed.",
              },
              {
                id: "c",
                label: "DNS is queried again to find a faster path",
                correct: false,
                feedback:
                  "DNS returns an address; it has no role in how fast the data actually travels once that address is being used.",
              },
            ],
          },
        ],
      },
      knowledgeChecks: [
        {
          id: "ch1-kc-trace",
          kind: "trace",
          prompt:
            "Trace this request: place these steps in the order they actually happen.",
          conceptIds: ["url", "dns", "clientServer", "request", "response"],
          items: [
            { id: "s1", label: "Browser parses the URL" },
            { id: "s2", label: "Browser sends a DNS query for the domain" },
            { id: "s3", label: "DNS returns an IP address" },
            { id: "s4", label: "Browser opens a connection to the server" },
            { id: "s5", label: "Browser sends the HTTP request" },
            { id: "s6", label: "Server sends back the HTTP response" },
          ],
        },
        {
          id: "ch1-kc-connect",
          kind: "connect",
          prompt: "Match each term to what it actually identifies.",
          conceptIds: ["domain", "port", "ipAddress", "statusCodes"],
          left: [
            { id: "domain", label: "Domain name" },
            { id: "port", label: "Port" },
            { id: "ipAddress", label: "IP address" },
            { id: "statusCodes", label: "Status code" },
          ],
          right: [
            { id: "r1", label: "A human-friendly name resolved by DNS" },
            {
              id: "r2",
              label: "Which program on a machine should handle the connection",
            },
            {
              id: "r3",
              label: "The numeric address a client actually connects to",
            },
            {
              id: "r4",
              label: "A short number summarizing how a request was handled",
            },
          ],
          answer: {
            domain: "r1",
            port: "r2",
            ipAddress: "r3",
            statusCodes: "r4",
          },
        },
        {
          id: "ch1-kc-compare",
          kind: "compare",
          prompt:
            "A user in another country reports your site feels slow, even though your server has spare CPU capacity. Which change is most likely to help?",
          conceptIds: ["latency"],
          options: [
            {
              id: "a",
              label: "Upgrade the server to more CPU cores",
              correct: false,
              feedback:
                "More CPU helps with processing time, but distance-driven network latency isn't a CPU problem — extra cores won't make the data travel faster.",
            },
            {
              id: "b",
              label:
                "Serve content from a location physically closer to that user",
              correct: true,
              feedback:
                "Correct. A meaningful chunk of latency for distant users is physical propagation delay, which is fixed by reducing distance, not by more server power.",
            },
          ],
        },
        {
          id: "ch1-kc-explain",
          kind: "explain",
          prompt:
            "In your own words, explain what happens (and doesn't happen) when DNS fails to resolve a domain.",
          conceptIds: ["dns", "clientServer"],
          guidance:
            "Mention what the browser does and does not attempt afterward.",
          modelAnswerPoints: [
            "The browser cannot get an IP address, so it never attempts to open a connection to any server",
            "The failure is reported directly to the user, before any HTTP request/response could happen",
            "This is different from a server being down — here, no server was ever contacted at all",
          ],
        },
      ],
    },
  ],
};
