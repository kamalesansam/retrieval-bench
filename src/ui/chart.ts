const NS = "http://www.w3.org/2000/svg";

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number>, text?: string) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

export interface Series {
  label: string;
  /** recall@k for k = 1..curve.length. */
  curve: readonly number[];
}

/** One class per line, in the order of the series: solid, dashed, dotted, dash and dot. */
const STROKES = ["line", "line line-dash", "line line-dot", "line line-dashdot"];

const stroke = (i: number): string => STROKES[i % STROKES.length]!;

/** A short piece of line `i`, to sit beside its name in the legend under the chart. */
export function lineSample(i: number): SVGSVGElement {
  const svg = el("svg", { viewBox: "0 0 32 12", width: 32, height: 12, class: "sample", "aria-hidden": "true" });
  svg.append(el("path", { d: "M1,6 L31,6", class: stroke(i) }));
  return svg;
}

/**
 * Line chart of recall@k, one line per method, drawn at the given pixel width so text keeps
 * its real size on a phone. The y axis starts at the nearest tenth below the lowest value so
 * the shapes are readable; ticks are labelled. Line style tells the methods apart, never a
 * colour: solid, dashed, dotted, dash and dot, named in the legend under the chart. Four curves run too
 * close on a phone for a name on each line.
 * The exact values are in the table above the chart and in the description for screen readers.
 */
export function recallChart(series: readonly Series[], width: number): SVGSVGElement {
  const points = Math.max(...series.map((s) => s.curve.length));
  const w = Math.max(280, Math.round(width));
  const h = Math.round(Math.min(320, Math.max(240, w * 0.5)));
  const m = { top: 16, right: 28, bottom: 52, left: 52 };
  const lo = Math.max(0, Math.floor(Math.min(...series.flatMap((s) => s.curve)) * 10) / 10);
  const x = (k: number) => m.left + ((k - 1) / (points - 1)) * (w - m.left - m.right);
  const y = (v: number) => m.top + (1 - (v - lo) / (1 - lo)) * (h - m.top - m.bottom);
  const names = series.map((s) => s.label);
  const title = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "");

  const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: "img", "aria-labelledby": "chart-title chart-desc" });
  svg.append(el("title", { id: "chart-title" }, `Recall@k for ${title}`));
  svg.append(
    el("desc", { id: "chart-desc" }, series.map((s) => `${s.label}: ${s.curve.map((v, i) => `k ${i + 1}: ${v.toFixed(3)}`).join(", ")}`).join(". ")),
  );

  for (let t = lo; t <= 1.0001; t += 0.1) {
    svg.append(el("line", { x1: m.left, x2: w - m.right, y1: y(t), y2: y(t), class: "grid" }));
    svg.append(el("text", { x: m.left - 10, y: y(t) + 4, class: "tick", "text-anchor": "end" }, t.toFixed(1)));
  }
  for (const k of [1, 5, 10, 15, 20].filter((k) => k <= points)) {
    svg.append(el("text", { x: x(k), y: h - m.bottom + 22, class: "tick", "text-anchor": "middle" }, String(k)));
  }
  svg.append(el("text", { x: (m.left + w - m.right) / 2, y: h - 6, class: "axis", "text-anchor": "middle" }, "k (paragraphs read)"));
  svg.append(
    el("text", { x: 14, y: (m.top + h - m.bottom) / 2, class: "axis", "text-anchor": "middle", transform: `rotate(-90 14 ${(m.top + h - m.bottom) / 2})` }, "recall"),
  );

  series.forEach(({ curve }, i) => {
    const d = curve.map((v, j) => `${j === 0 ? "M" : "L"}${x(j + 1).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    svg.append(el("path", { d, class: stroke(i) }));
    for (const k of [1, 5, 10, 20].filter((k) => k <= curve.length)) {
      svg.append(el("circle", { cx: x(k), cy: y(curve[k - 1]!), r: 4, class: "dot" }));
    }
  });
  return svg;
}
