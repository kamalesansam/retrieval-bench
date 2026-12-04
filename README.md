# retrieval-bench

Measures how well different retrievers find the right passage for a RAG system, on the SQuAD v1.1 dev set, with the same search running live in the browser. Today it scores two retrievers: a BM25 baseline written from scratch and dense retrieval with a small embedding model. Hybrid and reranked retrieval follow in the open issues.

**Live demo:** https://kamalesansam.github.io/retrieval-bench/

![The retrieval-bench demo on a laptop: the headline, and the search listing the five best paragraphs for a test question with the right one marked](docs/screenshot.png)

## Why

A RAG answer can only be as good as the passages handed to the model. Retrieval quality is measurable, but it is often judged by eye. This project scores retrievers on a public set with known answers, so each change (a tokeniser rule, a model, a fusion step) shows up as a number that CI reproduces.

## What it does

- Builds a corpus from SQuAD v1.1 dev: each of the 2,067 paragraphs is a passage, each of the 10,570 questions is a query, and the paragraph a question was written from is its relevant passage.
- Ranks passages with Okapi BM25 over an inverted index written in TypeScript, with no search library.
- Ranks them a second way with dense retrieval: every passage and question is embedded with `all-MiniLM-L6-v2` through Transformers.js, and passages are ordered by cosine similarity.
- Scores every question, for each method, with recall@1, 5, 10 and 20, MRR@10 and nDCG@10.
- Runs the BM25 index in the browser. The page runs one test question by itself, draws where each of the 10,570 questions landed, and explains every search step by step with the real word counts.

## Results

| Method | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 |
| --- | --- | --- | --- | --- | --- | --- |
| BM25 (k1 0.9, b 0.4) | 0.755 | 0.910 | 0.938 | 0.959 | 0.822 | 0.850 |
| Dense (all-MiniLM-L6-v2, 8-bit) | 0.620 | 0.862 | 0.918 | 0.952 | 0.723 | 0.771 |

Source: [`results/results.json`](results/results.json), written by `npm run eval` on 2026-12-04 over all 10,570 dev questions. The file also holds the rank of every question's passage for each method, which the demo draws. CI rebuilds the corpus from the checksummed download, embeds everything again and fails if the file does not reproduce (see "Reproducing the dense numbers"). A unit test fails if this table stops matching the file.

**BM25 beats the embedding model at every cut-off from 1 to 20.** That fits how SQuAD was made: annotators wrote each question while looking at its paragraph, so questions reuse the paragraph's words, and matching words is what BM25 does. The DPR paper gives the same reason for BM25's lead on SQuAD.

