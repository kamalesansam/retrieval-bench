/** Where the data comes from and where the build writes it. */
export const SQUAD = {
  name: "SQuAD v1.1 dev",
  url: "https://rajpurkar.github.io/SQuAD-explorer/dataset/dev-v1.1.json",
  sha256: "95aa6a52d5d6a735563366753ca50492a658031da74f301ac5238b03966972c9",
  licence: "CC BY-SA 4.0",
} as const;

export const RAW_PATH = "data/raw/dev-v1.1.json";
export const CORPUS_PATH = "public/data/corpus.json";
export const QUESTIONS_PATH = "public/data/questions.json";
export const RESULTS_PATH = "results/results.json";

/**
 * The embedding model for dense retrieval. The revision is a commit of the model repo on
 * Hugging Face, so a silent update there cannot change the scores. "fp32" is the model at
 * full precision: the 8-bit build ranked too differently from one processor to the next
 * to be a benchmark (see the README, "Reproducing the dense numbers").
 */
export const EMBEDDER = {
  model: "Xenova/all-MiniLM-L6-v2",
  revision: "751bff37182d3f1213fa05d7196b954e230abad9",
  dtype: "fp32",
  dims: 384,
  licence: "Apache-2.0",
} as const;

/**
 * The build a browser can load: the same model at the same revision with 8-bit weights.
 * Only questions are embedded with it, to measure what the page would lose (see the README,
 * "What a browser can load").
 */
export const BROWSER_DTYPE = "q8";

/** The weight file of each build inside the model repository. */
export const MODEL_FILES = { fp32: "onnx/model.onnx", q8: "onnx/model_quantized.onnx" } as const;

/**
 * How the passage vectors are stored for the page: one signed byte per value (src/core/pack.ts).
 * scripts/pack.ts writes the file, and the eval scores the same vectors packed the same way.
 */
export const PACKED_DTYPE = "int8";
export const PACKED_VECTORS_PATH = "public/data/passages.i8.bin";

export const MODEL_CACHE = "data/models";
export const PASSAGE_VECTORS_PATH = "data/vectors/passages.f32";
export const QUESTION_VECTORS_PATH = "data/vectors/questions.f32";
export const BROWSER_QUESTION_VECTORS_PATH = "data/vectors/questions.q8.f32";
export const VECTORS_META_PATH = "data/vectors/meta.json";

/**
 * The cross-encoder that reorders Hybrid's top 20. It reads the question and one passage together
 * and returns one score for the pair. Trained on MS MARCO by the sentence-transformers project
 * (cross-encoder/ms-marco-MiniLM-L6-v2, Apache-2.0); this is the ONNX conversion by Xenova, pinned
 * to a commit like the embedding model.
 */
export const RERANKER = {
  model: "Xenova/ms-marco-MiniLM-L-6-v2",
  revision: "a09144355adeed5f58c8ed011d209bf8ee5a1fec",
  licence: "Apache-2.0",
} as const;

/**
 * Two builds of that model are scored. "fp32" is the benchmark, full precision as for the embeddings.
 * "q8" has 8-bit weights, a quarter of the size: the build a page can load (see the README, "A reranker
 * a browser can load"). Each keeps its scores and its metadata in a file of its own; the candidate lists
 * are the same for both.
 */
export const RERANKER_BUILDS = {
  fp32: { dtype: "fp32", file: "onnx/model.onnx", scores: "results/rerank/scores.f32", meta: "results/rerank/meta.json" },
  q8: { dtype: "q8", file: "onnx/model_quantized.onnx", scores: "results/rerank/scores.q8.f32", meta: "results/rerank/meta.q8.json" },
} as const;

export type RerankerBuild = (typeof RERANKER_BUILDS)[keyof typeof RERANKER_BUILDS];

/** How many of Hybrid's passages the cross-encoder reorders, per question. The page uses the same constant. */
export { RERANK_DEPTH } from "../src/core/rerank.ts";

/**
 * Every run of scripts/rerank.ts scores every 50th question again, 212 in all, even when the committed
 * scores are current: it checks them against the model and measures this machine's latency.
 */
export const RERANK_SAMPLE_EVERY = 50;

/**
 * Scoring every question takes over an hour on four cores, too long for every pull request, so the
 * scores are committed beside results.json (1.3 MB with their candidate lists) and checked by sample.
 */
export const RERANK_CANDIDATES_PATH = "results/rerank/candidates.u16";
