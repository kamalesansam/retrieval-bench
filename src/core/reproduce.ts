import type { Summary } from "./metrics.ts";

/**
 * How far a fresh run may be from the committed one and still count as reproduced.
 *
 * BM25 is integer counts and IEEE doubles, so it must match exactly on every machine.
 * An embedding model's matrix code picks different instructions on different CPUs, so
 * its vectors can differ in the last bits and a near-tie can swap places. The check
 * allows that much and no more.
 */
export interface Tolerance {
  /** Largest absolute difference allowed in any one metric (recall, MRR, nDCG, each curve point). */
  metric: number;
  /** Largest share of questions whose right passage may land on a different rank. */
  ranks: number;
}

export const EXACT: Tolerance = { metric: 0, ranks: 0 };

/**
 * What a fresh dense run may differ by. At full precision an Apple-silicon laptop and
 * the x86 CI runner agreed on every one of the 10,570 ranks, so this is headroom for
 * processors not yet seen, kept small. The README section "Reproducing the dense numbers"
 * has the measurements, including the 8-bit model this would not have been enough for.
 */
export const DENSE_TOLERANCE: Tolerance = { metric: 0.001, ranks: 0.005 };

/**
 * What a fresh run with 8-bit question vectors may differ by. The 8-bit build does not give
 * the same vectors on every processor, which is why it is measured and not trusted. An
 * Apple-silicon laptop and the x86 CI runner disagreed by 0.0014 in the worst metric and by
 * 17 in the count of moved ranks, 0.16% of the questions. The limits are about twice that
 * (see the README, "What a browser can load").
 */
export const MIXED_TOLERANCE: Tolerance = { metric: 0.003, ranks: 0.005 };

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

/** The rounding slack keeps a difference that sits exactly on the limit from failing on its last binary digit. */
export function within(d: Drift, tolerance: Tolerance): boolean {
  return d.metric <= tolerance.metric + 1e-9 && d.ranks <= tolerance.ranks + 1e-9;
}

/** A run kept as its summaries and a count of moved ranks, with no rank per question. */
export interface CountedRun {
  metrics: Summary;
  heldOut: Summary;
  moved: number;
}

/**
 * Compares two runs that store a count of moved ranks where a full run stores every rank.
 * The rank share is the difference between the two counts over the number of questions: a
 * weaker test than rank by rank, which is all a count allows.
 */
export function countedDrift(a: CountedRun, b: CountedRun): Drift {
  const all = drift({ metrics: a.metrics, ranks: "" }, { metrics: b.metrics, ranks: "" });
  const held = drift({ metrics: a.heldOut, ranks: "" }, { metrics: b.heldOut, ranks: "" });
  const questions = a.metrics.queries;
  return { metric: Math.max(all.metric, held.metric), ranks: questions === 0 ? 0 : Math.abs(a.moved - b.moved) / questions };
}
