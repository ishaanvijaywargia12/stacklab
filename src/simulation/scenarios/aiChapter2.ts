import type { SimulationScenario, SimulationStep } from "@/types/simulation";

/**
 * Agent tool-call loop. Parameters: tool health (healthy / flaky / down) x
 * step limit (4 / 8) = six variants, each composed from authored narration by
 * a pure function. Task: "Should I carry an umbrella in Pune today?"
 *
 * Cost model (fixed, illustrative): each model turn ~900 input+output tokens,
 * each timed-out tool call 5 seconds.
 */
const components: SimulationScenario["components"] = [
  {
    id: "task",
    kind: "client",
    label: "User task",
    position: { x: 20, y: 160 },
    conceptId: "agent",
  },
  {
    id: "planner",
    kind: "llm",
    label: "Agent (LLM)",
    position: { x: 260, y: 160 },
    conceptId: "agentLoop",
  },
  {
    id: "runner",
    kind: "service",
    label: "Tool runner",
    position: { x: 520, y: 160 },
    conceptId: "toolCalling",
  },
  {
    id: "tool",
    kind: "tool",
    label: "Weather tool",
    position: { x: 780, y: 160 },
    conceptId: "toolFailure",
  },
  {
    id: "context",
    kind: "cache",
    label: "Working memory",
    position: { x: 260, y: 360 },
    conceptId: "agentContext",
  },
  {
    id: "budget",
    kind: "rateLimiter",
    label: "Step budget",
    position: { x: 520, y: 360 },
    conceptId: "stepLimit",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "task-planner", from: "task", to: "planner", label: "goal" },
  { id: "planner-runner", from: "planner", to: "runner", label: "tool call" },
  { id: "runner-tool", from: "runner", to: "tool", label: "HTTP" },
  { id: "runner-planner", from: "runner", to: "planner", label: "observation" },
  { id: "planner-context", from: "planner", to: "context", label: "append" },
  { id: "planner-budget", from: "planner", to: "budget", label: "count step" },
  { id: "planner-answer", from: "planner", to: "task", label: "final answer" },
];

type Limit = "4" | "8";

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const TOKENS_PER_TURN = 900;

function numbered(steps: Omit<SimulationStep, "index">[]): SimulationStep[] {
  return steps.map((step, i) => s(step, i));
}

const goal: Omit<SimulationStep, "index"> = {
  narration:
    'The user asks: "Should I carry an umbrella in Pune today?" The agent sees the goal and one available tool, get_weather(city).',
  componentStates: { task: "active", planner: "active" },
  activeEvents: [
    {
      id: "g",
      label: "goal",
      kind: "http-request",
      edgeId: "task-planner",
      detail: {},
    },
  ],
  logLine: "Run started; step budget armed",
  highlightConceptId: "agent",
};

const call = (turn: number, retry: boolean): Omit<SimulationStep, "index"> => ({
  narration: retry
    ? `Turn ${turn}: the observation said the call failed. The agent decides to try the same call again. This retry costs a full model turn.`
    : `Turn ${turn}: the agent plans (needs live weather) and emits a tool call: get_weather(city="Pune"). The model only asks; the runner decides whether to execute it.`,
  componentStates: { planner: "success", runner: "active", budget: "active" },
  activeEvents: [
    {
      id: `c${turn}`,
      label: "get_weather(Pune)",
      kind: "http-request",
      edgeId: "planner-runner",
      detail: {},
    },
  ],
  logLine: `Turn ${turn}: tool call get_weather(Pune)`,
  metrics: { stepsUsed: turn, tokensSpent: turn * TOKENS_PER_TURN },
  highlightConceptId: "toolCalling",
});

