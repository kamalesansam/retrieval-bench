import { describe, expect, it } from "vitest";
import { Bm25Index } from "../src/core/bm25.ts";

const docs = [
  "the cat sat on the mat",
  "the dog sat on the log",
  "cats and dogs and cats",
  "a bird flew over the house",
];

describe("Bm25Index", () => {
  const index = Bm25Index.fromTexts(docs, { k1: 1.2, b: 0.75 });

  it("counts documents, vocabulary and average length after stopwords", () => {
    expect(index.docCount).toBe(4);
    // lengths: [cat sat mat]=3, [dog sat log]=3, [cats dogs cats]=3, [bird flew over house]=4
    expect(index.avgDocLength).toBeCloseTo(13 / 4);
    expect(index.vocabularySize).toBe(11);
  });

  it("uses Lucene's IDF: ln(1 + (N - df + 0.5) / (df + 0.5))", () => {
    expect(index.idf("sat")).toBeCloseTo(Math.log(1 + 2.5 / 2.5));
    expect(index.idf("bird")).toBeCloseTo(Math.log(1 + 3.5 / 1.5));
    expect(index.idf("unseen")).toBeCloseTo(Math.log(1 + 4.5 / 0.5));
  });

  it("ranks the same after a change of settings as an index built with them", () => {
    const rebuilt = Bm25Index.fromTexts(docs, { k1: 0.6, b: 0.2 });
    const shared = index.withParams({ k1: 0.6, b: 0.2 });
    expect(shared.search("cats and dogs sat", 4)).toEqual(rebuilt.search("cats and dogs sat", 4));
    expect(shared.vocabularySize).toBe(index.vocabularySize);
    expect(index.params).toEqual({ k1: 1.2, b: 0.75 });
  });

  it("matches a hand-computed score", () => {
    const [hit] = index.search("mat", 1);
    const idf = Math.log(1 + 3.5 / 1.5);
    const norm = 1.2 * (1 - 0.75 + (0.75 * 3) / (13 / 4));
    expect(hit?.doc).toBe(0);
    expect(hit?.score).toBeCloseTo((idf * 1 * 2.2) / (1 + norm));
  });

  it("rewards repeated terms with saturation", () => {
    const hits = index.search("cats", 4);
    expect(hits.map((h) => h.doc)).toEqual([2]);
    const idf = index.idf("cats");
    const norm = 1.2 * (1 - 0.75 + (0.75 * 3) / (13 / 4));
    expect(hits[0]?.score).toBeCloseTo((idf * 2 * 2.2) / (2 + norm));
  });

  it("ranks by score, breaks ties by doc id and respects k", () => {
    const hits = index.search("sat", 10);
    expect(hits.map((h) => h.doc)).toEqual([0, 1]);
    expect(hits[0]?.score).toBe(hits[1]?.score);
    expect(index.search("sat", 1)).toHaveLength(1);
  });

  it("counts a repeated query term once", () => {
    expect(index.search("mat mat mat", 1)[0]?.score).toBe(index.search("mat", 1)[0]?.score);
  });

  it("returns nothing when no term matches", () => {
    expect(index.search("zebra", 5)).toEqual([]);
    expect(index.search("the of", 5)).toEqual([]);
  });

  it("handles an empty corpus", () => {
    expect(new Bm25Index([]).search("cat", 5)).toEqual([]);
  });

  it("builds the same index from texts and from tokens made ahead of time", () => {
    const fromTokens = new Bm25Index([["cat", "sat", "mat"], ["dog", "sat", "log"], ["cats", "dogs", "cats"], ["bird", "flew", "over", "house"]], { k1: 1.2, b: 0.75 });
    expect(fromTokens.search("cat sat", 4)).toEqual(index.search("cat sat", 4));
    expect(fromTokens.df("sat")).toBe(2);
    expect(fromTokens.avgDocLength).toBeCloseTo(index.avgDocLength);
  });
});
