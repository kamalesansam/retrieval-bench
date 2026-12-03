import { Bm25Index, type Hit } from "../core/bm25.ts";
import type { Corpus, Question } from "../core/corpus.ts";
import { explain, type Explanation } from "../core/explain.ts";
import { decodeRank, outcome } from "../core/outcomes.ts";
import { snippetFrom } from "../core/snippet.ts";
import { tokenize } from "../core/tokenize.ts";
import type { Results } from "../results.ts";
import { loadCorpus, loadQuestions } from "./data.ts";
import { byId, elapsed, int, make, quoted } from "./dom.ts";
import { highlight } from "./highlight.ts";
import { reducedMotion } from "./motion.ts";

const SHORT = 5;
const LONG = 10;
const SLOW_MS = 8000;
const TYPE_MS = 45;
const DEBOUNCE_MS = 150;
/** How long the box has to be quiet before a half-typed question is told it matches nothing. */
const SETTLE_MS = 1000;
/** Paragraphs tokenised per task. Small enough that a slow phone never blocks for long while the index builds. */
const SLICE = 100;
const NONE: ReadonlySet<number> = new Set();
const SKELETON_TITLE = "Article title";
const SKELETON_TEXT =
  "A paragraph long enough to fill two lines of this list, so that nothing moves when the real ranking takes its place here.";

export interface SearchReport {
  query: string;
  explanation: Explanation;
  hitCount: number;
  elapsedMs: number;
  /** Article title of the best match, or null when nothing matched. */
  bestTitle: string | null;
}

export interface Demo {
  /** Puts test question `index` in the search box and runs it. Resolves to false when the questions cannot be loaded. */
  runQuestion(index: number): Promise<boolean>;
}

/** The test question in the box, when there is one: its position and its right passages. */
interface Active {
  index: number;
  relevant: ReadonlySet<number>;
}

/** Gives the browser a turn, so a long job does not freeze the page. */
function nextTask(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return scheduler?.yield ? scheduler.yield() : new Promise((resolve) => setTimeout(resolve, 0));
}

async function tokeniseInSlices(texts: readonly string[]): Promise<string[][]> {
  const docs: string[][] = [];
  for (let start = 0; start < texts.length; start += SLICE) {
    for (const text of texts.slice(start, start + SLICE)) docs.push(tokenize(text));
    await nextTask();
  }
  return docs;
}