function buildHealthy(): SimulationStep[] {
  return numbered([
    goal,
    call(1, false),
    {
      narration:
        "The runner calls the weather API. It responds in 180 ms with temperature 27 C and an 80% chance of rain.",
      componentStates: { runner: "success", tool: "success" },
      activeEvents: [
        {
          id: "t1",
          label: "GET /weather",
          kind: "http-request",
          edgeId: "runner-tool",
          detail: {},
        },
      ],
      logLine: "Tool ok in 180 ms",
    },
    {
      narration:
        "The result goes back to the agent as an observation and is appended to its working memory.",
      componentStates: { planner: "active", context: "success" },
      activeEvents: [
        {
          id: "o1",
          label: "80% rain",
          kind: "http-response",
          edgeId: "runner-planner",
          detail: {},
        },
        {
          id: "a1",
          label: "append",
          kind: "cache-lookup",
          edgeId: "planner-context",
          detail: {},
        },
      ],
      logLine: "Observation appended to context",
      highlightConceptId: "agentContext",
    },
    {
      narration:
        'Turn 2: with 80% rain in context, the agent has enough. It returns "Yes, carry an umbrella" and the loop stops. Total: 2 turns, about 1,800 tokens.',
      componentStates: {
        planner: "success",
        task: "success",
        budget: "success",
      },
      activeEvents: [
        {
          id: "fa",
          label: "answer",
          kind: "http-response",
          edgeId: "planner-answer",
          detail: {},
        },
      ],
      logLine: "Final answer after 2 of the allowed turns",
      metrics: { stepsUsed: 2, tokensSpent: 2 * TOKENS_PER_TURN },
      highlightConceptId: "agentLoop",
    },
  ]);
}

function buildFlaky(): SimulationStep[] {
  return numbered([
    goal,
    call(1, false),
    {
      narration:
        "The weather API does not answer within the 5-second timeout. The runner gives up on this call.",
      componentStates: { runner: "warning", tool: "failed" },
      activeEvents: [
        {
          id: "t1",
          label: "timeout 5s",
          kind: "http-request",
          edgeId: "runner-tool",
          detail: {},
        },
      ],
      logLine: "Tool timeout after 5000 ms",
      highlightConceptId: "toolFailure",
    },
    {
      narration:
        'The runner turns the timeout into an error observation ("weather tool timed out") and returns it to the agent. It does not hide the failure, and it does not hang.',
      componentStates: { planner: "warning", context: "success" },
      activeEvents: [
        {
          id: "o1",
          label: "error: timeout",
          kind: "http-response",
          edgeId: "runner-planner",
          detail: {},
        },
      ],
      logLine: "Error observation appended",
    },
    call(2, true),
    {
      narration:
        "This time the API answers in 210 ms: 27 C, 80% chance of rain. The outage was transient.",
      componentStates: { runner: "success", tool: "recovering" },
      activeEvents: [
        {
          id: "t2",
          label: "GET /weather",
          kind: "http-request",
          edgeId: "runner-tool",
          detail: {},
        },
      ],
      logLine: "Tool ok in 210 ms on retry",
    },
    {
      narration:
        'Turn 3: the agent has the observation and answers "Yes, carry an umbrella". Total: 3 turns, about 2,700 tokens, one wasted 5-second wait. The retry worked, and it cost a whole extra turn.',
      componentStates: {
        planner: "success",
        task: "success",
        tool: "success",
        budget: "success",
      },
      activeEvents: [
        {
          id: "fa",
          label: "answer",
          kind: "http-response",
          edgeId: "planner-answer",
          detail: {},
        },
      ],
      logLine: "Final answer after 3 turns (1 retry)",
      metrics: { stepsUsed: 3, tokensSpent: 3 * TOKENS_PER_TURN },
      highlightConceptId: "loopRetry",
    },
  ]);
}

