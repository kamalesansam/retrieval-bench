/**
 * Scores Hybrid's top 20 for every question with the cross-encoder and writes the scores to
 * results/rerank, where scripts/eval.ts reorders the rankings with them. Every question is one batch
 * of 20 pairs, as a search would run it, and each batch is timed.
 *
 * Scoring all 10,570 questions takes over an hour on four cores, so the scores are committed and
 * reused while their inputs stay the same. Every run, reused or not, scores every 50th question again:
 * the fresh scores must match the committed ones, and their timings are this machine's latency.
 * With --check (what CI runs) it never rescores everything: stale scores fail the run instead.
 * With --build q8 it does all of this for the 8-bit build of the model instead of the full-precision one.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { cpus } from "node:os";
import { AutoModelForSequenceClassification, AutoTokenizer, env } from "@huggingface/transformers";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { percentile, rerank } from "../src/core/rerank.ts";
import { hybridCandidates } from "./candidates.ts";
import { describeRerank, readRerank, writeRerank, type Latency } from "./rerank-store.ts";
import { CORPUS_PATH, MODEL_CACHE, QUESTIONS_PATH, RERANK_DEPTH, RERANK_SAMPLE_EVERY, RERANKER, RERANKER_BUILDS } from "./source.ts";
import { describeInputs, readVectors } from "./vectors.ts";

env.cacheDir = MODEL_CACHE;

const buildFlag = process.argv.indexOf("--build");
const buildName = buildFlag === -1 ? "fp32" : process.argv[buildFlag + 1];
if (buildName !== "fp32" && buildName !== "q8") throw new Error(`--build must be fp32 or q8, got ${buildName}`);
const build = RERANKER_BUILDS[buildName];

/**
 * How far a fresh sample may be from the stored scores. Scores are logits, from about -11 to 11 on this
 * data, and the same machine gives the same bits. At full precision another processor differs in the
 * last digits only. The 8-bit build does not: on 2026-12-08 two of CI's x86 runners (an AMD EPYC and an
 * Intel Xeon) both scored the sample up to 0.503 away from the scores an Apple M3 Pro had stored, and the
 * right paragraph landed on another rank for 1 of the 212 questions. So for that build the check also counts
 * what matters, the questions whose right paragraph moves, and both limits are about twice those measurements.
 */
const LIMITS = {
  fp32: { score: 0.01, rankShare: 0 },
  q8: { score: 1.0, rankShare: 0.01 },
}[buildName];

type Score = (question: string, passages: readonly string[]) => Promise<Float32Array>;

