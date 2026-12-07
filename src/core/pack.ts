/**
 * Passage vectors small enough for a page to download: one signed byte per value where the
 * eval keeps a 32-bit float, a quarter of the size.
 *
 * Each row is scaled so that its largest value becomes 127, then rounded. The scale is not
 * stored: `unpack` brings every row back to length 1, and with both sides at length 1 the
 * dot product is the cosine similarity again. Rounding moves each vector a little, and
 * scripts/eval.ts measures what that does to the rankings.
 */

const LIMIT = 127;

export function pack(vectors: Float32Array, dims: number): Int8Array {
  if (!Number.isInteger(dims) || dims <= 0 || vectors.length % dims !== 0) {
    throw new Error(`${vectors.length} values do not divide into rows of ${dims}`);
  }
  const packed = new Int8Array(vectors.length);
  for (let start = 0; start < vectors.length; start += dims) {
    let largest = 0;
    for (let d = 0; d < dims; d++) largest = Math.max(largest, Math.abs(vectors[start + d]!));
    if (largest === 0) continue;
    const scale = LIMIT / largest;
    for (let d = 0; d < dims; d++) packed[start + d] = Math.round(vectors[start + d]! * scale);
  }
  return packed;
}

/** The packed rows as floats of length 1, ready for a DenseIndex. A row of zeros stays zero. */
export function unpack(packed: Int8Array, dims: number): Float32Array {
  if (!Number.isInteger(dims) || dims <= 0 || packed.length % dims !== 0) {
    throw new Error(`${packed.length} bytes do not divide into rows of ${dims}`);
  }
  const vectors = new Float32Array(packed.length);
  for (let start = 0; start < packed.length; start += dims) {
    let squares = 0;
    for (let d = 0; d < dims; d++) squares += packed[start + d]! ** 2;
    if (squares === 0) continue;
    const length = Math.sqrt(squares);
    for (let d = 0; d < dims; d++) vectors[start + d] = packed[start + d]! / length;
  }
  return vectors;
}