function buildDown(limit: Limit): SimulationStep[] {
  const n = Number(limit);
  return numbered([
    goal,
    call(1, false),
    {
      narration:
        "The weather API is down and every call times out after 5 seconds. The runner returns an error observation.",
      componentStates: {
        runner: "warning",
        tool: "failed",
        planner: "warning",
      },
      activeEvents: [
        {
          id: "t1",
          label: "timeout 5s",
          kind: "http-request",
          edgeId: "runner-tool",
          detail: {},
        },
      ],
      logLine: "Tool timeout after 5000 ms (turn 1)",
      highlightConceptId: "toolFailure",
    },
    call(2, true),
    {
      narration:
        "Timeout again. Nothing has changed between the two calls, so there is no reason to expect a different result. A smarter loop would notice the repeated identical failure here.",
      componentStates: { runner: "warning", tool: "failed" },
      activeEvents: [
        {
          id: "t2",
          label: "timeout 5s",
          kind: "http-request",
          edgeId: "runner-tool",
          detail: {},
        },
      ],
      logLine: "Tool timeout after 5000 ms (turn 2), identical to turn 1",
      highlightConceptId: "loopRetry",
    },
    {
      narration:
        limit === "4"
          ? "Turns 3 and 4 repeat the same failing call. Each costs a model turn and a 5-second wait. Then the step budget is exhausted."
          : "Turns 3 to 8 repeat the same failing call six more times. Each costs a model turn and a 5-second wait. The agent never changes approach; only the step budget will stop it.",
      componentStates: {
        planner: "warning",
        budget: "warning",
        tool: "failed",
      },
      activeEvents: [
        {
          id: "cb",
          label: "same call, again",
          kind: "http-request",
          edgeId: "planner-budget",
          detail: {},
        },
      ],
      logLine: `Turns 3-${n}: same failing call repeated`,
      metrics: {
        stepsUsed: n,
        tokensSpent: n * TOKENS_PER_TURN,
        secondsWaiting: n * 5,
      },
      highlightConceptId: "stepLimit",
    },
    {
      narration: `The step limit of ${n} halts the run. The user gets a graceful fallback: "I couldn't reach the weather service." Cost of this failure: ${n} turns, about ${(n * TOKENS_PER_TURN).toLocaleString("en-US")} tokens and ${n * 5} seconds, compared with 2 turns when the tool works. ${limit === "4" ? "The lower limit capped the damage at half the cost." : "A higher limit tolerates harder tasks but doubles the cost of every runaway."}`,
      componentStates: { budget: "failed", planner: "failed", task: "warning" },
      activeEvents: [
        {
          id: "fb",
          label: "fallback message",
          kind: "http-response",
          edgeId: "planner-answer",
          detail: {},
        },
      ],
      logLine: `Step limit (${n}) reached: run halted`,
      metrics: { stepsUsed: n, tokensSpent: n * TOKENS_PER_TURN },
      highlightConceptId: "stepLimit",
    },
  ]);
}

const variants: SimulationScenario["variants"] = {};
for (const limit of ["4", "8"] as const) {
  variants[`healthy|${limit}`] = {
    id: `healthy|${limit}`,
    label: "Healthy tool",
    description: "The tool answers; the loop ends in two turns.",
    steps: buildHealthy(),
  };
  variants[`flaky|${limit}`] = {
    id: `flaky|${limit}`,
    label: "Flaky tool",
    description: "One timeout, then success.",
    steps: buildFlaky(),
  };
  variants[`down|${limit}`] = {
    id: `down|${limit}`,
    label: `Tool down, limit ${limit}`,
    description: "Every call times out until the step limit halts the run.",
    steps: buildDown(limit),
  };
}

export const aiChapter2Scenario: SimulationScenario = {
  id: "ai-chapter2-agent-loop",
  title: "An agent's tool-call loop",
  components,
  edges,
  parameters: [
    {
      id: "tool",
      label: "Weather tool",
      kind: "select",
      defaultValue: "healthy",
      options: [
        { value: "healthy", label: "Healthy" },
        { value: "flaky", label: "Flaky (1 timeout)" },
        { value: "down", label: "Down (timeouts)" },
      ],
    },
    {
      id: "limit",
      label: "Step limit",
      kind: "toggle",
      defaultValue: "4",
      options: [
        { value: "4", label: "4 steps" },
        { value: "8", label: "8 steps" },
      ],
    },
  ],
  defaultVariantKey: "healthy|4",
  variants,
};
