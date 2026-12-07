import { DenseIndex } from "../core/dense.ts";
import { unpack } from "../core/pack.ts";
import type { Results } from "../results.ts";
import { loadPassageVectors } from "./data.ts";
import { byId, make } from "./dom.ts";
import type { Embed, EmbedderSource, Report } from "./embedder.ts";

export type MethodId = "bm25" | "dense" | "hybrid";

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
  /** The model stopped working after it had loaded: back to keywords, with the error line and its button. */
  fail(): void;
}

/** How long a download may report nothing before the row says the connection is slow. */
const STALLED_MS = 8000;

const isMethod = (value: string | undefined): value is MethodId => value === "bm25" || value === "dense" || value === "hybrid";

/**
 * The row between the search box and the status line: first the button that loads the
 * language model, then the progress of that load, then the switch between the three methods.
 * Nothing is fetched before the button is pressed. `onChange` runs when the method in use changes.
 */
export function mountMeaning(results: Results, onChange: () => void): Meaning {
  const loadButton = byId<HTMLButtonElement>("meaning-load");
  const row = byId<HTMLDivElement>("meaning-row");
  const status = byId<HTMLParagraphElement>("meaning-status");
  const retry = byId<HTMLButtonElement>("meaning-retry");
  const group = byId<HTMLDivElement>("methods");
  const buttons = [...group.querySelectorAll<HTMLButtonElement>("button[data-method]")];

  const model = results.methods.find((m) => m.id === "dense")?.model;
  if (!model) throw new Error("results.json has no dense method with a model");
  if (results.mixed.questions.dtype !== "q8") throw new Error(`the page can load the q8 build, results.json names ${results.mixed.questions.dtype}`);
  const source: EmbedderSource = { model: model.id, revision: model.revision, dtype: "q8", dims: model.dims, bytes: results.mixed.questions.bytes };
  const vectorBytes = results.packed.bytes;

  let method: MethodId = "bm25";
  let engine: Engine | null = null;
  /** Counts the loads. A load that was given up keeps running, and must not write to the row. */
  let attempt = 0;

  function select(next: MethodId): void {
    method = next;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset["method"] === next));
  }

  /** The sentence of the row. Only the words are announced: the percentage changes too often to be read out. */
  function say(sentence: string, percent?: number): void {
    if (percent === undefined) {
      status.textContent = sentence;
      return;
    }
    const figure = make("span", undefined, `, ${percent}%`);
    figure.setAttribute("aria-hidden", "true");
    status.replaceChildren(sentence, figure, ".");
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
    say("The language model did not load.");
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
      say("This browser cannot run the language model. Keyword search still works.");
      return;
    }

    // One percentage over everything the press downloads, so no part of the load is silent.
    const loaded = new Map<string, number>();
    const totals = new Map<string, number>([["vectors", vectorBytes]]);
    let shown = -1;
    let stalled: ReturnType<typeof setTimeout> | undefined;
    const waited = (): void => {
      if (current()) say("Still loading. A slow connection can take a while.");
    };
    const sum = (map: Map<string, number>): number => [...map.values()].reduce((a, b) => a + b, 0);
    const report: Report = (part, bytes, total) => {
      if (!current()) return;
      loaded.set(part, bytes);
      totals.set(part, total);
      const percent = Math.min(99, Math.floor((sum(loaded) / sum(totals)) * 100));
      if (percent === shown) return;
      shown = percent;
      say("Loading the language model", percent);
      clearTimeout(stalled);
      stalled = setTimeout(waited, STALLED_MS);
    };

    report("runtime", 0, 0);
    try {
      const vectors = loadPassageVectors(vectorBytes, (bytes) => report("vectors", bytes, vectorBytes));
      const embedder = import("./embedder.ts").then(({ loadEmbedder }) => loadEmbedder(source, report));
      const [embed, packed] = await Promise.all([embedder, vectors]);
      if (!current()) return;
      clearTimeout(stalled);
      say("Starting the language model.");
      engine = { embed, index: new DenseIndex(unpack(packed, source.dims), source.dims) };
    } catch {
      clearTimeout(stalled);
      // The parts that did not fail are still downloading. Close this load, so nothing of it
      // writes over the sentence that says it failed.
      if (!current()) return;
      attempt++;
      failed();
      return;
    }
    say("");
    select("dense");
    group.hidden = false;
    const pressed = buttons.find((button) => button.dataset["method"] === "dense");
    if (pressed) follow(pressed);
    onChange();
  }

  // A click with detail 0 came from the keyboard. Only then does focus follow the action.
  loadButton.addEventListener("click", (event) => void load(event.detail === 0));
  retry.addEventListener("click", (event) => void load(event.detail === 0));
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const next = button.dataset["method"];
      if (!isMethod(next) || next === method) return;
      select(next);
      onChange();
    });
  }

  return {
    method: () => method,
    engine: () => engine,
    fail: () => {
      attempt++;
      failed();
    },
  };
}
