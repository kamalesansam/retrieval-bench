import { describe, expect, it } from "vitest";
import type { Summary } from "../src/core/metrics.ts";
import { countedDrift, drift, EXACT, MIXED_TOLERANCE, within } from "../src/core/reproduce.ts";

const summary = (r1: number, curve: number[] = [r1, 0.9]): Summary => ({
  queries: 4,
  recall: { "1": r1, "10": 0.9 },
  mrr10: 0.8,
  ndcg10: 0.85,
  curve,
});

describe("drift", () => {
  it("is zero for the same run", () => {
    const run = { metrics: summary(0.75), ranks: "1120" };
    expect(drift(run, run)).toEqual({ metric: 0, ranks: 0 });
  });

  it("reports the largest metric difference, wherever it is", () => {
    const a = { metrics: summary(0.75, [0.75, 0.9]), ranks: "1120" };
    const b = { metrics: summary(0.751, [0.75, 0.897]), ranks: "1120" };
    expect(drift(a, b).metric).toBeCloseTo(0.003);
  });

  it("reports the share of questions whose rank changed", () => {
    const a = { metrics: summary(0.75), ranks: "1120" };
    const b = { metrics: summary(0.75), ranks: "1210" };
    expect(drift(a, b).ranks).toBe(0.5);
  });

  it("refuses runs over different questions", () => {
    const a = { metrics: summary(0.75), ranks: "1120" };
    expect(() => drift(a, { metrics: summary(0.75), ranks: "112" })).toThrow(/same questions/);
    expect(() => drift(a, { metrics: { ...summary(0.75), queries: 5 }, ranks: "1120" })).toThrow(/same questions/);
  });
});

describe("within", () => {
  it("lets nothing through an exact check", () => {
    expect(within({ metric: 0, ranks: 0 }, EXACT)).toBe(true);
    expect(within({ metric: 0.0001, ranks: 0 }, EXACT)).toBe(false);
    expect(within({ metric: 0, ranks: 0.0001 }, EXACT)).toBe(false);
  });

  it("accepts a difference at the tolerance and rejects one past it", () => {
    const tolerance = { metric: 0.002, ranks: 0.01 };
    expect(within({ metric: 0.0001 + 0.0019, ranks: 0.01 }, tolerance)).toBe(true);
    expect(within({ metric: 0.0021, ranks: 0 }, tolerance)).toBe(false);
    expect(within({ metric: 0, ranks: 0.011 }, tolerance)).toBe(false);
  });
});

describe("countedDrift", () => {
  const run = (r1: number, heldR1: number, moved: number) => ({ metrics: summary(r1), heldOut: summary(heldR1), moved });

  it("is zero for the same run", () => {
    expect(countedDrift(run(0.75, 0.7, 2), run(0.75, 0.7, 2))).toEqual({ metric: 0, ranks: 0 });
  });

  it("takes the larger metric difference of the two parts", () => {
    expect(countedDrift(run(0.75, 0.7, 2), run(0.751, 0.704, 2)).metric).toBeCloseTo(0.004);
  });

  it("turns the difference between the two counts into a share of the questions", () => {
    expect(countedDrift(run(0.75, 0.7, 3), run(0.75, 0.7, 1)).ranks).toBe(0.5);
  });

  it("is held to a looser limit than a full-precision run, and still to a limit", () => {
    expect(within({ metric: MIXED_TOLERANCE.metric, ranks: MIXED_TOLERANCE.ranks }, MIXED_TOLERANCE)).toBe(true);
    expect(within({ metric: MIXED_TOLERANCE.metric + 0.001, ranks: 0 }, MIXED_TOLERANCE)).toBe(false);
  });
});
