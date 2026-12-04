import { describe, expect, it } from "vitest";
import { DenseIndex, row } from "../src/core/dense.ts";

// Four unit vectors in the plane: east, north, north-east and west.
const h = Math.SQRT1_2;
const vectors = Float32Array.from([1, 0, 0, 1, h, h, -1, 0]);

describe("DenseIndex", () => {
  const index = new DenseIndex(vectors, 2);

  it("counts its rows", () => {
    expect(index.count).toBe(4);
    expect(index.dims).toBe(2);
  });

  it("scores by dot product, which is the cosine for unit vectors", () => {
    const east = Float32Array.from([1, 0]);
    expect(index.score(east, 0)).toBeCloseTo(1);
    expect(index.score(east, 1)).toBeCloseTo(0);
    expect(index.score(east, 2)).toBeCloseTo(h);
    expect(index.score(east, 3)).toBeCloseTo(-1);
  });

  it("returns the best k, closest first", () => {
    const hits = index.search(Float32Array.from([1, 0]), 3);
    expect(hits.map((hit) => hit.doc)).toEqual([0, 2, 1]);
    expect(hits[0]?.score).toBeCloseTo(1);
  });

  it("matches a full sort for every k", () => {
    const query = Float32Array.from([0.6, 0.8]);
    const sorted = [0, 1, 2, 3]
      .map((doc) => ({ doc, score: index.score(query, doc) }))
      .sort((x, y) => y.score - x.score || x.doc - y.doc)
      .map((hit) => hit.doc);
    for (let k = 1; k <= 5; k++) {
      expect(index.search(query, k).map((hit) => hit.doc)).toEqual(sorted.slice(0, k));
    }
  });

  it("breaks ties on the lower passage id", () => {
    const twins = new DenseIndex(Float32Array.from([0, 1, 1, 0, 0, 1, 1, 0]), 2);
    expect(twins.search(Float32Array.from([1, 0]), 4).map((hit) => hit.doc)).toEqual([1, 3, 0, 2]);
    expect(twins.search(Float32Array.from([1, 0]), 1).map((hit) => hit.doc)).toEqual([1]);
  });

  it("returns nothing for k of zero", () => {
    expect(index.search(Float32Array.from([1, 0]), 0)).toEqual([]);
  });

  it("refuses a query or a matrix of the wrong width", () => {
    expect(() => index.search(Float32Array.from([1, 0, 0]), 1)).toThrow(/3 values/);
    expect(() => new DenseIndex(new Float32Array(5), 2)).toThrow(/do not divide/);
    expect(() => new DenseIndex(new Float32Array(4), 0)).toThrow(/positive integer/);
  });
});

describe("row", () => {
  it("views one row without copying", () => {
    const second = row(vectors, 2, 1);
    expect(Array.from(second)).toEqual([0, 1]);
    expect(second.buffer).toBe(vectors.buffer);
  });
});
