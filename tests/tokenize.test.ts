import { describe, expect, it } from "vitest";
import { analyze, tokenize } from "../src/core/tokenize.ts";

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

  it("drops a possessive 's with a straight or a curly apostrophe", () => {
    expect(tokenize("the body's tissues")).toEqual(["body", "tissues"]);
    expect(tokenize("the body\u2019s tissues")).toEqual(["body", "tissues"]);
    expect(tokenize("What was Tesla's first job?")).toEqual(["what", "tesla", "first", "job"]);
  });

  it("keeps an s that is not a possessive", () => {
    expect(tokenize("the 1990s, the s-bend and 'summer'")).toEqual(["1990s", "s", "bend", "summer"]);
    expect(tokenize("it's")).toEqual([]);
  });

  it("returns nothing for stopwords and punctuation only", () => {
    expect(tokenize("the, and; of!")).toEqual([]);
  });
});

describe("analyze", () => {
  it("keeps stopwords and flags them", () => {
    expect(analyze("Who was Tesla?")).toEqual([
      { token: "who", kept: true },
      { token: "was", kept: false },
      { token: "tesla", kept: true },
    ]);
  });

  it("agrees with tokenize on what is kept", () => {
    const text = "The Black Death reached Europe in 1347, and it was not the last plague.";
    expect(analyze(text).filter((w) => w.kept).map((w) => w.token)).toEqual(tokenize(text));
  });
});
