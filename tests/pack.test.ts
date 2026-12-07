import { describe, expect, it } from "vitest";
import { DenseIndex } from "../src/core/dense.ts";
import { pack, unpack } from "../src/core/pack.ts";

const length = (v: Float32Array): number => Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));

/** Unit vectors from a small generator with a fixed seed, so the test draws the same ones every run. */
function unitVectors(rows: number, dims: number): Float32Array {
  let state = 12345;
  const next = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32 - 0.5;
  };
  const out = new Float32Array(rows * dims);
  for (let r = 0; r < rows; r++) {
    const row = out.subarray(r * dims, (r + 1) * dims);
    for (let d = 0; d < dims; d++) row[d] = next();
    const len = length(row);
    for (let d = 0; d < dims; d++) row[d] = row[d]! / len;
  }
  return out;
}

describe("pack", () => {
  it("stores one byte per value and gives the largest value of each row the full range", () => {
    const packed = pack(Float32Array.from([0.6, -0.8, 0.1, 0.05]), 2);
    expect(packed).toBeInstanceOf(Int8Array);
    expect(Array.from(packed)).toEqual([95, -127, 127, 64]);
  });

  it("leaves a row of zeros alone", () => {
    expect(Array.from(pack(new Float32Array(4), 2))).toEqual([0, 0, 0, 0]);
    expect(Array.from(unpack(new Int8Array(4), 2))).toEqual([0, 0, 0, 0]);
  });

  it("refuses values that do not divide into rows", () => {
    expect(() => pack(new Float32Array(5), 2)).toThrow(/rows of 2/);
    expect(() => unpack(new Int8Array(5), 2)).toThrow(/rows of 2/);
    expect(() => pack(new Float32Array(4), 0)).toThrow(/rows of 0/);
  });
});

describe("unpack", () => {
  const dims = 64;
  const rows = 50;
  const vectors = unitVectors(rows, dims);
  const restored = unpack(pack(vectors, dims), dims);

  it("brings every row back to length 1", () => {
    for (let r = 0; r < rows; r++) expect(length(restored.subarray(r * dims, (r + 1) * dims))).toBeCloseTo(1, 6);
  });

  it("stays within a rounding step of the vector that went in", () => {
    for (let r = 0; r < rows; r++) {
      const before = vectors.subarray(r * dims, (r + 1) * dims);
      const after = restored.subarray(r * dims, (r + 1) * dims);
      const step = Math.max(...before.map(Math.abs)) / 127;
      for (let d = 0; d < dims; d++) expect(Math.abs(after[d]! - before[d]!)).toBeLessThan(step);
    }
  });

  it("still ranks each vector first for itself", () => {
    const index = new DenseIndex(restored, dims);
    for (let r = 0; r < rows; r++) expect(index.search(vectors.subarray(r * dims, (r + 1) * dims), 1)[0]?.doc).toBe(r);
  });
});
