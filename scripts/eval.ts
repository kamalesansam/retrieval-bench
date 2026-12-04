/**
 * Scores every method on every SQuAD dev question and writes results/results.json.
 * With --check, recomputes everything and fails if it does not reproduce the committed file:
 * BM25 exactly, the dense method within the tolerance set below.
 */
import { readFile, writeFile } from "node:fs/promises";
import { Bm25Index, DEFAULT_PARAMS } from "../src/core/bm25.ts";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { explain } from "../src/core/explain.ts";
import { DenseIndex, row } from "../src/core/dense.ts";
import { CURVE_MAX_K, round, summarize, type Summary } from "../src/core/metrics.ts";
import { countOutcomes, encodeRanks, MAX_RANK } from "../src/core/outcomes.ts";
import { DENSE_TOLERANCE, drift, EXACT, within, type Tolerance } from "../src/core/reproduce.ts";
import { tokenize } from "../src/core/tokenize.ts";
import type { Method, Results } from "../src/results.ts";
import { CORPUS_PATH, EMBEDDER, QUESTIONS_PATH, RESULTS_PATH, SQUAD } from "./source.ts";
import { describeInputs, readVectors } from "./vectors.ts";

/** "Who was the first person in space?" The demo runs it on load, so it has to be a clean hit. */
const FEATURED_ID = "5725bc7138643c19005acc1d";

interface Run {
  ranked: number[];
  relevant: ReadonlySet<number>;
}

/** The six metrics and the packed ranks for one method, checked against each other. */
function score(runs: readonly Run[]): { metrics: Summary; ranks: string } {
  const metrics = summarize(runs);
  const ranks = encodeRanks(runs.map((r) => r.ranked.findIndex((doc) => r.relevant.has(doc)) + 1));
  // Every question has one right passage, so the packed ranks must agree with recall@1 and recall@10.
  const counts = countOutcomes(ranks);
  const agrees = (count: number, share: number | undefined) => share !== undefined && Math.abs(count / runs.length - share) < 1e-4;
  if (!agrees(counts.first, metrics.recall["1"]) || !agrees(counts.first + counts.top, metrics.recall["10"])) {
    throw new Error("the packed ranks disagree with the recall figures");
  }
  return { metrics, ranks };
}

const check = process.argv.includes("--check");
const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const texts = corpus.passages.map(([, text]) => text);

if (CURVE_MAX_K !== MAX_RANK) throw new Error("the rank encoding and the recall curve must cover the same depth");

const started = performance.now();
const index = Bm25Index.fromTexts(texts, DEFAULT_PARAMS);
const bm25 = score(
  questions.map(([, q, relevant]) => ({
    ranked: index.search(q, CURVE_MAX_K).map((h) => h.doc),
    relevant: new Set(relevant),
  })),
);
const tokens = texts.reduce((n, t) => n + tokenize(t).length, 0);

// The vectors come from scripts/embed.ts. This step only compares them, so it needs no model.
const vectors = await readVectors(
  describeInputs(
    texts,
    questions.map(([, q]) => q),
  ),
);
const denseIndex = new DenseIndex(vectors.passages, EMBEDDER.dims);
const dense = score(
  questions.map(([, , relevant], i) => ({
    ranked: denseIndex.search(row(vectors.questions, EMBEDDER.dims, i), CURVE_MAX_K).map((h) => h.doc),
    relevant: new Set(relevant),
  })),
);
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
];
const tolerances: Record<string, Tolerance> = { bm25: EXACT, dense: DENSE_TOLERANCE };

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

const line = (m: Method): string =>
  `${m.label}: R@1 ${m.metrics.recall["1"]} R@5 ${m.metrics.recall["5"]} R@10 ${m.metrics.recall["10"]} ` +
  `R@20 ${m.metrics.recall["20"]} MRR@10 ${m.metrics.mrr10} nDCG@10 ${m.metrics.ndcg10}`;

if (check) {
  const committed = JSON.parse(await readFile(RESULTS_PATH, "utf8")) as Results;
  const fail = (why: string): never => {
    console.error(`${RESULTS_PATH} does not match a fresh run: ${why}. Run \`npm run eval\` and commit the result.`);
    process.exit(1);
  };
  // Everything that is not a measured score has to be identical: the data, the settings, the featured question.
  const frame = (r: Results) =>
    JSON.stringify({ d: r.dataset, f: r.featured, m: r.methods.map(({ id, label, params, model }) => ({ id, label, params, model })) });
  if (frame(committed) !== frame(fresh)) fail("the dataset, the method settings or the featured question changed");
  for (const method of fresh.methods) {
    const before = committed.methods.find((m) => m.id === method.id);
    const tolerance = tolerances[method.id];
    if (!before || !tolerance) throw new Error(`no committed run or no tolerance for ${method.id}`);
    const d = drift(before, method);
    const changed = Math.round(d.ranks * method.ranks.length);
    console.log(`${method.label}: largest metric difference ${d.metric.toFixed(4)}, ${changed} of ${method.ranks.length} ranks differ`);
    if (!within(d, tolerance)) {
      fail(`${method.label} moved by more than the allowed ${tolerance.metric} per metric or ${tolerance.ranks * 100}% of ranks\nfresh ${line(method)}`);
    }
  }
  console.log(`${RESULTS_PATH} reproduced (${questions.length} questions, ${fresh.methods.length} methods, ${seconds.toFixed(1)} s)`);
} else {
  await writeFile(RESULTS_PATH, JSON.stringify(fresh, null, 2) + "\n");
  console.log(`${questions.length} questions in ${seconds.toFixed(1)} s`);
  for (const method of fresh.methods) console.log(line(method));
}
