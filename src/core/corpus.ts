/** The compact corpus format shared by the build script, the eval and the demo. */

export interface Corpus {
  /** Article titles; passages point into this list. */
  titles: string[];
  /** [title index, paragraph text] per passage. Passage id is the array index. */
  passages: Array<[number, string]>;
}

/** [SQuAD question id, question text, relevant passage ids]. */
export type Question = [string, string, number[]];

interface SquadFile {
  version: string;
  data: Array<{
    title: string;
    paragraphs: Array<{ context: string; qas: Array<{ id: string; question: string }> }>;
  }>;
}

/**
 * Turns a SQuAD v1.1 file into passages and questions. Each paragraph is one passage.
 * A question's relevant passages are every passage whose text equals its source paragraph,
 * so exact duplicates (if a release ever has them) are not counted as misses.
 */
export function fromSquad(raw: unknown): { corpus: Corpus; questions: Question[] } {
  const file = raw as SquadFile;
  if (!file || !Array.isArray(file.data)) throw new Error("not a SQuAD file: missing data array");
  const titles: string[] = [];
  const passages: Array<[number, string]> = [];
  const idsByText = new Map<string, number[]>();
  const pending: Array<[string, string, string]> = [];

  file.data.forEach((article, t) => {
    titles.push(article.title.replace(/_/g, " "));
    for (const para of article.paragraphs) {
      const id = passages.length;
      passages.push([t, para.context]);
      const same = idsByText.get(para.context);
      if (same) same.push(id);
      else idsByText.set(para.context, [id]);
      for (const qa of para.qas) pending.push([qa.id, qa.question.trim(), para.context]);
    }
  });

  const questions: Question[] = pending.map(([id, q, context]) => [id, q, idsByText.get(context) ?? []]);
  return { corpus: { titles, passages }, questions };
}
