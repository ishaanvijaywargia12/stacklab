import type { Chapter } from "@/types/content";

export const sdChapter2: Chapter = {
  id: "sd-chapter-2",
  number: 2,
  title: "API design and rate limiting",
  summary:
    "The notes API now has real traffic — including some that isn't well-behaved. This chapter designs the contract callers rely on, and the guardrail that protects the backend from any single caller.",
  introducesComponents: ["rateLimiter"],
  lessons: [
    {
      id: "sd-ch2-lesson-1",
      title: "One caller shouldn't be able to take down the API for everyone",
      motivation:
        "A bug in a client's retry loop just sent 500 requests in three seconds. Without anything in place, that traffic reaches the backend exactly like any other request — and it can crowd out everyone else.",
      conceptIds: ["rateLimiting", "throttling", "pagination", "apiVersioning"],
      scenario: {
        id: "sd-ch2-scenario-1",
        title: "Protecting the backend with a rate limiter",
        description:
          "Compare normal usage, a caller exceeding its limit, and an abusive burst.",
        simulationId: "sd-chapter2-rate-limiting",
      },
      knowledgeChecks: [
        {
          id: "sd-ch2-kc-predict",
          kind: "predict",
          prompt:
            "A caller has already used all 100 of its allowed requests this minute. What happens to its 101st request?",
          conceptIds: ["rateLimiting"],
          options: [
            {
              id: "a",
              label: "It's queued and processed once the minute resets",
              correct: false,
              feedback:
                "Basic rate limiting (as opposed to throttling) typically rejects immediately rather than queuing — queuing is a related but distinct strategy.",
            },
            {
              id: "b",
              label:
                "It's rejected immediately with a 429, before reaching the backend",
              correct: true,
              feedback:
                "Correct — the rate limiter sits in front of the backend specifically so rejected requests never cost the backend anything.",
            },
          ],
        },
        {
          id: "sd-ch2-kc-compare",
          kind: "compare",
          prompt:
            "For an abusive burst of traffic, why is rejecting excess requests at the edge better than letting them reach the backend and fail there?",
          conceptIds: ["rateLimiting"],
          options: [
            {
              id: "a",
              label:
                "It's not meaningfully different — the request fails either way",
              correct: false,
              feedback:
                "It's very different: a request rejected at the edge costs almost nothing, while one that reaches the backend consumes real capacity (threads, connections, CPU) before failing.",
            },
            {
              id: "b",
              label:
                "Rejecting early protects the backend's actual capacity for legitimate traffic",
              correct: true,
              feedback:
                "Correct — this is the whole point of placing a rate limiter in front of the backend rather than inside it.",
            },
          ],
        },
        {
          id: "sd-ch2-kc-correct",
          kind: "correct",
          prompt:
            "A teammate proposes rate-limiting purely by client IP address.",
          conceptIds: ["rateLimiting"],
          flawedStatement:
            "Rate limiting by IP address is always a fair and sufficient strategy.",
          options: [
            {
              id: "a",
              label: "Agree — IP is a simple, always-correct identifier",
              correct: false,
              feedback:
                "Many legitimate users can share one IP (corporate NAT, mobile carriers), so IP-based limits can unfairly throttle a whole group together.",
            },
            {
              id: "b",
              label:
                "Push back — shared IPs can unfairly throttle many legitimate users together",
              correct: true,
              feedback:
                "Correct. Keying by authenticated user/API key, when available, avoids this failure mode.",
            },
          ],
        },
        {
          id: "sd-ch2-kc-explain",
          kind: "explain",
          prompt:
            "Explain, in your own words, the difference between rate limiting and throttling.",
          conceptIds: ["rateLimiting", "throttling"],
          guidance:
            "Focus on what happens to the excess requests in each case.",
          modelAnswerPoints: [
            "Rate limiting rejects requests once a caller exceeds their allowed rate",
            "Throttling delays or queues excess requests instead of rejecting them, smoothing demand rather than dropping it",
            "Systems often combine both: throttle moderate overages, reject far-beyond-limit abuse",
          ],
        },
      ],
    },
  ],
};
