/**
 * Embeds every passage and every question with the pinned model and writes the vectors
 * to data/vectors, where scripts/eval.ts scores them. The questions are embedded a second
 * time with the 8-bit build, the one a browser can load. Skips the work when the files on
 * disk were already made from the same texts and the same model.
 */
import { readFile } from "node:fs/promises";
import { env, pipeline } from "@huggingface/transformers";
import type { Corpus, Question } from "../src/core/corpus.ts";
import { BROWSER_DTYPE, CORPUS_PATH, EMBEDDER, MODEL_CACHE, QUESTIONS_PATH } from "./source.ts";
import { describeInputs, readMeta, sameMeta, writeVectors } from "./vectors.ts";

// Outside node_modules, so `npm ci` does not delete the model and CI can cache the folder.
env.cacheDir = MODEL_CACHE;

type Embed = (text: string) => Promise<Float32Array>;

/** Loads the model, retrying the download: one dropped connection should not fail a build. */
async function loadEmbedder(dtype: "fp32" | "q8", attempts = 4): Promise<Embed> {
  for (let attempt = 1; ; attempt++) {
    try {
      const extract = await pipeline("feature-extraction", EMBEDDER.model, { revision: EMBEDDER.revision, dtype });
      return async (text) => {
        // Mean of the token vectors, scaled to length 1, as the model was trained to be used.
        const output = await extract(text, { pooling: "mean", normalize: true });
        return output.data as Float32Array;
      };
    } catch (err) {
      if (attempt >= attempts) throw new Error(`the model did not load after ${attempts} attempts: ${String(err)}`);
      const wait = 1000 * 2 ** (attempt - 1);
      console.warn(`model load attempt ${attempt} failed (${String(err)}), retrying in ${wait} ms`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/**
 * One text per call, never a batch. A batch is padded to its longest text, so batching
 * makes a vector depend on which texts happened to share its batch. Alone, a text always
 * gets the same vector on the same machine, and it is also how a browser embeds a single
 * question. The whole run is under a minute, so there is little speed to win back.
 */
async function embedAll(embed: Embed, texts: readonly string[], what: string): Promise<Float32Array> {
  const started = performance.now();
  const out = new Float32Array(texts.length * EMBEDDER.dims);
  for (let i = 0; i < texts.length; i++) {
    const vector = await embed(texts[i]!);
    if (vector.length !== EMBEDDER.dims) throw new Error(`the model returned ${vector.length} values, expected ${EMBEDDER.dims}`);
    out.set(vector, i * EMBEDDER.dims);
  }
  console.log(`embedded ${texts.length} ${what} in ${((performance.now() - started) / 1000).toFixed(1)} s`);
  return out;
}

const corpus = JSON.parse(await readFile(CORPUS_PATH, "utf8")) as Corpus;
const questions = JSON.parse(await readFile(QUESTIONS_PATH, "utf8")) as Question[];
const passageTexts = corpus.passages.map(([, text]) => text);
const questionTexts = questions.map(([, text]) => text);
const meta = describeInputs(passageTexts, questionTexts);

if (sameMeta(await readMeta(), meta) && !process.argv.includes("--force")) {
  console.log(`vectors are up to date (${EMBEDDER.model}, ${EMBEDDER.dtype} and ${BROWSER_DTYPE}, inputs ${meta.inputs.slice(0, 12)})`);
} else {
  const embed = await loadEmbedder(EMBEDDER.dtype);
  const passages = await embedAll(embed, passageTexts, "passages");
  const questions = await embedAll(embed, questionTexts, "questions");
  const browserQuestions = await embedAll(await loadEmbedder(BROWSER_DTYPE), questionTexts, `questions with the ${BROWSER_DTYPE} build`);
  await writeVectors(meta, { passages, questions, browserQuestions });
  console.log(`wrote ${meta.dims}-dimensional vectors for ${EMBEDDER.model}@${EMBEDDER.revision.slice(0, 7)} (${EMBEDDER.dtype}, questions also in ${BROWSER_DTYPE})`);
}
