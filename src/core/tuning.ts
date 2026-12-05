/** One setting that was tried, with what it scored on the tuning part. */
export interface Candidate<T> {
  setting: T;
  score: number;
}

/**
 * The candidate with the highest score. A tie goes to the one listed first, so the order
 * of the grid is the tie-break and the choice is the same on every run.
 */
export function pickBest<T>(candidates: ReadonlyArray<Candidate<T>>): Candidate<T> {
  const first = candidates[0];
  if (!first) throw new Error("nothing to choose from");
  return candidates.reduce((best, c) => (c.score > best.score ? c : best), first);
}

/** BM25 settings tried on the tuning part: every k1 with every b. */
export const BM25_GRID = {
  k1: [0.6, 0.9, 1.2, 1.5, 1.8],
  b: [0.2, 0.4, 0.6, 0.75, 0.9],
} as const;

/** Values of the fusion constant tried on the tuning part. 60 is the value from the paper that introduced the method. */
export const RRF_GRID = [1, 2, 5, 10, 20, 40, 60, 100] as const;
