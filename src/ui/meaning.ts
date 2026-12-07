import { DenseIndex } from "../core/dense.ts";
import { unpack } from "../core/pack.ts";
import type { Results } from "../results.ts";
import { loadPassageVectors } from "./data.ts";
import { byId, make } from "./dom.ts";
import type { Embed, EmbedderSource } from "./embedder.ts";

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

const isMethod = (value: string | undefined): value is MethodId => value === "bm25" || value === "dense" || value === "hybrid";

/**
 * The row between the search box and the status line: first the button that loads the
 * language model, then the progress of that load, then the switch between the three methods.
 * Nothing is fetched before the button is pressed. `onChange` runs when the method in use changes.
 */
export function mountMeaning(results: Results, onChange: () => void): Meaning {
  const loadButton = byId<HTMLButtonElement>("meaning-load");
  const status = byId<HTMLParagraphElement>("meaning-status");
  const retry = byId<HTMLButtonElement>("meaning-retry");
  const group = byId<HTMLDivElement>("methods");
  const buttons = [...group.querySelectorAll<HTMLButtonElement>("button[data-method]")];

  const model = results.methods.find((m) => m.id === "dense")?.model;
  if (!model) throw new Error("results.json has no dense method with a model");
  if (results.mixed.questions.dtype !== "q8") throw new Error(`the page can load the q8 build, results.json names ${results.mixed.questions.dtype}`);
  const source: EmbedderSource = { model: model.id, revision: model.revision, dtype: "q8", dims: model.dims };
  const expectedBytes = results.packed.bytes;

  let method: MethodId = "bm25";
  let engine: Engine | null = null;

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

  /** After a keyboard press the pressed button is gone, so focus goes to what took its place, unless the visitor has moved on. */
  function follow(keyboard: boolean, target: HTMLElement): void {
    const at = document.activeElement;
    if (keyboard && (!at || at === document.body)) target.focus({ preventScroll: true });
  }

  function failed(keyboard: boolean): void {
    engine = null;
    select("bm25");
    group.hidden = true;
    say("The language model did not load.");
    retry.hidden = false;
    follow(keyboard, retry);
  }

  async function load(keyboard: boolean): Promise<void> {
    loadButton.hidden = true;
    retry.hidden = true;
    if (typeof WebAssembly !== "object") {
      say("This browser cannot run the language model. Keyword search still works.");
      return;
    }
    say("Loading the language model", 0);
    try {
      const embedder = import("./embedder.ts").then(({ loadEmbedder }) =>
        loadEmbedder(source, (share) => {
          if (share >= 1) say("Starting the language model.");
          else say("Loading the language model", Math.floor(share * 100));
        }),
      );
      const [embed, packed] = await Promise.all([embedder, loadPassageVectors(expectedBytes)]);
      engine = { embed, index: new DenseIndex(unpack(packed, source.dims), source.dims) };
    } catch {
      failed(keyboard);
      return;
    }
    say("");
    select("dense");
    group.hidden = false;
    const pressed = buttons.find((button) => button.dataset["method"] === "dense");
    if (pressed) follow(keyboard, pressed);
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
    fail: () => failed(false),
  };
}
