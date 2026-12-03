export function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`the page has no #${id}`);
  return node as T;
}

export function make<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Marks text that is quoted from the data or typed by the visitor. It is shown as it is,
 * and copy checks leave it alone: the page's own words never carry this mark.
 */
export function quoted<T extends HTMLElement>(node: T): T {
  node.dataset["quoted"] = "";
  return node;
}

export const int = new Intl.NumberFormat("en");

/** A duration for a sentence: "under 1 ms" or "12 ms". */
export function elapsed(ms: number): string {
  return ms < 1 ? "under 1 ms" : `${Math.round(ms)} ms`;
}
