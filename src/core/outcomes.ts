/**
 * Where each question's right passage landed, packed as one base-36 character per question:
 * "1" to "k" for ranks 1 to 20, "0" when it is not in the top 20.
 */

export const MAX_RANK = 20;

export function encodeRanks(ranks: readonly number[]): string {
  return ranks.map((rank) => (rank >= 1 && rank <= MAX_RANK ? rank.toString(36) : "0")).join("");
}

/** The rank of question `i`, or 0 when its passage is outside the top 20. */
export function decodeRank(code: string, i: number): number {
  const ch = code[i];
  return ch === undefined ? 0 : parseInt(ch, 36);
}

export type Outcome = "first" | "top" | "missed";

/** "first" for rank 1, "top" for ranks 2 to 10, "missed" for everything below. */
export function outcome(rank: number): Outcome {
  if (rank === 1) return "first";
  return rank >= 2 && rank <= 10 ? "top" : "missed";
}

export function countOutcomes(code: string): Record<Outcome, number> {
  const counts: Record<Outcome, number> = { first: 0, top: 0, missed: 0 };
  for (let i = 0; i < code.length; i++) counts[outcome(decodeRank(code, i))]++;
  return counts;
}

export interface TopTenOverlap {
  both: number;
  onlyA: number;
  onlyB: number;
  neither: number;
}

/**
 * Sets two methods side by side, question by question: who has the right passage in the
 * top ten. The two "only" counts are what a merged ranking could win back.
 */
export function compareTopTen(a: string, b: string): TopTenOverlap {
  if (a.length !== b.length) throw new Error("the two methods were not scored on the same questions");
  const counts: TopTenOverlap = { both: 0, onlyA: 0, onlyB: 0, neither: 0 };
  for (let i = 0; i < a.length; i++) {
    const hitA = outcome(decodeRank(a, i)) !== "missed";
    const hitB = outcome(decodeRank(b, i)) !== "missed";
    if (hitA && hitB) counts.both++;
    else if (hitA) counts.onlyA++;
    else if (hitB) counts.onlyB++;
    else counts.neither++;
  }
  return counts;
}

/** How many questions have their right passage on a different rank in the two runs. */
export function countMoved(a: string, b: string): number {
  if (a.length !== b.length) throw new Error("the two runs do not cover the same questions");
  let moved = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) moved++;
  return moved;
}
