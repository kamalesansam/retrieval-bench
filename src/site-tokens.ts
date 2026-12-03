import { countOutcomes } from "./core/outcomes.ts";
import type { Results } from "./results.ts";

const int = new Intl.NumberFormat("en");

export const percent = (share: number): string => `${(share * 100).toFixed(1)}%`;

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/**
 * The numbers the static HTML shows, taken from results.json at build time.
 * Throws when a claim written in words in index.html is no longer true.
 */
export function siteTokens(results: Results): Record<string, string> {
  const method = results.methods[0];
  if (!method) throw new Error("results.json has no method");
  const recall = (k: number): number => {
    const value = method.metrics.recall[String(k)];
    if (value === undefined) throw new Error(`results.json has no recall@${k}`);
    return value;
  };
  if (recall(5) < 0.9) {
    throw new Error(`The proof headline says "nine times in ten", but recall@5 is ${recall(5)}. Rewrite the headline in index.html.`);
  }
  const counts = countOutcomes(method.ranks);
  const { question, steps } = results.featured;
  const passages = int.format(results.dataset.passages);
  return {
    // "How it works" for the featured question, in the same markup src/ui/steps.ts writes for a live search.
    stepQuestion: escapeHtml(question),
    stepWords: steps.words.map(({ token, kept }) => (kept ? `<span>${escapeHtml(token)}</span>` : `<s>${escapeHtml(token)}</s>`)).join(""),
    stepWeights: steps.terms
      .map(
        ({ term, df, share }) =>
          `<tr><th scope="row" data-quoted="">${escapeHtml(term)}</th><td class="num">${int.format(df)}</td>` +
          `<td><span class="bar" aria-hidden="true"><span style="width: ${percent(share)}"></span></span></td></tr>`,
      )
      .join(""),
    stepRank: `Best match: ${escapeHtml(steps.bestTitle)}.`,
    questions: int.format(results.dataset.questions),
    questionsRaw: String(results.dataset.questions),
    passages,
    articles: String(results.dataset.articles),
    r1: percent(recall(1)),
    r5: percent(recall(5)),
    r10: percent(recall(10)),
    r20: percent(recall(20)),
    nFirst: int.format(counts.first),
    nTop: int.format(counts.top),
    nMiss: int.format(counts.missed),
  };
}

/** Replaces every {{name}} in the HTML. An unknown name fails the build instead of shipping braces. */
export function fillTokens(html: string, tokens: Readonly<Record<string, string>>): string {
  return html.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const value = tokens[key];
    if (value === undefined) throw new Error(`The HTML uses {{${key}}}, which results.json does not provide`);
    return value;
  });
}
