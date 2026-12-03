/**
 * Scores BM25 on every SQuAD dev question and writes results/results.json.
 * With --check, recomputes everything and fails if it differs from the committed file.
 */
import { readFile, writeFile } from "node:fs/promises";
import { Bm25Index, DEFAULT_PARAMS } from "../src/core/bm25.ts";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { explain } from "../src/core/explain.ts";
import { CURVE_MAX_K, round, summarize } from "../src/core/metrics.ts";
import { countOutcomes, encodeRanks, MAX_RANK } from "../src/core/outcomes.ts";
import { tokenize } from "../src/core/tokenize.ts";
import type { Results } from "../src/results.ts";
import { CORPUS_PATH, QUESTIONS_PATH, RESULTS_PATH, SQUAD } from "./source.ts";

/** "Who was the first person in space?" The demo runs it on load, so it has to be a clean hit. */
const FEATURED_ID = "5725bc7138643c19005acc1d";

const check = process.argv.includes("--check");
const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const texts = corpus.passages.map(([, text]) => text);

const started = performance.now();
const index = Bm25Index.fromTexts(texts, DEFAULT_PARAMS);
const runs = questions.map(([, q, relevant]) => ({
  ranked: index.search(q, CURVE_MAX_K).map((h) => h.doc),
  relevant: new Set(relevant),
}));
const seconds = (performance.now() - started) / 1000;

const tokens = texts.reduce((n, t) => n + tokenize(t).length, 0);
const metrics = summarize(runs);

if (CURVE_MAX_K !== MAX_RANK) throw new Error("the rank encoding and the recall curve must cover the same depth");
const ranks = encodeRanks(runs.map((r) => r.ranked.findIndex((doc) => r.relevant.has(doc)) + 1));
// Every question has one right passage, so the packed ranks must agree with recall@1 and recall@10.
const counts = countOutcomes(ranks);
const agrees = (count: number, share: number | undefined) => share !== undefined && Math.abs(count / runs.length - share) < 1e-4;
if (!agrees(counts.first, metrics.recall["1"]) || !agrees(counts.first + counts.top, metrics.recall["10"])) {
  throw new Error("the packed ranks disagree with the recall figures");
}

const featuredIndex = questions.findIndex(([id]) => id === FEATURED_ID);
const featuredQuestion = questions[featuredIndex];
if (!featuredQuestion) throw new Error(`featured question ${FEATURED_ID} is not in the data`);
if (ranks[featuredIndex] !== "1") {
  throw new Error(`the featured question no longer ranks its passage first (rank code ${ranks[featuredIndex]}). Pick another one.`);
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
  methods: [
    {
      id: "bm25",
      label: "BM25",
      params: { k1: DEFAULT_PARAMS.k1, b: DEFAULT_PARAMS.b },
      metrics,
      ranks,
    },
  ],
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

if (check) {
  const committed = JSON.parse(await readFile(RESULTS_PATH, "utf8")) as Results;
  const a = JSON.stringify({ d: committed.dataset, m: committed.methods, f: committed.featured });
  const b = JSON.stringify({ d: fresh.dataset, m: fresh.methods, f: fresh.featured });
  if (a !== b) {
    console.error(`${RESULTS_PATH} does not match a fresh run. Run \`npm run eval\` and commit the result.`);
    console.error(`committed: ${a.slice(0, 600)}\nfresh:     ${b.slice(0, 600)}`);
    process.exit(1);
  }
  console.log(`${RESULTS_PATH} reproduced (${questions.length} questions in ${seconds.toFixed(1)} s)`);
} else {
  await writeFile(RESULTS_PATH, JSON.stringify(fresh, null, 2) + "\n");
  const m = fresh.methods[0]!.metrics;
  console.log(
    `BM25 on ${m.queries} questions in ${seconds.toFixed(1)} s: ` +
      `R@1 ${m.recall["1"]} R@5 ${m.recall["5"]} R@10 ${m.recall["10"]} R@20 ${m.recall["20"]} ` +
      `MRR@10 ${m.mrr10} nDCG@10 ${m.ndcg10}`,
  );
}
