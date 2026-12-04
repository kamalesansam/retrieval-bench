import type { Summary } from "./metrics.ts";

/**
 * How far a fresh run may be from the committed one and still count as reproduced.
 *
 * BM25 is integer counts and IEEE doubles, so it must match exactly on every machine.
 * The embedding model is not like that: its matrix code picks different instructions
 * on different CPUs, and the 8-bit model rounds along the way, so two machines produce
 * slightly different vectors. A few near-ties then swap places. The check allows that
 * much and no more.
 */
export interface Tolerance {
  /** Largest absolute difference allowed in any one metric (recall, MRR, nDCG, each curve point). */
  metric: number;
  /** Largest share of questions whose right passage may land on a different rank. */
  ranks: number;
}

export const EXACT: Tolerance = { metric: 0, ranks: 0 };

/**
 * What a fresh dense run may differ by. Set from measurement, not guessed: the README
 * section "Reproducing the dense numbers" has the differences seen between machines.
 */
export const DENSE_TOLERANCE: Tolerance = { metric: 0.002, ranks: 0.01 };

export interface Drift {
  /** Largest absolute difference over every figure in the two summaries. */
  metric: number;
  /** Share of questions whose packed rank differs, from 0 to 1. */
  ranks: number;
}

function figures(summary: Summary): number[] {
  const recall = Object.keys(summary.recall)
    .sort()
    .map((k) => summary.recall[k]!);
  return [...recall, summary.mrr10, summary.ndcg10, ...summary.curve];
}

/** Compares two runs of one method. Throws when they are not runs over the same questions. */
export function drift(a: { metrics: Summary; ranks: string }, b: { metrics: Summary; ranks: string }): Drift {
  const fa = figures(a.metrics);
  const fb = figures(b.metrics);
  if (a.metrics.queries !== b.metrics.queries || fa.length !== fb.length || a.ranks.length !== b.ranks.length) {
    throw new Error("the two runs do not cover the same questions and metrics");
  }
  let metric = 0;
  fa.forEach((value, i) => {
    metric = Math.max(metric, Math.abs(value - fb[i]!));
  });
  let changed = 0;
  for (let i = 0; i < a.ranks.length; i++) if (a.ranks[i] !== b.ranks[i]) changed++;
  return { metric, ranks: a.ranks.length === 0 ? 0 : changed / a.ranks.length };
}

/** The rounding slack keeps 0.002 from failing as 0.0020000000000000018. */
export function within(d: Drift, tolerance: Tolerance): boolean {
  return d.metric <= tolerance.metric + 1e-9 && d.ranks <= tolerance.ranks + 1e-9;
}
