import type { Summary } from "./core/metrics.ts";

/** One retrieval method and what it scored. */
export interface Method {
  id: string;
  label: string;
  params: Record<string, number>;
  /** The embedding model, for methods that use one. The revision is a commit of the model's repository. */
  model?: { id: string; revision: string; dtype: string; dims: number };
  metrics: Summary;
  /** Where each question's right passage ranked, one character per question (see core/outcomes.ts). */
  ranks: string;
}

/** The settings that produced a method's numbers, in the words the page shows. */
export function methodSettings(method: Method): string[] {
  const settings = Object.entries(method.params).map(([name, value]) => `${name} ${value}`);
  if (method.model) {
    settings.push(method.model.id.slice(method.model.id.lastIndexOf("/") + 1));
    if (method.model.dtype === "q8") settings.push("8-bit");
  }
  return settings;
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
