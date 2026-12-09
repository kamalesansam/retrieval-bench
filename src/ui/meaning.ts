import type { DenseIndex } from "../core/dense.ts";
import type { Results } from "../results.ts";
import { byId, make } from "./dom.ts";
import type { Embed, EmbedderSource } from "./embedder.ts";
import type { Score } from "./reranker.ts";

export type MethodId = "bm25" | "dense" | "hybrid" | "rerank";

/** The language model and the paragraph vectors, once both are in. */
export interface Engine {
  embed: Embed;
  index: DenseIndex;
}

export interface Meaning {
  /** The method the switch is on. Always "bm25" until the model is ready. */
  method(): MethodId;
  /** Null until the visitor has asked for the model and it has loaded. */
  engine(): Engine | null;
  /** The second model, which rereads the merged top 20. Null until the visitor has pressed "Reread" and it has loaded. */
  reranker(): Score | null;
  /** The second model stopped working while it ranked: back to Both, with the sentence that says so. */
  failReread(): void;
  /** Where the reranker put each test question's right paragraph. Null until the second model has loaded. */
  rerankRanks(): string | null;
  /** The model stopped working after it had loaded: back to keywords, with the error line and its button. */
  fail(): void;
}

/** How long the percentage may stand unchanged before the row says the connection is slow. */
const STALLED_MS = 8000;

/** What the row says while a load runs. */
type Saying = "loading" | "stalled" | "starting";

const isMethod = (value: string | undefined): value is MethodId => value === "bm25" || value === "dense" || value === "hybrid" || value === "rerank";

/** What the status line says when the second model did not load or stopped working. */
export const REREAD_FAILED = "The second model did not load. Press Reread to try again.";

/**
 * The row between the search box and the status line: first the button that loads the
 * language model, then the progress of that load, then the switch between the three methods.
 * Nothing is fetched before the button is pressed, and the code that loads is fetched then too.
 * `onChange` runs when the method in use changes.
 */
