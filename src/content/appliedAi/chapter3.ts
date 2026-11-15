import type { Chapter } from "@/types/content";

export const aiChapter3: Chapter = {
  id: "ai-chapter-3",
  number: 3,
  title: "Evals and guardrails: shipping AI changes safely",
  summary:
    "The assistant works, so people keep improving it, and every improvement is a chance to break something nobody tried. This chapter builds the safety net: a golden set, a judge, a gate in the release pipeline, and the runtime checks and monitoring that cover what the gate cannot.",
  introducesComponents: ["gate"],
  lessons: [
    {
      id: "ai-ch3-lesson-1",
      title: "If nothing blocks a regression, users find it first",
      motivation:
        "A tidy-looking prompt edit shipped on Tuesday. By Wednesday, billing answers were vague and support was flooded. The edit passed every example the developer tried, and nothing in the pipeline measured the rest.",
      conceptIds: [
        "goldenSet",
        "evalMetric",
        "llmAsJudge",
        "passThreshold",
        "regressionGate",
        "evalNoise",
        "goldenSetOverfit",
        "guardrails",
        "onlineMonitoring",
        "promptVersioning",
        "humanReview",
      ],
      scenario: {
        id: "ai-ch3-scenario-1",
        title: "A prompt change meets the release gate",
        description:
          "Choose whether the change helps or hurts and whether the gate is enforced, then follow it from pull request to production.",
        simulationId: "ai-chapter3-eval-gate",
        predictions: [
          {
            id: "ai-ch3-predict-block",
            question:
              "The change scores 79% against a baseline of 88% and the gate is enforced. What reaches users?",
            options: [
              {
                id: "a",
                label: "The new prompt, with a warning in the logs",
                correct: false,
                feedback:
                  "A gate that only logs is not a gate. An enforced gate fails the pipeline.",
              },
              {
                id: "b",
                label: "Nothing: production keeps the old prompt",
                correct: true,
                feedback:
                  "Correct. Blocking is the whole point: the regression is fixed before any user sees it.",
              },
            ],
          },
          {
            id: "ai-ch3-predict-guardrail",
            question:
              "With the gate bypassed, will runtime guardrails (PII and format checks) catch the vaguer billing answers?",
            options: [
              {
                id: "a",
                label: "Yes, guardrails check every answer",
                correct: false,
                feedback:
                  "Guardrails catch what they were written to catch, like leaked data or broken format. A vague but valid answer passes.",
              },
              {
                id: "b",
                label: "No, the answers are well-formed and pass those checks",
                correct: true,
                feedback:
                  "Correct. Quality regressions need evals and monitoring; guardrails address a different class of problem.",
              },
            ],
          },
        ],
      },
      knowledgeChecks: [
        {
          id: "ai-ch3-kc-trace",
          kind: "trace",
          prompt: "Put the eval-gated release pipeline in order.",
          conceptIds: ["regressionGate", "goldenSet", "llmAsJudge"],
          items: [
            { id: "pr", label: "A prompt change opens a pull request" },
            { id: "run", label: "Eval runner executes the golden set" },
            {
              id: "grade",
              label: "Judge grades the outputs and scores are aggregated",
            },
            {
              id: "gate",
              label: "Gate compares scores with baseline and threshold",
            },
            { id: "deploy", label: "Release proceeds only if the gate passes" },
          ],
        },
        {
          id: "ai-ch3-kc-connect",
          kind: "connect",
          prompt: "Match each control to the job it does.",
          conceptIds: [
            "regressionGate",
            "guardrails",
            "onlineMonitoring",
            "goldenSet",
          ],
          left: [
            { id: "regressionGate", label: "Eval gate" },
            { id: "guardrails", label: "Guardrails" },
            { id: "onlineMonitoring", label: "Online monitoring" },
            { id: "goldenSet", label: "Golden set" },
          ],
          right: [
            {
              id: "r1",
              label:
                "Blocks a release whose quality scores fall below the threshold",
            },
            {
              id: "r2",
              label:
                "Inspects each live request or response and allows, edits or blocks it",
            },
            {
              id: "r3",
              label:
                "Watches feedback after release to catch what offline tests missed",
            },
            {
              id: "r4",
              label:
                "The fixed, versioned set of cases used to score every change",
            },
          ],
          answer: {
            regressionGate: "r1",
            guardrails: "r2",
            onlineMonitoring: "r3",
            goldenSet: "r4",
          },
        },
        {
          id: "ai-ch3-kc-break",
          kind: "break",
          prompt:
            "Set the gate to Bypassed with a regressing change. Click the component whose absence let the regression through.",
          conceptIds: ["regressionGate"],
          targetComponentIds: ["gate"],
          feedbackCorrect:
            "Right. The scores existed, but the gate that should have enforced them was skipped.",
          feedbackIncorrect:
            "The eval runner and judge did their jobs and produced a score. Find the component that acts on it.",
        },
        {
          id: "ai-ch3-kc-compare",
          kind: "compare",
          prompt:
            "A rerun of the same baseline scored 87%, then 89%. A candidate scores 87%. What should you conclude?",
          conceptIds: ["evalNoise", "passThreshold"],
          options: [
            {
              id: "a",
              label: "It regressed by one point from the 88% average",
              correct: false,
              feedback:
                "The baseline itself varies by more than a point between identical runs, so a 1-point gap is within noise.",
            },
            {
              id: "b",
              label:
                "It is within normal run-to-run noise, not a demonstrated regression",
              correct: true,
              feedback:
                "Correct. Measure the spread first, set thresholds beyond it, and use more cases or repeats for small effects.",
            },
          ],
        },
        {
          id: "ai-ch3-kc-explain",
          kind: "explain",
          prompt:
            "Your LLM judge reports 95% but users are unhappy. What would you check, and why?",
          conceptIds: ["llmAsJudge", "humanReview", "goldenSetOverfit"],
          guidance:
            "Think about whether the grader, the rubric or the test set is the weak link.",
          modelAnswerPoints: [
            "Compare the judge's verdicts with human labels on a sample to measure agreement and find systematic bias",
            "Review the rubric: it may reward things users do not care about, such as length or tone",
            "Check whether the golden set still resembles production traffic or has been overfit by repeated tuning",
            "Add the failing production cases to a held-out part of the set and compare offline scores with online metrics",
          ],
        },
      ],
    },
  ],
};
