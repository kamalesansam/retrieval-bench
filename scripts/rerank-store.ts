/** Reads and writes the cross-encoder scores that scripts/rerank.ts produces and scripts/eval.ts uses. */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { RERANK_CANDIDATES_PATH, RERANK_DEPTH, RERANKER, type RerankerBuild } from "./source.ts";

export interface Latency {
  /** Milliseconds to tokenise one question with its passages and run the model on them, per question. */
  p50Ms: number;
  p95Ms: number;
  /** How many questions were timed. */
  questions: number;
  /** The processor, its thread count, the system and the Node version. */
  machine: string;
}

/** Says what the scores were made from, so stale scores are never used. */
export interface RerankKey {
  model: string;
  revision: string;
  dtype: string;
  depth: number;
  questions: number;
  /** SHA-256 over the vector files' input hash, every question text and every candidate list. */
  inputs: string;
}

export interface RerankMeta extends RerankKey {
  /** Measured while every question was scored, on the machine that wrote the scores. */
  latency: Latency;
}

export function describeRerank(build: RerankerBuild, vectorInputs: string, questions: readonly string[], candidates: readonly number[][]): RerankKey {
  const hash = createHash("sha256").update(vectorInputs).update("\u0001");
  for (const text of questions) hash.update(text).update("\n\u0000");
  hash.update(packCandidates(candidates));
  return { model: RERANKER.model, revision: RERANKER.revision, dtype: build.dtype, depth: RERANK_DEPTH, questions: questions.length, inputs: hash.digest("hex") };
}

function packCandidates(candidates: readonly number[][]): Uint8Array {
  const flat = new Uint16Array(candidates.length * RERANK_DEPTH);
  candidates.forEach((list, i) => {
    if (list.length !== RERANK_DEPTH) throw new Error(`question ${i} has ${list.length} candidates`);
    list.forEach((doc, j) => {
      if (!(doc >= 0 && doc <= 0xffff)) throw new Error(`passage id ${doc} does not fit in 16 bits`);
      flat[i * RERANK_DEPTH + j] = doc;
    });
  });
  return new Uint8Array(flat.buffer);
}

const sameKey = (meta: RerankMeta | null, key: RerankKey): boolean =>
  meta !== null && (Object.keys(key) as Array<keyof RerankKey>).every((k) => meta[k] === key[k]);

async function readMeta(build: RerankerBuild): Promise<RerankMeta | null> {
  try {
    return JSON.parse(await readFile(build.meta, "utf8")) as RerankMeta;
  } catch {
    return null;
  }
}

export interface Reranked {
  meta: RerankMeta;
  candidates: number[][];
  /** One score per candidate, question after question. */
  scores: Float32Array;
}

/** The stored scores of one build, or null when there are none or they were made from other inputs. */
export async function readRerank(build: RerankerBuild, key: RerankKey): Promise<Reranked | null> {
  const meta = await readMeta(build);
  if (!sameKey(meta, key) || meta === null) return null;
  const rows = key.questions * key.depth;
  const scoreBytes = await readFile(build.scores);
  const candidateBytes = await readFile(RERANK_CANDIDATES_PATH);
  if (scoreBytes.byteLength !== rows * 4 || candidateBytes.byteLength !== rows * 2) return null;
  const scores = new Float32Array(scoreBytes.buffer.slice(scoreBytes.byteOffset, scoreBytes.byteOffset + scoreBytes.byteLength));
  const flat = new Uint16Array(candidateBytes.buffer.slice(candidateBytes.byteOffset, candidateBytes.byteOffset + candidateBytes.byteLength));
  const candidates = Array.from({ length: key.questions }, (_, i) => Array.from(flat.subarray(i * key.depth, (i + 1) * key.depth)));
  return { meta, candidates, scores };
}

export async function writeRerank(build: RerankerBuild, meta: RerankMeta, candidates: readonly number[][], scores: Float32Array): Promise<void> {
  await mkdir(dirname(build.meta), { recursive: true });
  await writeFile(build.scores, new Uint8Array(scores.buffer, scores.byteOffset, scores.byteLength));
  await writeFile(RERANK_CANDIDATES_PATH, packCandidates(candidates));
  await writeFile(build.meta, JSON.stringify(meta, null, 2) + "\n");
}
