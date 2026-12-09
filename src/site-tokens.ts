import { compareTopTen, countOutcomes } from "./core/outcomes.ts";
import { DENSE_TOLERANCE } from "./core/reproduce.ts";
import type { Results } from "./results.ts";

const int = new Intl.NumberFormat("en");

export const percent = (share: number): string => `${(share * 100).toFixed(1)}%`;

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/**
 * The numbers the static HTML shows, taken from results.json at build time.
 * Throws when a claim written in words in index.html is no longer true.
 */
export function siteTokens(results: Results): Record<string, string> {
  const method = results.methods.find((m) => m.id === "bm25");
  const dense = results.methods.find((m) => m.id === "dense");
  const hybrid = results.methods.find((m) => m.id === "hybrid");
  if (!method || !dense?.model) throw new Error("results.json needs a bm25 method and a dense method with its model");
  if (!hybrid) throw new Error("results.json needs a hybrid method");
  const recall = (k: number): number => {
    const value = method.metrics.recall[String(k)];
    if (value === undefined) throw new Error(`results.json has no recall@${k}`);
    return value;
  };
  if (recall(5) < 0.9) {
    throw new Error(`The proof headline says "nine times in ten", but recall@5 is ${recall(5)}. Rewrite the headline in index.html.`);
  }
  if (!dense.metrics.curve.every((value, i) => value < (method.metrics.curve[i] ?? 0))) {
    throw new Error('The page says BM25 finds more right paragraphs at every depth from one to twenty, but the recall curves no longer say so. Rewrite that sentence in index.html.');
  }
  const topTen = (summary: { recall: Record<string, number> }): number => summary.recall["10"] ?? 0;
  if (topTen(hybrid.metrics) <= topTen(method.metrics) || topTen(hybrid.heldOut) <= topTen(method.heldOut)) {
    throw new Error("The page says Hybrid has more right paragraphs in its top ten than BM25, but the results no longer say so. Rewrite that paragraph in index.html.");
  }
  if ((hybrid.metrics.recall["1"] ?? 0) >= recall(1)) {
    throw new Error("The page says BM25 alone puts the right paragraph first more often than Hybrid, but the results no longer say so. Rewrite that sentence in index.html.");
  }
  const { mixed, packed } = results;
  const megabytes = (bytes: number): string => String(Math.round(bytes / 1e6));
  const share = (count: number): string => percent(count / results.dataset.questions);
  if (packed.bytes * 4 !== results.dataset.passages * dense.model.dims * Float32Array.BYTES_PER_ELEMENT) {
    throw new Error('The page says the paragraph numbers are stored "in a quarter of the space", but the packed file is not a quarter of the float file. Rewrite that sentence in index.html.');
  }
  const { rerank, rerankQ8 } = results;
  const first = (summary: { recall: Record<string, number> }): number => summary.recall["1"] ?? 0;
  if (first(rerank.metrics) <= first(hybrid.metrics) || first(rerank.heldOut) <= first(hybrid.heldOut)) {
    throw new Error("The page says Reranked puts the right paragraph first more often than Hybrid, but the results no longer say so. Rewrite that paragraph in index.html.");
  }
  if (rerank.metrics.recall["20"] !== hybrid.metrics.recall["20"]) {
    throw new Error("The page says Reranked's top-twenty figure is Hybrid's, but the two differ. Rewrite that sentence in index.html.");
  }
  if (!rerankQ8.latency.machine.startsWith("Apple M3 Pro")) {
    throw new Error(`The page says the reread was timed on an Apple M3 Pro, but results.json names ${rerankQ8.latency.machine}. Rewrite that sentence in index.html.`);
  }
  const rrfK = hybrid.params["k"];
  if (rrfK === undefined) throw new Error("results.json has no fusion constant for Hybrid");
  const counts = countOutcomes(method.ranks);
  const overlap = compareTopTen(method.ranks, dense.ranks);
  const { question, steps } = results.featured;
  const passages = int.format(results.dataset.passages);
  return {
    // "How it works" for the featured question, in the same markup src/ui/steps.ts writes for a live search.
    stepQuestion: escapeHtml(question),
    stepWords: steps.words.map(({ token, kept }) => (kept ? `<span>${escapeHtml(token)}</span>` : `<s>${escapeHtml(token)}</s>`)).join(""),
    stepWeights: steps.terms
      .map(
        ({ term, df, share }) =>
          `<tr><th scope="row" data-quoted="">${escapeHtml(term)}</th><td class="num">${int.format(df)}</td>` +
          `<td><span class="bar" aria-hidden="true"><span style="width: ${percent(share)}"></span></span></td></tr>`,
      )
      .join(""),
    stepRank: `Best match: ${escapeHtml(steps.bestTitle)}.`,
    questions: int.format(results.dataset.questions),
    questionsRaw: String(results.dataset.questions),
    passages,
    articles: String(results.dataset.articles),
    r1: percent(recall(1)),
    r5: percent(recall(5)),
    r10: percent(recall(10)),
    r20: percent(recall(20)),
    nFirst: int.format(counts.first),
    nTop: int.format(counts.top),
    nMiss: int.format(counts.missed),
    denseDims: String(dense.model.dims),
    denseTolerance: String(DENSE_TOLERANCE.metric),
    bm25Only: int.format(overlap.onlyA),
    denseOnly: int.format(overlap.onlyB),
    hybridR10: percent(topTen(hybrid.metrics)),
    tuneQuestions: int.format(results.split.tuneQuestions),
    reportQuestions: int.format(results.split.reportQuestions),
    heldOutBm25: percent(topTen(method.heldOut)),
    heldOutDense: percent(topTen(dense.heldOut)),
    heldOutHybrid: percent(topTen(hybrid.heldOut)),
    // The search as the page runs it: the small build of the model and the packed paragraph vectors.
    liveModelMb: megabytes(mixed.questions.bytes),
    fullModelMb: megabytes(mixed.passages.bytes),
    liveDenseR10: percent(topTen(packed.dense.metrics)),
    liveHybridR10: percent(topTen(packed.hybrid.metrics)),
    liveDenseMoved: share(packed.dense.moved),
    liveHybridMoved: share(packed.hybrid.moved),
    rrfK: String(rrfK),
    // The second read: the full-precision reranker in the table, the 8-bit build the page runs.
    rerankR1: percent(first(rerank.metrics)),
    hybridR1: percent(first(hybrid.metrics)),
    heldOutRerankR1: percent(first(rerank.heldOut)),
    heldOutHybridR1: percent(first(hybrid.heldOut)),
    liveRerankMb: megabytes(rerankQ8.model.bytes),
    fullRerankMb: megabytes(rerank.model.bytes),
    liveRerankMoved: share(rerankQ8.moved),
    rerankP50: int.format(rerankQ8.latency.p50Ms),
  };
}

/** Replaces every {{name}} in the HTML. An unknown name fails the build instead of shipping braces. */
export function fillTokens(html: string, tokens: Readonly<Record<string, string>>): string {
  return html.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const value = tokens[key];
    if (value === undefined) throw new Error(`The HTML uses {{${key}}}, which results.json does not provide`);
    return value;
  });
}
