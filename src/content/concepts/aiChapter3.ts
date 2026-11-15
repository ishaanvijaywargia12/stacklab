import type { Concept } from "@/types/content";

const DEVELOP_TESTS = {
  label: "Anthropic Docs: Define success and build evaluations",
  url: "https://docs.anthropic.com/en/docs/test-and-evaluate/develop-tests",
  source: "Other" as const,
};
const JUDGE_PAPER = {
  label: "Zheng et al., Judging LLM-as-a-Judge with MT-Bench (2023)",
  url: "https://arxiv.org/abs/2306.05685",
  source: "Other" as const,
};
const OWASP_LLM = {
  label: "OWASP Top 10 for LLM Applications",
  url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
  source: "Other" as const,
};

export const aiChapter3Concepts: Concept[] = [
  {
    id: "goldenSet",
    name: "Golden set",
    category: "Applied AI",
    oneLiner:
      "A golden set is a fixed collection of representative inputs with known good outputs or grading criteria, used to measure every change.",
    simple: {
      explanation:
        "Before changing a prompt or model, you keep a set of real questions with answers you trust. Run the assistant on all of them and you can tell whether a change made things better or worse, instead of guessing from a few examples.",
      analogy: "A fixed exam given to every new version of a student.",
      example:
        "200 real support questions, each with the correct answer and the document it should come from.",
    },
    technical: {
      explanation:
        "Build the set from real traffic, stratified by topic and difficulty, with edge cases (ambiguous, adversarial, out of scope) deliberately included. Version it, keep it separate from data used to tune prompts, and grow it whenever production finds a new failure. Each case stores the input, expected result or rubric, and tags for slicing results.",
      tradeoffs: [
        "Bigger sets give tighter confidence but cost more to run and to label.",
        "A set that stops evolving stops matching production.",
      ],
      exampleConfig: {
        language: "json",
        code: '{ "id": "refund-017", "input": "Refund window for annual plans?", "expected": "30 days; monthly plans 7 days", "tags": ["billing", "multi-clause"] }',
      },
    },
    componentKind: "database",
    responsibility: "Provide a stable yardstick for judging changes.",
    whyIntroduced:
      "A prompt tweak looked great on three demo questions and quietly broke refund answers nobody had tried.",
    input: "Cases drawn from real usage",
    output: "A fixed, versioned test set",
    whereItRuns: "Stored with the code, run by the eval runner.",
    relatedConceptIds: ["evalMetric", "regressionGate", "goldenSetOverfit"],
    commonFailure: "Judging a change on a handful of hand-picked examples.",
    interview: {
      foundationalQuestion: "What is a golden set and why do you need one?",
      scenarioQuestion:
        "How would you build an eval set for a brand-new support assistant with no production traffic yet?",
      commonWeakAnswer:
        "Try some questions by hand and see if it feels better.",
      strongAnswerPoints: [
        "Start with cases from real support tickets or SME-written questions, tagged by topic and difficulty.",
        "Include edge cases: ambiguous, out-of-scope, adversarial.",
        "Version the set, keep tuning data separate, and add every production failure back in.",
      ],
    },
    resources: [DEVELOP_TESTS],
  },
  {
    id: "evalMetric",
    name: "Eval metrics",
    category: "Applied AI",
    oneLiner:
      "An eval metric turns a model output into a score, such as exact match, groundedness or a rubric grade, so runs can be compared.",
    simple: {
      explanation:
        "To know whether a change helped you need a number. Some answers can be checked mechanically (is the date right?), others need a grader (is this helpful and supported by the source?).",
      analogy: "Marks on a test paper, with a marking scheme.",
      example: "91% of cases passed the rubric 'correct and cites the policy'.",
    },
    technical: {
      explanation:
        "Prefer cheap deterministic checks where possible (exact match, schema validity, regex, retrieval recall@k), and use model-based grading for qualities like faithfulness or tone. Report per-slice scores, not just an average: a good mean can hide a failing category. Track cost and latency alongside quality.",
      tradeoffs: [
        "Deterministic checks are cheap and reliable but cover narrow properties.",
        "Model-graded metrics cover nuance but add cost and their own error.",
      ],
    },
    responsibility: "Make quality measurable and comparable between versions.",
    relatedConceptIds: ["goldenSet", "llmAsJudge", "passThreshold"],
    commonFailure: "Reporting one average that hides a collapsing slice.",
    resources: [DEVELOP_TESTS],
  },
  {
    id: "llmAsJudge",
    name: "LLM as judge",
    category: "Applied AI",
    oneLiner:
      "An LLM judge grades another model's output against a rubric, scaling evaluation beyond what humans can read.",
    simple: {
      explanation:
        "Reading 200 answers by hand for every change is slow. A second model can grade each one against clear criteria, and a person spot-checks the grader.",
      analogy:
        "A teaching assistant marking papers using the professor's rubric.",
      example:
        "The judge is asked: does the answer state the correct window and is every claim in the cited passage? It returns pass or fail with a reason.",
    },
    technical: {
      explanation:
        "Judges show biases (favouring longer answers, their own style, the first option in a pair). Mitigate with explicit rubrics, pass/fail or small-scale scores, reference answers, randomised ordering for comparisons, and calibration against human labels on a sample. Pin the judge model and prompt version so scores are comparable over time.",
      tradeoffs: [
        "Cheap and scalable, but the judge is itself a model that needs validating.",
      ],
      failureBehavior:
        "An uncalibrated judge can pass bad answers consistently, giving false confidence.",
    },
    componentKind: "llm",
    responsibility: "Grade outputs at scale against a rubric.",
    input: "Question, answer, rubric, optional reference",
    output: "A score and a short reason",
    whereItRuns: "The eval runner, calling a model API.",
    relatedConceptIds: ["evalMetric", "humanReview", "evalNoise"],
    commonFailure: "Never checking judge scores against human labels.",
    interview: {
      foundationalQuestion: "What are the risks of using an LLM as a judge?",
      scenarioQuestion:
        "Your judge says quality is 95% but users complain. What do you investigate?",
      commonWeakAnswer: "Trust the judge; it is a strong model.",
      strongAnswerPoints: [
        "Compare judge verdicts to human labels on a sample to measure agreement.",
        "Check rubric clarity and known biases such as length preference.",
        "Check the golden set still resembles production traffic.",
      ],
    },
    resources: [JUDGE_PAPER],
  },
  {
    id: "passThreshold",
    name: "Baseline and pass threshold",
    category: "Applied AI",
    oneLiner:
      "A threshold is the minimum score a change must reach, usually relative to the current production baseline.",
    simple: {
      explanation:
        "A change should not ship if it scores worse than what is live today. The baseline is today's score; the threshold is the line the new version has to clear.",
      analogy: "A qualifying time in athletics: beat it or you do not race.",
      example:
        "Production scores 88%. The gate requires at least 86% overall and no slice below 80%.",
    },
    technical: {
      explanation:
        "Store the baseline score from the last released version. Set thresholds with a tolerance that exceeds run-to-run noise, plus per-slice floors for critical categories (billing, safety). Update the baseline deliberately when a better version ships.",
      tradeoffs: [
        "A tight threshold catches small regressions but yields false alarms from noise.",
        "A loose one lets slow drift through.",
      ],
    },
    responsibility: "Define what counts as good enough to ship.",
    relatedConceptIds: ["regressionGate", "evalNoise", "evalMetric"],
    commonFailure:
      "A threshold tighter than the eval's own noise, causing flaky failures.",
    resources: [DEVELOP_TESTS],
  },
  {
    id: "regressionGate",
    name: "Eval gate",
    category: "Applied AI",
    oneLiner:
      "An eval gate runs the golden set on every change and blocks the release if scores fall below the threshold.",
    simple: {
      explanation:
        "Like automated tests that stop a bad code change from going live, an eval gate stops a prompt or model change that makes answers worse. Without it, regressions reach users first and are found by complaints.",
      analogy:
        "A quality inspector at the end of the production line who can stop the shipment.",
      example:
        "A prompt change scores 79% against a baseline of 88%. The pipeline fails and nothing deploys.",
    },
    technical: {
      explanation:
        "Run the suite in CI on pull requests that touch prompts, retrieval config, tools or the model version. Fail the job on overall or per-slice drops, print the failing cases and a diff against baseline, and make bypassing the gate an explicit, logged action. Run a lighter suite per commit and the full one before release if cost demands it.",
      dataFlow:
        "Change → eval runner on golden set → scores → compare with baseline/threshold → pass: deploy, fail: block and report.",
      tradeoffs: [
        "Gates add CI time and API cost.",
        "A flaky gate trains people to bypass it, so noise control matters as much as the check.",
      ],
    },
    componentKind: "gate",
    responsibility: "Prevent quality regressions from reaching production.",
    whyIntroduced:
      "A prompt edit that improved one answer broke billing answers; users found it before the team did.",
    input: "Eval scores for the candidate change",
    output: "Pass (release) or fail (block with failing cases)",
    whereItRuns: "In CI/CD, before the deploy step.",
    commonlyConfusedWith: [
      {
        conceptId: "guardrails",
        distinction:
          "An eval gate checks quality before release, offline. Guardrails check individual requests at runtime.",
      },
    ],
    commonFailure:
      "Having evals that run but no step that actually blocks on them.",
    relatedConceptIds: [
      "goldenSet",
      "passThreshold",
      "guardrails",
      "onlineMonitoring",
      "rollback",
    ],
    interview: {
      foundationalQuestion:
        "How do you prevent regressions when changing prompts or models?",
      scenarioQuestion:
        "Your team wants to upgrade to a newer model version. How do you decide whether it is safe?",
      commonWeakAnswer: "Try it on a few examples and roll it out gradually.",
      strongAnswerPoints: [
        "Run the golden set on old and new versions and compare overall and per-slice scores.",
        "Block the release on a threshold in CI; review failing cases.",
        "Roll out gradually with online monitoring and a fast rollback.",
        "Account for noise: repeat runs or use enough cases that differences are meaningful.",
      ],
    },
    resources: [DEVELOP_TESTS],
  },
  {
    id: "evalNoise",
    name: "Eval noise and non-determinism",
    category: "Applied AI",
    oneLiner:
      "Model outputs and judge scores vary between runs, so a small score difference may be noise rather than a real change.",
    simple: {
      explanation:
        "Run the same test twice and you may get slightly different scores, because the model's wording varies. A drop of one point may mean nothing; a drop of nine almost certainly does.",
      analogy:
        "Weighing yourself twice on a bathroom scale and getting slightly different numbers.",
      example: "The baseline scored 88%, 87% and 89% on three identical runs.",
    },
    technical: {
      explanation:
        "Estimate noise by repeating baseline runs. Reduce it with lower temperature, more cases, repeated sampling and pinned model versions. Set thresholds beyond the observed spread, and use paired comparisons on the same cases rather than comparing averages from different samples.",
      tradeoffs: ["Repeated runs reduce noise but multiply cost."],
    },
    responsibility: "Separate real regressions from random variation.",
    relatedConceptIds: ["passThreshold", "llmAsJudge"],
    commonFailure:
      "Treating a 1-point dip on one run as a regression, or a 1-point gain as a win.",
    resources: [DEVELOP_TESTS],
  },
  {
    id: "goldenSetOverfit",
    name: "Overfitting to the eval set",
    category: "Applied AI",
    oneLiner:
      "When a team tunes prompts until the golden set passes, the set stops predicting performance on real traffic.",
    simple: {
      explanation:
        "If you keep adjusting the prompt until every test question passes, you may have taught it only those questions. The score goes up while real users see no improvement.",
      analogy: "A student who memorises last year's exam.",
      example:
        "Score rises from 88% to 96% after targeted prompt edits, yet thumbs-down rates in production do not move.",
    },
    technical: {
      explanation:
        "Hold out a test split that is never used for tuning, refresh cases from recent production traffic, and compare offline scores with online metrics. When the two diverge, the set no longer represents reality.",
      tradeoffs: [
        "Holding out data reduces what you can tune on but keeps the score honest.",
      ],
    },
    responsibility: "Keep eval scores meaningful.",
    relatedConceptIds: ["goldenSet", "onlineMonitoring"],
    commonFailure:
      "Adding failing production cases only to the tuning split and never to the held-out set.",
    resources: [DEVELOP_TESTS],
  },
  {
    id: "guardrails",
    name: "Guardrails",
    category: "Applied AI",
    oneLiner:
      "Guardrails are runtime checks on inputs and outputs, such as PII filters, schema validation and topic limits, that act on each request.",
    simple: {
      explanation:
        "Even a well-tested assistant can occasionally produce something it should not: a leaked email address, malformed data, an off-topic reply. Guardrails inspect each request and response and block, fix or flag them.",
      analogy:
        "Safety rails on a staircase: they do not make you walk better, they stop a fall.",
      example:
        "An output filter rejects any reply that contains a credit-card-like number and substitutes a safe message.",
    },
    technical: {
      explanation:
        "Input guardrails screen for injection patterns, disallowed topics and PII; output guardrails validate structure (JSON schema), check groundedness and redact sensitive data. They add latency and false positives, and cannot detect subtle quality drops, which is why they complement rather than replace eval gates.",
      tradeoffs: [
        "Stricter guardrails block more bad outputs and more good ones.",
        "Model-based guardrails add a second model call to every request.",
      ],
      failureBehavior:
        "Guardrails catch classes of bad output they were written for; a quietly worse but well-formed answer passes straight through.",
    },
    responsibility: "Contain individual bad requests at runtime.",
    input: "A request or a model response",
    output: "Allow, modify or block",
    whereItRuns: "Around the model call in the serving path.",
    relatedConceptIds: [
      "regressionGate",
      "validation",
      "toolInjection",
      "onlineMonitoring",
    ],
    commonlyConfusedWith: [
      {
        conceptId: "regressionGate",
        distinction:
          "Guardrails act on live requests; the eval gate acts on a release candidate before it ships.",
      },
    ],
    commonFailure: "Believing output filters make an eval gate unnecessary.",
    interview: {
      foundationalQuestion:
        "What is the difference between evals and guardrails?",
      scenarioQuestion:
        "A regression made answers vaguer but still well-formed. Which control catches it?",
      commonWeakAnswer: "Guardrails, because they check every response.",
      strongAnswerPoints: [
        "Evals measure quality before release; guardrails enforce rules at runtime.",
        "A vague but valid answer passes format and safety guardrails, so only quality evals or monitoring catch it.",
        "Use both: gate before release, guardrails and monitoring after.",
      ],
    },
    resources: [OWASP_LLM],
  },
  {
    id: "onlineMonitoring",
    name: "Online monitoring for AI quality",
    category: "Applied AI",
    oneLiner:
      "Online monitoring tracks quality signals from live traffic, such as thumbs-down rate and escalations, to catch problems offline evals missed.",
    simple: {
      explanation:
        "After release, watch how real users respond: complaints, thumbs-down, escalations to a human. If these climb after a change, something is wrong, even if the tests passed.",
      analogy: "Checking customer reviews after launching a product.",
      example:
        "Thumbs-down on billing answers jumps from 4% to 11% six hours after a release.",
    },
    technical: {
      explanation:
        "Log prompt version, retrieved sources and outcome per request. Track user feedback, escalation rate, latency, cost per request and sampled judge scores, segmented by release. Alert on deviations, and make rollback to the previous prompt or model version one action. Feed discovered failures back into the golden set.",
      tradeoffs: [
        "Feedback is delayed and sparse, so detection lags behind an eval gate by hours or days.",
        "Detailed logging raises privacy obligations.",
      ],
    },
    componentKind: "monitoring",
    responsibility: "Detect quality regressions that reach production.",
    input: "User feedback and sampled production outputs",
    output: "Metrics, alerts and new eval cases",
    whereItRuns: "Observability stack alongside the application.",
    relatedConceptIds: ["metrics", "alerts", "rollback", "goldenSetOverfit"],
    commonFailure:
      "No record of which prompt version produced an answer, so a regression cannot be traced.",
    resources: [DEVELOP_TESTS],
  },
  {
    id: "promptVersioning",
    name: "Versioning prompts and models",
    category: "Applied AI",
    oneLiner:
      "Prompts, retrieval settings and model versions are release artifacts: store them in version control, tag them and tie each response to its version.",
    simple: {
      explanation:
        "A prompt edit changes behaviour as much as a code edit. Keep prompts in the repository, review them, and record which version produced each answer so you can compare and roll back.",
      analogy: "Version numbers on software releases.",
      example:
        "Answer logged with prompt v14, model m-2025-10, index build 372.",
    },
    technical: {
      explanation:
        "Treat any change to prompt text, tool schemas, chunking, top-k, embedding model or LLM version as a candidate release that must pass the same eval gate. Pin model versions, because a provider updating a floating alias can change behaviour without any commit on your side.",
      tradeoffs: [
        "Pinned versions need deliberate upgrades but make behaviour reproducible.",
      ],
    },
    responsibility: "Make AI behaviour reproducible and revertible.",
    relatedConceptIds: ["regressionGate", "rollback", "onlineMonitoring"],
    commonFailure:
      "Editing a production prompt in a dashboard with no review or history.",
    resources: [DEVELOP_TESTS],
  },
  {
    id: "humanReview",
    name: "Human review and judge calibration",
    category: "Applied AI",
    oneLiner:
      "Humans label a sample of outputs to check that automated graders agree with real judgement.",
    simple: {
      explanation:
        "Automated graders are only trustworthy if they agree with people. Regularly have a person grade a sample and compare.",
      analogy: "A senior marker spot-checking the teaching assistants.",
      example:
        "On 50 sampled cases the judge and a human agree on 46, which is 92% agreement.",
    },
    technical: {
      explanation:
        "Sample across slices and score ranges, measure agreement (percent agreement or Cohen's kappa), and review disagreements to refine the rubric. Repeat when the judge model, rubric or task changes.",
      tradeoffs: [
        "Human labels are slow and costly, so use them to validate, not to replace, automated scoring.",
      ],
    },
    responsibility: "Keep automated evaluation honest.",
    relatedConceptIds: ["llmAsJudge", "evalMetric"],
    commonFailure: "Calibrating the judge once and never again.",
    resources: [JUDGE_PAPER],
  },
];
