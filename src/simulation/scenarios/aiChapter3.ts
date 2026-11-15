import type { SimulationScenario, SimulationStep } from "@/types/simulation";

/**
 * Eval gate. Parameters: change quality (improves / regresses) x gate
 * (enforced / bypassed) = four variants. All numbers are fixed and
 * illustrative: baseline 88%, threshold 86%, candidate 91% or 79%.
 */
const components: SimulationScenario["components"] = [
  {
    id: "change",
    kind: "client",
    label: "Prompt change",
    position: { x: 20, y: 60 },
    conceptId: "promptVersioning",
  },
  {
    id: "golden",
    kind: "database",
    label: "Golden set (200)",
    position: { x: 20, y: 300 },
    conceptId: "goldenSet",
  },
  {
    id: "runner",
    kind: "worker",
    label: "Eval runner",
    position: { x: 260, y: 180 },
    conceptId: "evalMetric",
  },
  {
    id: "judge",
    kind: "llm",
    label: "Judge model",
    position: { x: 500, y: 180 },
    conceptId: "llmAsJudge",
  },
  {
    id: "gate",
    kind: "gate",
    label: "Release gate",
    position: { x: 740, y: 180 },
    conceptId: "regressionGate",
  },
  {
    id: "prod",
    kind: "server",
    label: "Production",
    position: { x: 740, y: 380 },
    conceptId: "guardrails",
  },
  {
    id: "monitor",
    kind: "monitoring",
    label: "Online monitoring",
    position: { x: 440, y: 380 },
    conceptId: "onlineMonitoring",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "change-runner", from: "change", to: "runner", label: "candidate" },
  { id: "golden-runner", from: "golden", to: "runner", label: "200 cases" },
  {
    id: "runner-judge",
    from: "runner",
    to: "judge",
    label: "outputs to grade",
  },
  { id: "judge-gate", from: "judge", to: "gate", label: "scores" },
  { id: "gate-prod", from: "gate", to: "prod", label: "release" },
  { id: "prod-monitor", from: "prod", to: "monitor", label: "feedback" },
  {
    id: "monitor-golden",
    from: "monitor",
    to: "golden",
    label: "new failing cases",
  },
];

type Change = "improves" | "regresses";
type Gate = "enforced" | "bypassed";

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

