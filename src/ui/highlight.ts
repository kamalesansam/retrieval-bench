import { tokenize } from "../core/tokenize.ts";

const WORD = /([\p{L}\p{N}\p{M}]+)/u;

/** Builds a text fragment with every word that matches a query term wrapped in <mark>. */
export function highlight(text: string, query: string): DocumentFragment {
  const terms = new Set(tokenize(query));
  const frag = document.createDocumentFragment();
  let plain = "";
  for (const part of text.split(WORD)) {
    const [token] = tokenize(part);
    if (token !== undefined && WORD.test(part) && terms.has(token)) {
      if (plain) frag.append(plain);
      plain = "";
      const mark = document.createElement("mark");
      mark.textContent = part;
      frag.append(mark);
    } else {
      plain += part;
    }
  }
  if (plain) frag.append(plain);
  return frag;
}
