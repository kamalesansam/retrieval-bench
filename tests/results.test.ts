import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compareTopTen } from "../src/core/outcomes.ts";
import { methodSettings, type Method, type Results } from "../src/results.ts";

const results = JSON.parse(readFileSync("results/results.json", "utf8")) as Results;
const readme = readFileSync("README.md", "utf8");
const int = new Intl.NumberFormat("en");

const method = (extra: Partial<Method>): Method => ({
  id: "m",
  label: "Method",
  params: {},
  metrics: { queries: 0, recall: {}, mrr10: 0, ndcg10: 0, curve: [] },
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

  it("names the model without its organisation, and says when it is the 8-bit build", () => {
    const model = { id: "Xenova/all-MiniLM-L6-v2", revision: "abc", dims: 384 };
    expect(methodSettings(method({ model: { ...model, dtype: "q8" } }))).toEqual(["all-MiniLM-L6-v2", "8-bit"]);
    expect(methodSettings(method({ model: { ...model, dtype: "fp32" } }))).toEqual(["all-MiniLM-L6-v2"]);
  });
});

// The README is written by hand. These tests fail when it stops agreeing with the results file.
describe("the README", () => {
  it("has one table row per method with the figures from results.json", () => {
    for (const m of results.methods) {
      const cells = [m.metrics.recall["1"], m.metrics.recall["5"], m.metrics.recall["10"], m.metrics.recall["20"], m.metrics.mrr10, m.metrics.ndcg10];
      const rowText = `| ${m.label} (${methodSettings(m).join(", ")}) | ${cells.map((value) => (value ?? 0).toFixed(3)).join(" | ")} |`;
      expect(readme).toContain(rowText);
    }
  });

  it("quotes the top-ten overlap of BM25 and Dense as measured", () => {
    const [bm25, dense] = results.methods;
    if (!bm25 || !dense) throw new Error("results.json needs two methods");
    const overlap = compareTopTen(bm25.ranks, dense.ranks);
    expect(readme).toContain(`${int.format(overlap.onlyB)} questions`);
    expect(readme).toContain(`${int.format(overlap.onlyA)} that`);
    expect(readme).toContain(`${int.format(overlap.neither)} questions`);
  });

  it("names the date of the run that wrote the results file", () => {
    expect(readme).toContain(results.generatedAt);
  });
});
