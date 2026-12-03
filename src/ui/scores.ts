import type { Summary } from "../core/metrics.ts";
import type { Results } from "../results.ts";
import { recallChart } from "./chart.ts";
import { byId, make } from "./dom.ts";

const ROWS: Array<[string, (metrics: Summary) => number | undefined]> = [
  ["Recall@1", (m) => m.recall["1"]],
  ["Recall@5", (m) => m.recall["5"]],
  ["Recall@10", (m) => m.recall["10"]],
  ["Recall@20", (m) => m.recall["20"]],
  ["MRR@10", (m) => m.mrr10],
  ["nDCG@10", (m) => m.ndcg10],
];

/** The full metrics table and the recall curve, drawn the first time their disclosure opens. */
export function mountScores(results: Results): void {
  const details = byId<HTMLDetailsElement>("metrics");
  const table = byId<HTMLTableElement>("scores");
  const box = byId<HTMLDivElement>("chart");
  let drawn = false;

  function fillTable(): void {
    const head = make("tr");
    const corner = make("th", undefined, "Metric");
    corner.scope = "col";
    head.append(corner);
    for (const method of results.methods) {
      const params = Object.entries(method.params)
        .map(([name, value]) => `${name} ${value}`)
        .join(", ");
      const th = make("th", undefined, params ? `${method.label} (${params})` : method.label);
      th.scope = "col";
      head.append(th);
    }
    table.tHead?.replaceChildren(head);
    table.tBodies[0]?.replaceChildren(
      ...ROWS.map(([label, pick]) => {
        const tr = make("tr");
        const th = make("th", undefined, label);
        th.scope = "row";
        tr.append(th);
        for (const method of results.methods) tr.append(make("td", "num", (pick(method.metrics) ?? 0).toFixed(3)));
        return tr;
      }),
    );
  }

  function watchChart(): void {
    const first = results.methods[0];
    if (!first) return;
    let width = 0;
    const draw = () => {
      const next = Math.floor(box.clientWidth);
      if (next === 0 || next === width) return;
      width = next;
      box.replaceChildren(recallChart(first.metrics.curve, first.label, width));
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
