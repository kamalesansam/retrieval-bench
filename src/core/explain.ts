import type { Bm25Index } from "./bm25.ts";
import { analyze, type Word } from "./tokenize.ts";

export interface TermWeight {
  term: string;
  /** Number of documents that contain the term. */
  df: number;
  idf: number;
  /** The idf as a share of the largest idf a term found in the index can have. 0 when no document has the term. */
  share: number;
}

export interface Explanation {
  /** Every word of the query in order, stopwords flagged. */
  words: Word[];
  /** One entry per distinct kept word, in query order. */
  terms: TermWeight[];
}

/** What BM25 does with a query before it scores anything: which words it keeps and how much each one weighs. */
export function explain(index: Bm25Index, query: string): Explanation {
  const words = analyze(query);
  const rarest = Math.log(1 + (index.docCount - 0.5) / 1.5);
  const terms: TermWeight[] = [];
  const seen = new Set<string>();
  for (const { token, kept } of words) {
    if (!kept || seen.has(token)) continue;
    seen.add(token);
    const df = index.df(token);
    const idf = index.idf(token);
    terms.push({ term: token, df, idf, share: df === 0 || rarest <= 0 ? 0 : Math.min(1, idf / rarest) });
  }
  return { words, terms };
}
