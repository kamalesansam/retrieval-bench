const NS = "http://www.w3.org/2000/svg";

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number>, text?: string) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Line chart of recall@k for k = 1..curve.length, drawn at the given pixel width so text
 * keeps its real size on a phone. The y axis starts at the nearest tenth below the lowest
 * value so the shape is readable; ticks are labelled.
 */
export function recallChart(curve: readonly number[], label: string, width: number): SVGSVGElement {
  const w = Math.max(280, Math.round(width));
  const h = Math.round(Math.min(320, Math.max(240, w * 0.5)));
  const m = { top: 16, right: 28, bottom: 52, left: 52 };
  const lo = Math.max(0, Math.floor(Math.min(...curve) * 10) / 10);
  const x = (k: number) => m.left + ((k - 1) / (curve.length - 1)) * (w - m.left - m.right);
  const y = (v: number) => m.top + (1 - (v - lo) / (1 - lo)) * (h - m.top - m.bottom);

  const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: "img", "aria-labelledby": "chart-title chart-desc" });
  svg.append(el("title", { id: "chart-title" }, `Recall@k for ${label}`));
  svg.append(
    el("desc", { id: "chart-desc" }, curve.map((v, i) => `k ${i + 1}: ${v.toFixed(3)}`).join(", ")),
  );

  for (let t = lo; t <= 1.0001; t += 0.1) {
    svg.append(el("line", { x1: m.left, x2: w - m.right, y1: y(t), y2: y(t), class: "grid" }));
    svg.append(el("text", { x: m.left - 10, y: y(t) + 4, class: "tick", "text-anchor": "end" }, t.toFixed(1)));
  }
  for (const k of [1, 5, 10, 15, 20].filter((k) => k <= curve.length)) {
    svg.append(el("text", { x: x(k), y: h - m.bottom + 22, class: "tick", "text-anchor": "middle" }, String(k)));
  }
  svg.append(el("text", { x: (m.left + w - m.right) / 2, y: h - 6, class: "axis", "text-anchor": "middle" }, "k (paragraphs read)"));
  svg.append(
    el("text", { x: 14, y: (m.top + h - m.bottom) / 2, class: "axis", "text-anchor": "middle", transform: `rotate(-90 14 ${(m.top + h - m.bottom) / 2})` }, "recall"),
  );

  const d = curve.map((v, i) => `${i === 0 ? "M" : "L"}${x(i + 1).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  svg.append(el("path", { d, class: "line" }));
  for (const k of [1, 5, 10, 20].filter((k) => k <= curve.length)) {
    const v = curve[k - 1]!;
    svg.append(el("circle", { cx: x(k), cy: y(v), r: 4, class: "dot" }));
    // The curve rises to the right, so labels sit below and to the right of each point.
    const anchor = k === curve.length ? "end" : "start";
    svg.append(el("text", { x: x(k) + (anchor === "end" ? 0 : 8), y: y(v) + 20, class: "value", "text-anchor": anchor }, v.toFixed(3)));
  }
  return svg;
}
