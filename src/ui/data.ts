import type { Corpus, Question } from "../core/corpus.ts";

const base = import.meta.env.BASE_URL;

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export const loadCorpus = (): Promise<Corpus> => fetchJson<Corpus>("data/corpus.json");

let questions: Promise<Question[]> | null = null;

/** Fetched once, and only when something asks. A failed fetch is forgotten so the next request tries again. */
export function loadQuestions(): Promise<Question[]> {
  questions ??= fetchJson<Question[]>("data/questions.json").catch((err: unknown) => {
    questions = null;
    throw err;
  });
  return questions;
}

/**
 * The paragraph vectors, one signed byte per value (see core/pack.ts). Fetched only with the
 * language model, and counted as it arrives, so the row can say how far the whole load has got.
 * The size is checked, so a cut-off download is an error and not a wrong ranking.
 */
export async function loadPassageVectors(expectedBytes: number, onBytes: (loaded: number) => void): Promise<Int8Array> {
  const res = await fetch(`${base}data/passages.i8.bin`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!res.body) {
    const whole = new Int8Array(await res.arrayBuffer());
    onBytes(whole.byteLength);
    return checked(whole, expectedBytes);
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onBytes(loaded);
  }
  const bytes = new Uint8Array(loaded);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return checked(new Int8Array(bytes.buffer), expectedBytes);
}

function checked(bytes: Int8Array, expectedBytes: number): Int8Array {
  if (bytes.byteLength !== expectedBytes) throw new Error(`the vector file has ${bytes.byteLength} bytes, expected ${expectedBytes}`);
  return bytes;
}
