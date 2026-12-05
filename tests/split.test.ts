import { describe, expect, it } from "vitest";
import { seededRandom, splitQuestions, tuningArticles } from "../src/core/split.ts";

describe("seededRandom", () => {
  it("gives the same numbers for the same seed, all from 0 up to 1", () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const first = Array.from({ length: 50 }, () => a());
    expect(Array.from({ length: 50 }, () => b())).toEqual(first);
    expect(first.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it("gives other numbers for another seed", () => {
    expect(seededRandom(1)()).not.toBe(seededRandom(2)());
  });
});

describe("tuningArticles", () => {
  it("puts half of the articles, rounded down, in the tuning part", () => {
    expect(tuningArticles(48).filter(Boolean)).toHaveLength(24);
    expect(tuningArticles(7).filter(Boolean)).toHaveLength(3);
    expect(tuningArticles(0)).toEqual([]);
  });

  it("is the same split every time for one seed and another split for another seed", () => {
    expect(tuningArticles(48, 5)).toEqual(tuningArticles(48, 5));
    expect(tuningArticles(48, 5)).not.toEqual(tuningArticles(48, 6));
  });
});

describe("splitQuestions", () => {
  it("sends each question where its article went, in order, and loses none", () => {
    const split = splitQuestions([0, 0, 1, 2, 1, 2], [true, false, true]);
    expect(split).toEqual({ tune: [0, 1, 3, 5], report: [2, 4] });
  });

  it("never puts one article in both parts", () => {
    const articles = Array.from({ length: 200 }, (_, i) => i % 9);
    const split = splitQuestions(articles, tuningArticles(9));
    const inTune = new Set(split.tune.map((i) => articles[i]));
    expect(split.report.some((i) => inTune.has(articles[i]))).toBe(false);
    expect(split.tune.length + split.report.length).toBe(articles.length);
  });

  it("refuses a question whose article does not exist", () => {
    expect(() => splitQuestions([3], [true])).toThrow(/article 3/);
  });
});