export function mountDemo(results: Results, onSearch: (report: SearchReport | null) => void): Demo {
  const root = byId<HTMLElement>("demo");
  const form = byId<HTMLFormElement>("search");
  const input = byId<HTMLInputElement>("q");
  const status = byId<HTMLParagraphElement>("status");
  const list = byId<HTMLOListElement>("hits");
  const more = byId<HTMLButtonElement>("more");
  const sample = byId<HTMLButtonElement>("sample");
  const miss = byId<HTMLButtonElement>("miss");
  const hint = byId<HTMLParagraphElement>("sample-hint");
  const articles = byId<HTMLParagraphElement>("article-list");

  const passages = int.format(results.dataset.passages);
  const questionCount = int.format(results.dataset.questions);
  const ranks = results.methods[0]?.ranks ?? "";

  let corpus: Corpus | null = null;
  let index: Bm25Index | null = null;
  let byText: Map<string, Active> | null = null;
  let missed: number[] | null = null;
  let active: Active | null = null;
  let long = false;
  let typing: AbortController | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let settle: ReturnType<typeof setTimeout> | undefined;

  const setStatus = (...parts: Array<string | Node>) => status.replaceChildren(...parts);

  function skeleton(): HTMLLIElement {
    const li = make("li", "hit is-loading");
    li.setAttribute("aria-hidden", "true");
    const row = make("div", "hit-row");
    row.append(make("span", "hit-rank", "0"), make("span", "hit-title sk", SKELETON_TITLE), make("span", "hit-snippet sk", SKELETON_TEXT));
    li.append(row);
    return li;
  }

  function row(hit: Hit, rank: number, query: string, terms: ReadonlySet<string>, right: boolean): HTMLLIElement {
    const [titleIndex, text] = corpus?.passages[hit.doc] ?? [-1, ""];
    const li = make("li", right ? "hit is-right" : "hit");
    const details = make("details");
    const summary = make("summary", "hit-row");
    summary.append(make("span", "hit-rank num", String(rank)), quoted(make("span", "hit-title", corpus?.titles[titleIndex] ?? "")));
    if (right) summary.append(make("span", "hit-flag", "Right paragraph"));
    const snippet = quoted(make("span", "hit-snippet"));
    snippet.append(highlight(snippetFrom(text, terms), query));
    const plus = make("span", "plus");
    plus.setAttribute("aria-hidden", "true");
    summary.append(snippet, plus);
    const full = quoted(make("p", "hit-full"));
    full.append(highlight(text, query));
    details.append(summary, full);
    li.append(details);
    return li;
  }

  /**
   * "Try a test question" as a text button for the status line. What happens next is shown
   * in the status line too, because that is where the visitor pressed.
   */
  function wayOn(): HTMLButtonElement {
    const button = make("button", "textbtn", "Try a test question");
    button.type = "button";
    // A click with detail 0 came from the keyboard. Only then does focus follow the action.
    button.addEventListener("click", (event) => void runRandom({ fromStatus: true, keyboard: event.detail === 0 }));
    return button;
  }

  /** A status sentence with nothing to list. `withWayOn` puts "Try a test question" right beside it. */
  function showNothing(message: string, report: SearchReport | null, withWayOn: boolean): void {
    list.replaceChildren();
    more.disabled = true;
    if (withWayOn) setStatus(`${message} `, wayOn());
    else setStatus(message);
    onSearch(report);
  }

  /**
   * Ranks the text in the box. `fade` is for the one search the page runs by itself.
   * With `typing`, a question that matches nothing yet keeps the last ranking on screen:
   * half a word is not a mistake. The sentence comes once the box has been quiet for a second.
   */
  function search({ fade = false, typing = false }: { fade?: boolean; typing?: boolean } = {}): void {
    clearTimeout(settle);
    if (!index || !corpus) return;
    const query = input.value.trim();
    if (!active && byText) active = byText.get(query) ?? null;
    list.classList.toggle("fade-in", fade);
    if (!query) {
      showNothing("Type a question.", null, true);
      return;
    }
    const explanation = explain(index, query);
    const nothing: SearchReport = { query, explanation, hitCount: 0, elapsedMs: 0, bestTitle: null };
    const started = performance.now();
    const hits = explanation.terms.length === 0 ? [] : index.search(query, LONG);
    const elapsedMs = performance.now() - started;
    const best = hits[0];
    if (!best) {
      if (typing) {
        settle = setTimeout(() => search(), SETTLE_MS);
        return;
      }
      if (explanation.terms.length === 0) {
        showNothing("Every word in that question is too common to search on. Add a name, a place or a date.", nothing, false);
      } else {
        showNothing("No paragraph has those words.", { ...nothing, elapsedMs }, true);
      }
      return;
    }

    const relevant = active?.relevant ?? NONE;
    const rank = active ? hits.findIndex((h) => relevant.has(h.doc)) + 1 : 0;
    if (rank > SHORT) long = true;
    const terms = new Set(explanation.terms.map((t) => t.term));
    list.replaceChildren(...hits.slice(0, long ? LONG : SHORT).map((hit, i) => row(hit, i + 1, query, terms, relevant.has(hit.doc))));
    more.disabled = hits.length <= SHORT;
    more.textContent = long ? "Show the top five" : "Show the top ten";

    let line = `Ranked ${passages} paragraphs in ${elapsed(elapsedMs)}.`;
    if (active) {
      const where = rank === 1 ? "came back first" : rank > 0 ? `is ranked ${rank}` : "is not in the top ten";
      line += ` Test question ${int.format(active.index + 1)}: the right paragraph ${where}.`;
    }
    setStatus(line);
    const bestTitle = corpus.titles[corpus.passages[best.doc]?.[0] ?? -1] ?? null;
    onSearch({ query, explanation, hitCount: hits.length, elapsedMs, bestTitle });
  }

  function stopTyping(): void {
    typing?.abort();
    typing = null;
  }

  /** The featured test question types itself once, then its ranking fades in. About two seconds in all. */
  async function playFeatured(): Promise<void> {
    const { featured } = results;
    active = { index: featured.index, relevant: new Set(featured.relevant) };
    if (reducedMotion()) {
      input.value = featured.question;
      search();
      return;
    }
    typing = new AbortController();
    const { signal } = typing;
    for (let i = 1; i <= featured.question.length; i++) {
      input.value = featured.question.slice(0, i);
      await new Promise((resolve) => setTimeout(resolve, TYPE_MS));
      if (signal.aborted) return;
    }
    typing = null;
    search({ fade: true });
  }

  /** Any tap, click or key press in the search ends the typing at once and shows where it was heading. */
  function takeOver(): void {
    if (!typing) return;
    stopTyping();
    input.value = results.featured.question;
    search();
  }

  async function start(): Promise<void> {
    list.replaceChildren(...Array.from({ length: SHORT }, skeleton));
    setStatus(`Loading ${passages} paragraphs, 580 KB.`);
    const slow = setTimeout(() => setStatus("Still loading. A slow connection can take a while."), SLOW_MS);
    try {
      corpus = await loadCorpus();
    } catch {
      list.replaceChildren();
      const retry = make("button", "textbtn", "Try again");
      retry.type = "button";
      retry.addEventListener("click", () => void start(), { once: true });
      setStatus("The paragraphs did not load. Check your connection. ", retry);
      return;
    } finally {
      clearTimeout(slow);
    }
    const started = performance.now();
    index = new Bm25Index(await tokeniseInSlices(corpus.passages.map(([, text]) => text)));
    const indexedMs = performance.now() - started;
    articles.textContent = `${corpus.titles.join(", ")}.`;
    // The visitor got there first: rank what they typed and skip the featured question.
    if (input.value.trim() || document.activeElement === input) {
      search();
      return;
    }
    setStatus(`Indexed ${passages} paragraphs in ${Math.round(indexedMs)} ms.`);
    await playFeatured();
  }

  /**
   * The questions file, fetched on request. Loading and failure are reported under the tools,
   * and in the status line as well when the request was made from there.
   */
  async function questions(fromStatus: boolean): Promise<{ all: Question[] | null; retry: HTMLButtonElement | null }> {
    hint.textContent = "Loading the questions.";
    if (fromStatus) setStatus("Loading the questions.");
    try {
      const all = await loadQuestions();
      byText ??= new Map(all.map((q, i) => [q[1], { index: i, relevant: new Set(q[2]) }]));
      hint.textContent = `${questionCount} test questions loaded.`;
      return { all, retry: null };
    } catch {
      hint.textContent = "The questions did not load. Check your connection and try again.";
      if (!fromStatus) return { all: null, retry: null };
      const retry = wayOn();
      setStatus("The questions did not load. Check your connection. ", retry);
      return { all: null, retry };
    }
  }

  async function runQuestion(i: number, { fromStatus = false, keyboard = false } = {}): Promise<boolean> {
    stopTyping();
    const dropPending = () => {
      clearTimeout(timer);
      clearTimeout(settle);
    };
    // A press in the status line takes the line over for its own messages, so what was waiting to be said there is dropped now.
    // A press on the lower buttons leaves it alone: if the questions fail, the typed text still gets its sentence.
    if (fromStatus) dropPending();
    const { all, retry } = await questions(fromStatus);
    const question = all?.[i];
    if (!question) {
      if (keyboard) retry?.focus();
      return false;
    }
    dropPending();
    active = { index: i, relevant: new Set(question[2]) };
    long = false;
    input.value = question[1];
    search();
    // The pressed button left with its sentence. A keyboard user lands on the box that now holds the question.
    if (keyboard) input.focus({ preventScroll: true });
    return true;
  }

  function runRandom(from: { fromStatus?: boolean; keyboard?: boolean } = {}): Promise<boolean> {
    return runQuestion(Math.floor(Math.random() * results.dataset.questions), from);
  }

  root.addEventListener("pointerdown", takeOver);
  root.addEventListener("keydown", takeOver);
  root.addEventListener("focusin", takeOver);
  input.addEventListener("focus", () => input.select(), { once: true });
  input.addEventListener("input", () => {
    active = null;
    long = false;
    clearTimeout(timer);
    timer = setTimeout(() => search({ typing: true }), DEBOUNCE_MS);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(timer);
    search();
  });
  more.addEventListener("click", () => {
    long = !long;
    search();
  });
  sample.addEventListener("click", () => void runRandom());
  miss.addEventListener("click", () => {
    missed ??= Array.from(ranks, (_, i) => i).filter((i) => outcome(decodeRank(ranks, i)) === "missed");
    const pick = missed[Math.floor(Math.random() * missed.length)];
    if (pick !== undefined) void runQuestion(pick);
  });

  void start();
  return { runQuestion: (i) => runQuestion(i) };
}
