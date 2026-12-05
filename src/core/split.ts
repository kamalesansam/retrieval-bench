/**
 * Splits the test questions into a tuning part and a report part, article by article.
 * Settings are chosen on the tuning part only. The report part is never looked at while
 * choosing, so a score on it is not flattered by the choice.
 *
 * The split is by article because questions from one article share paragraphs and wording:
 * splitting question by question would leak an article's vocabulary from one part to the other.
 */

/** mulberry32: a small seeded generator, so the split is the same on every machine. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SPLIT_SEED = 20261205;

/**
 * Shuffles the article ids with the seed (Fisher-Yates) and puts the first half, rounded down,
 * in the tuning part. Returns one flag per article: true for tuning.
 */
export function tuningArticles(articles: number, seed: number = SPLIT_SEED): boolean[] {
  const order = Array.from({ length: articles }, (_, i) => i);
  const random = seededRandom(seed);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const flags = new Array<boolean>(articles).fill(false);
  for (const article of order.slice(0, Math.floor(articles / 2))) flags[article] = true;
  return flags;
}

export interface Split {
  /** Question indexes in the tuning part, ascending. */
  tune: number[];
  /** Question indexes in the report part, ascending. */
  report: number[];
}

/** Sorts each question into a part by the article of its right passage. */
export function splitQuestions(questionArticles: readonly number[], tuning: readonly boolean[]): Split {
  const split: Split = { tune: [], report: [] };
  questionArticles.forEach((article, i) => {
    const flag = tuning[article];
    if (flag === undefined) throw new Error(`question ${i} points at article ${article}, which does not exist`);
    (flag ? split.tune : split.report).push(i);
  });
  return split;
}
