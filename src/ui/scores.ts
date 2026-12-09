import type { Summary } from "../core/metrics.ts";
import { methodSettings, type Results } from "../results.ts";
import { lineSample, recallChart } from "./chart.ts";
import { byId, make } from "./dom.ts";

const ROWS: Array<[string, (metrics: Summary) => number | undefined]> = [
  ["Recall@1", (m) => m.recall["1"]],
  ["Recall@5", (m) => m.recall["5"]],
  ["Recall@10", (m) => m.recall["10"]],
  ["Recall@20", (m) => m.recall["20"]],
  ["MRR@10", (m) => m.mrr10],
  ["nDCG@10", (m) => m.ndcg10],
];

interface Column {
  label: string;
  settings: string[];
  metrics: Summary;
}

/** The three methods, then Hybrid's top 20 read again by the cross-encoder. */
function columns(results: Results): Column[] {
  const { rerank } = results;
  const methods = results.methods.map((method) => ({ label: method.label, settings: methodSettings(method), metrics: method.metrics }));
  // The reranker's name is long, and the paragraph under the table gives it; the column names what it reorders.
  return [...methods, { label: "Reranked", settings: [`top ${rerank.depth}`], metrics: rerank.metrics }];
}

/**
 * One setting, kept whole. A model's name ("all-MiniLM-L6-v2") may break after its hyphens when its
 * column has no room, but its last two parts ("L6-v2") stay together, so a version never stands alone.
 */
function settingSpan(text: string): HTMLSpanElement {
  const parts = text.split("-");
  if (parts.length < 3) return make("span", undefined, text);
  const pieces = [...parts.slice(0, -2).map((part) => `${part}-`), parts.slice(-2).join("-")];
  const name = make("span", "name");
  pieces.forEach((piece, i) => {
    if (i > 0) name.append(make("wbr"));
    name.append(make("span", undefined, piece));
  });
  return name;
}

/** The full metrics table and the recall curve, drawn the first time their disclosure opens. */
export function mountScores(results: Results): void {
  const all = columns(results);
  const details = byId<HTMLDetailsElement>("metrics");
  const table = byId<HTMLTableElement>("scores");
  const box = byId<HTMLDivElement>("chart");
  let drawn = false;

  function fillTable(): void {
    const head = make("tr");
    const corner = make("th", undefined, "Metric");
    corner.scope = "col";
    head.append(corner);
    for (const column of all) {
      // The name on one line and the settings under it, each setting kept whole, so a narrow column breaks between them.
      const th = make("th", undefined, column.label);
      th.scope = "col";
      const { settings } = column;
      if (settings.length) {
        const line = make("span", "settings");
        settings.forEach((setting, i) => line.append(settingSpan(i < settings.length - 1 ? `${setting},` : setting), " "));
        th.append(" ", line);
      }
      head.append(th);
    }
    table.tHead?.replaceChildren(head);
    table.tBodies[0]?.replaceChildren(
      ...ROWS.map(([label, pick]) => {
        const tr = make("tr");
        const th = make("th", undefined, label);
        th.scope = "row";
        tr.append(th);
        for (const column of all) tr.append(make("td", "num", (pick(column.metrics) ?? 0).toFixed(3)));
        return tr;
      }),
    );
  }

  function watchChart(): void {
    const series = all.map(({ label, metrics }) => ({ label, curve: metrics.curve }));
    if (series.length === 0) return;
    byId<HTMLUListElement>("chart-legend").replaceChildren(
      ...series.map(({ label }, i) => {
        const item = make("li");
        item.append(lineSample(i), label);
        return item;
      }),
    );
    let width = 0;
    const draw = () => {
      const next = Math.floor(box.clientWidth);
      if (next === 0 || next === width) return;
      width = next;
      box.replaceChildren(recallChart(series, width));
    };
    new ResizeObserver(draw).observe(box);
    draw();
  }

  details.addEventListener("toggle", () => {
    if (!details.open || drawn) return;
    drawn = true;
    fillTable();
    watchChart();
  });
}
