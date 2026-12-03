/**
 * Scores BM25 on every SQuAD dev question and writes results/results.json.
 * With --check, recomputes the metrics and fails if they differ from the committed file.
 */
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { Bm25Index, DEFAULT_PARAMS } from "../src/core/bm25.ts";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { CURVE_MAX_K, summarize } from "../src/core/metrics.ts";
import { tokenize } from "../src/core/tokenize.ts";
import type { Results } from "../src/results.ts";
import { CORPUS_PATH, QUESTIONS_PATH, RESULTS_PATH, SQUAD } from "./source.ts";

const check = process.argv.includes("--check");
const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const texts = corpus.passages.map(([, text]) => text);

const started = performance.now();
const index = new Bm25Index(texts, DEFAULT_PARAMS);
const runs = questions.map(([, q, relevant]) => ({
  ranked: index.search(q, CURVE_MAX_K).map((h) => h.doc),
  relevant: new Set(relevant),
}));
const seconds = (performance.now() - started) / 1000;

const tokens = texts.reduce((n, t) => n + tokenize(t).length, 0);
const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();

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
      metrics: summarize(runs),
    },
  ],
  generatedAt: new Date().toISOString().slice(0, 10),
  commit,
};

if (check) {
  const committed = JSON.parse(await readFile(RESULTS_PATH, "utf8")) as Results;
  const a = JSON.stringify({ d: committed.dataset, m: committed.methods });
  const b = JSON.stringify({ d: fresh.dataset, m: fresh.methods });
  if (a !== b) {
    console.error(`${RESULTS_PATH} does not match a fresh run. Run \`npm run eval\` and commit the result.`);
    console.error(`committed: ${a}\nfresh:     ${b}`);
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
