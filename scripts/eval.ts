/**
 * Scores every method on every SQuAD dev question and writes results/results.json.
 * Settings (BM25's k1 and b, the fusion constant) are picked on the tuning part of the questions
 * and every method is also scored on the report part alone, which played no part in picking.
 * With --check, recomputes everything and fails if it does not reproduce the committed file:
 * BM25 exactly, the methods that use the embedding model within the tolerance set below.
 * It also scores the questions as a browser would embed them, with the 8-bit build of the model,
 * against the same full-precision passage vectors, and then against the passage vectors packed
 * into one byte per value, the form in which the page downloads them.
 * Last, it reorders Hybrid's top 20 by the cross-encoder scores that scripts/rerank.ts stored, once for each
 * build of the model.
 */
import { readFile, stat, writeFile } from "node:fs/promises";
import { ANSERINI_PARAMS, Bm25Index, DEFAULT_PARAMS, type Bm25Params } from "../src/core/bm25.ts";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { explain } from "../src/core/explain.ts";
import { DenseIndex, row } from "../src/core/dense.ts";
import { reciprocalRankFusion, RRF_DEPTH, RRF_K } from "../src/core/fusion.ts";
import { CURVE_MAX_K, round, summarize, type Summary } from "../src/core/metrics.ts";
import { countMoved, countOutcomes, encodeRanks, MAX_RANK } from "../src/core/outcomes.ts";
import { pack, unpack } from "../src/core/pack.ts";
import { compareRanks, rerank } from "../src/core/rerank.ts";
import { countedDrift, DENSE_TOLERANCE, drift, EXACT, MIXED_TOLERANCE, within, type Tolerance } from "../src/core/reproduce.ts";
import { splitQuestions, SPLIT_SEED, tuningArticles } from "../src/core/split.ts";
import { tokenize } from "../src/core/tokenize.ts";
import { BM25_GRID, pickBest, RRF_GRID } from "../src/core/tuning.ts";
import type { Method, MixedRun, Results } from "../src/results.ts";
import { describeRerank, readRerank } from "./rerank-store.ts";
import { BROWSER_DTYPE, CORPUS_PATH, EMBEDDER, MODEL_CACHE, MODEL_FILES, PACKED_DTYPE, QUESTIONS_PATH, RERANK_DEPTH, RERANKER, RERANKER_BUILDS, RESULTS_PATH, SQUAD, type RerankerBuild } from "./source.ts";
import { describeInputs, readVectors } from "./vectors.ts";

/** "Who was the first person in space?" The demo runs it on load, so it has to be a clean hit. */
const FEATURED_ID = "5725bc7138643c19005acc1d";

interface Run {
  ranked: number[];
  relevant: ReadonlySet<number>;
}

/** The six metrics, the same on the report part, and the packed ranks for one method, checked against each other. */
function score(runs: readonly Run[]): { metrics: Summary; heldOut: Summary; ranks: string } {
  const metrics = summarize(runs);
  const ranks = encodeRanks(runs.map((r) => r.ranked.findIndex((doc) => r.relevant.has(doc)) + 1));
  // Every question has one right passage, so the packed ranks must agree with recall@1 and recall@10.
  const counts = countOutcomes(ranks);
  const agrees = (count: number, share: number | undefined) => share !== undefined && Math.abs(count / runs.length - share) < 1e-4;
  if (!agrees(counts.first, metrics.recall["1"]) || !agrees(counts.first + counts.top, metrics.recall["10"])) {
    throw new Error("the packed ranks disagree with the recall figures");
  }
  return { metrics, heldOut: summarize(split.report.map((i) => runs[i]!)), ranks };
}

const check = process.argv.includes("--check");
const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const texts = corpus.passages.map(([, text]) => text);

if (CURVE_MAX_K !== MAX_RANK) throw new Error("the rank encoding and the recall curve must cover the same depth");

