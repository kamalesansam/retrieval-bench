/**
 * Downloads SQuAD v1.1 dev (or reuses the cached copy), checks its SHA-256 and writes the
 * compact corpus and question files that the eval and the demo read.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fromSquad } from "../src/core/corpus.ts";
import { CORPUS_PATH, QUESTIONS_PATH, RAW_PATH, SQUAD } from "./source.ts";

const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

async function download(url: string, attempts = 4): Promise<Uint8Array> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    } catch (err) {
      if (attempt >= attempts) throw new Error(`download failed after ${attempts} attempts: ${String(err)}`);
      const wait = 1000 * 2 ** (attempt - 1);
      console.warn(`download attempt ${attempt} failed (${String(err)}), retrying in ${wait} ms`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(value));
}

let bytes: Uint8Array;
if (existsSync(RAW_PATH) && sha256(await readFile(RAW_PATH)) === SQUAD.sha256) {
  bytes = await readFile(RAW_PATH);
  console.log(`using cached ${RAW_PATH}`);
} else {
  console.log(`downloading ${SQUAD.url}`);
  bytes = await download(SQUAD.url);
  const got = sha256(bytes);
  if (got !== SQUAD.sha256) throw new Error(`checksum mismatch: expected ${SQUAD.sha256}, got ${got}`);
  await mkdir(dirname(RAW_PATH), { recursive: true });
  await writeFile(RAW_PATH, bytes);
}

const { corpus, questions } = fromSquad(JSON.parse(new TextDecoder().decode(bytes)));
await writeJson(CORPUS_PATH, corpus);
await writeJson(QUESTIONS_PATH, questions);
console.log(`wrote ${corpus.passages.length} passages and ${questions.length} questions (sha256 ${SQUAD.sha256.slice(0, 12)})`);
