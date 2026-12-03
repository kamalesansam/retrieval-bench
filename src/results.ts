import type { Summary } from "./core/metrics.ts";

/** Shape of results/results.json, written by scripts/eval.ts and read by the demo. */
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
  }>;
  /** UTC date of the run that wrote the file. */
  generatedAt: string;
  /** Commit the code was at when the file was written. */
  commit: string;
}
