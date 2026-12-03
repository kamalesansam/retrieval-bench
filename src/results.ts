import type { Summary } from "./core/metrics.ts";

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
  methods: Array<{
    id: string;
    label: string;
    params: Record<string, number>;
    metrics: Summary;
    /** Where each question's right passage ranked, one character per question (see core/outcomes.ts). */
    ranks: string;
  }>;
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
