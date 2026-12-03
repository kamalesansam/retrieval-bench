import { describe, expect, it } from "vitest";
import type { Results } from "../src/results.ts";
import { fillTokens, percent, siteTokens } from "../src/site-tokens.ts";

function results(recall5: number): Results {
  return {
    dataset: { name: "t", url: "u", sha256: "s", licence: "l", passages: 2067, questions: 10570, articles: 48, vocabulary: 1, avgPassageTokens: 1 },
    methods: [
      {
        id: "bm25",
        label: "BM25",
        params: {},
        metrics: { queries: 6, recall: { "1": 0.7546, "5": recall5, "10": 0.9377, "20": 0.9587 }, mrr10: 0, ndcg10: 0, curve: [] },
        ranks: "1114b0",
      },
    ],
    featured: {
      index: 0,
      id: "a",
      question: "Who <wrote> it?",
      relevant: [0],
      steps: {
        words: [
          { token: "who", kept: true },
          { token: "it", kept: false },
        ],
        terms: [{ term: "who", df: 1320, share: 0.2581 }],
        bestTitle: "AT&T",
      },
    },
    generatedAt: "2026-12-03",
  };
}

describe("siteTokens", () => {
  it("formats counts, shares and outcome totals", () => {
    expect(siteTokens(results(0.9102))).toEqual({
      stepQuestion: "Who &#60;wrote&#62; it?",
      stepWords: "<span>who</span><s>it</s>",
      stepWeights:
        '<tr><th scope="row" data-quoted="">who</th><td class="num">1,320</td>' +
        '<td><span class="bar" aria-hidden="true"><span style="width: 25.8%"></span></span></td></tr>',
      stepRank: "Best match: AT&#38;T.",
      questions: "10,570",
      questionsRaw: "10570",
      passages: "2,067",
      articles: "48",
      r1: "75.5%",
      r5: "91.0%",
      r10: "93.8%",
      r20: "95.9%",
      nFirst: "3",
      nTop: "1",
      nMiss: "2",
    });
  });

  it("fails the build when the headline claim stops being true", () => {
    expect(() => siteTokens(results(0.8999))).toThrow(/nine times in ten/);
  });
});

describe("fillTokens", () => {
  it("replaces every token", () => {
    expect(fillTokens("<p>{{a}} of {{b}}, {{a}}</p>", { a: "1", b: "2" })).toBe("<p>1 of 2, 1</p>");
  });

  it("fails on a token it does not know", () => {
    expect(() => fillTokens("{{nope}}", {})).toThrow(/nope/);
  });
});

describe("percent", () => {
  it("keeps one decimal", () => {
    expect(percent(0.91)).toBe("91.0%");
  });
});
