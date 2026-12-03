import { describe, expect, it } from "vitest";
import { Bm25Index } from "../src/core/bm25.ts";
import { explain } from "../src/core/explain.ts";

const index = Bm25Index.fromTexts(["the cat sat on the mat", "the dog sat on the log", "cats and dogs and cats", "a bird flew over the house"]);

describe("explain", () => {
  it("keeps every word in order and flags the stopwords", () => {
    const { words } = explain(index, "Was the Cat on a mat?");
    expect(words).toEqual([
      { token: "was", kept: false },
      { token: "the", kept: false },
      { token: "cat", kept: true },
      { token: "on", kept: false },
      { token: "a", kept: false },
      { token: "mat", kept: true },
    ]);
  });

  it("lists each kept word once with its document count", () => {
    const { terms } = explain(index, "sat sat bird");
    expect(terms.map((t) => [t.term, t.df])).toEqual([
      ["sat", 2],
      ["bird", 1],
    ]);
    expect(terms[0]!.idf).toBeCloseTo(index.idf("sat"));
  });

  it("gives the rarest possible word a full share and an unseen word none", () => {
    const { terms } = explain(index, "bird sat unicorn");
    const share = Object.fromEntries(terms.map((t) => [t.term, t.share]));
    expect(share["bird"]).toBeCloseTo(1);
    expect(share["sat"]).toBeGreaterThan(0);
    expect(share["sat"]).toBeLessThan(share["bird"]!);
    expect(share["unicorn"]).toBe(0);
  });

  it("returns no terms for stopwords only", () => {
    expect(explain(index, "the and of").terms).toEqual([]);
  });
});
