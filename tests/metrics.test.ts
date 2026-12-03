import { describe, expect, it } from "vitest";
import { ndcgAt, recallAt, reciprocalRankAt, summarize } from "../src/core/metrics.ts";

const rel = (...ids: number[]) => new Set(ids);

describe("recallAt", () => {
  it("is the share of relevant docs found in the top k", () => {
    expect(recallAt([5, 3, 9], rel(3), 1)).toBe(0);
    expect(recallAt([5, 3, 9], rel(3), 2)).toBe(1);
    expect(recallAt([5, 3, 9], rel(3, 7), 3)).toBe(0.5);
  });

  it("is 0 with no relevant docs", () => {
    expect(recallAt([1, 2], rel(), 2)).toBe(0);
  });
});

describe("reciprocalRankAt", () => {
  it("uses the first relevant doc within k", () => {
    expect(reciprocalRankAt([4, 8, 2], rel(2, 8), 10)).toBe(1 / 2);
    expect(reciprocalRankAt([4, 8, 2], rel(2), 2)).toBe(0);
  });
});

describe("ndcgAt", () => {
  it("is 1 for a perfect ranking", () => {
    expect(ndcgAt([1, 2, 3], rel(1), 10)).toBe(1);
    expect(ndcgAt([1, 2, 3], rel(1, 2), 10)).toBe(1);
  });

  it("discounts by log2(rank + 1)", () => {
    // single relevant doc at rank 3: (1 / log2 4) / 1
    expect(ndcgAt([7, 8, 1], rel(1), 10)).toBeCloseTo(0.5);
    // two relevant docs at ranks 1 and 3: (1 + 0.5) / (1 + 1 / log2 3)
    expect(ndcgAt([1, 8, 2], rel(1, 2), 10)).toBeCloseTo(1.5 / (1 + 1 / Math.log2(3)));
  });

  it("is 0 when the relevant doc is below k", () => {
    expect(ndcgAt([7, 8, 1], rel(1), 2)).toBe(0);
  });
});

describe("summarize", () => {
  it("averages over queries and builds the recall curve", () => {
    const s = summarize([
      { ranked: [1, 2, 3], relevant: rel(1) },
      { ranked: [4, 5, 6], relevant: rel(6) },
    ]);
    expect(s.queries).toBe(2);
    expect(s.recall).toEqual({ "1": 0.5, "5": 1, "10": 1, "20": 1 });
    expect(s.mrr10).toBeCloseTo((1 + 1 / 3) / 2, 4);
    expect(s.ndcg10).toBeCloseTo((1 + 0.5) / 2, 4);
    expect(s.curve.slice(0, 3)).toEqual([0.5, 0.5, 1]);
    expect(s.curve).toHaveLength(20);
  });
});
