import type { Hit } from "./bm25.ts";

/**
 * Reciprocal rank fusion (Cormack, Clarke and Büttcher, 2009). A passage scores
 * 1 / (k + rank) in every list that has it, and the sums are sorted. Only ranks are used,
 * so a BM25 score and a cosine similarity never have to be put on one scale.
 *
 * A small k lets the top of each list dominate. A large k flattens the lists towards a vote.
 * Ties go to the lower passage id, as in both indexes, so runs are deterministic.
 */

/** The fusion constant. scripts/eval.ts picks it from a grid on the tuning part and fails if the grid stops picking it. */
export const RRF_K = 2;

/** How many passages of each ranking go into the fusion. Fixed, not tuned. */
export const RRF_DEPTH = 100;

export function reciprocalRankFusion(lists: ReadonlyArray<readonly number[]>, k: number, limit: number): Hit[] {
  if (!(k >= 0)) throw new Error(`k must be zero or more, got ${k}`);
  const scores = new Map<number, number>();
  for (const list of lists) {
    list.forEach((doc, i) => scores.set(doc, (scores.get(doc) ?? 0) + 1 / (k + i + 1)));
  }
  return [...scores]
    .map(([doc, score]) => ({ doc, score }))
    .sort((x, y) => y.score - x.score || x.doc - y.doc)
    .slice(0, limit);
}
