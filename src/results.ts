import type { Summary } from "./core/metrics.ts";

/** One retrieval method and what it scored. */
export interface Method {
  id: string;
  label: string;
  params: Record<string, number>;
  /** The embedding model, for methods that use one. The revision is a commit of the model's repository. */
  model?: { id: string; revision: string; dtype: string; dims: number };
  metrics: Summary;
  /** The same metrics on the report part only: the questions that played no part in choosing any setting. */
  heldOut: Summary;
  /** Where each question's right passage ranked, one character per question (see core/outcomes.ts). */
  ranks: string;
}

/** The settings that produced a method's numbers, in the words the page shows. */
export function methodSettings(method: Method): string[] {
  const settings = Object.entries(method.params).map(([name, value]) => `${name} ${value}`);
  if (method.model) settings.push(method.model.id.slice(method.model.id.lastIndexOf("/") + 1));
  return settings;
}

export interface MixedRun {
  metrics: Summary;
  heldOut: Summary;
  moved: number;
}

/** Shape of results/results.json, written by scripts/eval.ts and read by the demo and the build. */
export interface Results {
  dataset: {
    name: string;
    url: string;
    sha256: string;
    licence: string;
    passages: number;
    questions: number;
    articles: number;
    vocabulary: number;
    avgPassageTokens: number;
  };
  methods: Method[];
  /** How the questions were divided, article by article (see core/split.ts). */
  split: { seed: number; tuneArticles: number; reportArticles: number; tuneQuestions: number; reportQuestions: number };
  /** Every setting that was tried, with its nDCG@10 on the tuning part. The highest was taken. */
  tuning: {
    objective: string;
    bm25: Array<{ k1: number; b: number; ndcg10: number }>;
    rrf: { depth: number; grid: Array<{ k: number; ndcg10: number }> };
  };
  /**
   * What a browser would score: questions embedded with the small build of the model, compared
   * with passage vectors from the full-precision one. `moved` counts the questions whose right
   * passage lands on another rank than in the full-precision run of the same method.
   */
  mixed: {
    questions: { dtype: string; bytes: number };
    passages: { dtype: string; bytes: number };
    dense: MixedRun;
    hybrid: MixedRun;
  };
  /**
   * What the page scores: the same 8-bit question vectors, compared with the passage vectors as
   * the page downloads them, one byte per value (see core/pack.ts). `bytes` is the size of that
   * file. `moved` is counted against the full-precision run, as in `mixed`.
   */
  packed: { dtype: string; bytes: number; dense: MixedRun; hybrid: MixedRun };
  /**
   * Hybrid's top 20 reordered by a cross-encoder, which scores the question and each passage together.
   * `up` and `down` count the questions whose right passage ranks higher or lower than in Hybrid.
   * `latency` is the time to score one question's 20 passages, measured over every question on the
   * machine named in it. `ranks` codes where each question's right passage landed, as in `methods`.
   */
  rerank: {
    model: { id: string; revision: string; dtype: string; bytes: number };
    depth: number;
    metrics: Summary;
    heldOut: Summary;
    up: number;
    down: number;
    latency: { p50Ms: number; p95Ms: number; questions: number; machine: string };
    ranks: string;
  };
  /**
   * The same rerank with the 8-bit build of the cross-encoder, a quarter of the size: the build a page can
   * load. `up` and `down` are counted against Hybrid, as in `rerank`. `moved` counts the questions whose
   * right passage lands on another rank than with the full-precision reranker. `latency` was measured
   * while its scores were made, on the machine named in it.
   */
  rerankQ8: Omit<Results["rerank"], "ranks"> & { moved: number };
  /** BM25 with one decision undone, scored on both parts, to show what each decision was worth. */
  ablations: Array<{ id: string; label: string; tune: Summary; report: Summary }>;
  /** The test question the demo runs on load. The eval fails if its passage is not ranked first. */
  featured: {
    /** Position in questions.json, counted from 0. */
    index: number;
    id: string;
    question: string;
    relevant: number[];
    /** What "How it works" shows from first paint: this question, explained by the eval. */
    steps: {
      words: Array<{ token: string; kept: boolean }>;
      terms: Array<{ term: string; df: number; share: number }>;
      bestTitle: string;
    };
  };
  /** UTC date of the run that wrote the file. */
  generatedAt: string;
}
