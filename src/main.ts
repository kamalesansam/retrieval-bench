import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./styles/tokens.css";
import "./styles/app.css";

import results from "../results/results.json";
import { Bm25Index, type Hit } from "./core/bm25.ts";
import type { Corpus, Question } from "./core/corpus.ts";
import { tokenize } from "./core/tokenize.ts";
import type { Results } from "./results.ts";
import { recallChart } from "./ui/chart.ts";
import { highlight } from "./ui/highlight.ts";

const data = results as Results;
const base = import.meta.env.BASE_URL;
const TOP_K = 10;
const SLOW_MS = 4000;
const fmt = new Intl.NumberFormat("en");

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>("search");
const input = $<HTMLInputElement>("q");
const status = $<HTMLOutputElement>("status");
const list = $<HTMLOListElement>("results");
const sampleBtn = $<HTMLButtonElement>("sample");
const sampleHint = $<HTMLSpanElement>("sample-hint");

let corpus: Corpus | null = null;
let index: Bm25Index | null = null;
let questions: Question[] | null = null;
let questionByText = new Map<string, Question>();
let active: Question | null = null;

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

function setStatus(...parts: Array<string | Node>) {
  status.replaceChildren(...parts);
}

function showSkeleton() {
  list.replaceChildren(
    ...[0, 1, 2].map(() => {
      const li = document.createElement("li");
      li.className = "skeleton";
      li.setAttribute("aria-hidden", "true");
      return li;
    }),
  );
}

function retryButton(label: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn";
  btn.textContent = label;
  btn.addEventListener("click", onClick, { once: true });
  return btn;
}

async function loadCorpus() {
  showSkeleton();
  setStatus("Loading the passages, about 590 KB.");
  const slow = setTimeout(() => setStatus("Still loading the passages. A slow connection can take a while."), SLOW_MS);
  try {
    corpus = await fetchJson<Corpus>("data/corpus.json");
    const started = performance.now();
    index = new Bm25Index(corpus.passages.map(([, text]) => text));
    const ms = Math.round(performance.now() - started);
    list.replaceChildren();
    setStatus(`Indexed ${fmt.format(corpus.passages.length)} passages in ${ms} ms. Type a question to search.`);
    if (input.value.trim()) runSearch();
  } catch {
    list.replaceChildren();
    setStatus("The passages did not load. Check your connection. ", retryButton("Try again", loadCorpus));
  } finally {
    clearTimeout(slow);
  }
}

function renderHits(hits: Hit[], query: string, relevant: ReadonlySet<number>) {
  if (!corpus) return;
  const items = hits.map((hit, i) => {
    const [titleIdx, text] = corpus!.passages[hit.doc]!;
    const li = document.createElement("li");
    li.className = relevant.has(hit.doc) ? "hit relevant" : "hit";
    const head = document.createElement("div");
    head.className = "hit-head";
    const rank = document.createElement("span");
    rank.className = "rank num";
    rank.textContent = String(i + 1);
    const title = document.createElement("span");
    title.className = "hit-title";
    title.textContent = corpus!.titles[titleIdx] ?? "";
    const score = document.createElement("span");
    score.className = "score num";
    score.textContent = `score ${hit.score.toFixed(2)}`;
    head.append(rank, title, score);
    li.append(head);
    if (relevant.has(hit.doc)) {
      const tag = document.createElement("p");
      tag.className = "relevant-label";
      tag.textContent = "Source paragraph of this question";
      li.append(tag);
    }
    const body = document.createElement("p");
    body.className = "hit-text";
    body.append(highlight(text, query));
    li.append(body);
    return li;
  });
  list.replaceChildren(...items);
}

function runSearch() {
  const query = input.value.trim();
  if (!index || !corpus) return;
  if (!query) {
    list.replaceChildren();
    setStatus("Type a question to search.");
    return;
  }
  if (tokenize(query).length === 0) {
    list.replaceChildren();
    setStatus("Every word in that query is a stopword, so BM25 has nothing to match. Add a content word.");
    return;
  }
  const started = performance.now();
  const hits = index.search(query, TOP_K);
  const ms = performance.now() - started;
  if (hits.length === 0) {
    list.replaceChildren();
    setStatus("No passage shares a word with this query. Try different wording.");
    return;
  }
  const q = active && active[1] === query ? active : (questionByText.get(query) ?? null);
  const relevant = new Set(q?.[2] ?? []);
  renderHits(hits, query, relevant);
  const timing = `Top ${hits.length} of ${fmt.format(corpus.passages.length)} passages in ${ms < 1 ? "under 1" : Math.round(ms)} ms.`;
  if (!q) {
    setStatus(timing);
    return;
  }
  const rank = hits.findIndex((h) => relevant.has(h.doc)) + 1;
  setStatus(
    `${timing} This is dev question ${q[0]}. `,
    rank > 0 ? `Its source paragraph is ranked ${rank}.` : `Its source paragraph is not in the top ${TOP_K}, a miss for BM25.`,
  );
}