export function mountMeaning(results: Results, onChange: () => void, onNotice: (sentence: string) => void): Meaning {
  const loadButton = byId<HTMLButtonElement>("meaning-load");
  const row = byId<HTMLDivElement>("meaning-row");
  const status = byId<HTMLParagraphElement>("meaning-status");
  const retry = byId<HTMLButtonElement>("meaning-retry");
  const group = byId<HTMLDivElement>("methods");
  const buttons = [...group.querySelectorAll<HTMLButtonElement>("button[data-method]")];
  const reread = byId<HTMLButtonElement>("reread");
  /** "Reread, 23 MB": the figure is typed into the HTML from the measured transfer, beside the other sizes on the page. */
  const rereadAtRest = reread.textContent ?? "Reread";

  const model = results.methods.find((m) => m.id === "dense")?.model;
  if (!model) throw new Error("results.json has no dense method with a model");
  if (results.mixed.questions.dtype !== "q8") throw new Error(`the page can load the q8 build, results.json names ${results.mixed.questions.dtype}`);
  const source: EmbedderSource = { model: model.id, revision: model.revision, dtype: "q8", dims: model.dims, bytes: results.mixed.questions.bytes };
  const vectorBytes = results.packed.bytes;

  let method: MethodId = "bm25";
  let engine: Engine | null = null;
  /** Counts the loads. A load that was given up keeps running, and must not write to the row. */
  let attempt = 0;
  /** The percentage on screen, as its own element: it changes too often to be read out, so it is hidden from screen readers. */
  let figure: HTMLSpanElement | null = null;
  let reranker: Score | null = null;
  let rerankRanks: string | null = null;
  /** True while the second model downloads or starts. */
  let rereading = false;
  /** Counts the loads of the second model, as `attempt` does for the first. */
  let rereadAttempt = 0;

  function select(next: MethodId): void {
    method = next;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset["method"] === next));
  }

  /** The sentence of a running load. A new percentage changes only the figure, so the sentence is announced once. */
  function say(saying: Saying, percent: number): void {
    if (saying !== "loading") {
      figure = null;
      status.textContent = saying === "stalled" ? "Still loading. A slow connection can take a while." : "Starting the language model.";
      return;
    }
    if (figure?.isConnected) {
      figure.textContent = `, ${percent}%`;
      return;
    }
    figure = make("span", undefined, `, ${percent}%`);
    figure.setAttribute("aria-hidden", "true");
    status.replaceChildren("Loading the language model", figure, ".");
  }

  /**
   * After a keyboard press the pressed button is gone, so focus goes to the row itself and stays
   * on the page. Space still scrolls from there. When the next control appears, focus moves on to
   * it, unless the visitor has read past the row or moved focus somewhere of their own.
   */
  function hold(keyboard: boolean): void {
    if (keyboard) row.focus({ preventScroll: true });
  }

  function follow(target: HTMLElement): void {
    if (document.activeElement !== row) return;
    const { top, bottom } = row.getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) target.focus({ preventScroll: true });
  }

  function failed(): void {
    engine = null;
    select("bm25");
    group.hidden = true;
    figure = null;
    status.textContent = "The language model did not load.";
    retry.hidden = false;
    follow(retry);
  }

  async function load(keyboard: boolean): Promise<void> {
    const id = ++attempt;
    const current = () => id === attempt;
    loadButton.hidden = true;
    retry.hidden = true;
    hold(keyboard);
    if (typeof WebAssembly !== "object") {
      status.textContent = "This browser cannot run the language model. Keyword search still works.";
      return;
    }

    let percent = 0;
    let stalled: ReturnType<typeof setTimeout> | undefined;
    const watch = (): void => {
      clearTimeout(stalled);
      stalled = setTimeout(() => {
        if (current()) say("stalled", percent);
      }, STALLED_MS);
    };
    say("loading", percent);
    watch();
    let loaded: Engine;
    try {
      const { loadEngine } = await import("./engine.ts");
      loaded = await loadEngine(source, vectorBytes, (share) => {
        if (!current()) return;
        if (share >= 1) {
          // Every byte is in. What is left is the start of the model, which the row names.
          clearTimeout(stalled);
          say("starting", percent);
          return;
        }
        // The share is honest as it comes. The figure still never steps back on screen.
        const next = Math.max(percent, Math.min(99, Math.floor(share * 100)));
        // Bytes that do not move the figure change nothing on screen, so they do not restart the
        // eight seconds either: on a slow line the figure can stand while bytes keep coming.
        if (next === percent) return;
        percent = next;
        say("loading", percent);
        watch();
      });
    } catch {
      clearTimeout(stalled);
      // The parts that did not fail are still downloading. Close this load, so nothing of it
      // writes over the sentence that says it failed.
      if (!current()) return;
      attempt++;
      failed();
      return;
    }
    clearTimeout(stalled);
    if (!current()) return;
    engine = loaded;
    figure = null;
    status.textContent = "";
    select("dense");
    group.hidden = false;
    const pressed = buttons.find((button) => button.dataset["method"] === "dense");
    if (pressed) follow(pressed);
    onChange();
  }

  /**
   * The fourth button tells the progress of its own download, where the visitor pressed, so the
   * other three keep working meanwhile. The figure is hidden from screen readers, which hear "Reread, loading".
   */
  function label(state: "rest" | "loading" | "stalled" | "starting" | "ready", percent = 0): void {
    if (state === "rest" || state === "ready") {
      reread.replaceChildren(state === "rest" ? rereadAtRest : "Reread");
      reread.removeAttribute("aria-disabled");
      return;
    }
    // Each word is no wider than "23 MB", so the four buttons keep one line at 360 px. Every byte is in at "100%"; the model is starting.
    const shown = make("span", undefined, state === "loading" ? `, ${percent}%` : state === "stalled" ? ", slow" : ", 100%");
    shown.setAttribute("aria-hidden", "true");
    const heard = make("span", "visually-hidden", state === "starting" ? ", starting" : ", loading");
    reread.replaceChildren("Reread", shown, heard);
    reread.setAttribute("aria-disabled", "true");
  }

  async function loadReread(): Promise<void> {
    const id = ++rereadAttempt;
    const current = () => id === rereadAttempt;
    rereading = true;
    let percent = 0;
    let stalled: ReturnType<typeof setTimeout> | undefined;
    const watch = (): void => {
      clearTimeout(stalled);
      stalled = setTimeout(() => {
        if (current()) label("stalled");
      }, STALLED_MS);
    };
    label("loading", percent);
    watch();
    let loaded: Score;
    try {
      const chunk = await import("./reranker.ts");
      rerankRanks = chunk.rerankRanks;
      loaded = await chunk.loadReranker(results.rerankQ8.model, (share) => {
        if (!current()) return;
        if (share >= 1) {
          clearTimeout(stalled);
          label("starting");
          return;
        }
        const next = Math.max(percent, Math.min(99, Math.floor(share * 100)));
        if (next === percent) return;
        percent = next;
        label("loading", percent);
        watch();
      });
    } catch {
      clearTimeout(stalled);
      if (!current()) return;
      rereadAttempt++;
      rereading = false;
      label("rest");
      onNotice(REREAD_FAILED);
      return;
    }
    clearTimeout(stalled);
    if (!current()) return;
    rereading = false;
    reranker = loaded;
    label("ready");
    select("rerank");
    onChange();
  }

  // A click with detail 0 came from the keyboard. Only then does focus follow the action.
  loadButton.addEventListener("click", (event) => void load(event.detail === 0));
  retry.addEventListener("click", (event) => void load(event.detail === 0));
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const next = button.dataset["method"];
      if (!isMethod(next) || next === method) return;
      if (next === "rerank" && !reranker) {
        // The press loads the second model. It is selected once it is in; a press during the load does nothing.
        if (!rereading) void loadReread();
        return;
      }
      select(next);
      onChange();
    });
  }

  return {
    method: () => method,
    engine: () => engine,
    reranker: () => reranker,
    rerankRanks: () => rerankRanks,
    failReread: () => {
      reranker = null;
      label("rest");
      if (method === "rerank") select("hybrid");
      onNotice(REREAD_FAILED);
    },
    fail: () => {
      attempt++;
      failed();
    },
  };
}
