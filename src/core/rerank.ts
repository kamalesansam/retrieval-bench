import { decodeRank } from "./outcomes.ts";

/** How many of Hybrid's passages the cross-encoder reorders, per question: in the eval and on the page. */
export const RERANK_DEPTH = 20;

/**
 * Reorders a ranking by a second model's scores, best first. Only the listed candidates move:
 * the reranker sees nothing outside them, so recall at their depth cannot change. Equal scores
 * keep the order they came in, so a run is deterministic.
 */
export function rerank(candidates: readonly number[], scores: ArrayLike<number>): number[] {
  if (scores.length !== candidates.length) {
    throw new Error(`${candidates.length} candidates but ${scores.length} scores`);
  }
  for (let i = 0; i < scores.length; i++) {
    if (!Number.isFinite(scores[i])) throw new Error(`score ${i} is ${scores[i]}`);
  }
  return candidates
    .map((doc, i) => ({ doc, i, score: scores[i]! }))
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .map((c) => c.doc);
}

export interface Movement {
  /** Questions whose right passage ranks higher in the second run. */
  up: number;
  /** Questions whose right passage ranks lower in the second run. */
  down: number;
}

/**
 * Compares two runs coded as in outcomes.ts, question by question. A passage outside the top 20
 * (code 0) counts as below every rank inside it.
 */
export function compareRanks(before: string, after: string): Movement {
  if (before.length !== after.length) throw new Error("the two runs do not cover the same questions");
  const depth = (code: string, i: number): number => decodeRank(code, i) || Number.POSITIVE_INFINITY;
  const movement: Movement = { up: 0, down: 0 };
  for (let i = 0; i < before.length; i++) {
    const a = depth(before, i);
    const b = depth(after, i);
    if (b < a) movement.up++;
    else if (b > a) movement.down++;
  }
  return movement;
}

/** The nearest-rank percentile: the smallest value that at least p percent of the values do not exceed. */
export function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) throw new Error("no values");
  if (!(p > 0 && p <= 100)) throw new Error(`p must be above 0 and at most 100, got ${p}`);
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil((p / 100) * sorted.length) - 1]!;
}
