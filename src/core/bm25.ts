import { tokenize } from "./tokenize.ts";

export interface Bm25Params {
  /** Term-frequency saturation. Higher values let repeated terms keep adding score. */
  k1: number;
  /** Length normalisation, from 0 (none) to 1 (full). */
  b: number;
}

/** Anserini's BM25 defaults, the usual starting point. The eval keeps scoring them as a reference. */
export const ANSERINI_PARAMS: Bm25Params = { k1: 0.9, b: 0.4 };

/**
 * The settings every search here uses. scripts/eval.ts picks them from a grid on the tuning
 * part of the questions and fails if the grid stops picking these.
 */
export const DEFAULT_PARAMS: Bm25Params = { k1: 0.9, b: 0.75 };

export interface Hit {
  doc: number;
  score: number;
}

interface Postings {
  docs: Int32Array;
  tfs: Int32Array;
}

/** Okapi BM25 over an in-memory inverted index, with Lucene's non-negative IDF. */
export class Bm25Index {
  readonly params: Bm25Params;
  readonly docCount: number;
  readonly avgDocLength: number;
  private docLengths: Int32Array;
  private postings: Map<string, Postings>;

  /** Tokenises each text and builds the index. */
  static fromTexts(texts: readonly string[], params: Bm25Params = DEFAULT_PARAMS): Bm25Index {
    return new Bm25Index(
      texts.map((text) => tokenize(text)),
      params,
    );
  }

  /**
   * Builds the index from documents that are already tokenised. A page can tokenise in
   * slices and stay responsive, then hand the tokens over here.
   */
  constructor(docs: ReadonlyArray<readonly string[]>, params: Bm25Params = DEFAULT_PARAMS) {
    this.params = params;
    this.docCount = docs.length;
    this.docLengths = new Int32Array(docs.length);

    const lists = new Map<string, { docs: number[]; tfs: number[] }>();
    let total = 0;
    docs.forEach((tokens, doc) => {
      this.docLengths[doc] = tokens.length;
      total += tokens.length;
      const counts = new Map<string, number>();
      for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
      for (const [term, tf] of counts) {
        let list = lists.get(term);
        if (!list) {
          list = { docs: [], tfs: [] };
          lists.set(term, list);
        }
        list.docs.push(doc);
        list.tfs.push(tf);
      }
    });
    this.avgDocLength = docs.length ? total / docs.length : 0;
    this.postings = new Map();
    for (const [term, list] of lists) {
      this.postings.set(term, { docs: Int32Array.from(list.docs), tfs: Int32Array.from(list.tfs) });
    }
  }

  /** The same index with other settings. The postings are shared, so trying a grid of settings is cheap. */
  withParams(params: Bm25Params): Bm25Index {
    const copy = new Bm25Index([], params);
    Object.assign(copy, { docCount: this.docCount, avgDocLength: this.avgDocLength });
    copy.docLengths = this.docLengths;
    copy.postings = this.postings;
    return copy;
  }

  get vocabularySize(): number {
    return this.postings.size;
  }

  /** Number of documents that contain the term. */
  df(term: string): number {
    return this.postings.get(term)?.docs.length ?? 0;
  }

  idf(term: string): number {
    const df = this.df(term);
    return Math.log(1 + (this.docCount - df + 0.5) / (df + 0.5));
  }

  /**
   * Scores every document that shares a term with the query and returns the best `k`,
   * highest score first. Each distinct query term counts once. Ties go to the lower doc id.
   */
  search(query: string, k: number): Hit[] {
    const { k1, b } = this.params;
    const scores = new Float64Array(this.docCount);
    const touched: number[] = [];
    for (const term of new Set(tokenize(query))) {
      const list = this.postings.get(term);
      if (!list) continue;
      const idf = this.idf(term);
      for (let i = 0; i < list.docs.length; i++) {
        const doc = list.docs[i]!;
        const tf = list.tfs[i]!;
        const norm = k1 * (1 - b + (b * this.docLengths[doc]!) / this.avgDocLength);
        if (scores[doc] === 0) touched.push(doc);
        scores[doc]! += (idf * tf * (k1 + 1)) / (tf + norm);
      }
    }
    return touched
      .map((doc) => ({ doc, score: scores[doc]! }))
      .sort((x, y) => y.score - x.score || x.doc - y.doc)
      .slice(0, k);
  }
}
