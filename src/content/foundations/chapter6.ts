import type { Chapter } from "@/types/content";

export const chapter6: Chapter = {
  id: "chapter-6",
  number: 6,
  title: "Asynchronous work",
  summary:
    "Sharing a note should notify someone by email — but should the user really have to wait for that email to send? This chapter introduces queues, workers, and their sharpest failure mode.",
  introducesComponents: ["queue", "worker"],
  lessons: [
    {
      id: "ch6-lesson-1",
      title: "Don't make the user wait for work they don't need to see",
      motivation:
        "Sharing a note triggers an email notification. Right now, that email is sent inline, and it's making sharing feel slow. Is there a better way?",
      conceptIds: [
        "syncVsAsync",
        "messageQueue",
        "producer",
        "consumer",
        "worker",
        "retry",
        "deadLetterQueue",
        "duplicateProcessing",
        "idempotency",
        "eventualConsistency",
      ],
      scenario: {
        id: "ch6-scenario-1",
        title: "Sharing a note and sending an email",
        description:
          "Compare sending the email inline, queuing it, and what happens when a worker fails right after succeeding.",
        simulationId: "chapter6-async",
      },
      knowledgeChecks: [
        {
          id: "ch6-kc-compare",
          kind: "compare",
          prompt:
            "Which approach makes the note-sharing request feel faster to the user?",
          conceptIds: ["syncVsAsync", "messageQueue"],
          options: [
            {
              id: "a",
              label: "Sending the email inline, as part of the request",
              correct: false,
              feedback:
                "The user waits for the full email-sending time, even though they never watch the email send in real time.",
            },
            {
              id: "b",
              label: "Queuing the email and responding immediately",
              correct: true,
              feedback:
                "Correct. The request no longer depends on the email provider's response time at all.",
            },
          ],
        },
        {
          id: "ch6-kc-explain-dup",
          kind: "explain",
          prompt:
            'Explain, step by step, exactly how the user ended up receiving two emails in the "worker fails" scenario.',
          conceptIds: ["duplicateProcessing", "retry"],
          guidance:
            "Be specific about the exact moment the crash happened relative to sending vs. acknowledging.",
          modelAnswerPoints: [
            'The worker successfully sent the email, but crashed before telling the queue "this message is done"',
            "The queue has no way to know the work actually finished, so it treats the message as failed and redelivers it",
            "A different (or the same, recovered) worker then processes the redelivered message and sends the email again",
          ],
        },
        {
          id: "ch6-kc-selectRecovery",
          kind: "selectRecovery",
          prompt:
            "What would prevent the duplicate email without removing the safety net of retries?",
          conceptIds: ["idempotency"],
          options: [
            {
              id: "a",
              label: "Disable retries entirely",
              correct: false,
              feedback:
                "This removes real resilience — a genuinely failed send (not just a lost acknowledgment) would then never be retried at all.",
            },
            {
              id: "b",
              label:
                "Give each share action a unique idempotency key and skip sending if that key was already processed",
              correct: true,
              feedback:
                "Correct. This lets the system safely retry without worrying about duplicate side effects.",
            },
          ],
        },
        {
          id: "ch6-kc-connect",
          kind: "connect",
          prompt: "Match each role to what it does in this scenario.",
          conceptIds: ["producer", "consumer", "messageQueue"],
          left: [
            { id: "producer", label: "Producer" },
            { id: "consumer", label: "Consumer (worker)" },
            { id: "queue", label: "Queue" },
          ],
          right: [
            {
              id: "r1",
              label:
                'The backend, which puts the "send email" message on the queue',
            },
            {
              id: "r2",
              label:
                "The worker, which reads the message and actually sends the email",
            },
            {
              id: "r3",
              label: "Holds the message durably until a worker is ready for it",
            },
          ],
          answer: { producer: "r1", consumer: "r2", queue: "r3" },
        },
      ],
    },
  ],
};