/** Loads the tokenizer and the model, retrying the download: one dropped connection should not fail a build. */
async function loadScorer(attempts = 4): Promise<Score> {
  for (let attempt = 1; ; attempt++) {
    try {
      const options = { revision: RERANKER.revision };
      const tokenizer = await AutoTokenizer.from_pretrained(RERANKER.model, options);
      const model = await AutoModelForSequenceClassification.from_pretrained(RERANKER.model, { ...options, dtype: build.dtype });
      return async (question, passages) => {
        // Pairs longer than the model's 512 tokens are cut from the passage's end.
        const inputs = tokenizer(Array(passages.length).fill(question), { text_pair: [...passages], padding: true, truncation: true });
        const { logits } = await model(inputs);
        const scores = logits.data as Float32Array;
        if (scores.length !== passages.length) throw new Error(`the model returned ${scores.length} scores for ${passages.length} pairs`);
        return scores;
      };
    } catch (err) {
      if (attempt >= attempts) throw new Error(`the reranker did not load after ${attempts} attempts: ${String(err)}`);
      const wait = 1000 * 2 ** (attempt - 1);
      console.warn(`reranker load attempt ${attempt} failed (${String(err)}), retrying in ${wait} ms`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const passageTexts = corpus.passages.map(([, text]) => text);
const questionTexts = questions.map(([, text]) => text);
const vectorInputs = describeInputs(passageTexts, questionTexts);
const vectors = await readVectors(vectorInputs);
const candidates = hybridCandidates(passageTexts, questionTexts, vectors.passages, vectors.questions, RERANK_DEPTH);
const key = describeRerank(build, vectorInputs.inputs, questionTexts, candidates);

const score = await loadScorer();
const machine = (): string => {
  const cpu = cpus();
  return `${cpu[0]?.model.trim() ?? "unknown processor"}, ${cpu.length} threads, ${process.platform} ${process.arch}, Node ${process.version.slice(1)}`;
};
const summarize = (times: readonly number[]): Latency => ({
  p50Ms: Math.round(percentile(times, 50)),
  p95Ms: Math.round(percentile(times, 95)),
  questions: times.length,
  machine: machine(),
});

/** A full scoring run saves its progress here, so a run that is stopped can carry on where it was. */
const PROGRESS = { dir: `data/vectors/rerank-progress-${build.dtype}`, every: 250 };

interface Progress {
  inputs: string;
  done: number;
  times: number[];
}

async function readProgress(): Promise<{ progress: Progress; scores: Float32Array } | null> {
  try {
    const progress = JSON.parse(await readFile(`${PROGRESS.dir}/progress.json`, "utf8")) as Progress;
    if (progress.inputs !== key.inputs) return null;
    const bytes = await readFile(`${PROGRESS.dir}/scores.f32`);
    if (bytes.byteLength !== key.questions * RERANK_DEPTH * 4) return null;
    return { progress, scores: new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)) };
  } catch {
    return null;
  }
}

async function writeProgress(done: number, times: number[], scores: Float32Array): Promise<void> {
  await mkdir(PROGRESS.dir, { recursive: true });
  await writeFile(`${PROGRESS.dir}/scores.f32`, new Uint8Array(scores.buffer, scores.byteOffset, scores.byteLength));
  await writeFile(`${PROGRESS.dir}/progress.json`, JSON.stringify({ inputs: key.inputs, done, times } satisfies Progress));
}

/**
 * Scores the listed questions, timing each one. The first call warms the model up and is not timed.
 * With `resume`, the run starts from saved progress and saves its own as it goes.
 */
async function scoreQuestions(which: readonly number[], resume = false): Promise<{ scores: Float32Array; times: number[] }> {
  await score(questionTexts[0]!, candidates[0]!.map((doc) => passageTexts[doc]!));
  const saved = resume ? await readProgress() : null;
  const scores = saved?.scores ?? new Float32Array(which.length * RERANK_DEPTH);
  const times: number[] = saved ? [...saved.progress.times] : [];
  if (saved) console.log(`  carrying on from question ${saved.progress.done}`);
  const started = performance.now();
  for (let n = times.length; n < which.length; n++) {
    const i = which[n]!;
    const passages = candidates[i]!.map((doc) => passageTexts[doc]!);
    const t0 = performance.now();
    const result = await score(questionTexts[i]!, passages);
    times.push(performance.now() - t0);
    scores.set(result, n * RERANK_DEPTH);
    if (resume && (n + 1) % PROGRESS.every === 0) await writeProgress(n + 1, times, scores);
    if ((n + 1) % 1000 === 0) console.log(`  ${n + 1} of ${which.length} questions, ${((performance.now() - started) / 1000).toFixed(0)} s in this run`);
  }
  return { scores, times };
}

let stored = process.argv.includes("--force") ? null : await readRerank(build, key);
if (!stored && process.argv.includes("--check")) {
  console.error(`${build.scores} is missing or was made from other rankings or another model. Run \`npm run rerank -- --build ${build.dtype}\` and commit the result.`);
  process.exit(1);
}
if (stored) {
  console.log(`reranker scores are up to date (${RERANKER.model}, ${build.dtype}, ${key.questions} questions, inputs ${key.inputs.slice(0, 12)})`);
} else {
  console.log(`scoring ${questions.length} questions x ${RERANK_DEPTH} passages with ${RERANKER.model}@${RERANKER.revision.slice(0, 7)} (${build.dtype})`);
  const started = performance.now();
  const { scores, times } = await scoreQuestions(
    questions.map((_, i) => i),
    true,
  );
  const meta = { ...key, latency: summarize(times) };
  await writeRerank(build, meta, candidates, scores);
  await rm(PROGRESS.dir, { recursive: true, force: true });
  stored = { meta, candidates, scores };
  console.log(`scored the rest in ${((performance.now() - started) / 1000).toFixed(0)} s: p50 ${meta.latency.p50Ms} ms, p95 ${meta.latency.p95Ms} ms per question (${meta.latency.machine})`);
}

const sample = questions.map((_, i) => i).filter((i) => i % RERANK_SAMPLE_EVERY === 0);
const fresh = await scoreQuestions(sample);
let furthest = 0;
sample.forEach((i, n) => {
  for (let j = 0; j < RERANK_DEPTH; j++) {
    furthest = Math.max(furthest, Math.abs(fresh.scores[n * RERANK_DEPTH + j]! - stored.scores[i * RERANK_DEPTH + j]!));
  }
});
const rightRank = (i: number, scores: Float32Array): number => {
  const relevant = new Set(questions[i]![2]);
  return rerank(candidates[i]!, scores).findIndex((doc) => relevant.has(doc));
};
const rankChanges = sample.filter(
  (i, n) => rightRank(i, fresh.scores.subarray(n * RERANK_DEPTH, (n + 1) * RERANK_DEPTH)) !== rightRank(i, stored.scores.subarray(i * RERANK_DEPTH, (i + 1) * RERANK_DEPTH)),
).length;
const here = summarize(fresh.times);
console.log(`latency on this machine, ${here.questions} questions: p50 ${here.p50Ms} ms, p95 ${here.p95Ms} ms per question of ${RERANK_DEPTH} pairs (${here.machine})`);
console.log(`stored scores: p50 ${stored.meta.latency.p50Ms} ms, p95 ${stored.meta.latency.p95Ms} ms (${stored.meta.latency.machine})`);
console.log(`largest difference between fresh and stored scores over ${sample.length} questions: ${furthest.toExponential(2)}`);
console.log(`questions whose right paragraph lands on another rank with the fresh scores: ${rankChanges} of ${sample.length}`);
if (furthest > LIMITS.score || rankChanges > LIMITS.rankShare * sample.length) {
  console.error(
    `the stored ${build.dtype} scores do not match the model (score difference up to ${LIMITS.score}, ranks changed for up to ${LIMITS.rankShare * 100}% of the sample). Run \`npm run rerank -- --build ${build.dtype} --force\`.`,
  );
  process.exit(1);
}
