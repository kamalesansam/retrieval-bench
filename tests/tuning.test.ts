import { describe, expect, it } from "vitest";
import { pickBest } from "../src/core/tuning.ts";

describe("pickBest", () => {
  it("takes the highest score", () => {
    expect(pickBest([{ setting: "a", score: 0.1 }, { setting: "b", score: 0.3 }, { setting: "c", score: 0.2 }]).setting).toBe("b");
  });

  it("gives a tie to the candidate listed first", () => {
    expect(pickBest([{ setting: "a", score: 0.3 }, { setting: "b", score: 0.3 }]).setting).toBe("a");
  });

  it("refuses an empty grid", () => {
    expect(() => pickBest([])).toThrow(/nothing to choose/);
  });
});
