import type { Concept } from "@/types/content";

const RAG_PAPER = {
  label: "Lewis et al., Retrieval-Augmented Generation (2020)",
  url: "https://arxiv.org/abs/2005.11401",
  source: "Other" as const,
};
const OPENAI_EMBEDDINGS = {
  label: "OpenAI Docs: Embeddings guide",
  url: "https://platform.openai.com/docs/guides/embeddings",
  source: "Other" as const,
};
const ANTHROPIC_EMBEDDINGS = {
  label: "Anthropic Docs: Embeddings",
  url: "https://docs.anthropic.com/en/docs/build-with-claude/embeddings",
  source: "Other" as const,
};

export const aiChapter1Concepts: Concept[] = [
  {
    id: "rag",
    name: "Retrieval-augmented generation (RAG)",
    category: "Applied AI",
    oneLiner:
      "RAG answers a question by first retrieving relevant passages from your own documents and then asking a language model to answer using only that retrieved context.",
    simple: {
      explanation:
        "A language model only knows what it saw in training. RAG gives it an open-book exam: before answering, the system looks up the few most relevant pages from your own documents and hands them to the model along with the question.",
      analogy:
        "Like a support agent who searches the company wiki before replying, instead of answering from memory.",
      example:
        "Asked 'What is the refund window for annual plans?', the system finds the refund-policy paragraphs and the model answers from them.",
    },
    technical: {
      explanation:
        "A RAG pipeline has an offline half (split documents into chunks, embed each chunk, store the vectors in an index) and an online half (embed the query, run nearest-neighbour search, optionally re-rank the candidates, assemble the top passages into a prompt, generate). Quality is bounded by retrieval: if the right passage is not in the prompt, the model cannot cite it, and it may fill the gap with a guess.",
      dataFlow:
        "Query → embedding model → vector index (top-k candidates) → re-ranker (best few) → prompt builder (question + passages + instructions) → LLM → grounded answer.",
      tradeoffs: [
        "More retrieved context raises recall but costs tokens, latency and distraction.",
        "RAG injects knowledge at query time, so updates need re-indexing, not retraining. It is cheaper to keep fresh than fine-tuning but adds an index you must operate.",
      ],
      failureBehavior:
        "Retrieval failures look like model failures: a missing or stale passage produces a fluent, confident, wrong answer.",
      exampleConfig: {
        language: "ts",
        code: "const q = await embed(question);\nconst hits = await index.search(q, { topK: 10 });\nconst best = await rerank(question, hits).slice(0, 3);\nconst prompt = buildPrompt(question, best);\nreturn llm.generate(prompt);",
      },
    },
    componentKind: "service",
    responsibility:
      "Ground a model's answer in documents the model was never trained on.",
    whyIntroduced:
      "The notes app now has a help centre. The model has never seen those pages and cannot be retrained every time a policy changes.",
    input: "A user question",
    output: "An answer grounded in retrieved passages",
    whereItRuns:
      "Usually a backend service orchestrating an embedding model, a vector index and an LLM API.",
    commonlyConfusedWith: [
      {
        conceptId: "database",
        distinction:
          "A database returns rows matching an exact query. RAG retrieves passages by meaning and then generates new text from them.",
      },
    ],
    whenUnnecessary:
      "If the whole knowledge base fits comfortably in the context window and rarely changes, putting it directly in the prompt is simpler.",
    commonFailure:
      "Blaming the model for a wrong answer when the right passage was never retrieved.",
    relatedConceptIds: [
      "embeddings",
      "chunking",
      "vectorSearch",
      "rerank",
      "contextWindow",
      "hallucination",
    ],
    interview: {
      foundationalQuestion:
        "What is RAG and why would you use it instead of fine-tuning?",
      scenarioQuestion:
        "Your support bot quotes a refund policy that changed last month. Walk me through how you would debug it.",
      commonWeakAnswer:
        "Saying the model hallucinated and suggesting a bigger model, without checking what was actually retrieved.",
      strongAnswerPoints: [
        "Log the retrieved passages for the failing query first: was the current policy retrieved at all?",
        "Check index freshness: was the updated document re-chunked and re-embedded?",
        "Separate retrieval metrics (recall@k) from generation quality so you know which half failed.",
        "Fix at the right layer: re-index on document change, tune chunking or top-k, only then consider the model.",
      ],
    },
    resources: [RAG_PAPER],
  },
  {
    id: "embeddings",
    name: "Embeddings",
    category: "Applied AI",
    oneLiner:
      "An embedding turns a piece of text into a list of numbers so that texts with similar meaning end up close together.",
    simple: {
      explanation:
        "An embedding model reads a sentence and outputs coordinates. Sentences about the same idea land near each other, even if they use different words, so a computer can search by meaning.",
      analogy:
        "Like placing every sentence on a map where neighbourhoods are topics: 'refund policy' and 'money-back window' end up on the same street.",
      example:
        "'How long can I get my money back?' and 'Refund window for annual plans' share almost no words but have nearby embeddings.",
    },
    technical: {
      explanation:
        "An embedding is a fixed-length vector (commonly 256 to 3072 floats) produced by a neural encoder. Similarity is measured with cosine similarity or dot product. The same model must embed both documents and queries; switching models means re-embedding everything.",
      tradeoffs: [
        "Higher dimensions capture more nuance but cost more memory and search time.",
        "General-purpose embeddings can be weak on domain jargon, part numbers and exact identifiers.",
      ],
      failureBehavior:
        "Mixed embedding models between index time and query time silently produce meaningless similarity scores.",
      exampleConfig: {
        language: "ts",
        code: "const vec = await embeddings.create({ model: 'embed-v1', input: text });\n// vec.length === 1024; cosine(vecA, vecB) in [-1, 1]",
      },
    },
    componentKind: "service",
    responsibility:
      "Map text to vectors so meaning can be compared numerically.",
    input: "Text (a chunk or a query)",
    output: "A fixed-length vector",
    whereItRuns: "A hosted embedding API or a locally served encoder model.",
    commonlyConfusedWith: [
      {
        conceptId: "llm",
        distinction:
          "An embedding model outputs vectors for comparison; a generative LLM outputs text. They are different models used at different pipeline stages.",
      },
    ],
    commonFailure:
      "Re-embedding documents with a new model version but leaving old query code on the previous one.",
    relatedConceptIds: ["vectorSearch", "chunking", "rag"],
    interview: {
      foundationalQuestion:
        "What is an embedding and what is it used for in search?",
      scenarioQuestion:
        "Users search for part number 'XJ-4471' and semantic search returns unrelated items. Why, and what would you do?",
      commonWeakAnswer:
        "Saying embeddings understand everything, so it should just work.",
      strongAnswerPoints: [
        "Embeddings capture semantic similarity, not exact-string identity, so identifiers are poorly represented.",
        "Add keyword (BM25) retrieval and combine with vector search (hybrid search).",
        "Keep one embedding model for queries and documents and version the index with it.",
      ],
    },
    resources: [OPENAI_EMBEDDINGS, ANTHROPIC_EMBEDDINGS],
  },
  {
    id: "chunking",
    name: "Chunking",
    category: "Applied AI",
    oneLiner:
      "Chunking splits documents into pieces small enough to embed and retrieve individually; chunk size trades precision against completeness.",
    simple: {
      explanation:
        "You cannot hand the model a whole library, so documents are cut into pieces. Small pieces are easy to match precisely but may cut an idea in half. Big pieces keep ideas together but carry a lot of unrelated text.",
      analogy:
        "Photocopying a book as single sentences versus whole chapters: sentences are easy to find but lose context, chapters keep context but are bulky.",
      example:
        "The refund clause and its 'annual plans only' exception sit two sentences apart; 100-token chunks may separate them, 800-token chunks keep them together.",
    },
    technical: {
      explanation:
        "Common strategies are fixed-size with overlap, sentence or paragraph boundaries, and structure-aware splitting (headings, code blocks). Smaller chunks give sharper embeddings and cheaper prompts but fragment answers that span chunks. Larger chunks keep context but dilute the embedding (many topics in one vector) and consume more of the context window per hit.",
      tradeoffs: [
        "Small chunks: precise matching, low token cost, risk of splitting a fact from its qualifier.",
        "Large chunks: complete context, noisier similarity scores, high token cost per retrieved item.",
        "Overlap reduces boundary loss at the cost of index size and duplicate hits.",
      ],
      exampleConfig: {
        language: "json",
        code: '{ "chunkSizeTokens": 300, "overlapTokens": 50, "splitOn": ["\\n## ", "\\n\\n"] }',
      },
    },
    responsibility: "Decide the unit of retrieval.",
    whyIntroduced:
      "The answer to a refund question spans two sentences; whether retrieval finds both depends on where the cuts fall.",
    relatedConceptIds: ["embeddings", "topK", "contextWindow", "rag"],
    commonFailure:
      "Picking a chunk size once and never evaluating it against real questions.",
    interview: {
      foundationalQuestion: "How do you choose a chunk size for a RAG system?",
      scenarioQuestion:
        "Answers keep missing a caveat that sits right after the main fact in the source. What do you change?",
      commonWeakAnswer: "Always use 512 tokens because that is the default.",
      strongAnswerPoints: [
        "Chunk size is a tunable parameter evaluated against a golden question set, not a constant.",
        "The symptom suggests a boundary split: add overlap or split on semantic boundaries, or enlarge chunks.",
        "Weigh the token cost and similarity dilution that larger chunks bring.",
      ],
    },
    resources: [
      {
        label: "Pinecone Learn: Chunking strategies for LLM applications",
        url: "https://www.pinecone.io/learn/chunking-strategies/",
        source: "Other",
      },
    ],
  },
  {
    id: "vectorSearch",
    name: "Vector search",
    category: "Applied AI",
    oneLiner:
      "Vector search finds the stored chunks whose embeddings are closest to the query embedding, usually with an approximate nearest-neighbour index.",
    simple: {
      explanation:
        "After turning the question into coordinates, the system asks the index: which stored passages are nearest to this point? It returns the closest few, ranked by similarity.",
      analogy:
        "Dropping a pin on the meaning map and listing the nearest landmarks.",
      example:
        "The query pin lands near the 'Refunds' paragraphs; the nearest 10 chunks come back with similarity scores.",
    },
    technical: {
      explanation:
        "Exact nearest-neighbour search is linear in index size, so production systems use approximate indexes (HNSW graphs, IVF partitions) that trade a little recall for large speedups. Results carry a similarity score and metadata, which can be filtered (tenant, date, language) before or during search.",
      tradeoffs: [
        "Approximate search can miss a true neighbour; recall is tunable against latency.",
        "Pure vector search misses exact keywords; hybrid search merges vector and keyword (BM25) rankings.",
      ],
      failureBehavior:
        "The index returns the nearest chunks even when none are relevant, so a 'no good answer' case still yields confident-looking hits unless you apply a score threshold.",
    },
    componentKind: "vectorStore",
    responsibility: "Return the nearest stored chunks to a query vector.",
    input: "A query vector and a top-k",
    output: "Ranked chunk ids with similarity scores",
    whereItRuns:
      "A dedicated vector database or a vector extension in an existing database.",
    toolExamples: [
      {
        name: "pgvector",
        category: "Vector extension for PostgreSQL",
        problemSolved:
          "Vector search inside the database you already operate, with SQL filters.",
        alternative: "A dedicated vector database such as Qdrant or Pinecone.",
        whyNotAlwaysRequired:
          "A few thousand chunks can be searched with a plain in-memory array.",
      },
    ],
    relatedConceptIds: ["embeddings", "topK", "rerank", "indexFreshness"],
    commonFailure:
      "Always trusting the top hit even when its similarity score is low.",
    resources: [
      {
        label: "pgvector on GitHub",
        url: "https://github.com/pgvector/pgvector",
        source: "GitHub Docs",
      },
    ],
  },
  {
    id: "topK",
    name: "Top-k retrieval",
    category: "Applied AI",
    oneLiner:
      "Top-k is how many candidate chunks the retriever returns; a larger k raises the chance the right chunk is among them at the cost of noise and latency.",
    simple: {
      explanation:
        "Top-k is how many results you ask the search for. Ask for 3 and you may miss the right one; ask for 10 and it is probably in there, but so is more junk to sift through.",
      analogy: "Asking a librarian for 3 books versus 10 on a topic.",
      example:
        "The correct refund clause ranks 7th by raw similarity: top-k 3 misses it, top-k 10 catches it.",
    },
    technical: {
      explanation:
        "k controls candidate recall. The prompt usually cannot hold all k, so a larger k is paired with a re-ranker that picks the best few. Without re-ranking, a large k means either a bloated prompt or the same ordering errors as before.",
      tradeoffs: [
        "Higher k: better recall@k, more re-ranking cost, more prompt tokens if passed through unfiltered.",
        "Lower k: faster and cheaper, but a single ranking mistake loses the answer.",
      ],
    },
    responsibility: "Set the breadth of the first retrieval stage.",
    relatedConceptIds: ["vectorSearch", "rerank", "contextWindow"],
    commonFailure:
      "Raising k to fix quality and passing every hit to the model, which buries the answer in noise.",
    resources: [RAG_PAPER],
  },
  {
    id: "rerank",
    name: "Re-ranking",
    category: "Applied AI",
    oneLiner:
      "A re-ranker takes the first-stage candidates and re-scores each against the question to pick the few that truly answer it.",
    simple: {
      explanation:
        "The first search is fast but rough. The re-ranker is a slower, smarter second look that reads the question and each candidate together and puts the genuinely useful ones on top.",
      analogy:
        "Skimming 10 book covers, then reading the first page of each to choose the best 3.",
      example:
        "The correct clause was 7th by vector similarity; the re-ranker promotes it to 1st.",
    },
    technical: {
      explanation:
        "Bi-encoder retrieval embeds query and chunk independently, which is fast but coarse. A cross-encoder re-ranker scores the (query, chunk) pair jointly, giving much better ordering at a cost linear in the number of candidates, so it runs only on the top-k.",
      tradeoffs: [
        "Adds latency and cost proportional to k.",
        "Cannot recover a chunk that retrieval never returned, so it improves precision, not recall.",
      ],
      failureBehavior:
        "If the right chunk is not among the candidates (small k, stale index), re-ranking only reorders wrong answers.",
    },
    componentKind: "service",
    responsibility: "Improve the ordering of retrieved candidates.",
    input: "Question and k candidate chunks",
    output: "The candidates re-ordered by relevance",
    whereItRuns: "A cross-encoder model served alongside retrieval.",
    relatedConceptIds: ["topK", "vectorSearch", "contextWindow"],
    commonFailure:
      "Adding a re-ranker while keeping k so small that the right chunk is never a candidate.",
    interview: {
      foundationalQuestion: "Why add a re-ranker after vector search?",
      scenarioQuestion:
        "Retrieval recall@10 is 92% but recall@3 is 61%. What do you do?",
      commonWeakAnswer: "Just increase k to 10 in the prompt.",
      strongAnswerPoints: [
        "The right chunk is in the candidates but ranked low: ordering, not recall, is the problem.",
        "Retrieve a wider k, re-rank with a cross-encoder, pass only the top few to the prompt.",
        "Measure the added latency and compare against the gain on the golden set.",
      ],
    },
    resources: [
      {
        label: "Sentence-Transformers: Retrieve & Re-Rank",
        url: "https://www.sbert.net/examples/applications/retrieve_rerank/README.html",
        source: "Other",
      },
    ],
  },
  {
    id: "contextWindow",
    name: "Context window and prompt assembly",
    category: "Applied AI",
    oneLiner:
      "The context window is the maximum text a model can read at once; prompt assembly decides which retrieved passages and instructions fill it.",
    simple: {
      explanation:
        "The model can only read so much at a time, and you pay per token read. The prompt builder packs the question, the instructions and the best passages into that limited space.",
      analogy:
        "Packing a carry-on bag: everything must fit, and weight costs money.",
      example:
        "Three 1,000-token chunks use about 3,000 tokens before the question; three 150-token chunks use under 500.",
    },
    technical: {
      explanation:
        "Cost and latency scale with input tokens. Prompts typically contain a system instruction ('answer only from the context, say so if the answer is absent'), the passages with source ids, and the question. Putting the most relevant passages first and at the end helps, because models attend less reliably to the middle of very long contexts.",
      tradeoffs: [
        "More context raises recall of facts but costs more and can distract the model.",
        "Source ids in the prompt enable citations and make answers auditable.",
      ],
    },
    componentKind: "service",
    responsibility:
      "Turn retrieved passages into the final model input within a token budget.",
    input: "Question, ranked passages, instructions",
    output: "A single prompt",
    whereItRuns: "Application code in the backend.",
    relatedConceptIds: ["rag", "chunking", "topK", "hallucination"],
    commonFailure:
      "Omitting an instruction to refuse when the context lacks the answer, which invites guessing.",
    resources: [
      {
        label: "Anthropic Docs: Long context prompting tips",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/long-context-tips",
        source: "Other",
      },
    ],
  },
  {
    id: "llm",
    name: "Large language model (LLM)",
    category: "Applied AI",
    oneLiner:
      "An LLM is a neural network that generates text one token at a time, conditioned on the prompt it is given.",
    simple: {
      explanation:
        "An LLM writes an answer word-piece by word-piece, each time choosing a likely next piece given everything before it. It is very good at fluent text and reasoning over what is in front of it, but it only knows what is in its training data and its prompt.",
      analogy:
        "A very well-read writer who has no internet and no memory of your company.",
      example:
        "Given three policy paragraphs and a question, it writes a one-line answer.",
    },
    technical: {
      explanation:
        "Generation is autoregressive sampling from a probability distribution over tokens. Output depends on the prompt, the sampling temperature and model version, so identical inputs may not give identical outputs unless temperature is zero and the provider guarantees determinism. Input and output tokens are billed and bound latency.",
      tradeoffs: [
        "Bigger models reason better but cost more and respond slower.",
        "Lower temperature is more repeatable; higher is more varied.",
      ],
      failureBehavior:
        "Without enough relevant context the model still produces fluent text, which is why grounding and refusal instructions matter.",
    },
    componentKind: "llm",
    responsibility: "Generate the final answer text from the assembled prompt.",
    input: "A prompt (instructions, context, question)",
    output: "Generated text",
    whereItRuns: "A hosted model API or a self-hosted inference server.",
    relatedConceptIds: ["rag", "hallucination", "contextWindow"],
    resources: [
      {
        label: "Anthropic Docs: Models overview",
        url: "https://docs.anthropic.com/en/docs/about-claude/models",
        source: "Other",
      },
    ],
  },
  {
    id: "hallucination",
    name: "Hallucination and grounding",
    category: "Applied AI",
    oneLiner:
      "A hallucination is fluent output that is not supported by facts; grounding ties answers to retrieved sources so they can be checked.",
    simple: {
      explanation:
        "When a model lacks the facts, it can still produce a confident-sounding answer. Grounding means making it answer from supplied sources, and showing which ones, so mistakes are visible.",
      analogy:
        "A student who bluffs on an essay question versus one who cites page numbers.",
      example:
        "The model says refunds take 14 days. The cited passage is an out-of-date policy page, so the answer is grounded but wrong.",
    },
    technical: {
      explanation:
        "Grounding reduces unsupported claims but does not guarantee truth: a model faithfully summarising a wrong or stale passage is faithful and still incorrect. Evaluate faithfulness (is the answer supported by the context?) separately from correctness (is it true?), and instruct the model to say when the context does not contain the answer.",
      tradeoffs: [
        "Strict refusal instructions reduce guessing but increase 'I don't know' on borderline questions.",
      ],
      failureBehavior:
        "Retrieval of stale or irrelevant text produces answers that look cited and trustworthy while being wrong.",
    },
    relatedConceptIds: ["rag", "indexFreshness", "contextWindow", "llm"],
    commonFailure:
      "Treating citations as proof of correctness without checking that the cited source is current.",
    interview: {
      foundationalQuestion: "What is hallucination and how does RAG help?",
      scenarioQuestion:
        "The bot cites the right document but states an outdated number. What went wrong?",
      commonWeakAnswer: "The model hallucinated; use a better model.",
      strongAnswerPoints: [
        "The answer is faithful to the retrieved passage; the passage itself is stale.",
        "Faithfulness and correctness are different measurements.",
        "Fix index freshness and add monitoring on document update times.",
      ],
    },
    resources: [RAG_PAPER],
  },
  {
    id: "indexFreshness",
    name: "Index freshness",
    category: "Applied AI",
    oneLiner:
      "A vector index is a copy of your documents at indexing time; if documents change and the index is not rebuilt, retrieval serves stale facts.",
    simple: {
      explanation:
        "The search index is a snapshot. Edit the policy page and the snapshot still holds the old version until someone re-processes the page, so the system keeps finding and quoting the old text.",
      analogy: "A printed phone directory after people have changed numbers.",
      example:
        "The refund window changed from 14 to 30 days on the website; the index still holds the 14-day chunk and answers '14 days'.",
    },
    technical: {
      explanation:
        "Keep freshness by re-embedding on change (webhooks or change-data-capture), by scheduled re-crawls, and by storing source version and updated-at metadata on each chunk so stale hits can be filtered or flagged. Deleting a document must delete its chunks. Changing the embedding model requires a full re-index.",
      tradeoffs: [
        "Eager re-indexing keeps answers current but adds pipeline complexity and embedding cost.",
        "Batch re-indexing is simpler but leaves a staleness window you must accept and document.",
      ],
      failureBehavior:
        "Better retrieval, re-ranking or a bigger model cannot fix stale source data; the system will retrieve the wrong passage with high confidence.",
    },
    componentKind: "objectStorage",
    responsibility: "Keep indexed chunks consistent with the source documents.",
    whyIntroduced:
      "The policy page was edited after the index was built, so the bot began quoting the old policy.",
    relatedConceptIds: [
      "staleData",
      "cacheInvalidation",
      "vectorSearch",
      "hallucination",
    ],
    commonlyConfusedWith: [
      {
        conceptId: "cacheInvalidation",
        distinction:
          "Same underlying problem: a derived copy outlives its source. The 'cache' here is the embedded chunk index.",
      },
    ],
    commonFailure:
      "Updating the source documents with no step that triggers re-embedding.",
    interview: {
      foundationalQuestion: "How do you keep a RAG index up to date?",
      scenarioQuestion:
        "Legal updated a policy yesterday and the bot still quotes the old one. What do you check and change?",
      commonWeakAnswer: "Tune the prompt to prefer newer documents.",
      strongAnswerPoints: [
        "Compare document updated-at with chunk indexed-at to confirm staleness.",
        "Trigger re-chunking and re-embedding on document change; delete superseded chunks.",
        "Add freshness metadata and an alert on indexing lag.",
      ],
    },
    resources: [RAG_PAPER],
  },
  {
    id: "hybridSearch",
    name: "Hybrid search",
    category: "Applied AI",
    oneLiner:
      "Hybrid search combines keyword (BM25) and vector retrieval so both exact terms and meaning can find the right chunk.",
    simple: {
      explanation:
        "Meaning-based search is great for paraphrases but can miss exact things like part numbers or error codes. Keyword search is the opposite. Running both and merging the results covers both cases.",
      analogy:
        "Using both a library's subject catalogue and its exact-title index.",
      example:
        "Searching 'error E-4471 refund' finds the exact code by keyword and the refund explanation by meaning.",
    },
    technical: {
      explanation:
        "Run a lexical retriever (BM25) and a vector retriever in parallel, then merge with reciprocal rank fusion or a weighted score before re-ranking. It improves recall on identifiers, rare terms and domain jargon at the cost of a second index to maintain.",
      tradeoffs: [
        "Better recall on exact terms; more infrastructure and one more tuning knob (fusion weights).",
      ],
    },
    responsibility: "Cover both exact-match and semantic retrieval.",
    relatedConceptIds: ["vectorSearch", "embeddings", "rerank"],
    commonFailure:
      "Relying on vector search alone for queries full of identifiers.",
    resources: [
      {
        label: "Elastic: A Comprehensive Hybrid Search Guide",
        url: "https://www.elastic.co/what-is/hybrid-search",
        source: "Other",
      },
    ],
  },
];
