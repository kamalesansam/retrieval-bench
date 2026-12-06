/** Reads and writes the embedding files that scripts/embed.ts produces and scripts/eval.ts scores. */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { BROWSER_DTYPE, BROWSER_QUESTION_VECTORS_PATH, EMBEDDER, PASSAGE_VECTORS_PATH, QUESTION_VECTORS_PATH, VECTORS_META_PATH } from "./source.ts";

/** Says which model and which texts the vector files were made from, so stale files are never scored. */
export interface VectorsMeta {
  model: string;
  revision: string;
  dtype: string;
  /** The build the second set of question vectors was made with. */
  browserDtype: string;
  dims: number;
  passages: number;
  questions: number;
  /** SHA-256 over every passage and question text, in order. */
  inputs: string;
}

export function describeInputs(passages: readonly string[], questions: readonly string[]): VectorsMeta {
  const hash = createHash("sha256");
  for (const text of passages) hash.update(text).update("\n\u0000");
  hash.update("\u0001");
  for (const text of questions) hash.update(text).update("\n\u0000");
  return {
    model: EMBEDDER.model,
    revision: EMBEDDER.revision,
    dtype: EMBEDDER.dtype,
    browserDtype: BROWSER_DTYPE,
    dims: EMBEDDER.dims,
    passages: passages.length,
    questions: questions.length,
    inputs: hash.digest("hex"),
  };
}

/** Raw little-endian float32, row after row. Every machine this runs on is little-endian. */
async function readFloats(path: string, rows: number): Promise<Float32Array> {
  const bytes = await readFile(path);
  const expected = rows * EMBEDDER.dims * Float32Array.BYTES_PER_ELEMENT;
  if (bytes.byteLength !== expected) throw new Error(`${path} has ${bytes.byteLength} bytes, expected ${expected}`);
  // A copy, because a Buffer may start at an offset that a Float32Array cannot view.
  return new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

export async function readMeta(): Promise<VectorsMeta | null> {
  try {
    return JSON.parse(await readFile(VECTORS_META_PATH, "utf8")) as VectorsMeta;
  } catch {
    return null;
  }
}

export const sameMeta = (a: VectorsMeta | null, b: VectorsMeta): boolean => a !== null && JSON.stringify(a) === JSON.stringify(b);

export interface Vectors {
  passages: Float32Array;
  questions: Float32Array;
  /** The same questions embedded with the 8-bit build. */
  browserQuestions: Float32Array;
}

/** Loads the vector files, or throws when they were made from another model or other texts. */
export async function readVectors(expected: VectorsMeta): Promise<Vectors> {
  if (!sameMeta(await readMeta(), expected)) {
    throw new Error(`${VECTORS_META_PATH} is missing or was made from other texts or another model. Run \`npm run embed\` first.`);
  }
  return {
    passages: await readFloats(PASSAGE_VECTORS_PATH, expected.passages),
    questions: await readFloats(QUESTION_VECTORS_PATH, expected.questions),
    browserQuestions: await readFloats(BROWSER_QUESTION_VECTORS_PATH, expected.questions),
  };
}

export async function writeVectors(meta: VectorsMeta, vectors: Vectors): Promise<void> {
  const bytes = (floats: Float32Array) => new Uint8Array(floats.buffer, floats.byteOffset, floats.byteLength);
  await mkdir(dirname(VECTORS_META_PATH), { recursive: true });
  await writeFile(PASSAGE_VECTORS_PATH, bytes(vectors.passages));
  await writeFile(QUESTION_VECTORS_PATH, bytes(vectors.questions));
  await writeFile(BROWSER_QUESTION_VECTORS_PATH, bytes(vectors.browserQuestions));
  await writeFile(VECTORS_META_PATH, JSON.stringify(meta, null, 2) + "\n");
}