function build(change: Change, gate: Gate): SimulationStep[] {
  const good = change === "improves";
  const enforced = gate === "enforced";
  const score = good ? 91 : 79;
  const out: Omit<SimulationStep, "index">[] = [];

  out.push({
    narration: good
      ? "A developer rewrites the assistant's prompt to be more concise. The change opens a pull request."
      : "A developer rewrites the assistant's prompt to be more concise. It reads better on the three examples they tried. The change opens a pull request.",
    componentStates: { change: "active" },
    activeEvents: [
      {
        id: "c",
        label: "prompt v15",
        kind: "http-request",
        edgeId: "change-runner",
        detail: {},
      },
    ],
    logLine: "Candidate prompt v15 submitted",
    highlightConceptId: "promptVersioning",
  });

  out.push({
    narration:
      "CI starts the eval runner. It runs the candidate against all 200 golden cases, including billing, account and out-of-scope questions.",
    componentStates: { runner: "active", golden: "success" },
    activeEvents: [
      {
        id: "g",
        label: "200 cases",
        kind: "db-query",
        edgeId: "golden-runner",
        detail: {},
      },
    ],
    logLine: "Eval run started: 200 cases",
    highlightConceptId: "goldenSet",
  });

  out.push({
    narration: good
      ? "The judge model grades each answer against the rubric. Result: 91% pass, against a production baseline of 88%. Every slice is at or above its floor."
      : "The judge model grades each answer against the rubric. Result: 79% pass, against a production baseline of 88%. The billing slice collapsed to 52%: the shorter prompt dropped the instruction to state plan-specific exceptions.",
    componentStates: { runner: "success", judge: good ? "success" : "warning" },
    activeEvents: [
      {
        id: "j",
        label: `${score}% pass`,
        kind: "db-query",
        edgeId: "runner-judge",
        detail: {},
      },
    ],
    logLine: good
      ? "Score 91% (baseline 88%)"
      : "Score 79% (baseline 88%), billing slice 52%",
    metrics: { score, baseline: 88, threshold: 86 },
    highlightConceptId: "llmAsJudge",
  });

  if (enforced) {
    out.push({
      narration: good
        ? "The gate compares 91% with the threshold of 86% and the per-slice floors. All pass, so the pipeline continues."
        : "The gate compares 79% with the threshold of 86%. It fails, and the job prints the failing billing cases next to the baseline.",
      componentStates: { gate: good ? "success" : "failed" },
      activeEvents: [
        {
          id: "s",
          label: `${score}% vs 86%`,
          kind: "db-query",
          edgeId: "judge-gate",
          detail: {},
        },
      ],
      logLine: good ? "Gate: PASS" : "Gate: FAIL, release blocked",
      highlightConceptId: "regressionGate",
    });
    out.push(
      good
        ? {
            narration:
              "The change is released to production. Because it was measured, the team knows it is better, not just different.",
            componentStates: { prod: "success" },
            activeEvents: [
              {
                id: "r",
                label: "deploy v15",
                kind: "http-request",
                edgeId: "gate-prod",
                detail: {},
              },
            ],
            logLine: "Deployed prompt v15",
            highlightConceptId: "promptVersioning",
          }
        : {
            narration:
              "Nothing is deployed. Production keeps serving prompt v14. The developer sees exactly which cases broke and fixes the prompt before any user is affected.",
            componentStates: { prod: "success", change: "warning" },
            activeEvents: [],
            logLine: "Production unchanged (v14); developer notified",
            highlightConceptId: "regressionGate",
          },
    );
    out.push({
      narration: good
        ? "Online monitoring shows thumbs-down steady at 4%. Any complaints get added to the golden set for next time."
        : "Online monitoring shows thumbs-down steady at 4%. The regression never reached a user. The cost of the gate was a few minutes of CI and the judge's API calls.",
      componentStates: { monitor: "success" },
      activeEvents: [
        {
          id: "m",
          label: "thumbs-down 4%",
          kind: "http-response",
          edgeId: "prod-monitor",
          detail: {},
        },
      ],
      logLine: "Thumbs-down rate 4% (steady)",
      metrics: { thumbsDownPct: 4 },
      highlightConceptId: "onlineMonitoring",
    });
  } else {
    out.push({
      narration: good
        ? "The gate is bypassed (skipped in the pipeline). The scores existed, but nothing checked them. This change happens to be good."
        : "The gate is bypassed: the step is skipped, or its result is ignored. The 79% score sits in a log nobody is required to read.",
      componentStates: { gate: "bypassed" },
      activeEvents: [
        {
          id: "s",
          label: "not checked",
          kind: "db-query",
          edgeId: "judge-gate",
          detail: {},
        },
      ],
      logLine: "Gate bypassed: scores not enforced",
      highlightConceptId: "regressionGate",
    });
    out.push({
      narration: good
        ? "The change ships. It is fine, but only by luck: the team had no way to know before users did."
        : "The change ships to all users. Runtime guardrails check each answer for PII and valid format. The vaguer billing answers pass both checks, because they are well-formed and harmless, just wrong or unhelpful.",
      componentStates: { prod: good ? "success" : "warning" },
      activeEvents: [
        {
          id: "r",
          label: "deploy v15",
          kind: "http-request",
          edgeId: "gate-prod",
          detail: {},
        },
      ],
      logLine: "Deployed prompt v15 without a passing eval",
      highlightConceptId: good ? "promptVersioning" : "guardrails",
    });
    out.push(
      good
        ? {
            narration:
              "Online monitoring shows thumbs-down steady at 4%. No harm done this time.",
            componentStates: { monitor: "success" },
            activeEvents: [
              {
                id: "m",
                label: "thumbs-down 4%",
                kind: "http-response",
                edgeId: "prod-monitor",
                detail: {},
              },
            ],
            logLine: "Thumbs-down rate 4% (steady)",
            metrics: { thumbsDownPct: 4 },
            highlightConceptId: "onlineMonitoring",
          }
        : {
            narration:
              "Six hours later, thumbs-down on billing answers climbs from 4% to 11% and support tickets spike. Online monitoring finally alerts. Real users found the regression before the team did.",
            componentStates: { monitor: "warning", prod: "failed" },
            activeEvents: [
              {
                id: "m",
                label: "thumbs-down 11%",
                kind: "http-response",
                edgeId: "prod-monitor",
                detail: {},
              },
            ],
            logLine: "ALERT: thumbs-down 11% (baseline 4%) after 6 h",
            metrics: { thumbsDownPct: 11, hoursExposed: 6 },
            highlightConceptId: "onlineMonitoring",
          },
    );
    if (!good) {
      out.push({
        narration:
          "The team rolls back to prompt v14 and adds the failing billing questions to the golden set. The gate would have caught this in minutes, before a single user saw it.",
        componentStates: {
          prod: "recovering",
          golden: "success",
          monitor: "success",
        },
        activeEvents: [
          {
            id: "f",
            label: "new cases",
            kind: "db-query",
            edgeId: "monitor-golden",
            detail: {},
          },
        ],
        logLine: "Rollback to v14; 12 failing cases added to golden set",
        highlightConceptId: "rollback",
      });
    }
  }

  return out.map((step, i) => s(step, i));
}

const variants: SimulationScenario["variants"] = {};
for (const change of ["improves", "regresses"] as const) {
  for (const gate of ["enforced", "bypassed"] as const) {
    const key = `${change}|${gate}`;
    variants[key] = {
      id: key,
      label: `${change}, gate ${gate}`,
      description: `The change ${change}; the gate is ${gate}.`,
      steps: build(change, gate),
    };
  }
}

export const aiChapter3Scenario: SimulationScenario = {
  id: "ai-chapter3-eval-gate",
  title: "An eval gate in front of production",
  components,
  edges,
  parameters: [
    {
      id: "change",
      label: "The change",
      kind: "toggle",
      defaultValue: "improves",
      options: [
        { value: "improves", label: "Improves quality" },
        { value: "regresses", label: "Regresses quality" },
      ],
    },
    {
      id: "gate",
      label: "Eval gate",
      kind: "toggle",
      defaultValue: "enforced",
      options: [
        { value: "enforced", label: "Enforced" },
        { value: "bypassed", label: "Bypassed" },
      ],
    },
  ],
  defaultVariantKey: "improves|enforced",
  variants,
};
