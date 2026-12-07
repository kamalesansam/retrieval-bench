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
