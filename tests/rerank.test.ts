import { describe, expect, it } from "vitest";
import { encodeRanks } from "../src/core/outcomes.ts";
import { compareRanks, percentile, rerank } from "../src/core/rerank.ts";

describe("rerank", () => {
  it("orders the candidates by score, best first", () => {
    expect(rerank([7, 3, 9], [0.1, 2.5, -1])).toEqual([3, 7, 9]);
  });

  it("keeps the incoming order when scores are equal", () => {
    expect(rerank([5, 1, 4, 2], [1, 3, 1, 3])).toEqual([1, 2, 5, 4]);
  });

  it("only moves the candidates it was given", () => {
    const candidates = [10, 11, 12, 13];
    expect(new Set(rerank(candidates, [4, 3, 2, 1]))).toEqual(new Set(candidates));
    expect(rerank(candidates, [4, 3, 2, 1])).toEqual(candidates);
  });

  it("fails when a score is missing or not a number", () => {
    expect(() => rerank([1, 2, 3], [1, 2])).toThrow("3 candidates but 2 scores");
    expect(() => rerank([1, 2], [1, Number.NaN])).toThrow("score 1 is NaN");
  });

  it("does not change the order it was given", () => {
    const candidates = [3, 2, 1];
    rerank(candidates, [1, 2, 3]);
    expect(candidates).toEqual([3, 2, 1]);
  });
});

describe("compareRanks", () => {
  it("counts the questions that moved up and down", () => {
    const before = encodeRanks([1, 4, 2, 0, 7]);
    const after = encodeRanks([1, 1, 5, 0, 3]);
    expect(compareRanks(before, after)).toEqual({ up: 2, down: 1 });
  });

  it("counts a passage that leaves the top 20 as moving down", () => {
    expect(compareRanks(encodeRanks([20]), encodeRanks([0]))).toEqual({ up: 0, down: 1 });
    expect(compareRanks(encodeRanks([0]), encodeRanks([20]))).toEqual({ up: 1, down: 0 });
  });

  it("refuses runs over different questions", () => {
    expect(() => compareRanks("12", "1")).toThrow();
  });
});

describe("percentile", () => {
  it("takes the nearest rank", () => {
    const values = [5, 1, 4, 2, 3, 6, 9, 8, 7, 10];
    expect(percentile(values, 50)).toBe(5);
    expect(percentile(values, 95)).toBe(10);
    expect(percentile(values, 10)).toBe(1);
    expect(percentile(values, 100)).toBe(10);
  });

  it("works on a single value and rejects nonsense", () => {
    expect(percentile([3], 95)).toBe(3);
    expect(() => percentile([], 50)).toThrow("no values");
    expect(() => percentile([1], 0)).toThrow();
  });
});
