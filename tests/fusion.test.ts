import { describe, expect, it } from "vitest";
import { reciprocalRankFusion } from "../src/core/fusion.ts";

describe("reciprocalRankFusion", () => {
  it("adds 1 / (k + rank) over the lists", () => {
    const hits = reciprocalRankFusion([[7, 8], [8, 9]], 60, 10);
    expect(hits.map((h) => h.doc)).toEqual([8, 7, 9]);
    expect(hits[0]?.score).toBeCloseTo(1 / 62 + 1 / 61);
    expect(hits[1]?.score).toBeCloseTo(1 / 61);
    expect(hits[2]?.score).toBeCloseTo(1 / 62);
  });

  it("lets a passage that both lists rank well pass one that a single list ranks first", () => {
    expect(reciprocalRankFusion([[1, 2, 3], [4, 2, 5]], 2, 1).map((h) => h.doc)).toEqual([2]);
  });

  it("breaks ties on the lower passage id", () => {
    expect(reciprocalRankFusion([[5], [3]], 10, 2).map((h) => h.doc)).toEqual([3, 5]);
  });

  it("returns one list unchanged and respects the limit", () => {
    expect(reciprocalRankFusion([[4, 2, 9]], 60, 2).map((h) => h.doc)).toEqual([4, 2]);
    expect(reciprocalRankFusion([], 60, 5)).toEqual([]);
  });

  it("refuses a negative constant", () => {
    expect(() => reciprocalRankFusion([[1]], -1, 1)).toThrow(/zero or more/);
  });
});
