/**
 * Writes the passage vectors the page downloads: the full-precision vectors from
 * scripts/embed.ts, packed into one byte per value (src/core/pack.ts). scripts/eval.ts packs
 * the same vectors the same way and scores them, so the file served is the file measured.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { pack } from "../src/core/pack.ts";
import { CORPUS_PATH, EMBEDDER, PACKED_DTYPE, PACKED_VECTORS_PATH, QUESTIONS_PATH } from "./source.ts";
import { describeInputs, readVectors } from "./vectors.ts";

const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const vectors = await readVectors(
  describeInputs(
    corpus.passages.map(([, text]) => text),
    questions.map(([, text]) => text),
  ),
);
const packed = pack(vectors.passages, EMBEDDER.dims);
await mkdir(dirname(PACKED_VECTORS_PATH), { recursive: true });
await writeFile(PACKED_VECTORS_PATH, new Uint8Array(packed.buffer, packed.byteOffset, packed.byteLength));
console.log(`wrote ${PACKED_VECTORS_PATH}: ${corpus.passages.length} passages as ${PACKED_DTYPE}, ${packed.byteLength} bytes`);