// Article by article, so no article has questions in both parts.
const tuning = tuningArticles(corpus.titles.length, SPLIT_SEED);
const split = splitQuestions(
  questions.map(([id, , relevant]) => {
    const article = corpus.passages[relevant[0] ?? -1]?.[0];
    if (article === undefined) throw new Error(`question ${id} has no passage`);
    return article;
  }),
  tuning,
);
const relevantSets = questions.map(([, , relevant]) => new Set(relevant));

const started = performance.now();
const base = Bm25Index.fromTexts(texts, DEFAULT_PARAMS);
const tokens = texts.reduce((n, t) => n + tokenize(t).length, 0);

/** One BM25 ranking for each listed question, to the given depth. */
const bm25Runs = (index: Bm25Index, which: readonly number[], depth: number, text = (q: string) => q): Run[] =>
  which.map((i) => ({ ranked: index.search(text(questions[i]![1]), depth).map((h) => h.doc), relevant: relevantSets[i]! }));
const everyQuestion = questions.map((_, i) => i);

// BM25's two settings: the grid sees the tuning part only. nDCG@10 is the measure for every choice.
const bm25Grid = BM25_GRID.k1.flatMap((k1) =>
  BM25_GRID.b.map((b) => {
    const setting: Bm25Params = { k1, b };
    return { setting, score: summarize(bm25Runs(base.withParams(setting), split.tune, 10)).ndcg10 };
  }),
);
const bestBm25 = pickBest(bm25Grid).setting;
if (bestBm25.k1 !== DEFAULT_PARAMS.k1 || bestBm25.b !== DEFAULT_PARAMS.b) {
  throw new Error(`the tuning part now picks k1 ${bestBm25.k1} and b ${bestBm25.b}. Set DEFAULT_PARAMS in src/core/bm25.ts to that.`);
}

const index = base;
const bm25Lists = bm25Runs(index, everyQuestion, RRF_DEPTH);
const top = (runs: readonly Run[]): Run[] => runs.map((r) => ({ ranked: r.ranked.slice(0, CURVE_MAX_K), relevant: r.relevant }));
const bm25 = score(top(bm25Lists));

// The vectors come from scripts/embed.ts. This step only compares them, so it needs no model.
const vectorInputs = describeInputs(
  texts,
  questions.map(([, q]) => q),
);
const vectors = await readVectors(vectorInputs);
const denseIndex = new DenseIndex(vectors.passages, EMBEDDER.dims);
const denseRuns = (questionVectors: Float32Array, passages: DenseIndex = denseIndex): Run[] =>
  questions.map((_, i) => ({
    ranked: passages.search(row(questionVectors, EMBEDDER.dims, i), RRF_DEPTH).map((h) => h.doc),
    relevant: relevantSets[i]!,
  }));
const denseLists = denseRuns(vectors.questions);
const dense = score(top(denseLists));

// Hybrid: the two rankings merged by rank. Its one constant is picked on the tuning part.
const fuse = (i: number, k: number, denseSide: readonly Run[] = denseLists): Run => ({
  ranked: reciprocalRankFusion([bm25Lists[i]!.ranked, denseSide[i]!.ranked], k, CURVE_MAX_K).map((h) => h.doc),
  relevant: relevantSets[i]!,
});
const rrfGrid = RRF_GRID.map((k) => ({ setting: k, score: summarize(split.tune.map((i) => fuse(i, k))).ndcg10 }));
const bestK = pickBest(rrfGrid).setting;
if (bestK !== RRF_K) throw new Error(`the tuning part now picks a fusion constant of ${bestK}. Set RRF_K in src/core/fusion.ts to that.`);
const hybridRuns = everyQuestion.map((i) => fuse(i, RRF_K));
const hybrid = score(hybridRuns);

