import { describe, expect, it } from "vitest";
import type { Results } from "../src/results.ts";
import { fillTokens, percent, siteTokens } from "../src/site-tokens.ts";

function results(recall5: number, denseCurve = [0.5, 0.6]): Results {
  return {
    dataset: { name: "t", url: "u", sha256: "s", licence: "l", passages: 2067, questions: 10570, articles: 48, vocabulary: 1, avgPassageTokens: 1 },
    methods: [
      {
        id: "bm25",
        label: "BM25",
        params: {},
        metrics: { queries: 6, recall: { "1": 0.7546, "5": recall5, "10": 0.9377, "20": 0.9587 }, mrr10: 0, ndcg10: 0, curve: [0.7, 0.8] },
        ranks: "1114b0",
      },
      {
        id: "dense",
        label: "Dense",
        params: {},
        model: { id: "org/model", revision: "abc", dtype: "fp32", dims: 384 },
        metrics: { queries: 6, recall: {}, mrr10: 0, ndcg10: 0, curve: denseCurve },
        // Against "1114b0": the last two are questions only Dense has in its top ten, the second is one only BM25 has.
        ranks: "1c1123",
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
      denseDims: "384",
      denseTolerance: "0.001",
      bm25Only: "1",
      denseOnly: "2",
    });
  });

  it("fails the build when the headline claim stops being true", () => {
    expect(() => siteTokens(results(0.8999))).toThrow(/nine times in ten/);
  });
});

describe("siteTokens and the second method", () => {
  it("fails the build when Dense stops trailing BM25 at some depth", () => {
    expect(() => siteTokens(results(0.9102, [0.5, 0.8]))).toThrow(/every depth/);
  });

  it("needs both methods in the results file", () => {
    const only = results(0.9102);
    only.methods.pop();
    expect(() => siteTokens(only)).toThrow(/dense method/);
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
