/** Hybrid's top passages for every question, as scripts/eval.ts ranks them with the committed settings. */
import { Bm25Index, DEFAULT_PARAMS } from "../src/core/bm25.ts";
import { DenseIndex, row } from "../src/core/dense.ts";
import { reciprocalRankFusion, RRF_DEPTH, RRF_K } from "../src/core/fusion.ts";
import { EMBEDDER } from "./source.ts";

export function hybridCandidates(
  passages: readonly string[],
  questions: readonly string[],
  passageVectors: Float32Array,
  questionVectors: Float32Array,
  depth: number,
): number[][] {
  const bm25 = Bm25Index.fromTexts(passages, DEFAULT_PARAMS);
  const dense = new DenseIndex(passageVectors, EMBEDDER.dims);
  return questions.map((question, i) => {
    const words = bm25.search(question, RRF_DEPTH).map((h) => h.doc);
    const meaning = dense.search(row(questionVectors, EMBEDDER.dims, i), RRF_DEPTH).map((h) => h.doc);
    const fused = reciprocalRankFusion([words, meaning], RRF_K, depth).map((h) => h.doc);
    if (fused.length !== depth) throw new Error(`question ${i} has ${fused.length} candidates, expected ${depth}`);
    return fused;
  });
}
