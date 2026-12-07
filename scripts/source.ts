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
