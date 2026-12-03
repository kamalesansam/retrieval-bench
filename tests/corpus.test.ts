import { describe, expect, it } from "vitest";
import { fromSquad } from "../src/core/corpus.ts";

describe("fromSquad", () => {
  const raw = {
    version: "1.1",
    data: [
      {
        title: "Super_Bowl_50",
        paragraphs: [
          { context: "Para A", qas: [{ id: "q1", question: " Who won? " }] },
          { context: "Para B", qas: [{ id: "q2", question: "Where?" }, { id: "q3", question: "When?" }] },
        ],
      },
      { title: "Normans", paragraphs: [{ context: "Para A", qas: [{ id: "q4", question: "Who?" }] }] },
    ],
  };

  it("makes one passage per paragraph and cleans titles", () => {
    const { corpus } = fromSquad(raw);
    expect(corpus.titles).toEqual(["Super Bowl 50", "Normans"]);
    expect(corpus.passages).toEqual([
      [0, "Para A"],
      [0, "Para B"],
      [1, "Para A"],
    ]);
  });

  it("marks every identical paragraph as relevant", () => {
    const { questions } = fromSquad(raw);
    expect(questions).toEqual([
      ["q1", "Who won?", [0, 2]],
      ["q2", "Where?", [1]],
      ["q3", "When?", [1]],
      ["q4", "Who?", [0, 2]],
    ]);
  });

  it("rejects files that are not SQuAD", () => {
    expect(() => fromSquad({ nope: true })).toThrow(/not a SQuAD file/);
  });
});
