/** Where the data comes from and where the build writes it. */
export const SQUAD = {
  name: "SQuAD v1.1 dev",
  url: "https://rajpurkar.github.io/SQuAD-explorer/dataset/dev-v1.1.json",
  sha256: "95aa6a52d5d6a735563366753ca50492a658031da74f301ac5238b03966972c9",
  licence: "CC BY-SA 4.0",
} as const;

export const RAW_PATH = "data/raw/dev-v1.1.json";
export const CORPUS_PATH = "public/data/corpus.json";
export const QUESTIONS_PATH = "public/data/questions.json";
export const RESULTS_PATH = "results/results.json";
