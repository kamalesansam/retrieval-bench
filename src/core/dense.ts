import type { Hit } from "./bm25.ts";

/**
 * Exact nearest-neighbour search over unit-length vectors, stored row by row in one
 * Float32Array. With both sides normalised, the dot product is the cosine similarity.
 * There is no approximate index: a few thousand passages are cheap to score in full,
 * and an exact search keeps the retriever itself out of the error being measured.
 */
export class DenseIndex {
  readonly count: number;
  readonly dims: number;
  private readonly vectors: Float32Array;

  constructor(vectors: Float32Array, dims: number) {
    if (!Number.isInteger(dims) || dims <= 0) throw new Error(`dims must be a positive integer, got ${dims}`);
    if (vectors.length % dims !== 0) {
      throw new Error(`${vectors.length} values do not divide into rows of ${dims}`);
    }
    this.vectors = vectors;
    this.dims = dims;
    this.count = vectors.length / dims;
  }

  /** Cosine similarity between the query and passage `doc`. */
  score(query: Float32Array, doc: number): number {
    const { vectors, dims } = this;
    const start = doc * dims;
    let sum = 0;
    for (let d = 0; d < dims; d++) sum += query[d]! * vectors[start + d]!;
    return sum;
  }

  /**
   * Scores every passage and returns the best `k`, highest score first.
   * Ties go to the lower passage id, as in the BM25 index, so runs are deterministic.
   */
  search(query: Float32Array, k: number): Hit[] {
    if (query.length !== this.dims) throw new Error(`the query has ${query.length} values, the index has ${this.dims}`);
    const top: Hit[] = [];
    if (k <= 0) return top;
    for (let doc = 0; doc < this.count; doc++) {
      const score = this.score(query, doc);
      const last = top[top.length - 1];
      if (top.length === k && last && score <= last.score) continue;
      // Passages arrive in id order, so stepping past equal scores keeps the lower id ahead.
      let at = top.length;
      while (at > 0 && top[at - 1]!.score < score) at--;
      top.splice(at, 0, { doc, score });
      if (top.length > k) top.pop();
    }
    return top;
  }
}

/** Row `i` of a row-major matrix, as a view on the same memory. */
export function row(vectors: Float32Array, dims: number, i: number): Float32Array {
  return vectors.subarray(i * dims, (i + 1) * dims);
}
