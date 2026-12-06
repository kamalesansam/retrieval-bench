import { describe, expect, it } from "vitest";
import { compareTopTen, countMoved, countOutcomes, decodeRank, encodeRanks, outcome } from "../src/core/outcomes.ts";

describe("rank encoding", () => {
  it("packs ranks 1 to 20 as one character each and everything else as 0", () => {
    const code = encodeRanks([1, 9, 10, 20, 0, 21, -1]);
    expect(code).toBe("19ak000");
    expect([0, 1, 2, 3, 4, 5, 6].map((i) => decodeRank(code, i))).toEqual([1, 9, 10, 20, 0, 0, 0]);
  });

  it("reads a position past the end as a miss", () => {
    expect(decodeRank("1", 5)).toBe(0);
  });
});

describe("outcome", () => {
  it("separates first, top ten and missed", () => {
    expect(outcome(1)).toBe("first");
    expect(outcome(2)).toBe("top");
    expect(outcome(10)).toBe("top");
    expect(outcome(11)).toBe("missed");
    expect(outcome(0)).toBe("missed");
  });

  it("counts a packed string", () => {
    expect(countOutcomes(encodeRanks([1, 1, 4, 10, 11, 0]))).toEqual({ first: 2, top: 2, missed: 2 });
  });
});

describe("compareTopTen", () => {
  it("counts who has the right passage in the top ten, question by question", () => {
    const a = encodeRanks([1, 10, 11, 0, 3]);
    const b = encodeRanks([2, 0, 4, 15, 1]);
    expect(compareTopTen(a, b)).toEqual({ both: 2, onlyA: 1, onlyB: 1, neither: 1 });
  });

  it("refuses runs over different question sets", () => {
    expect(() => compareTopTen("11", "1")).toThrow(/same questions/);
  });
});

describe("countMoved", () => {
  it("is zero for the same ranks", () => {
    expect(countMoved("1a0k", "1a0k")).toBe(0);
  });

  it("counts every question whose rank differs, in or out of the top 20", () => {
    expect(countMoved("1a0k", "2a10")).toBe(3);
  });

  it("refuses runs over different questions", () => {
    expect(() => countMoved("11", "1")).toThrow("same questions");
  });
});
