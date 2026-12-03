import { decodeRank, outcome } from "../core/outcomes.ts";
import type { Results } from "../results.ts";
import { loadQuestions } from "./data.ts";
import { byId, int, make, quoted } from "./dom.ts";
import { reducedMotion } from "./motion.ts";

/**
 * The proof: one cell per test question, in test-set order. A full square means the right
 * paragraph came back first, a small square means it was in the top ten, an empty cell means
 * it was not. Tapping a cell reads that question out under the field.
 *
 * The grid is as many whole cells as fit the width. The stylesheet computes the same grid
 * (see #field in app.css), so the space is already right when this draws into it.
 */
export function mountField(results: Results, runInSearch: (index: number) => Promise<boolean>): void {
  const canvas = byId<HTMLCanvasElement>("field");
  const readout = byId<HTMLParagraphElement>("field-readout");
  const actions = byId<HTMLDivElement>("field-actions");
  const run = byId<HTMLButtonElement>("field-run");
  const box = canvas.parentElement;
  const ranks = results.methods[0]?.ranks ?? "";
  const count = ranks.length;
  if (!box || count === 0) return;

  let cols = 0;
  let rows = 0;
  /** Device pixels per CSS pixel on the canvas. */
  let ratio = 1;
  /** Cell size in device pixels. Whole on common screens; edges are rounded per cell on the others. */
  let unit = 0;
  let laidOutFor = 0;
  let selected = -1;

  const edge = (cellIndex: number) => Math.round(cellIndex * unit);

  function mark(ctx: CanvasRenderingContext2D, i: number, gap: number): void {
    const kind = outcome(decodeRank(ranks, i));
    if (kind === "missed") return;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = edge(col);
    const y = edge(row);
    const full = edge(col + 1) - x - gap;
    if (kind === "first") {
      ctx.fillRect(x, y, full, full);
    } else {
      const small = Math.max(1, Math.round(full / 2));
      const inset = Math.floor((full - small) / 2);
      ctx.fillRect(x + inset, y + inset, small, small);
    }
  }

  function draw(): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const gap = Math.max(1, Math.round(unit / 4));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(canvas).color;
    for (let i = 0; i < count; i++) mark(ctx, i, gap);
    if (selected < 0) return;
    // The chosen cell: clear its neighbours, redraw it and put a one pixel ring around it.
    const x = edge(selected % cols);
    const y = edge(Math.floor(selected / cols));
    const full = edge((selected % cols) + 1) - x - gap;
    const line = Math.max(1, Math.round(ratio));
    ctx.clearRect(x - unit, y - unit, unit * 3 - gap, unit * 3 - gap);
    mark(ctx, selected, gap);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = line;
    ctx.strokeRect(x - gap - line / 2, y - gap - line / 2, full + gap * 2 + line, full + gap * 2 + line);
  }

  function layout(): void {
    const width = box?.getBoundingClientRect().width ?? 0;
    if (width === 0 || width === laidOutFor) return;
    laidOutFor = width;
    const cell = parseFloat(getComputedStyle(canvas).getPropertyValue("--cell")) || 4;
    ratio = Math.min(window.devicePixelRatio || 1, 3);
    unit = cell * ratio;
    cols = Math.max(1, Math.floor(width / cell + 0.001));
    rows = Math.ceil(count / cols);
    canvas.width = Math.round(cols * unit);
    canvas.height = Math.round(rows * unit);
    canvas.style.width = `${cols * cell}px`;
    canvas.style.height = `${rows * cell}px`;
    canvas.style.aspectRatio = "auto";
    draw();
  }

  async function select(i: number): Promise<void> {
    selected = i;
    draw();
    actions.hidden = true;
    readout.textContent = "Loading the questions.";
    let text: string;
    try {
      text = (await loadQuestions())[i]?.[1] ?? "";
    } catch {
      if (selected === i) readout.textContent = "The questions did not load. Check your connection and tap a mark again.";
      return;
    }
    if (selected !== i) return;
    const rank = decodeRank(ranks, i);
    const where = rank === 1 ? "came back first" : outcome(rank) === "top" ? `was ranked ${rank}` : "missed the top ten";
    readout.replaceChildren(`Question ${int.format(i + 1)}: `, quoted(make("strong", undefined, text)), ` The right paragraph ${where}.`);
    actions.hidden = false;
  }

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
    const col = clamp(Math.floor(((event.clientX - rect.left) / rect.width) * cols), cols - 1);
    const row = clamp(Math.floor(((event.clientY - rect.top) / rect.height) * rows), rows - 1);
    void select(Math.min(count - 1, row * cols + col));
  });

  run.addEventListener("click", async () => {
    if (selected < 0 || !(await runInSearch(selected))) return;
    byId("demo").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  });

  new ResizeObserver(layout).observe(box);
  layout();
}