**The two fail on different questions, which is the case for combining them.** Dense has the right passage in its top ten for 473 questions where BM25 does not, BM25 has it for 678 that Dense misses, and 186 questions are outside the top ten of both. A merged ranking ([#5](https://github.com/kamalesansam/retrieval-bench/issues/5)) can win back some of the first two groups.

Read these as numbers for this corpus. The 2,067 passages come from only 48 articles, so a question's article title words narrow the search a lot. Open-domain retrieval over all of Wikipedia is much harder: the DPR paper (Karpukhin et al., 2020, Table 2) reports BM25 top-20 accuracy of 68.8% on SQuAD in that setting.

## How it works

```mermaid
flowchart LR
  A[SQuAD v1.1 dev JSON] -->|SHA-256 check| B[scripts/build-data.ts]
  B --> C[public/data/corpus.json<br>public/data/questions.json]
  C --> V[scripts/embed.ts<br>all-MiniLM-L6-v2, pinned revision]
  V --> W[data/vectors<br>384 float32 per text]
  C --> D[scripts/eval.ts]
  W --> D
  D --> E[results/results.json]
  C --> F[Demo: BM25 index in the browser]
  E --> F
```

- **Tokeniser.** Unicode NFKD, combining marks removed, lowercased, split on anything that is not a letter or digit, then Lucene's 33 English stopwords removed. No stemming yet: it would change the numbers, and choosing it on the dev set would be tuning on the test data. Question words such as "what" stay; IDF already discounts them. This leaves 22,950 distinct terms and 85 tokens per passage on average.
- **BM25.** Lucene's form of IDF, `ln(1 + (N - df + 0.5) / (df + 0.5))`, which never goes negative. Each distinct query term counts once. `k1 0.9` and `b 0.4` are the Anserini defaults, left untuned until there is a held-out split (#5). Ties break on passage id, so runs are deterministic.
- **Dense retrieval.** `Xenova/all-MiniLM-L6-v2`, a 6-layer sentence embedding model, run in Node through Transformers.js (`@huggingface/transformers`) on ONNX Runtime. Token vectors are mean-pooled and scaled to length 1, so a dot product is the cosine similarity. The search is exact: all 2,067 passages are scored for every question, with no approximate index, so the index adds no error of its own. Passages go in as the same text BM25 sees, with no title added. Nine passages are longer than the model's 512 tokens and are cut there.
- **Why the 8-bit model.** The eval uses the 23 MB 8-bit build of the model because that is the one a browser can reasonably download, and the search in the browser ([#2](https://github.com/kamalesansam/retrieval-bench/issues/2)) should rank exactly as the reported numbers were measured.
- **One text per call.** Batching looks like a free speed-up, but it changed the vectors: the 8-bit model sets its rounding ranges from the whole padded batch, so a passage embedded in a batch of 16 had a cosine similarity as low as 0.990 with the same passage embedded alone. Each text is therefore embedded alone, which makes a vector depend only on its own text, and is also what the browser does with one question. The whole run takes about half a minute on a laptop.
- **Pinned model.** The model revision is a commit hash of its Hugging Face repository (`scripts/source.ts`), and it is written into `results/results.json` beside the scores.
- **Metrics.** Written generally for sets of relevant passages with binary relevance. The corpus builder marks every paragraph with identical text as relevant, so an exact duplicate never counts as a miss (SQuAD v1.1 dev has none today).
- **One code path.** The eval and the demo import the same `src/core` modules, so the browser ranks exactly as the reported numbers were measured.
- **Why Transformers.js.** It runs the same ONNX model in Node for the eval and in the browser for the demo, so the project stays in one language with no Python service to host.
- **Numbers in the page.** The build fills the figures in the HTML from `results/results.json` and fails if a claim written in words stops being true (`src/site-tokens.ts`).
- **Budget.** The demo ships about 15 KB of script and 63 KB of fonts (gzipped where it applies) and loads the 580 KB passage file once. The 260 KB question file loads only when you ask for a test question.

## Reproducing the dense numbers

BM25 is integer counts and IEEE doubles, so CI must reproduce its scores exactly, on any machine.

An embedding model does not work like that. ONNX Runtime picks different instructions on different processors, and the 8-bit model rounds along the way, so two machines produce slightly different vectors and a few near-ties swap places. The check therefore has a stated tolerance for the dense method (`DENSE_TOLERANCE` in `src/core/reproduce.ts`): no metric may differ by more than 0.002, and at most 1% of questions may have their passage on a different rank. `npm run eval:check` prints the difference it saw.

DRIFT_PLACEHOLDER

## Design

The demo follows [`DESIGN.md`](DESIGN.md): two neutrals and one accent, two type families, one spacing scale, a short list of things that move. The page was built from a written spec, [`docs/specs/pitch-page.md`](docs/specs/pitch-page.md), and graded by a separate review, [`docs/specs/pitch-page.review.md`](docs/specs/pitch-page.review.md).

## Run it locally

```bash
npm ci
npm test            # unit tests for the tokeniser, BM25, the vector search, the metrics and the corpus builder
npm run data        # download SQuAD dev, check SHA-256, write public/data
npm run embed       # download the pinned model (23 MB) and embed every passage and question into data/vectors
npm run eval        # score all questions with both methods, write results/results.json
npm run eval:check  # what CI runs: fail if results.json does not reproduce
npm run dev         # the demo at http://localhost:5173/retrieval-bench/
```

Needs Node 26, the current LTS (`nvm use` reads `.nvmrc`). Node runs the TypeScript scripts directly, with no build step.

## Data and licences

- Data: [SQuAD v1.1](https://rajpurkar.github.io/SQuAD-explorer/) by Rajpurkar, Zhang, Lopyrev and Liang (2016), licensed CC BY-SA 4.0. The derived passage and question files served by the demo carry the same licence. The raw file is downloaded at build time and not committed.
- Model: [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) by the sentence-transformers project, in the [ONNX conversion by Xenova](https://huggingface.co/Xenova/all-MiniLM-L6-v2), Apache-2.0. It is downloaded at build time and not committed.
- Fonts: Sofia Sans Condensed and IBM Plex Sans, SIL Open Font License, self-hosted through Fontsource.
- Code: MIT.

## What is next

1. [#2](https://github.com/kamalesansam/retrieval-bench/issues/2) Dense search in the browser: the model loads only on request, with its size shown on the control. The scores are in (above); the live search is next.
2. [#5](https://github.com/kamalesansam/retrieval-bench/issues/5) Hybrid retrieval with reciprocal rank fusion, tuned on a held-out split.
3. [#3](https://github.com/kamalesansam/retrieval-bench/issues/3) Cross-encoder reranking of the top 20 with per-query latency.
4. [#4](https://github.com/kamalesansam/retrieval-bench/issues/4) Failure analysis of the questions every method misses.
5. [#6](https://github.com/kamalesansam/retrieval-bench/issues/6) Embedding precision study: float32, int8 and binary vectors.
