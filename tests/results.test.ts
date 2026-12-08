import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Summary } from "../src/core/metrics.ts";
import { compareTopTen } from "../src/core/outcomes.ts";
import { methodSettings, type Method, type Results } from "../src/results.ts";

const results = JSON.parse(readFileSync("results/results.json", "utf8")) as Results;
const readme = readFileSync("README.md", "utf8");
const int = new Intl.NumberFormat("en");

const six = (s: Summary): string =>
  [s.recall["1"], s.recall["5"], s.recall["10"], s.recall["20"], s.mrr10, s.ndcg10].map((value) => (value ?? 0).toFixed(3)).join(" | ");

const method = (extra: Partial<Method>): Method => ({
  id: "m",
  label: "Method",
  params: {},
  metrics: { queries: 0, recall: {}, mrr10: 0, ndcg10: 0, curve: [] },
  heldOut: { queries: 0, recall: {}, mrr10: 0, ndcg10: 0, curve: [] },
  ranks: "",
  ...extra,
});

describe("methodSettings", () => {
  it("is empty when there is nothing to add", () => {
    expect(methodSettings(method({}))).toEqual([]);
  });

  it("lists numeric settings", () => {
    expect(methodSettings(method({ label: "BM25", params: { k1: 0.9, b: 0.4 } }))).toEqual(["k1 0.9", "b 0.4"]);
  });

  it("names the model without its organisation", () => {
    const model = { id: "Xenova/all-MiniLM-L6-v2", revision: "abc", dtype: "fp32", dims: 384 };
    expect(methodSettings(method({ model }))).toEqual(["all-MiniLM-L6-v2"]);
  });
});

