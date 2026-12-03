import type { SearchReport } from "./demo.ts";
import { percent } from "../site-tokens.ts";
import { byId, int, make, quoted } from "./dom.ts";

/**
 * "How it works": the four steps of the last search, with the real words and counts.
 * The build writes the same markup for the featured question (src/site-tokens.ts), so
 * the steps are on the page before this runs and the first live search moves nothing.
 */
export function mountSteps(): (report: SearchReport | null) => void {
  const empty = byId<HTMLParagraphElement>("steps-empty");
  const steps = byId<HTMLOListElement>("steps");
  const question = byId<HTMLParagraphElement>("step-question");
  const words = byId<HTMLParagraphElement>("step-words");
  const weights = byId<HTMLTableSectionElement>("step-weights");
  const rank = byId<HTMLParagraphElement>("step-rank");

  /** One row of step 3: the word, how many paragraphs have it, and a bar for its weight. */
  function weightRow(term: string, df: number, share: number): HTMLTableRowElement {
    const tr = make("tr");
    const name = quoted(make("th", undefined, term));
    name.scope = "row";
    const count = make("td", "num", int.format(df));
    const cell = make("td");
    const bar = make("span", "bar");
    bar.setAttribute("aria-hidden", "true");
    const fill = make("span");
    fill.style.width = percent(share);
    bar.append(fill);
    cell.append(bar);
    tr.append(name, count, cell);
    return tr;
  }

  return (report) => {
    empty.hidden = report !== null;
    steps.hidden = report === null;
    if (!report) return;
    const { explanation } = report;
    quoted(question).textContent = report.query;
    quoted(words).replaceChildren(...explanation.words.map(({ token, kept }) => make(kept ? "span" : "s", undefined, token)));
    if (explanation.terms.length === 0) {
      const tr = make("tr");
      const cell = make("td", undefined, "No words are left to weigh.");
      cell.colSpan = 3;
      tr.append(cell);
      weights.replaceChildren(tr);
      rank.textContent = "No words are left to score.";
      return;
    }
    weights.replaceChildren(...explanation.terms.map((t) => weightRow(t.term, t.df, t.share)));
    // The timing is in the status line of the search. This line has no number that changes its length.
    rank.textContent = report.bestTitle === null ? "No paragraph has any of these words." : `Best match: ${report.bestTitle}.`;
  };
}
