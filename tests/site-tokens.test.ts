import { describe, expect, it } from "vitest";
import type { Results } from "../src/results.ts";
import { fillTokens, percent, siteTokens } from "../src/site-tokens.ts";

const part = (top10: number) => ({ queries: 3, recall: { "10": top10 }, mrr10: 0, ndcg10: 0, curve: [] });

function results(recall5: number, denseCurve = [0.5, 0.6], hybridRecall: Record<string, number> = { "1": 0.75, "10": 0.9743 }): Results {
  return {
    dataset: { name: "t", url: "u", sha256: "s", licence: "l", passages: 2067, questions: 10570, articles: 48, vocabulary: 1, avgPassageTokens: 1 },
    methods: [
      {
        id: "bm25",
        label: "BM25",
        params: {},
        metrics: { queries: 6, recall: { "1": 0.7546, "5": recall5, "10": 0.9377, "20": 0.9587 }, mrr10: 0, ndcg10: 0, curve: [0.7, 0.8] },
        heldOut: part(0.9348),
        ranks: "1114b0",
      },
      {
        id: "dense",
        label: "Dense",
        params: {},
        model: { id: "org/model", revision: "abc", dtype: "fp32", dims: 384 },
        metrics: { queries: 6, recall: {}, mrr10: 0, ndcg10: 0, curve: denseCurve },
        heldOut: part(0.9158),
        // Against "1114b0": the last two are questions only Dense has in its top ten, the second is one only BM25 has.
        ranks: "1c1123",
      },
      {
        id: "hybrid",
        label: "Hybrid",
        params: { k: 2 },
        metrics: { queries: 6, recall: hybridRecall, mrr10: 0, ndcg10: 0, curve: [0.7, 0.9] },
        heldOut: { ...part(0.9721), recall: { "1": 0.733, "10": 0.9721 } },
        ranks: "111120",
      },
    ],
    split: { seed: 1, tuneArticles: 24, reportArticles: 24, tuneQuestions: 4760, reportQuestions: 5810 },
    tuning: { objective: "ndcg10", bm25: [], rrf: { depth: 100, grid: [] } },
    mixed: {
      questions: { dtype: "q8", bytes: 22_972_370 },
      passages: { dtype: "fp32", bytes: 90_387_606 },
      dense: { metrics: part(0.9), heldOut: part(0.9), moved: 0 },
      hybrid: { metrics: part(0.9), heldOut: part(0.9), moved: 0 },
    },
    packed: {
      dtype: "int8",
      bytes: 2067 * 384,
      dense: { metrics: part(0.9194), heldOut: part(0.9153), moved: 1382 },
      hybrid: { metrics: part(0.9742), heldOut: part(0.9714), moved: 585 },
    },
    rerank: {
      model: { id: "org/reranker", revision: "def", dtype: "fp32", bytes: 90_992_115 },
      depth: 20,
      metrics: { ...part(0.98), recall: { "1": 0.8732, "10": 0.98 } },
      heldOut: { ...part(0.98), recall: { "1": 0.8602, "10": 0.98 } },
      up: 0,
      down: 0,
      latency: { p50Ms: 1, p95Ms: 2, questions: 6, machine: "m" },
      ranks: "111111",
    },
    rerankQ8: {
      model: { id: "org/reranker", revision: "def", dtype: "q8", bytes: 23_143_499 },
      depth: 20,
      metrics: part(0.9),
      heldOut: part(0.9),
      up: 0,
      down: 0,
      moved: 278,
      latency: { p50Ms: 213, p95Ms: 439, questions: 6, machine: "Apple M3 Pro, 11 threads, darwin arm64, Node 26.14.0" },
    },
    ablations: [],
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
      hybridR10: "97.4%",
      tuneQuestions: "4,760",
      reportQuestions: "5,810",
      heldOutBm25: "93.5%",
      heldOutDense: "91.6%",
      heldOutHybrid: "97.2%",
      liveModelMb: "23",
      fullModelMb: "90",
      liveDenseR10: "91.9%",
      liveHybridR10: "97.4%",
      liveDenseMoved: "13.1%",
      liveHybridMoved: "5.5%",
      rrfK: "2",
      rerankR1: "87.3%",
      hybridR1: "75.0%",
      heldOutRerankR1: "86.0%",
      heldOutHybridR1: "73.3%",
      liveRerankMb: "23",
      fullRerankMb: "91",
      liveRerankMoved: "2.6%",
      rerankP50: "213",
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

  it("needs every method in the results file", () => {
    const two = results(0.9102);
    two.methods.pop();
    expect(() => siteTokens(two)).toThrow(/hybrid method/);
    two.methods.pop();
    expect(() => siteTokens(two)).toThrow(/dense method/);
  });
});

describe("siteTokens and the merged ranking", () => {
  it("fails the build when Hybrid stops leading BM25 in the top ten", () => {
    expect(() => siteTokens(results(0.9102, [0.5, 0.6], { "1": 0.75, "10": 0.93 }))).toThrow(/top ten than BM25/);
  });

  it("fails the build when Hybrid puts the right paragraph first as often as BM25", () => {
    expect(() => siteTokens(results(0.9102, [0.5, 0.6], { "1": 0.76, "10": 0.9743 }))).toThrow(/first more often/);
  });
});

describe("siteTokens and the search as the page runs it", () => {
  it("fails the build when the packed vectors stop being a quarter of the float vectors", () => {
    const other = results(0.9102);
    other.packed.bytes = 2067 * 384 * 2;
    expect(() => siteTokens(other)).toThrow(/quarter of the space/);
  });

  it("needs the fusion constant the page prints", () => {
    const other = results(0.9102);
    const hybrid = other.methods.find((m) => m.id === "hybrid");
    if (hybrid) hybrid.params = {};
    expect(() => siteTokens(other)).toThrow(/fusion constant/);
  });
});

describe("siteTokens and the second read", () => {
  it("fails the build when Reranked stops putting the right paragraph first more often than Hybrid", () => {
    const other = results(0.9102);
    other.rerank.heldOut.recall["1"] = 0.7;
    expect(() => siteTokens(other)).toThrow(/Reranked puts the right paragraph first/);
  });

  it("fails the build when the reranker changes the top-twenty figure", () => {
    const other = results(0.9102);
    other.rerank.metrics.recall["20"] = 0.99;
    expect(() => siteTokens(other)).toThrow(/top-twenty figure/);
  });

  it("fails the build when the reread was timed on another machine than the page names", () => {
    const other = results(0.9102);
    other.rerankQ8.latency.machine = "Intel Xeon, 4 threads";
    expect(() => siteTokens(other)).toThrow(/Apple M3 Pro/);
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
