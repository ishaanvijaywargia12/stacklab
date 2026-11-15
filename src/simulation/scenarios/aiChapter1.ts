import type { SimulationScenario, SimulationStep } from "@/types/simulation";

/**
 * RAG retrieval. Three parameters (chunk size x top-k x index freshness) give
 * eight variants. Each variant is built by a pure function from authored
 * narration fragments, so the playback is fully deterministic: no randomness,
 * no live computation of "quality".
 *
 * The question is always: "What is the refund window for annual plans?"
 * The truth in the source doc is two clauses: "30 days" (current) and
 * "monthly plans: 7 days". A stale index still holds the old "14 days" clause.
 */
const components: SimulationScenario["components"] = [
  {
    id: "docs",
    kind: "objectStorage",
    label: "Source documents",
    position: { x: 20, y: 300 },
    conceptId: "indexFreshness",
  },
  {
    id: "user",
    kind: "client",
    label: "User question",
    position: { x: 20, y: 60 },
    conceptId: "rag",
  },
  {
    id: "embedder",
    kind: "service",
    label: "Embedding model",
    position: { x: 250, y: 60 },
    conceptId: "embeddings",
  },
  {
    id: "vector-store",
    kind: "vectorStore",
    label: "Vector index",
    position: { x: 480, y: 60 },
    conceptId: "vectorSearch",
  },
  {
    id: "reranker",
    kind: "service",
    label: "Re-ranker",
    position: { x: 710, y: 60 },
    conceptId: "rerank",
  },
  {
    id: "prompt",
    kind: "service",
    label: "Prompt builder",
    position: { x: 710, y: 300 },
    conceptId: "contextWindow",
  },
  {
    id: "llm",
    kind: "llm",
    label: "LLM",
    position: { x: 480, y: 300 },
    conceptId: "llm",
  },
];

const edges: SimulationScenario["edges"] = [
  {
    id: "docs-index",
    from: "docs",
    to: "vector-store",
    label: "chunk + embed (offline)",
  },
  { id: "user-embed", from: "user", to: "embedder", label: "question" },
  {
    id: "embed-search",
    from: "embedder",
    to: "vector-store",
    label: "query vector",
  },
  {
    id: "search-rerank",
    from: "vector-store",
    to: "reranker",
    label: "candidates",
  },
  {
    id: "rerank-prompt",
    from: "reranker",
    to: "prompt",
    label: "best passages",
  },
  { id: "prompt-llm", from: "prompt", to: "llm", label: "grounded prompt" },
  { id: "llm-user", from: "llm", to: "user", label: "answer" },
];

type Chunk = "small" | "large";
type K = "3" | "10";
type Index = "fresh" | "stale";

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

