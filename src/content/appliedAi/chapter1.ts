import type { Chapter } from "@/types/content";

export const aiChapter1: Chapter = {
  id: "ai-chapter-1",
  number: 1,
  title: "RAG: answering from your own documents",
  summary:
    "The notes app now has a help centre and a chat assistant. The model has never read those pages. This chapter follows one question through the retrieval pipeline and finds out where the answer can go wrong before the model ever speaks.",
  introducesComponents: ["vectorStore", "llm"],
  lessons: [
    {
      id: "ai-ch1-lesson-1",
      title: "The answer is only as good as what retrieval hands the model",
      motivation:
        "Support asked the new chat assistant about the annual-plan refund window and it gave an answer that was incomplete, then later one that was confidently wrong. The model did not change. Something upstream of it did.",
      conceptIds: [
        "rag",
        "embeddings",
        "chunking",
        "vectorSearch",
        "topK",
        "rerank",
        "contextWindow",
        "llm",
        "hallucination",
        "indexFreshness",
        "hybridSearch",
      ],
      scenario: {
        id: "ai-ch1-scenario-1",
        title: "One question through the RAG pipeline",
        description:
          "Change chunk size, top-k and index freshness, then step through query, embed, search, re-rank, prompt and answer.",
        simulationId: "ai-chapter1-rag",
        predictions: [
          {
            id: "ai-ch1-predict-topk",
            question:
              "With small chunks and top-k 3, the 'monthly plans: 7 days' exception ranks 7th. What will the final answer look like?",
            options: [
              {
                id: "a",
                label: "Complete: the re-ranker will find the exception anyway",
                correct: false,
                feedback:
                  "A re-ranker can only reorder the candidates it receives. The exception chunk was never one of the 3.",
              },
              {
                id: "b",
                label: "Incomplete: it states 30 days but misses the exception",
                correct: true,
                feedback:
                  "Correct. Recall was lost at the retrieval stage, and nothing later in the pipeline can recover it.",
              },
            ],
          },
          {
            id: "ai-ch1-predict-stale",
            question:
              "The policy page was edited but not re-indexed. If you switch to the biggest model, what happens?",
            options: [
              {
                id: "a",
                label:
                  "It answers correctly, since a better model knows the policy",
                correct: false,
                feedback:
                  "The model only sees what retrieval gives it. It has never seen the edited policy.",
              },
              {
                id: "b",
                label:
                  "It still quotes the old policy, fluently and confidently",
                correct: true,
                feedback:
                  "Correct. A stale index is a data problem; a bigger model just states the stale fact better.",
              },
            ],
          },
        ],
      },
      knowledgeChecks: [
        {
          id: "ai-ch1-kc-trace",
          kind: "trace",
          prompt:
            "Put the online half of a RAG request in the order it happens.",
          conceptIds: [
            "rag",
            "embeddings",
            "vectorSearch",
            "rerank",
            "contextWindow",
          ],
          items: [
            { id: "embed", label: "Embed the question" },
            { id: "search", label: "Vector search returns top-k candidates" },
            { id: "rerank", label: "Re-rank candidates against the question" },
            {
              id: "prompt",
              label: "Assemble the prompt from the best passages",
            },
            { id: "generate", label: "LLM generates the answer" },
          ],
        },
        {
          id: "ai-ch1-kc-compare",
          kind: "compare",
          prompt:
            "Answers keep dropping a caveat that sits two sentences after the main fact. Which change is the most direct fix?",
          conceptIds: ["chunking"],
          options: [
            {
              id: "a",
              label: "Switch to a larger language model",
              correct: false,
              feedback:
                "The caveat is probably in a different chunk that never reaches the prompt. A bigger model cannot read text it was not given.",
            },
            {
              id: "b",
              label:
                "Use larger chunks or add overlap so the caveat stays with its fact",
              correct: true,
              feedback:
                "Correct. The symptom points to a chunk boundary splitting the fact from its qualifier. The cost is more tokens per hit.",
            },
          ],
        },
        {
          id: "ai-ch1-kc-correct",
          kind: "correct",
          prompt:
            'A teammate says: "The bot cited the refund policy page, so its answer must be right."',
          conceptIds: ["hallucination", "indexFreshness"],
          flawedStatement: "A cited source guarantees the answer is correct.",
          options: [
            {
              id: "a",
              label: "Agree: citations make the answer verified",
              correct: false,
              feedback:
                "A citation shows where the text came from, not that the source is current.",
            },
            {
              id: "b",
              label:
                "Disagree: the cited chunk may be stale, so faithful can still be wrong",
              correct: true,
              feedback:
                "Correct. Faithfulness (supported by the context) and correctness (true today) are separate things to measure.",
            },
          ],
        },
        {
          id: "ai-ch1-kc-break",
          kind: "break",
          prompt:
            "Switch the scenario to the stale index. Click the component whose data is out of date.",
          conceptIds: ["indexFreshness"],
          targetComponentIds: ["vector-store"],
          feedbackCorrect:
            "Right. The vector index holds a snapshot of the old policy; the source documents themselves are current.",
          feedbackIncorrect:
            "The source documents are fine. Look for the derived copy that was built from them earlier.",
        },
        {
          id: "ai-ch1-kc-explain",
          kind: "explain",
          prompt:
            "Explain why retrieving top-10 and re-ranking to 3 can beat retrieving top-3 directly.",
          conceptIds: ["topK", "rerank"],
          guidance:
            "Think about what a re-ranker can and cannot do with the candidates it receives.",
          modelAnswerPoints: [
            "The first-stage search is fast but its ordering is coarse, so the right chunk may rank 7th rather than 1st",
            "A wider k raises recall: the right chunk is among the candidates",
            "The cross-encoder re-ranker then reorders the candidates precisely and only the best few reach the prompt",
            "The cost is extra re-ranking latency, and a re-ranker cannot help if the chunk was never retrieved",
          ],
        },
      ],
    },
  ],
};
