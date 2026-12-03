import { describe, expect, it } from "vitest";
import { sentences, snippetFrom } from "../src/core/snippet.ts";

const text = 'The program began in 1961. Yuri Gagarin became the first person in space. "It was a shock," said one engineer. Later flights went to the Moon.';

describe("sentences", () => {
  it("splits on sentence ends that are followed by a capital, a digit or a quote", () => {
    expect(sentences(text)).toEqual([
      "The program began in 1961.",
      "Yuri Gagarin became the first person in space.",
      '"It was a shock," said one engineer.',
      "Later flights went to the Moon.",
    ]);
  });

  it("returns nothing for blank text", () => {
    expect(sentences("   ")).toEqual([]);
  });
});

describe("snippetFrom", () => {
  it("starts at the sentence with the most distinct query terms", () => {
    expect(snippetFrom(text, new Set(["first", "person", "space"]))).toBe(
      'Yuri Gagarin became the first person in space. "It was a shock," said one engineer. Later flights went to the Moon.',
    );
  });

  it("takes the earliest sentence on a tie", () => {
    expect(snippetFrom("Cats sleep. Cats eat. Dogs bark.", new Set(["cats"]))).toBe("Cats sleep. Cats eat. Dogs bark.");
  });

  it("starts at the beginning when nothing matches", () => {
    expect(snippetFrom(text, new Set(["zebra"]))).toBe(text);
  });
});