function buildSteps(chunk: Chunk, k: K, index: Index): SimulationStep[] {
  const small = chunk === "small";
  const wide = k === "10";
  const stale = index === "stale";

  // Authored outcome table.
  // stale -> retrieval surfaces the old 14-day clause; wrong regardless of tuning.
  // fresh + small + k3 -> only 1 of the 2 needed clauses is a candidate: partial.
  // fresh + small + k10 -> both clauses found, re-ranker lifts them: correct, cheap.
  // fresh + large -> one big chunk holds both clauses: correct, but ~3,000 prompt tokens.
  const outcome: "wrong" | "partial" | "correct" = stale
    ? "wrong"
    : small && !wide
      ? "partial"
      : "correct";
  const promptTokens = small ? 420 : 3100;
  const searchMs = wide ? 38 : 22;
  const rerankMs = wide ? 160 : 55;
  const chunkWord = small ? "~100-token chunks" : "~1,000-token chunks";

  const steps: SimulationStep[] = [];

  steps.push(
    s(
      {
        narration: stale
          ? `The policy page was edited (14 days became 30), but nobody re-indexed it. The vector index still holds the old ${chunkWord}. The user asks: "What is the refund window for annual plans?"`
          : `The documents were chunked into ${chunkWord} and embedded ahead of time. The user asks: "What is the refund window for annual plans?"`,
        componentStates: stale
          ? { docs: "warning", user: "active", "vector-store": "warning" }
          : { docs: "success", user: "active" },
        activeEvents: [
          {
            id: "q",
            label: "question",
            kind: "http-request",
            edgeId: "user-embed",
            detail: {},
          },
        ],
        logLine: stale
          ? "Index built before the last policy edit (stale)"
          : "Index current with source documents",
        highlightConceptId: stale ? "indexFreshness" : "chunking",
      },
      0,
    ),
  );

  steps.push(
    s(
      {
        narration:
          "The embedding model turns the question into a vector. The same model embedded every chunk, so the two are comparable.",
        componentStates: { embedder: "success" },
        activeEvents: [
          {
            id: "qv",
            label: "query vector",
            kind: "http-request",
            edgeId: "embed-search",
            detail: {},
          },
        ],
        logLine: "Query embedded",
        highlightConceptId: "embeddings",
      },
      1,
    ),
  );

  const searchNarration = stale
    ? `Vector search returns the ${k} nearest chunks. The old "14 days" clause scores highest, because it matches the question perfectly; the new text was never embedded.`
    : small && !wide
      ? `Vector search returns the 3 nearest ${chunkWord}. It finds the "30 days" clause, but the "monthly plans: 7 days" clause sits just outside the top 3.`
      : small && wide
        ? `Vector search returns the 10 nearest ${chunkWord}. Both needed clauses are present, but at ranks 2 and 7, among 8 irrelevant chunks.`
        : `Vector search returns the ${k} nearest ${chunkWord}. One large chunk holds both clauses, though its embedding is diluted by unrelated billing text, so it ranks ${wide ? "4th of 10" : "3rd of 3"}.`;
  steps.push(
    s(
      {
        narration: searchNarration,
        componentStates: { "vector-store": stale ? "warning" : "success" },
        activeEvents: [
          {
            id: "hits",
            label: `top-${k} candidates`,
            kind: "db-query",
            edgeId: "search-rerank",
            detail: {},
          },
        ],
        logLine: `Vector search: ${k} candidates in ${searchMs} ms`,
        metrics: { topK: Number(k), searchLatencyMs: searchMs },
        highlightConceptId: "topK",
      },
      2,
    ),
  );

  const rerankNarration = stale
    ? "The re-ranker reads each candidate against the question. The stale 14-day chunk still reads as the best match, so it stays on top. Re-ranking reorders what retrieval returned; it cannot invent a chunk that was never indexed."
    : small && !wide
      ? "With only 3 candidates the re-ranker has little to choose from. It cannot promote the missing exception clause, because that chunk was never returned."
      : small && wide
        ? "Now the re-ranker earns its cost: it reads all 10 candidates against the question and lifts both needed clauses from ranks 2 and 7 to ranks 1 and 2."
        : `The re-ranker confirms the large chunk is the best match and moves it to rank 1${wide ? ", at a cost of reading 10 big candidates" : ""}.`;
  steps.push(
    s(
      {
        narration: rerankNarration,
        componentStates: { reranker: stale ? "warning" : "success" },
        activeEvents: [
          {
            id: "rr",
            label: "best 3 passages",
            kind: "cache-lookup",
            edgeId: "rerank-prompt",
            detail: {},
          },
        ],
        logLine: `Re-rank: ${k} candidates in ${rerankMs} ms`,
        metrics: { rerankLatencyMs: rerankMs },
        highlightConceptId: "rerank",
      },
      3,
    ),
  );

  steps.push(
    s(
      {
        narration: `The prompt builder packs instructions, the top 3 passages and the question into ${promptTokens.toLocaleString("en-US")} input tokens${small ? "." : ". Big chunks are expensive: this is about 7 times the tokens of the small-chunk prompt."}`,
        componentStates: { prompt: "success" },
        activeEvents: [
          {
            id: "pr",
            label: `${promptTokens} tokens`,
            kind: "http-request",
            edgeId: "prompt-llm",
            detail: {},
          },
        ],
        logLine: `Prompt assembled: ${promptTokens} input tokens`,
        metrics: { promptTokens },
        highlightConceptId: "contextWindow",
      },
      4,
    ),
  );

  const answerNarration =
    outcome === "wrong"
      ? 'The LLM answers confidently: "Annual plans have a 14-day refund window." The answer is faithful to the passage it was given, and wrong, because the passage is out of date.'
      : outcome === "partial"
        ? 'The LLM answers: "Annual plans have a 30-day refund window." Correct as far as it goes, but it never saw the monthly-plan exception, so the answer is incomplete.'
        : 'The LLM answers: "Annual plans have a 30-day refund window; monthly plans have 7 days." Complete and grounded in the retrieved text.';
  steps.push(
    s(
      {
        narration: answerNarration,
        componentStates: {
          llm:
            outcome === "correct"
              ? "success"
              : outcome === "partial"
                ? "warning"
                : "failed",
          user: outcome === "correct" ? "success" : "warning",
        },
        activeEvents: [
          {
            id: "ans",
            label: "answer",
            kind: "http-response",
            edgeId: "llm-user",
            detail: {},
          },
        ],
        logLine:
          outcome === "correct"
            ? "Answer: correct and complete"
            : outcome === "partial"
              ? "Answer: incomplete (missed the exception)"
              : "Answer: confidently wrong (stale source)",
        metrics: {
          answerQuality:
            outcome === "correct" ? 100 : outcome === "partial" ? 60 : 0,
        },
        highlightConceptId: outcome === "wrong" ? "hallucination" : "rag",
      },
      5,
    ),
  );

  return steps;
}

const chunkOptions: Chunk[] = ["small", "large"];
const kOptions: K[] = ["3", "10"];
const indexOptions: Index[] = ["fresh", "stale"];

const variants: SimulationScenario["variants"] = {};
for (const chunk of chunkOptions) {
  for (const k of kOptions) {
    for (const index of indexOptions) {
      const key = `${chunk}|${k}|${index}`;
      variants[key] = {
        id: key,
        label: `${chunk} chunks, top-${k}, ${index} index`,
        description: `Chunk size ${chunk}, top-k ${k}, index ${index}.`,
        steps: buildSteps(chunk, k, index),
      };
    }
  }
}

export const aiChapter1Scenario: SimulationScenario = {
  id: "ai-chapter1-rag",
  title: "A RAG pipeline answering from your documents",
  components,
  edges,
  parameters: [
    {
      id: "chunk",
      label: "Chunk size",
      kind: "toggle",
      defaultValue: "small",
      options: [
        { value: "small", label: "Small (~100 tokens)" },
        { value: "large", label: "Large (~1,000 tokens)" },
      ],
    },
    {
      id: "k",
      label: "Top-k candidates",
      kind: "toggle",
      defaultValue: "3",
      options: [
        { value: "3", label: "Top 3" },
        { value: "10", label: "Top 10" },
      ],
    },
    {
      id: "index",
      label: "Index",
      kind: "toggle",
      defaultValue: "fresh",
      options: [
        { value: "fresh", label: "Fresh" },
        { value: "stale", label: "Stale (docs edited)" },
      ],
    },
  ],
  defaultVariantKey: "small|3|fresh",
  variants,
};
