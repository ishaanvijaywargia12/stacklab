import type { Chapter } from "@/types/content";

export const chapter4: Chapter = {
  id: "chapter-4",
  number: 4,
  title: "More users arrive",
  summary:
    "The notes app works great for a handful of people. This chapter asks what happens when thousands show up at once — and what actually fixes it.",
  introducesComponents: ["loadBalancer"],
  lessons: [
    {
      id: "ch4-lesson-1",
      title: "One server overloads; a fleet behind a load balancer doesn't",
      motivation:
        "Traffic to the notes app just spiked. The single server that handled everything fine yesterday is suddenly struggling. What actually changes when more servers are added?",
      conceptIds: [
        "bottleneck",
        "cpuMemory",
        "verticalScaling",
        "horizontalScaling",
        "loadBalancer",
        "statelessServer",
        "session",
        "healthCheck",
        "singlePointOfFailure",
      ],
      scenario: {
        id: "ch4-scenario-1",
        title: "More users arrive",
        description:
          "Slide traffic between light and heavy, and toggle between one server and a load-balanced fleet of three.",
        simulationId: "chapter4-scaling",
      },
      knowledgeChecks: [
        {
          id: "ch4-kc-findBottleneck",
          kind: "findBottleneck",
          prompt:
            "Under heavy traffic with a single server, click the component that is the bottleneck.",
          conceptIds: ["bottleneck", "singlePointOfFailure"],
          targetComponentIds: ["server-a"],
          feedbackCorrect:
            "Right — Server A is doing all the work with nowhere to offload it, so it becomes both the bottleneck and a single point of failure.",
          feedbackIncorrect:
            "Look for the one component handling all the traffic alone with no backup.",
        },
        {
          id: "ch4-kc-compare",
          kind: "compare",
          prompt:
            "Traffic has grown 10x permanently. Which is the more sustainable long-term fix?",
          conceptIds: ["verticalScaling", "horizontalScaling"],
          options: [
            {
              id: "a",
              label: "Keep upgrading to a bigger and bigger single server",
              correct: false,
              feedback:
                "Vertical scaling has a ceiling (the biggest machine available) and never fixes the single-point-of-failure problem.",
            },
            {
              id: "b",
              label: "Add more servers behind a load balancer",
              correct: true,
              feedback:
                "Correct. Horizontal scaling has much more room to grow and improves fault tolerance at the same time.",
            },
          ],
        },
        {
          id: "ch4-kc-predict",
          kind: "selectRecovery",
          prompt:
            "A server behind the load balancer starts failing its health checks. What should happen next?",
          conceptIds: ["healthCheck", "loadBalancer"],
          options: [
            {
              id: "a",
              label:
                "The load balancer keeps sending it a reduced share of traffic",
              correct: false,
              feedback:
                "Sending any traffic to a known-unhealthy instance risks errors for those users — that's exactly what health checks exist to prevent.",
            },
            {
              id: "b",
              label:
                "The load balancer stops routing traffic to it until it's healthy again",
              correct: true,
              feedback:
                "Correct. This is exactly what a health check enables: automatically routing around a failing instance.",
            },
          ],
        },
        {
          id: "ch4-kc-explain",
          kind: "explain",
          prompt:
            'Explain why servers need to be "stateless" for horizontal scaling and load balancing to work well.',
          conceptIds: ["statelessServer", "session"],
          guidance:
            "Think about what happens if a user's session data lives only in one server's memory.",
          modelAnswerPoints: [
            "If a server holds unique per-user state in memory, only that one instance can correctly serve that user",
            "A load balancer routes each request independently and may send a user's next request to a different instance",
            "Making servers stateless (session state stored externally, or in a token) means any instance can handle any request",
          ],
        },
      ],
    },
  ],
};