async function sampleQuestion() {
  if (!questions) {
    sampleBtn.disabled = true;
    sampleHint.textContent = "Loading the questions";
    try {
      questions = await fetchJson<Question[]>("data/questions.json");
      questionByText = new Map(questions.map((q) => [q[1], q]));
      sampleHint.textContent = `${fmt.format(questions.length)} questions loaded`;
    } catch {
      sampleHint.textContent = "The questions did not load. Press the button to try again.";
      return;
    } finally {
      sampleBtn.disabled = false;
    }
  }
  active = questions[Math.floor(Math.random() * questions.length)] ?? null;
  if (!active) return;
  input.value = active[1];
  runSearch();
}

function renderScores() {
  const head = document.querySelector<HTMLTableSectionElement>("#scores thead")!;
  const body = document.querySelector<HTMLTableSectionElement>("#scores tbody")!;
  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.scope = "col";
  corner.textContent = "Metric";
  headRow.append(corner);
  for (const m of data.methods) {
    const th = document.createElement("th");
    th.scope = "col";
    const params = Object.entries(m.params).map(([k, v]) => `${k} ${v}`).join(", ");
    th.textContent = params ? `${m.label} (${params})` : m.label;
    headRow.append(th);
  }
  head.replaceChildren(headRow);
  const rows: Array<[string, (s: Results["methods"][number]["metrics"]) => number | undefined]> = [
    ["Recall@1", (s) => s.recall["1"]],
    ["Recall@5", (s) => s.recall["5"]],
    ["Recall@10", (s) => s.recall["10"]],
    ["Recall@20", (s) => s.recall["20"]],
    ["MRR@10", (s) => s.mrr10],
    ["nDCG@10", (s) => s.ndcg10],
  ];
  body.replaceChildren(
    ...rows.map(([label, pick]) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = label;
      tr.append(th);
      for (const m of data.methods) {
        const td = document.createElement("td");
        td.className = "num";
        td.textContent = (pick(m.metrics) ?? 0).toFixed(3);
        tr.append(td);
      }
      return tr;
    }),
  );
  const d = data.dataset;
  const source = document.createElement("a");
  source.href = `https://github.com/kamalesansam/retrieval-bench/blob/${data.commit}/results/results.json`;
  source.textContent = "results.json";
  $("scores-note").replaceChildren(
    `All ${fmt.format(d.questions)} dev questions against all ${fmt.format(d.passages)} passages. From `,
    source,
    `, written by the eval at commit ${data.commit} on ${data.generatedAt}.`,
  );
  const first = data.methods[0];
  if (first) {
    const box = $("chart");
    let drawn = 0;
    const draw = () => {
      const width = Math.floor(box.clientWidth);
      if (width === drawn || width === 0) return;
      drawn = width;
      box.replaceChildren(recallChart(first.metrics.curve, first.label, width));
    };
    new ResizeObserver(draw).observe(box);
    draw();
  }
  $("how-data").textContent =
    `Each of the ${fmt.format(d.passages)} paragraphs in the ${d.articles} Wikipedia articles of SQuAD v1.1 dev is a passage. ` +
    `Each of its ${fmt.format(d.questions)} questions is a query, and the paragraph it was written from is the one relevant passage.`;
  $("how-index").textContent =
    `The BM25 index is written from scratch in TypeScript. Text is lowercased, accents are folded, it is split on anything ` +
    `that is not a letter or digit, and Lucene's 33 English stopwords are dropped. That leaves ${fmt.format(d.vocabulary)} distinct terms ` +
    `and ${d.avgPassageTokens} tokens per passage on average. Scoring uses k1 ${first?.params["k1"]} and b ${first?.params["b"]}, ` +
    `the Anserini defaults, not yet tuned for this data.`;
}

let timer: ReturnType<typeof setTimeout> | undefined;
input.addEventListener("input", () => {
  active = null;
  clearTimeout(timer);
  timer = setTimeout(runSearch, 150);
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearTimeout(timer);
  runSearch();
});
sampleBtn.addEventListener("click", sampleQuestion);

renderScores();
loadCorpus();