// What a browser would score. Only the question vectors change: they come from the 8-bit build.
// The passage vectors, BM25 and the fusion constant stay as above, so nothing is tuned here.
const browserLists = denseRuns(vectors.browserQuestions);
const mixedRun = (runs: readonly Run[], full: { ranks: string }): MixedRun => {
  const { metrics, heldOut, ranks } = score(runs);
  return { metrics, heldOut, moved: countMoved(ranks, full.ranks) };
};
const modelBytes = async (file: string, model: { model: string; revision: string } = EMBEDDER, script = "embed"): Promise<number> => {
  const path = `${MODEL_CACHE}/${model.model}/${model.revision}/${file}`;
  try {
    return (await stat(path)).size;
  } catch {
    throw new Error(`${path} is missing. Run \`npm run ${script} -- --force\` to download the model.`);
  }
};
const mixed: Results["mixed"] = {
  questions: { dtype: BROWSER_DTYPE, bytes: await modelBytes(MODEL_FILES[BROWSER_DTYPE]) },
  passages: { dtype: EMBEDDER.dtype, bytes: await modelBytes(MODEL_FILES[EMBEDDER.dtype]) },
  dense: mixedRun(top(browserLists), dense),
  hybrid: mixedRun(
    everyQuestion.map((i) => fuse(i, RRF_K, browserLists)),
    hybrid,
  ),
};

// What the page scores. The passage vectors are packed into one byte per value and unpacked again
// (src/core/pack.ts), exactly as scripts/pack.ts packs them into the file the page downloads, and the
// questions come from the 8-bit build as above. Nothing is tuned here either.
const packedBytes = pack(vectors.passages, EMBEDDER.dims);
const packedLists = denseRuns(vectors.browserQuestions, new DenseIndex(unpack(packedBytes, EMBEDDER.dims), EMBEDDER.dims));
const packed: Results["packed"] = {
  dtype: PACKED_DTYPE,
  bytes: packedBytes.byteLength,
  dense: mixedRun(top(packedLists), dense),
  hybrid: mixedRun(
    everyQuestion.map((i) => fuse(i, RRF_K, packedLists)),
    hybrid,
  ),
};

// Hybrid's top 20, reordered by the cross-encoder (scripts/rerank.ts). Only the order within the 20 changes,
// so recall@20 must stay exactly Hybrid's. Nothing is tuned: the scores are used as the model gives them.
if (RERANK_DEPTH !== CURVE_MAX_K) throw new Error("the reranker must reorder exactly the depth the metrics cover");
const rerankKeyInputs = [vectorInputs.inputs, questions.map(([, q]) => q), hybridRuns.map((r) => r.ranked)] as const;
const rerankWith = async (build: RerankerBuild) => {
  const stored = await readRerank(build, describeRerank(build, ...rerankKeyInputs));
  if (!stored) throw new Error(`${build.scores} is missing or was made from other rankings or another model. Run \`npm run rerank -- --build ${build.dtype}\` first.`);
  const runs = hybridRuns.map((r, i) => ({ ranked: rerank(r.ranked, stored.scores.subarray(i * RERANK_DEPTH, (i + 1) * RERANK_DEPTH)), relevant: r.relevant }));
  const scored = score(runs);
  if (scored.metrics.recall["20"] !== hybrid.metrics.recall["20"]) throw new Error("reranking changed recall@20, so it moved a passage in or out of the top 20");
  const result: Omit<Results["rerank"], "ranks"> = {
    model: { id: RERANKER.model, revision: RERANKER.revision, dtype: build.dtype, bytes: await modelBytes(build.file, RERANKER, "rerank") },
    depth: RERANK_DEPTH,
    metrics: scored.metrics,
    heldOut: scored.heldOut,
    ...compareRanks(hybrid.ranks, scored.ranks),
    latency: stored.meta.latency,
  };
  return { result, ranks: scored.ranks };
};
const fullRerank = await rerankWith(RERANKER_BUILDS.fp32);
// The page's "Show one it misses" picks from these ranks when the visitor rereads.
const rerankResult: Results["rerank"] = { ...fullRerank.result, ranks: fullRerank.ranks };
// The same with the 8-bit build, the one a page can load. \`moved\` counts the questions whose right passage
// lands on another rank than with the full-precision reranker.
const smallRerank = await rerankWith(RERANKER_BUILDS.q8);
const rerankQ8: Results["rerankQ8"] = { ...smallRerank.result, moved: countMoved(smallRerank.ranks, fullRerank.ranks) };

