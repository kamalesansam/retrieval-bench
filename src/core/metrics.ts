/**
 * Ranking metrics for one query. `ranked` is the system's ranking (doc ids, best first);
 * `relevant` is the set of relevant doc ids. Relevance is binary.
 */

export function recallAt(ranked: readonly number[], relevant: ReadonlySet<number>, k: number): number {
  if (relevant.size === 0) return 0;
  let found = 0;
  for (const doc of ranked.slice(0, k)) if (relevant.has(doc)) found++;
  return found / relevant.size;
}

/** Reciprocal rank of the first relevant doc within the top k, or 0 if none. */
export function reciprocalRankAt(ranked: readonly number[], relevant: ReadonlySet<number>, k: number): number {
  const top = ranked.slice(0, k);
  for (let i = 0; i < top.length; i++) if (relevant.has(top[i]!)) return 1 / (i + 1);
  return 0;
}

/** nDCG@k with binary gains and the log2(rank + 1) discount. */
export function ndcgAt(ranked: readonly number[], relevant: ReadonlySet<number>, k: number): number {
  let dcg = 0;
  ranked.slice(0, k).forEach((doc, i) => {
    if (relevant.has(doc)) dcg += 1 / Math.log2(i + 2);
  });
  let ideal = 0;
  for (let i = 0; i < Math.min(relevant.size, k); i++) ideal += 1 / Math.log2(i + 2);
  return ideal === 0 ? 0 : dcg / ideal;
}

export interface Summary {
  queries: number;
  recall: Record<string, number>;
  mrr10: number;
  ndcg10: number;
  /** recall@k for k = 1..curve.length, for the chart. */
  curve: number[];
}

export const RECALL_KS = [1, 5, 10, 20] as const;
export const CURVE_MAX_K = 20;

/** Averages the metrics over queries. Values are rounded to 4 decimals for stable output. */
export function summarize(runs: ReadonlyArray<{ ranked: readonly number[]; relevant: ReadonlySet<number> }>): Summary {
  const n = runs.length;
  const mean = (f: (r: (typeof runs)[number]) => number) =>
    n === 0 ? 0 : round(runs.reduce((acc, r) => acc + f(r), 0) / n);
  const recall: Record<string, number> = {};
  for (const k of RECALL_KS) recall[String(k)] = mean((r) => recallAt(r.ranked, r.relevant, k));
  const curve: number[] = [];
  for (let k = 1; k <= CURVE_MAX_K; k++) curve.push(mean((r) => recallAt(r.ranked, r.relevant, k)));
  return {
    queries: n,
    recall,
    mrr10: mean((r) => reciprocalRankAt(r.ranked, r.relevant, 10)),
    ndcg10: mean((r) => ndcgAt(r.ranked, r.relevant, 10)),
    curve,
  };
}

export function round(x: number, places = 4): number {
  const f = 10 ** places;
  return Math.round(x * f) / f;
}
