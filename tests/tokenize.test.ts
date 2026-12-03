import { describe, expect, it } from "vitest";
import { tokenize } from "../src/core/tokenize.ts";

describe("tokenize", () => {
  it("lowercases, splits on punctuation and drops stopwords", () => {
    expect(tokenize("What is the capital of France?")).toEqual(["what", "capital", "france"]);
  });

  it("folds accents so queries match either spelling", () => {
    expect(tokenize("Beyoncé Knowles-Carter")).toEqual(["beyonce", "knowles", "carter"]);
  });

  it("keeps numbers and non-Latin letters", () => {
    expect(tokenize("Super Bowl 50 在 2016")).toEqual(["super", "bowl", "50", "在", "2016"]);
  });

  it("returns nothing for stopwords and punctuation only", () => {
    expect(tokenize("the, and; of!")).toEqual([]);
  });
});
