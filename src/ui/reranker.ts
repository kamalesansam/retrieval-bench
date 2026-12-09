/**
 * The second language model, which reads the question and one paragraph together and scores the pair.
 * This module loads only on the press of "Reread", after search by meaning has started the runtime,
 * so neither the first view nor the first model pays for it.
 */
import { AutoModelForSequenceClassification, AutoTokenizer } from "@huggingface/transformers";
import type { Results } from "../results.ts";

/** Where the full-precision reranker put each question's right paragraph, for "Show one it misses". */
export { default as rerankRanks } from "virtual:rerank-ranks";

/** Scores each paragraph against the question, in the order given. Higher is a better answer. */
export type Score = (question: string, passages: readonly string[]) => Promise<Float32Array>;

/**
 * Loads the tokenizer and the 8-bit build the eval scored (results.rerankQ8), at its pinned commit.
 * `onShare` gets the share of the weights that has arrived, from 0 to 1.
 */
export async function loadReranker(model: Results["rerankQ8"]["model"], onShare: (share: number) => void): Promise<Score> {
  if (model.dtype !== "q8") throw new Error(`the page can load the q8 build, results.json names ${model.dtype}`);
  const options = { revision: model.revision };
  const tokenizer = await AutoTokenizer.from_pretrained(model.id, options);
  const classifier = await AutoModelForSequenceClassification.from_pretrained(model.id, {
    ...options,
    dtype: "q8",
    device: "wasm",
    progress_callback: (event) => {
      if (event.status === "progress" && event.file.endsWith(".onnx") && event.total > 0) onShare(Math.min(1, event.loaded / event.total));
    },
  });
  onShare(1);
  return async (question, passages) => {
    // One batch of pairs, as scripts/rerank.ts scores them. Pairs past 512 tokens are cut from the paragraph's end.
    const inputs = tokenizer(Array(passages.length).fill(question), { text_pair: [...passages], padding: true, truncation: true });
    const { logits } = await classifier(inputs);
    const scores = logits.data as Float32Array;
    if (scores.length !== passages.length) throw new Error(`the model returned ${scores.length} scores for ${passages.length} pairs`);
    return scores;
  };
}
