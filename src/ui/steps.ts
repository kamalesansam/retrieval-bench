import { RRF_DEPTH } from "../core/fusion.ts";
import type { MeaningReport, RereadReport, SearchReport } from "./demo.ts";
import { percent } from "../site-tokens.ts";
import { byId, int, make, quoted } from "./dom.ts";
import type { MethodId } from "./meaning.ts";

/** A position in one of the two merged lists, in words. Zero stands for a paragraph outside the part that was merged. */
const place = (rank: number, by: string): string => (rank > 0 ? `number ${rank} by ${by}` : `outside the first ${RRF_DEPTH} by ${by}`);

/** Which search the four steps on screen belong to. The switch that chooses it is a screen away. */
const SHOWING: Record<MethodId, string> = {
  bm25: "These steps show the keyword search.",
  dense: "These steps show search by meaning.",
  hybrid: "These steps show the two rankings merged.",
  rerank: "These steps show the merged ranking read a second time.",
};

/**
 * "How it works": the four steps of the last search, with the real words and counts.
 * The build writes the same markup for the featured question (src/site-tokens.ts), so
 * the steps are on the page before this runs and the first live search moves nothing.
 * Search by meaning and the merged search have four steps of their own, in two more lists.
 */
export function mountSteps(): (report: SearchReport | null) => void {
  const empty = byId<HTMLParagraphElement>("steps-empty");
  const steps = byId<HTMLOListElement>("steps");
  const question = byId<HTMLParagraphElement>("step-question");
  const words = byId<HTMLParagraphElement>("step-words");
  const weights = byId<HTMLTableSectionElement>("step-weights");
  const rank = byId<HTMLParagraphElement>("step-rank");
  const showing = byId<HTMLParagraphElement>("steps-method");
  const lists: Record<MethodId, HTMLOListElement> = {
    bm25: steps,
    dense: byId<HTMLOListElement>("steps-dense"),
    hybrid: byId<HTMLOListElement>("steps-hybrid"),
    rerank: byId<HTMLOListElement>("steps-rerank"),
  };
  const text = (id: string, value: string): void => {
    byId<HTMLParagraphElement>(id).textContent = value;
  };

  function showMeaning(query: string, m: MeaningReport): void {
    text("dense-question", query);
    const sample = m.sample.map((value) => value.toFixed(3)).join(", ");
    text("dense-numbers", `${sample} and ${int.format(m.dims - m.sample.length)} more`);
    text("dense-closest", `Closest paragraph: ${m.bestScore.toFixed(2)} out of 1.`);
    text("dense-rank", `Best match: ${m.bestTitle ?? ""}.`);
  }

  /**
   * The merged search. A question of nothing but common words has no keyword ranking at all,
   * which is not the same as a question whose words no paragraph has. The two read differently,
   * as they do under Keywords, and with no keyword ranking step 4 gives no keyword position.
   */
  function showBoth(query: string, bestTitle: string | null, m: MeaningReport): void {
    text("hybrid-question", query);
    const keywords = !m.keywordsUsable
      ? "Every word in that question is too common to search on."
      : m.keywordTitle === null
        ? "No paragraph has those words."
        : `Best match by keywords: ${m.keywordTitle}.`;
    text("hybrid-keywords", keywords);
    text("hybrid-meaning", `Best match by meaning: ${m.bestTitle ?? ""}.`);
    const merged = m.keywordsUsable
      ? `It is ${place(m.keywordRank, "keywords")} and ${place(m.meaningRank, "meaning")}.`
      : `It is ${place(m.meaningRank, "meaning")}. There was no keyword ranking to merge.`;
    text("hybrid-rank", `Best match: ${bestTitle ?? ""}. ${merged}`);
  }

  /** The second read: the merged list it started from, the range of its scores, and where its first paragraph stood before. */
  function showReread(query: string, bestTitle: string | null, r: RereadReport): void {
    text("rerank-question", query);
    text("rerank-merged", `Best match before the second read: ${r.beforeTitle ?? ""}.`);
    text("rerank-scores", `Scores from ${r.lowest.toFixed(1)} to ${r.highest.toFixed(1)}.`);
    const before = r.beforeRank === 1 ? "It was first before the second read too." : `It was number ${r.beforeRank} before the second read.`;
    text("rerank-rank", `Best match: ${bestTitle ?? ""}. ${before}`);
  }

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
    for (const [method, list] of Object.entries(lists)) list.hidden = report?.method !== method;
    if (report) showing.textContent = SHOWING[report.method];
    if (!report) return;
    if (report.meaning) {
      if (report.method === "dense") showMeaning(report.query, report.meaning);
      else if (report.method === "rerank" && report.meaning.reread) showReread(report.query, report.bestTitle, report.meaning.reread);
      else showBoth(report.query, report.bestTitle, report.meaning);
      return;
    }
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