// The README is written by hand. These tests fail when it stops agreeing with the results file.
describe("the README", () => {
  it("has one table row per method with the figures from results.json", () => {
    for (const m of results.methods) {
      expect(readme).toContain(`| ${m.label} (${methodSettings(m).join(", ")}) | ${six(m.metrics)} |`);
    }
  });

  it("has the same methods on the report part alone", () => {
    for (const m of results.methods) expect(readme).toContain(`| ${m.label} | ${six(m.heldOut)} |`);
  });

  it("has each ablation on both parts", () => {
    for (const a of results.ablations) {
      expect(readme).toContain(`| ${a.label} | ${a.tune.ndcg10.toFixed(4)} | ${a.report.ndcg10.toFixed(4)} | ${(a.report.recall["10"] ?? 0).toFixed(4)} |`);
    }
    const bm25 = results.methods[0];
    if (!bm25) throw new Error("results.json needs BM25");
    const chosen = results.tuning.bm25.find((c) => c.k1 === bm25.params["k1"] && c.b === bm25.params["b"]);
    expect(readme).toContain(`| ${chosen?.ndcg10.toFixed(4)} | ${bm25.heldOut.ndcg10.toFixed(4)} | ${(bm25.heldOut.recall["10"] ?? 0).toFixed(4)} |`);
  });

  it("lists the fusion grid as measured and the size of each part", () => {
    for (const { k, ndcg10 } of results.tuning.rrf.grid) expect(readme).toContain(`| ${k} | ${ndcg10.toFixed(4)} |`);
    expect(readme).toContain(`${int.format(results.split.tuneQuestions)} questions`);
    expect(readme).toContain(`${int.format(results.split.reportQuestions)} questions`);
  });

  it("quotes the top-ten overlap of BM25 and Dense as measured", () => {
    const [bm25, dense] = results.methods;
    if (!bm25 || !dense) throw new Error("results.json needs two methods");
    const overlap = compareTopTen(bm25.ranks, dense.ranks);
    expect(readme).toContain(`${int.format(overlap.onlyB)} questions`);
    expect(readme).toContain(`${int.format(overlap.onlyA)} that`);
    expect(readme).toContain(`${int.format(overlap.neither)} questions`);
  });

  it("has the scores with 8-bit question vectors, the ranks that moved and both model sizes", () => {
    const { mixed, dataset } = results;
    const megabytes = (bytes: number): string => `${Math.round(bytes / 1e6)} MB`;
    expect(readme).toContain(`${megabytes(mixed.questions.bytes)} against ${megabytes(mixed.passages.bytes)}`);
    const full = (id: string): Method => {
      const found = results.methods.find((m) => m.id === id);
      if (!found) throw new Error(`results.json has no ${id} method`);
      return found;
    };
    for (const [label, run, method] of [
      ["Dense", mixed.dense, full("dense")],
      ["Hybrid", mixed.hybrid, full("hybrid")],
    ] as const) {
      expect(readme).toContain(`| ${label} | Full precision | ${six(method.metrics)} | |`);
      expect(readme).toContain(`| ${label} | 8-bit | ${six(run.metrics)} | ${int.format(run.moved)} of ${int.format(dataset.questions)} |`);
      expect(readme).toContain(`| ${label}, report part | 8-bit | ${six(run.heldOut)} | |`);
      expect(readme).toContain(`${int.format(run.moved)} questions in the ${label} ranking (${((run.moved / dataset.questions) * 100).toFixed(1)}%)`);
      // The README says the totals hold. That stops being true if any headline figure moves by 0.002 or more.
      const gap = Math.max(...["1", "5", "10", "20"].map((k) => Math.abs((run.metrics.recall[k] ?? 0) - (method.metrics.recall[k] ?? 0))));
      expect(Math.max(gap, Math.abs(run.metrics.mrr10 - method.metrics.mrr10), Math.abs(run.metrics.ndcg10 - method.metrics.ndcg10))).toBeLessThan(0.002);
    }
  });

  it("has the scores with packed passage vectors, the ranks that moved and the packed size", () => {
    const { packed, mixed, dataset } = results;
    expect(readme).toContain(`${int.format(packed.bytes)} bytes`);
    const share = (moved: number): string => `${((moved / dataset.questions) * 100).toFixed(1)}%`;
    let furthest = 0;
    for (const [label, run, before] of [
      ["Dense", packed.dense, mixed.dense],
      ["Hybrid", packed.hybrid, mixed.hybrid],
    ] as const) {
      expect(readme).toContain(`| ${label} | 8-bit questions, packed passages | ${six(run.metrics)} | ${int.format(run.moved)} of ${int.format(dataset.questions)} |`);
      expect(readme).toContain(`| ${label}, report part | 8-bit questions, packed passages | ${six(run.heldOut)} | |`);
      expect(readme).toContain(`${int.format(run.moved)} questions (${share(run.moved)})`);
      expect(readme).toContain(int.format(before.moved));
      const full = results.methods.find((m) => m.id === label.toLowerCase())?.metrics;
      if (!full) throw new Error(`results.json has no ${label} method`);
      const gaps = ["1", "5", "10", "20"].map((k) => Math.abs((run.metrics.recall[k] ?? 0) - (full.recall[k] ?? 0)));
      furthest = Math.max(furthest, ...gaps, Math.abs(run.metrics.mrr10 - full.mrr10), Math.abs(run.metrics.ndcg10 - full.ndcg10));
    }
    expect(readme).toContain(`No metric is further than ${furthest.toFixed(4)} from full precision`);
    expect(readme).toContain(`${share(packed.dense.moved)} of the questions with Dense and ${share(packed.hybrid.moved)} with Hybrid`);
  });

  it("has the 8-bit reranker's scores, what it moved against full precision, its size and its latency", () => {
    const { rerank, rerankQ8, dataset } = results;
    expect(rerankQ8.model.dtype).toBe("q8");
    expect(rerankQ8.model.revision).toBe(rerank.model.revision);
    expect(rerankQ8.model.bytes).toBeLessThan(rerank.model.bytes / 3);
    expect(rerankQ8.latency.questions).toBe(dataset.questions);
    expect(rerankQ8.moved).toBeLessThanOrEqual(dataset.questions);
    expect(readme).toContain(`| Hybrid, reranked by the 8-bit build | ${six(rerankQ8.metrics)} |`);
    expect(readme).toContain(`| Hybrid reranked by the 8-bit build, report part | ${six(rerankQ8.heldOut)} |`);
    expect(readme).toContain(`${int.format(rerankQ8.model.bytes)} bytes`);
    expect(readme).toContain(`${int.format(rerankQ8.moved)} of ${int.format(dataset.questions)} questions`);
    expect(readme).toContain(`${int.format(rerankQ8.up)} questions move up and ${int.format(rerankQ8.down)} move down`);
    expect(readme).toContain(`${int.format(rerankQ8.latency.p50Ms)} ms at the median and ${int.format(rerankQ8.latency.p95Ms)} ms at the 95th percentile`);
    expect(readme).toContain(rerankQ8.latency.machine);
    const drop = (full: Summary, small: Summary): number =>
      Math.max(...["1", "5", "10", "20"].map((k) => (full.recall[k] ?? 0) - (small.recall[k] ?? 0)), full.mrr10 - small.mrr10, full.ndcg10 - small.ndcg10);
    expect(readme).toContain(`no metric drops by more than ${drop(rerank.metrics, rerankQ8.metrics).toFixed(4)}`);
    expect(readme).toContain(`the largest drop is ${drop(rerank.heldOut, rerankQ8.heldOut).toFixed(4)}`);
    expect(readme).toContain(`${((rerankQ8.moved / dataset.questions) * 100).toFixed(1)}%`);
  });

  it("has the reranked scores, the ranks that moved, the model size and the latency", () => {
    const { rerank, dataset } = results;
    const hybrid = results.methods.find((m) => m.id === "hybrid");
    if (!hybrid) throw new Error("results.json has no hybrid method");
    expect(readme).toContain(`| Hybrid | ${six(hybrid.metrics)} |`);
    expect(readme).toContain(`| Hybrid, reranked | ${six(rerank.metrics)} |`);
    expect(readme).toContain(`| Hybrid, report part | ${six(hybrid.heldOut)} |`);
    expect(readme).toContain(`| Hybrid reranked, report part | ${six(rerank.heldOut)} |`);
    expect(readme).toContain(`${int.format(rerank.up)} questions move up and ${int.format(rerank.down)} move down`);
    expect(readme).toContain(`${int.format(rerank.model.bytes)} bytes`);
    expect(readme).toContain(`${int.format(rerank.latency.p50Ms)} ms`);
    expect(readme).toContain(`${int.format(rerank.latency.p95Ms)} ms`);
    expect(readme).toContain(rerank.latency.machine);
    expect(readme).toContain(rerank.model.revision);
    expect(rerank.latency.questions).toBe(dataset.questions);
    const pct = (share: number | undefined): string => `${((share ?? 0) * 100).toFixed(1)}%`;
    expect(readme).toContain(`first for ${pct(rerank.metrics.recall["1"])} of the questions, against ${pct(hybrid.metrics.recall["1"])} for Hybrid`);
    expect(readme).toContain(`top 20 for ${pct(hybrid.metrics.recall["20"])} of the questions, but first for only ${pct(hybrid.metrics.recall["1"])}`);
    expect(readme).toContain(`${(rerank.heldOut.recall["1"] ?? 0).toFixed(3)} against ${(hybrid.heldOut.recall["1"] ?? 0).toFixed(3)}`);
    expect(readme).toContain(`MRR@10 rises from ${hybrid.metrics.mrr10.toFixed(3)} to ${rerank.metrics.mrr10.toFixed(3)}`);
    // Reranking reorders the top 20 and nothing else.
    expect(rerank.metrics.recall["20"]).toBe(hybrid.metrics.recall["20"]);
    expect(rerank.heldOut.recall["20"]).toBe(hybrid.heldOut.recall["20"]);
  });

  it("names the date of the run that wrote the results file", () => {
    expect(readme).toContain(results.generatedAt);
  });
});
