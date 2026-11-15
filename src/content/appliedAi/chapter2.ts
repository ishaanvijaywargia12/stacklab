import type { Chapter } from "@/types/content";

export const aiChapter2: Chapter = {
  id: "ai-chapter-2",
  number: 2,
  title: "Agents: the tool-call loop",
  summary:
    "The assistant now needs live data that no document contains, so it gets tools. This chapter follows a model through plan, call, observe and repeat, then breaks the tool to see what retries and a step limit really protect you from.",
  introducesComponents: ["tool"],
  lessons: [
    {
      id: "ai-ch2-lesson-1",
      title: "An agent is a loop, and every loop needs a way out",
      motivation:
        "The assistant must answer 'Should I carry an umbrella today?'. That needs live weather, so it gets a tool. Last night the weather API went down and one conversation cost forty times the average. The model did nothing unusual; the loop around it had no bound.",
      conceptIds: [
        "agent",
        "toolCalling",
        "agentLoop",
        "agentContext",
        "toolFailure",
        "loopRetry",
        "stepLimit",
        "toolSideEffects",
        "toolInjection",
        "toolSchema",
      ],
      scenario: {
        id: "ai-ch2-scenario-1",
        title: "Plan, call, observe, repeat",
        description:
          "Choose a healthy, flaky or down tool and a step limit, then watch each model turn, tool call and observation.",
        simulationId: "ai-chapter2-agent-loop",
        predictions: [
          {
            id: "ai-ch2-predict-flaky",
            question:
              "The first tool call times out, the second succeeds. How many model turns does the run use?",
            options: [
              {
                id: "a",
                label:
                  "2 turns: the runner retries inside a single turn for free",
                correct: false,
                feedback:
                  "In this design the timeout is returned to the agent as an observation, and the agent's retry is a new model turn.",
              },
              {
                id: "b",
                label:
                  "3 turns: call, retry after the error observation, then the answer",
                correct: true,
                feedback:
                  "Correct. Each model decision is a turn, so a retry through the agent costs a whole extra turn.",
              },
            ],
          },
          {
            id: "ai-ch2-predict-down",
            question:
              "The tool is down. What decides how much this failing run costs?",
            options: [
              {
                id: "a",
                label: "The model will notice it is hopeless and stop quickly",
                correct: false,
                feedback:
                  "Do not count on that. The model has no guarantee of stopping; in the simulation the same call repeats until the limit.",
              },
              {
                id: "b",
                label: "The step limit enforced by the loop code",
                correct: true,
                feedback:
                  "Correct. A limit in code is the only guaranteed bound on worst-case cost.",
              },
            ],
          },
        ],
      },
      knowledgeChecks: [
        {
          id: "ai-ch2-kc-order",
          kind: "order",
          prompt: "Order one successful pass of the agent loop.",
          conceptIds: ["agentLoop", "toolCalling", "agentContext"],
          items: [
            {
              id: "decide",
              label: "Model decides it needs a tool and emits a call",
            },
            { id: "run", label: "Runtime validates and executes the call" },
            { id: "observe", label: "Result returns as an observation" },
            {
              id: "append",
              label: "Observation is appended to working memory",
            },
            {
              id: "next",
              label:
                "Model takes its next turn: another call or the final answer",
            },
          ],
        },
        {
          id: "ai-ch2-kc-compare",
          kind: "compare",
          prompt:
            "A tool is down and an agent keeps retrying. Which control gives a guaranteed upper bound on cost?",
          conceptIds: ["stepLimit", "loopRetry"],
          options: [
            {
              id: "a",
              label: 'A prompt line: "stop after 3 failed attempts"',
              correct: false,
              feedback:
                "A prompt is advice the model may not follow. It is not a guarantee.",
            },
            {
              id: "b",
              label:
                "A maximum number of turns and tokens enforced in the loop code",
              correct: true,
              feedback:
                "Correct. Enforce bounds outside the model, and treat prompts as helpful but non-binding.",
            },
          ],
        },
        {
          id: "ai-ch2-kc-break",
          kind: "break",
          prompt:
            "Set the tool to Down. Click the component whose failure is causing the repeated timeouts.",
          conceptIds: ["toolFailure"],
          targetComponentIds: ["tool"],
          feedbackCorrect:
            "Right. The weather tool is the failing dependency; the runner and agent are behaving as designed.",
          feedbackIncorrect:
            "The agent and runner are working. Find the external dependency that is not answering.",
        },
        {
          id: "ai-ch2-kc-correct",
          kind: "correct",
          prompt:
            'A teammate says: "Our refund tool timed out, so we can safely retry it; nothing happened."',
          conceptIds: ["toolSideEffects"],
          flawedStatement:
            "After a timeout, a write action definitely did not happen, so retrying is safe.",
          options: [
            {
              id: "a",
              label: "Agree: a timeout means the call failed",
              correct: false,
              feedback:
                "A timeout only means no reply arrived. The refund may well have been issued.",
            },
            {
              id: "b",
              label:
                "Disagree: the action may have succeeded, so use an idempotency key or check state first",
              correct: true,
              feedback:
                "Correct. Side-effecting tools must be safe under retry, the same lesson as idempotency in queues.",
            },
          ],
        },
        {
          id: "ai-ch2-kc-explain",
          kind: "explain",
          prompt:
            "Explain how you would design the failure handling for an agent whose tool can be down.",
          conceptIds: ["toolFailure", "loopRetry", "stepLimit"],
          guidance:
            "Cover where retries live, how failures reach the model, and what ends a run that cannot succeed.",
          modelAnswerPoints: [
            "Time out each tool call and return a structured error observation instead of hanging or returning empty output",
            "Retry transient errors cheaply in the runner with backoff and a cap; do not spend model turns on identical failing calls",
            "Detect repeated identical failures and add a circuit breaker so all runs stop hammering a dead tool",
            "Enforce a step, token and time limit in code and return a graceful fallback, with a metric and alert when limits are hit",
          ],
        },
      ],
    },
  ],
};
