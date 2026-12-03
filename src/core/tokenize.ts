/**
 * Lucene's default English stop set (EnglishAnalyzer.ENGLISH_STOP_WORDS_SET).
 * Question words such as "what" and "who" are kept: IDF already discounts them.
 */
export const STOPWORDS: ReadonlySet<string> = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "if", "in", "into",
  "is", "it", "no", "not", "of", "on", "or", "such", "that", "the", "their", "then",
  "there", "these", "they", "this", "to", "was", "will", "with",
]);

const MARKS = /\p{M}+/gu;
const SEPARATORS = /[^\p{L}\p{N}]+/u;

const fold = (text: string): string[] => text.normalize("NFKD").replace(MARKS, "").toLowerCase().split(SEPARATORS);

/** Lowercase, fold accents, split on anything that is not a letter or digit, drop stopwords. */
export function tokenize(text: string): string[] {
  const out: string[] = [];
  for (const token of fold(text)) {
    if (token.length > 0 && !STOPWORDS.has(token)) out.push(token);
  }
  return out;
}

export interface Word {
  token: string;
  /** False for a stopword, which `tokenize` drops. */
  kept: boolean;
}

/** Every word of the text after the same folding, with stopwords flagged instead of dropped. */
export function analyze(text: string): Word[] {
  const out: Word[] = [];
  for (const token of fold(text)) {
    if (token.length > 0) out.push({ token, kept: !STOPWORDS.has(token) });
  }
  return out;
}
