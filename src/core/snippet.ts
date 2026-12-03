import { tokenize } from "./tokenize.ts";

const SENTENCE_BREAK = /(?<=[.!?]["')\]]?)\s+(?=["'(\[]?[\p{Lu}\p{N}])/u;

/** Splits a paragraph into sentences. Abbreviations can split early, which is fine for a preview. */
export function sentences(text: string): string[] {
  return text
    .split(SENTENCE_BREAK)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * The paragraph from its most relevant sentence onward: the sentence with the most distinct
 * query terms, the earliest one on a tie, the first one when none match. A list can then
 * clamp the text to a fixed number of lines and still show the part that matched.
 */
export function snippetFrom(text: string, terms: ReadonlySet<string>): string {
  const parts = sentences(text);
  let best = 0;
  let bestCount = 0;
  parts.forEach((sentence, i) => {
    const found = new Set(tokenize(sentence).filter((t) => terms.has(t))).size;
    if (found > bestCount) {
      best = i;
      bestCount = found;
    }
  });
  return parts.slice(best).join(" ");
}