// Two decisions undone, one at a time, to show what each was worth on both parts.
const both = (runs: (which: readonly number[]) => Run[]) => ({ tune: summarize(runs(split.tune)), report: summarize(runs(split.report)) });
// Turning each apostrophe into a space brings back the lone "s" the tokeniser used to index for a possessive.
const apart = (text: string): string => text.replace(/['\u2019]/g, " ");
const withPossessive = Bm25Index.fromTexts(texts.map(apart), ANSERINI_PARAMS);
const ablations: Results["ablations"] = [
  {
    id: "anserini",
    label: `BM25 at the Anserini defaults (k1 ${ANSERINI_PARAMS.k1}, b ${ANSERINI_PARAMS.b})`,
    ...both((which) => bm25Runs(base.withParams(ANSERINI_PARAMS), which, CURVE_MAX_K)),
  },
  {
    id: "possessive",
    label: "The same, with the possessive s indexed as a term",
    ...both((which) => bm25Runs(withPossessive, which, CURVE_MAX_K, apart)),
  },
];
const seconds = (performance.now() - started) / 1000;

const methods: Method[] = [
  { id: "bm25", label: "BM25", params: { k1: DEFAULT_PARAMS.k1, b: DEFAULT_PARAMS.b }, ...bm25 },
  {
    id: "dense",
    label: "Dense",
    params: {},
    model: { id: EMBEDDER.model, revision: EMBEDDER.revision, dtype: EMBEDDER.dtype, dims: EMBEDDER.dims },
    ...dense,
  },
  { id: "hybrid", label: "Hybrid", params: { k: RRF_K }, ...hybrid },
];
const tolerances: Record<string, Tolerance> = { bm25: EXACT, dense: DENSE_TOLERANCE, hybrid: DENSE_TOLERANCE };

const featuredIndex = questions.findIndex(([id]) => id === FEATURED_ID);
const featuredQuestion = questions[featuredIndex];
if (!featuredQuestion) throw new Error(`featured question ${FEATURED_ID} is not in the data`);
if (bm25.ranks[featuredIndex] !== "1") {
  throw new Error(`the featured question no longer ranks its passage first (rank code ${bm25.ranks[featuredIndex]}). Pick another one.`);
}
// The page shows these steps before the first live search, so they are measured here like every score.
const featuredSteps = explain(index, featuredQuestion[1]);
const featuredTitle = corpus.titles[corpus.passages[featuredQuestion[2][0] ?? -1]?.[0] ?? -1];
if (!featuredTitle) throw new Error("the featured question's passage has no article title");

const fresh: Results = {
  dataset: {
    name: SQUAD.name,
    url: SQUAD.url,
    sha256: SQUAD.sha256,
    licence: SQUAD.licence,
    passages: texts.length,
    questions: questions.length,
    articles: corpus.titles.length,
    vocabulary: index.vocabularySize,
    avgPassageTokens: Math.round(tokens / texts.length),
  },
  methods,
  split: {
    seed: SPLIT_SEED,
    tuneArticles: tuning.filter(Boolean).length,
    reportArticles: tuning.filter((flag) => !flag).length,
    tuneQuestions: split.tune.length,
    reportQuestions: split.report.length,
  },
  tuning: {
    objective: "ndcg10",
    bm25: bm25Grid.map(({ setting, score }) => ({ ...setting, ndcg10: score })),
    rrf: { depth: RRF_DEPTH, grid: rrfGrid.map(({ setting, score }) => ({ k: setting, ndcg10: score })) },
  },
  mixed,
  packed,
  rerank: rerankResult,
  rerankQ8,
  ablations,
  featured: {
    index: featuredIndex,
    id: featuredQuestion[0],
    question: featuredQuestion[1],
    relevant: featuredQuestion[2],
    steps: {
      words: featuredSteps.words,
      terms: featuredSteps.terms.map(({ term, df, share }) => ({ term, df, share: round(share) })),
      bestTitle: featuredTitle,
    },
  },
  generatedAt: new Date().toISOString().slice(0, 10),
};

const figures = (m: Summary): string =>
  `R@1 ${m.recall["1"]} R@5 ${m.recall["5"]} R@10 ${m.recall["10"]} R@20 ${m.recall["20"]} MRR@10 ${m.mrr10} nDCG@10 ${m.ndcg10}`;
const line = (m: Method): string => `${m.label}: ${figures(m.metrics)}\n  report part: ${figures(m.heldOut)}`;

if (check) {
  const committed = JSON.parse(await readFile(RESULTS_PATH, "utf8")) as Results;
  const fail = (why: string): never => {
    console.error(`${RESULTS_PATH} does not match a fresh run: ${why}. Run \`npm run eval\` and commit the result.`);
    process.exit(1);
  };
  // Everything that does not come from the embedding model has to be identical: the data, the split,
  // the settings, the BM25 grid, the ablations and the featured question.
  const frame = (r: Results) =>
    JSON.stringify({
      d: r.dataset,
      s: r.split,
      t: r.tuning.bm25,
      a: r.ablations,
      f: r.featured,
      x: [r.mixed.questions, r.mixed.passages, r.packed.dtype, r.packed.bytes],
      r: [r.rerank.model, r.rerank.depth, r.rerankQ8.model, r.rerankQ8.depth],
      m: r.methods.map(({ id, label, params, model }) => ({ id, label, params, model })),
    });
  if (frame(committed) !== frame(fresh)) fail("the dataset, the split, a setting, the BM25 grid, an ablation, a model file, the packed vectors' size, the reranker or the featured question changed");
  const sameGrid =
    committed.tuning.rrf.depth === fresh.tuning.rrf.depth &&
    committed.tuning.rrf.grid.length === fresh.tuning.rrf.grid.length &&
    fresh.tuning.rrf.grid.every((point, i) => {
      const before = committed.tuning.rrf.grid[i];
      return before?.k === point.k && Math.abs(before.ndcg10 - point.ndcg10) <= DENSE_TOLERANCE.metric + 1e-9;
    });
  if (!sameGrid) fail("the fusion grid moved by more than the dense tolerance");
  for (const method of fresh.methods) {
    const before = committed.methods.find((m) => m.id === method.id);
    const tolerance = tolerances[method.id];
    if (!before || !tolerance) throw new Error(`no committed run or no tolerance for ${method.id}`);
    const d = drift(before, method);
    const apartFromRanks = drift({ metrics: before.heldOut, ranks: "" }, { metrics: method.heldOut, ranks: "" });
    d.metric = Math.max(d.metric, apartFromRanks.metric);
    const changed = Math.round(d.ranks * method.ranks.length);
    console.log(`${method.label}: largest metric difference ${d.metric.toFixed(4)}, ${changed} of ${method.ranks.length} ranks differ`);
    if (!within(d, tolerance)) {
      fail(`${method.label} moved by more than the allowed ${tolerance.metric} per metric or ${tolerance.ranks * 100}% of ranks\nfresh ${line(method)}`);
    }
  }
  for (const [label, before, after] of [
    [`Dense with ${BROWSER_DTYPE} questions`, committed.mixed.dense, fresh.mixed.dense],
    [`Hybrid with ${BROWSER_DTYPE} questions`, committed.mixed.hybrid, fresh.mixed.hybrid],
    [`Dense with ${BROWSER_DTYPE} questions and ${PACKED_DTYPE} passages`, committed.packed.dense, fresh.packed.dense],
    [`Hybrid with ${BROWSER_DTYPE} questions and ${PACKED_DTYPE} passages`, committed.packed.hybrid, fresh.packed.hybrid],
  ] as const) {
    const d = countedDrift(before, after);
    console.log(`${label}: largest metric difference ${d.metric.toFixed(4)}, ${after.moved} ranks moved from full precision here, ${before.moved} in the committed run`);
    if (!within(d, MIXED_TOLERANCE)) {
      fail(`${label} moved by more than the allowed ${MIXED_TOLERANCE.metric} per metric or ${MIXED_TOLERANCE.ranks * 100}% of questions\nfresh ${figures(after.metrics)}`);
    }
  }
  // The reranked run keeps counts of moved ranks, not every rank, so it is compared like the runs above.
  // Its scores come from a full-precision model, so it is held to the dense tolerance. The latency is the
  // measurement of the machine that stored the scores and is not compared: scripts/rerank.ts prints this one's.
  for (const side of ["up", "down"] as const) {
    const d = countedDrift({ ...committed.rerank, moved: committed.rerank[side] }, { ...fresh.rerank, moved: fresh.rerank[side] });
    console.log(`Hybrid reranked, ranks moved ${side}: ${fresh.rerank[side]} here, ${committed.rerank[side]} in the committed run, largest metric difference ${d.metric.toFixed(4)}`);
    if (!within(d, DENSE_TOLERANCE)) fail(`the reranked run moved by more than the allowed ${DENSE_TOLERANCE.metric} per metric or ${DENSE_TOLERANCE.ranks * 100}% of questions\nfresh ${figures(fresh.rerank.metrics)}`);
  }
  // The 8-bit reranker's scores are committed too, so its run is compared the same way, on all three counts.
  for (const side of ["up", "down", "moved"] as const) {
    const d = countedDrift({ ...committed.rerankQ8, moved: committed.rerankQ8[side] }, { ...fresh.rerankQ8, moved: fresh.rerankQ8[side] });
    console.log(`Hybrid reranked by the ${fresh.rerankQ8.model.dtype} build, ${side === "moved" ? "ranks moved from the full-precision reranker" : `ranks moved ${side}`}: ${fresh.rerankQ8[side]} here, ${committed.rerankQ8[side]} in the committed run, largest metric difference ${d.metric.toFixed(4)}`);
    if (!within(d, DENSE_TOLERANCE)) fail(`the ${fresh.rerankQ8.model.dtype} reranked run moved by more than the allowed ${DENSE_TOLERANCE.metric} per metric or ${DENSE_TOLERANCE.ranks * 100}% of questions\nfresh ${figures(fresh.rerankQ8.metrics)}`);
  }
  console.log(`${RESULTS_PATH} reproduced (${questions.length} questions, ${fresh.methods.length} methods, ${seconds.toFixed(1)} s)`);
} else {
  await writeFile(RESULTS_PATH, JSON.stringify(fresh, null, 2) + "\n");
  console.log(`${questions.length} questions in ${seconds.toFixed(1)} s, ${split.tune.length} for tuning and ${split.report.length} for the report`);
  for (const method of fresh.methods) console.log(line(method));
  for (const [label, run] of [
    [`Dense with ${BROWSER_DTYPE} questions`, mixed.dense],
    [`Hybrid with ${BROWSER_DTYPE} questions`, mixed.hybrid],
    [`Dense with ${BROWSER_DTYPE} questions and ${PACKED_DTYPE} passages`, packed.dense],
    [`Hybrid with ${BROWSER_DTYPE} questions and ${PACKED_DTYPE} passages`, packed.hybrid],
  ] as const) {
    console.log(`${label}: ${figures(run.metrics)}\n  report part: ${figures(run.heldOut)}\n  ${run.moved} ranks moved from full precision`);
  }
  console.log(
    `Hybrid reranked by ${RERANKER.model} (${rerankResult.model.dtype}): ${figures(rerankResult.metrics)}\n  report part: ${figures(rerankResult.heldOut)}\n  ${rerankResult.up} questions moved up, ${rerankResult.down} down`,
  );
  console.log(
    `Hybrid reranked by the ${rerankQ8.model.dtype} build: ${figures(rerankQ8.metrics)}\n  report part: ${figures(rerankQ8.heldOut)}\n  ${rerankQ8.up} questions moved up, ${rerankQ8.down} down, ${rerankQ8.moved} ranks moved from the full-precision reranker`,
  );
  for (const a of ablations) console.log(`${a.label}\n  tuning part: ${figures(a.tune)}\n  report part: ${figures(a.report)}`);
}
