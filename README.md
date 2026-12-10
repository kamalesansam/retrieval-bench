# retrieval-bench

Measures how well different retrievers find the right passage for a RAG system, on the SQuAD v1.1 dev set, with the same search running live in the browser. It scores three retrievers and a reranker: a BM25 baseline written from scratch, dense retrieval with a small embedding model, a hybrid that merges the two rankings, and a cross-encoder that rereads Hybrid's top 20. All four run in the browser as well as in the eval, from the same code.

**Live demo:** https://kamalesansam.github.io/retrieval-bench/

![The retrieval-bench demo on a laptop: the headline, and the search listing the five best paragraphs for a test question with the right one marked](docs/screenshot.png)

## Why

A RAG answer can only be as good as the passages handed to the model. Retrieval quality is measurable, but it is often judged by eye. This project scores retrievers on a public set with known answers, so each change (a tokeniser rule, a model, a fusion step) shows up as a number that CI reproduces.

## What it does

- Builds a corpus from SQuAD v1.1 dev: each of the 2,067 paragraphs is a passage, each of the 10,570 questions is a query, and the paragraph a question was written from is its relevant passage.
- Ranks passages with Okapi BM25 over an inverted index written in TypeScript, with no search library.
- Ranks them a second way with dense retrieval: every passage and question is embedded with `all-MiniLM-L6-v2` through Transformers.js, and passages are ordered by cosine similarity.
- Merges the two rankings with reciprocal rank fusion, which uses only the position of a passage in each list.
- Picks every setting on one half of the articles and reports each method again on the other half alone.
- Scores every question, for each method, with recall@1, 5, 10 and 20, MRR@10 and nDCG@10.
- Runs all three in the browser. The BM25 index is there from the start: the page runs one test question by itself, draws where each of the 10,570 questions landed, and explains every search step by step with the real word counts. Dense and hybrid search load on request: the visitor's question is embedded in the page by an 8-bit build of the same model, and a switch ranks it by keywords, by meaning or by both. A fourth button, "Reread", loads the 8-bit cross-encoder on request (23 MB) and reorders the merged top 20 in the page.

## Results

| Method | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 |
| --- | --- | --- | --- | --- | --- | --- |
| BM25 (k1 0.9, b 0.75) | 0.761 | 0.911 | 0.941 | 0.960 | 0.826 | 0.854 |
| Dense (all-MiniLM-L6-v2) | 0.625 | 0.865 | 0.920 | 0.953 | 0.728 | 0.775 |
| Hybrid (k 2) | 0.756 | 0.952 | 0.974 | 0.987 | 0.843 | 0.875 |

Source: [`results/results.json`](results/results.json), written by `npm run eval` on 2026-12-07 over all 10,570 dev questions. The file also holds the rank of every question's passage for each method, which the demo draws. CI rebuilds the corpus from the checksummed download, embeds everything again, repeats the tuning and fails if the file does not reproduce (see "Reproducing the dense numbers"). Unit tests fail if a table in this README stops matching the file.

**Merging the two rankings puts the right passage in the top ten for 97.4% of questions, against 94.0% for BM25 alone.** Hybrid has it there for 394 questions that BM25 misses and loses 37 that BM25 had. The gain is in recall from rank 2 down. At rank 1 BM25 alone is still slightly ahead (0.761 against 0.756): fusion pulls a passage that both lists like above one that only BM25 ranks first, and on SQuAD BM25's first pick is usually right.

**BM25 beats the embedding model at every cut-off from 1 to 20.** That fits how SQuAD was made: annotators wrote each question while looking at its paragraph, so questions reuse the paragraph's words, and matching words is what BM25 does. The DPR paper gives the same reason for BM25's lead on SQuAD.

**The two fail on different questions, which is why merging them works.** Dense has the right passage in its top ten for 442 questions where BM25 does not, BM25 has it for 657 that Dense misses, and 187 questions are outside the top ten of both.

### On questions that had no say in the settings

BM25's `k1` and `b` and the fusion constant `k` were picked on data, so a score on that same data would flatter them. The 48 articles are shuffled with a fixed seed and halved (`src/core/split.ts`): the 4,760 questions of one half are the tuning part, and the 5,810 questions of the other half are the report part. The split is by article, because questions from one article share paragraphs and wording. Every choice below maximises nDCG@10 on the tuning part. The report part is scored once, after the choices are made.

| Report part only | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 |
| --- | --- | --- | --- | --- | --- | --- |
| BM25 | 0.739 | 0.903 | 0.935 | 0.957 | 0.811 | 0.841 |
| Dense | 0.610 | 0.856 | 0.916 | 0.952 | 0.716 | 0.764 |
| Hybrid | 0.733 | 0.948 | 0.972 | 0.986 | 0.828 | 0.864 |

The order of the methods is the same as on all questions, and Hybrid's lead in the top ten holds: 0.972 against 0.935. Dense has no setting and still scores lower here than on all questions, so the report half is simply the harder half, not a sign of overfitting.

What each BM25 decision was worth, undone one at a time:

| BM25 variant | nDCG@10, tuning part | nDCG@10, report part | Recall@10, report part |
| --- | --- | --- | --- |
| As shipped (k1 0.9, b 0.75, possessive s dropped) | 0.8704 | 0.8412 | 0.9348 |
| BM25 at the Anserini defaults (k1 0.9, b 0.4) | 0.8666 | 0.8372 | 0.9325 |
| The same, with the possessive s indexed as a term | 0.8664 | 0.8370 | 0.9320 |

- **Length normalisation.** A grid of 25 settings (`k1` from 0.6 to 1.8, `b` from 0.2 to 0.9) picked `k1 0.9, b 0.75` on the tuning part. The gain carried over to the report part: nDCG@10 from 0.8372 to 0.8412.
- **The possessive s** ([#10](https://github.com/kamalesansam/retrieval-bench/issues/10)). The tokeniser used to split "body's" into "body" and a lone "s", which then matched every possessive in the corpus. Dropping it is a correctness fix for the demo's highlighting more than a score change: nDCG@10 on the tuning part went from 0.8664 to 0.8666, and it did not hurt the report part.

The fusion constant, each value scored on the tuning part with the top 100 of each ranking merged:

| k | nDCG@10, tuning part |
| --- | --- |
| 1 | 0.8893 |
| 2 | 0.8898 |
| 5 | 0.8852 |
| 10 | 0.8816 |
| 20 | 0.8770 |
| 40 | 0.8733 |
| 60 | 0.8711 |
| 100 | 0.8701 |

The usual default is 60, from the paper that introduced the method, where many rankings of similar quality were merged. Here there are two rankings and one is clearly stronger at the top, so a small `k`, which lets the head of each list count for more, does better. The eval fails if the grid stops picking the constants in the code (`DEFAULT_PARAMS`, `RRF_K`).

Rereading Hybrid's top 20 with a cross-encoder lifts recall@1 from 0.756 to 0.873; see "Reranking the top 20".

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
  D -->|tune on half the articles,<br>report on the other half| E[results/results.json]
  C --> F[Demo: BM25 index in the browser]
  E --> F
```

- **Tokeniser.** Unicode NFKD, combining marks removed, lowercased, a possessive 's dropped, split on anything that is not a letter or digit, then Lucene's 33 English stopwords removed. No stemming yet: it would change the numbers, and choosing it on the dev set would be tuning on the test data. Question words such as "what" stay; IDF already discounts them. This leaves 22,950 distinct terms and 85 tokens per passage on average.
- **BM25.** Lucene's form of IDF, `ln(1 + (N - df + 0.5) / (df + 0.5))`, which never goes negative. Each distinct query term counts once. `k1 0.9` and `b 0.75` were picked on the tuning part (see Results); the Anserini defaults, `k1 0.9` and `b 0.4`, are still scored as a reference. Ties break on passage id, so runs are deterministic.
- **Dense retrieval.** `Xenova/all-MiniLM-L6-v2`, a 6-layer sentence embedding model, run in Node through Transformers.js (`@huggingface/transformers`) on ONNX Runtime. Token vectors are mean-pooled and scaled to length 1, so a dot product is the cosine similarity. The search is exact: all 2,067 passages are scored for every question, with no approximate index, so the index adds no error of its own. Passages go in as the same text BM25 sees, with no title added. Nine passages are longer than the model's 512 tokens and are cut there.
- **Hybrid retrieval.** Reciprocal rank fusion (Cormack, Clarke and Büttcher, 2009): a passage scores `1 / (k + rank)` in each list that has it, and the sums are sorted. Only ranks go in, so a BM25 score and a cosine similarity never have to share a scale. The top 100 of each ranking are merged, a fixed depth that was not tuned. The page merges the same way once search by meaning is loaded ([#30](https://github.com/kamalesansam/retrieval-bench/pull/30)).
- **Full precision, not the 8-bit model.** The model also ships as a 23 MB 8-bit build, which is the natural pick for a browser. The first version of this eval used it, and CI refused the result: see "Reproducing the dense numbers". The eval now runs the model at full precision (90 MB).
- **One text per call.** A batch is padded to its longest text, which makes a vector depend on what else was in its batch. Each text is embedded alone, so a vector depends only on its own text, and that is also what a browser does with one question. The whole run takes under a minute.
- **Pinned model.** The model revision is a commit hash of its Hugging Face repository (`scripts/source.ts`), and it is written into `results/results.json` beside the scores.
- **Metrics.** Written generally for sets of relevant passages with binary relevance. The corpus builder marks every paragraph with identical text as relevant, so an exact duplicate never counts as a miss (SQuAD v1.1 dev has none today).
- **One code path.** The eval and the demo import the same `src/core` modules, so the browser ranks exactly as the reported numbers were measured.
- **Numbers in the page.** The build fills the figures in the HTML from `results/results.json` and fails if a claim written in words stops being true (`src/site-tokens.ts`).
- **Budget.** The demo ships about 21 KB of script and about 70 KB of fonts (gzipped where it applies) and loads the 580 KB passage file once. The 260 KB question file loads only when you ask for a test question, and the language model with everything it needs (28 MB, see "What the page runs") only when you press the button that names that size.

## Reproducing the dense numbers

BM25 is integer counts and IEEE doubles, so CI must reproduce its scores exactly, on any machine.

An embedding model gives no such promise: ONNX Runtime picks different instructions on different processors. So the first question was how far two machines actually disagree. The first committed results came from an Apple-silicon laptop, and CI re-embedded all 12,637 texts on an x86 Linux runner and compared.

| Model build | Largest metric difference | Ranks that differ | CI run |
| --- | --- | --- | --- |
| 8-bit (`q8`), 23 MB | 0.0017 | 1,209 of 10,570 | [failed](https://github.com/kamalesansam/retrieval-bench/actions/runs/47276386519/job/144851042885) |
| Full precision (`fp32`), 90 MB | 0.0000 | 0 of 10,570 | [passed](https://github.com/kamalesansam/retrieval-bench/actions/runs/47277020134/job/144853132686) |

With the 8-bit build the summary metrics looked stable, but more than one question in ten had its passage on a different rank. A benchmark that stores a rank per question, and will later list the questions each method misses, cannot rest on that. At full precision the two machines agree on every rank, so that is what the eval runs.

The check still has a small stated tolerance for the dense method, and for Hybrid, which is built on it, as headroom for processors not yet tried (`DENSE_TOLERANCE` in `src/core/reproduce.ts`): no metric may differ by more than 0.001, and at most 0.5% of questions may have their passage on a different rank. `npm run eval:check` prints the difference it saw.

Since 2026-12-07 the committed file is written on an x86 Linux machine. For BM25 and for the two full-precision methods that changed nothing: the new run matched the laptop's file on every rank of every question.

What this means for the browser search: a 90 MB download is heavy for a web page, and the 23 MB build does not rank the same. The next section measures that trade-off.

## What a browser can load

The live search embeds the visitor's question in the page ([#2](https://github.com/kamalesansam/retrieval-bench/issues/2)). The passage vectors do not need the visitor's machine: they are built once, at full precision. So only the question has to come from a model small enough to download, and the eval measures exactly that case. All 10,570 questions are embedded a second time with the 8-bit build (23 MB against 90 MB) and compared with the same full-precision passage vectors. BM25 and the fusion constant are untouched, and nothing is tuned.

| Method | Question vectors | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 | Ranks that moved |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dense | Full precision | 0.625 | 0.865 | 0.920 | 0.953 | 0.728 | 0.775 | |
| Dense | 8-bit | 0.626 | 0.864 | 0.919 | 0.953 | 0.728 | 0.774 | 1,368 of 10,570 |
| Dense, report part | 8-bit | 0.611 | 0.855 | 0.915 | 0.951 | 0.716 | 0.764 | |
| Hybrid | Full precision | 0.756 | 0.952 | 0.974 | 0.987 | 0.843 | 0.875 | |
| Hybrid | 8-bit | 0.756 | 0.952 | 0.974 | 0.987 | 0.842 | 0.875 | 598 of 10,570 |
| Hybrid, report part | 8-bit | 0.736 | 0.948 | 0.971 | 0.986 | 0.828 | 0.864 | |

**The totals hold.** No metric of either method moves by more than 0.0009 on all questions. Hybrid keeps recall@10 of 0.974.

**Single questions do not.** With 8-bit questions the right passage lands on another rank for 1,368 questions in the Dense ranking (12.9%) and for 598 questions in the Hybrid ranking (5.7%). The moves cancel out in the averages. Hybrid moves less than half as often because BM25, which is exact, holds half of every fused score.

**Two machines agree on this, closely.** The 8-bit build is the one that ranked differently from one processor to the next, so this measurement is repeated on every machine that runs the check. The Apple-silicon laptop that first measured it counted 1,365 moved ranks for Dense and 581 for Hybrid. The x86 machine that wrote the current file counts 1,368 and 598, and so did the [first CI run](https://github.com/kamalesansam/retrieval-bench/actions/runs/47638526138/job/146047271589) on its x86 runner. No metric differed by more than 0.0014 between the laptop and x86. The check allows 0.003 per metric and a difference of 0.5% of the questions between the two counts (`MIXED_TOLERANCE` in `src/core/reproduce.ts`). It compares counts, not rank by rank, because the file keeps no rank per question for this part.

**The decision.** The page loads the 23 MB build, on request, and says the size of the whole download on the control. The scores in the tables above stay the full-precision ones, and the page says how often its live rankings put a passage on another rank than the eval did. The next section has that figure for the search exactly as the page runs it.

## What the page runs

The page needs the passage vectors too. At full precision they are 2,067 rows of 384 floats, 3.2 MB, for a search most visitors never switch on. So the page gets them at one signed byte per value, 793,728 bytes: each row is scaled so its largest value becomes 127, rounded, and brought back to length 1 when the page loads it (`src/core/pack.ts`). The scale is not stored, because the length is restored anyway.

Rounding moves every vector a little, so the eval scores that case as well ([#28](https://github.com/kamalesansam/retrieval-bench/issues/28)): the 8-bit question vectors of the section above against the packed passage vectors, on all 10,570 questions. Again nothing is tuned. `scripts/pack.ts` writes the file the page downloads from the same vectors with the same function, and the build stops if the file's size is not the one the eval recorded.

| Method | Vectors | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 | Ranks that moved |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dense | 8-bit questions, packed passages | 0.626 | 0.864 | 0.919 | 0.953 | 0.728 | 0.775 | 1,382 of 10,570 |
| Dense, report part | 8-bit questions, packed passages | 0.611 | 0.855 | 0.915 | 0.951 | 0.716 | 0.764 | |
| Hybrid | 8-bit questions, packed passages | 0.755 | 0.952 | 0.974 | 0.987 | 0.842 | 0.875 | 585 of 10,570 |
| Hybrid, report part | 8-bit questions, packed passages | 0.735 | 0.948 | 0.971 | 0.986 | 0.828 | 0.864 | |

"Ranks that moved" is counted against the full-precision run of the same method, as above.

**Packing costs almost nothing on top of the 8-bit model.** Dense moves on 1,382 questions (13.1%) where the 8-bit questions alone moved 1,368, and Hybrid on 585 questions (5.5%) against 598. No metric is further than 0.0010 from full precision. This is one packing, measured because the page ships it. Comparing float32, int8 and binary vectors against each other is [#6](https://github.com/kamalesansam/retrieval-bench/issues/6).

**What the page says.** Its metrics table keeps the full-precision scores. A paragraph under it gives the two top-ten figures of this table and says how often a live ranking puts the right paragraph on another rank than the table's: 13.1% of the questions with Dense and 5.5% with Hybrid.

**What the button downloads.** 27,849,099 bytes in the 13 requests that deliver a file, measured in Chromium against a local build on 2026-12-07 with response headers counted, so the button says 28 MB.

| Part | From | Bytes |
| --- | --- | --- |
| Model weights, 8-bit build | huggingface.co, at the pinned revision | 22,973,870 |
| Tokenizer and model configuration | the same | 206,561 |
| ONNX Runtime, WebAssembly build and its loader | the demo's own site | 3,717,249 gzipped |
| Passage vectors, one byte per value | the demo's own site | 794,012 |
| Transformers.js and the code that calls it | the demo's own site | 157,407 gzipped |

The runtime is the plain WebAssembly build. The library's default is a build with WebGPU support that is almost twice the size, and one short question does not need a graphics card. The page downloads both runtime files itself and hands the runtime their bytes, so a failed download can be tried again and the percentage on screen counts them: it is the share of the download that has arrived, with each part at its size on the wire. The model runs on the page's main thread: one question takes tens of milliseconds on a laptop.

## Reranking the top 20

Hybrid has the right paragraph somewhere in its top 20 for 98.7% of the questions, but first for only 75.6%. A cross-encoder can close that gap. The rankers above judge a question and a paragraph separately (shared words, or two vectors compared afterwards). A cross-encoder reads the two together, as one input, and gives the pair one score. That is closer reading and far more work: one pass of the model for every paragraph, at search time. So it only reorders a short list that a fast ranker has already found.

The eval measures that on every question ([#32](https://github.com/kamalesansam/retrieval-bench/issues/32)). `npm run rerank` takes Hybrid's top 20 for each of the 10,570 questions and scores the 20 pairs in one batch with [`ms-marco-MiniLM-L-6-v2`](https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2) at commit `a09144355adeed5f58c8ed011d209bf8ee5a1fec`, at full precision (90,992,115 bytes). The eval reorders each top 20 by those scores. Equal scores keep Hybrid's order. The model was trained on MS MARCO, a web search set, and nothing is tuned here: the scores are used as the model gives them.

| Method | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 |
| --- | --- | --- | --- | --- | --- | --- |
| Hybrid | 0.756 | 0.952 | 0.974 | 0.987 | 0.843 | 0.875 |
| Hybrid, reranked | 0.873 | 0.973 | 0.983 | 0.987 | 0.917 | 0.934 |
| Hybrid, report part | 0.733 | 0.948 | 0.972 | 0.986 | 0.828 | 0.864 |
| Hybrid reranked, report part | 0.860 | 0.970 | 0.983 | 0.986 | 0.908 | 0.927 |

**Reranking puts the right paragraph first for 87.3% of the questions, against 75.6% for Hybrid.** The gain holds on the report part, which played no part in any choice: 0.860 against 0.733. MRR@10 rises from 0.843 to 0.917. Recall@20 cannot change, because the reranker only reorders the 20 it is given, and the eval fails if it does.

**It is not free of mistakes.** Against Hybrid's order, 1,930 questions move up and 481 move down, out of 10,570. For those 481 the model likes another paragraph of the 20 better than the one the question was written from.

**It is slow.** Scoring one question's 20 paragraphs took 685 ms at the median and 1,339 ms at the 95th percentile, timed over all 10,570 questions on the machine that wrote the scores: Intel(R) Xeon(R) Processor @ 2.10GHz, 4 threads, linux x64, Node 26.14.0. A search page that offers reranking has to say so.

**How the scores are kept.** Scoring every question takes over two hours on that machine, too long for every pull request. So the scores are committed beside the results file, in [`results/rerank/`](results/rerank/) (1.3 MB with the candidate lists), keyed to the model and to every input. On every run `npm run rerank:check`, which CI runs, scores every 50th question again, 212 in all: the fresh scores must match the committed ones within 0.01, and it prints the latency of the machine it runs on. The eval then reproduces the table from the committed scores.

## A reranker a browser can load

The reranker above is 90,992,115 bytes, too much to ask a visitor to download. The same commit of the model also has an 8-bit build, 23,143,499 bytes, a quarter of the size. Before the page offers reranking, the eval measures what that build costs ([#34](https://github.com/kamalesansam/retrieval-bench/issues/34)). `npm run rerank:q8` scores the same 20 paragraphs of every question with it, in the same batches, and the eval reorders Hybrid's top 20 by those scores. Nothing else changes and nothing is tuned.

| Method | Recall@1 | Recall@5 | Recall@10 | Recall@20 | MRR@10 | nDCG@10 |
| --- | --- | --- | --- | --- | --- | --- |
| Hybrid, reranked | 0.873 | 0.973 | 0.983 | 0.987 | 0.917 | 0.934 |
| Hybrid, reranked by the 8-bit build | 0.873 | 0.973 | 0.983 | 0.987 | 0.917 | 0.933 |
| Hybrid reranked, report part | 0.860 | 0.970 | 0.983 | 0.986 | 0.908 | 0.927 |
| Hybrid reranked by the 8-bit build, report part | 0.858 | 0.970 | 0.982 | 0.986 | 0.907 | 0.926 |

**The 8-bit build keeps almost all of the gain.** On all questions no metric drops by more than 0.0007; on the report part the largest drop is 0.0018, in recall@1. Against Hybrid, 1,935 questions move up and 491 move down, close to the full-precision reranker's 1,930 and 481.

**Single questions do move.** The right paragraph lands on another rank than with the full-precision reranker for 278 of 10,570 questions, 2.6%. So a live ranking in the page can differ from the eval's for about one question in forty.

**It is faster.** Scoring one question's 20 paragraphs took 213 ms at the median and 439 ms at the 95th percentile, timed over all 10,570 questions on the machine that wrote these scores: Apple M3 Pro, 11 threads, darwin arm64, Node 26.14.0. The full-precision timings above come from another machine. For a fair comparison, [one CI run](https://github.com/kamalesansam/retrieval-bench/actions/runs/48013777145/job/147297766339) timed both builds on the same 212 questions on one runner (Intel Xeon Platinum 8573C, 4 threads): 959 ms at the median for full precision, 614 ms for the 8-bit build. A phone in a browser will be slower than either, and the page will measure its own.

**Its scores depend on the processor.** At full precision CI's x86 runners reproduce the committed scores to the last digit. The 8-bit build does not: in the same run the Intel runner, and an AMD EPYC runner before it, scored the sample up to 0.503 away from the scores the M3 Pro stored, as the 8-bit embedding model did in "Reproducing the dense numbers". What that does to the ranking is small: the right paragraph landed on another rank for 1 of the 212 sampled questions. The figures in the table above are the M3 Pro's.

**How the scores are kept.** As for the full-precision build: in [`results/rerank/`](results/rerank/) (`scores.q8.f32` and `meta.q8.json`, beside the shared candidate lists), keyed to the build and to every input. `npm run rerank:q8:check`, which CI runs, scores every 50th question again. It fails if a fresh score is more than 1.0 from the committed one, or if the right paragraph lands on another rank for more than 1% of those questions, about twice what the x86 runners showed.

## The second read in the page

Since [#36](https://github.com/kamalesansam/retrieval-bench/pull/36) the page reranks too. Once search by meaning is loaded, the switch under the search box has a fourth button, "Reread, 23 MB". A press downloads the 8-bit build measured above, from the same pinned commit: 23,143,499 bytes of weights and three small tokenizer and config files, 23,365,344 bytes over the wire in Chromium on 2026-12-09. The runtime is already in from search by meaning. Then the merged top 20 of the visitor's question is scored as `scripts/rerank.ts` scores it, one batch of 20 pairs, and reordered with the same function the eval uses (`src/core/rerank.ts`).

It is slow in a browser. In Chromium on an Apple M3 Pro one reread of 20 paragraphs took 2.1 to 3.7 s, where Node took 213 ms at the median on the same machine. Node runs the model on all the processor's cores; a web page can use more than one core only when it is served with cross-origin isolation headers, which GitHub Pages does not send. So the page waits for 500 ms of quiet in the typing before it rereads, keeps the last ranking on screen meanwhile, and the status line says how long the reread took on the visitor's device.

The metrics table and the recall curve on the page show the reranker at full precision, as they show the other methods. The page's own spec and review: [`docs/specs/reread.md`](docs/specs/reread.md) and [`docs/specs/reread.review.md`](docs/specs/reread.review.md).

## Why these tools

- **TypeScript, strict, on Node 26.** The eval and the page share one set of modules in `src/core`, so the browser ranks exactly as the reported numbers were measured. Node 26 runs the TypeScript scripts directly, with no build step for the eval.
- **Transformers.js.** It runs the same ONNX model in Node for the eval and in the browser for the demo, so the project stays in one language with no Python service to host, and a visitor's question is embedded on their own machine.
- **BM25 written by hand, not a search library.** Each rule of the tokeniser and the scorer is a line that can be tested and undone, and the ablation table above measures what the rules are worth.
- **Exact vector search, no approximate index.** 2,067 passages are few enough to score every one, so the dense numbers carry no error from an index.
- **Vite and Vitest.** One config builds the page and runs the tests; the build step is also where the figures in the page are filled from the results file and checked.
- **GitHub Actions and Pages.** CI rebuilds the corpus, re-embeds every text and fails if the results file does not reproduce; Pages serves the page with no server to run.

## Design

The demo follows [`DESIGN.md`](DESIGN.md): two neutrals and one accent, two type families, one spacing scale, a short list of things that move. The page was built from a written spec, [`docs/specs/pitch-page.md`](docs/specs/pitch-page.md), and graded by a separate review, [`docs/specs/pitch-page.review.md`](docs/specs/pitch-page.review.md). Search by meaning in the browser has its own spec and review: [`docs/specs/meaning-search.md`](docs/specs/meaning-search.md) and [`docs/specs/meaning-search.review.md`](docs/specs/meaning-search.review.md), and so does the second read: [`docs/specs/reread.md`](docs/specs/reread.md) and [`docs/specs/reread.review.md`](docs/specs/reread.review.md).

## Run it locally

```bash
npm ci
npm test            # unit tests for the tokeniser, BM25, the vector search, the fusion, the split, the metrics and the corpus builder
npm run data        # download SQuAD dev, check SHA-256, write public/data
npm run embed       # download the pinned model (90 MB) and embed every passage and question into data/vectors
npm run pack        # pack the passage vectors to one byte per value for the page, into public/data
npm run rerank      # check the committed reranker scores on a sample and time them here; rescores every question (over two hours) only if they are stale
npm run rerank:q8   # the same for the 8-bit build of the reranker, the one a page can load (43 minutes to rescore everything on an Apple M3 Pro)
npm run eval        # tune on one half, score all questions with every method, write results/results.json
npm run eval:check  # what CI runs: fail if results.json does not reproduce
npm run dev         # the demo at http://localhost:5173/retrieval-bench/
```

Needs Node 26, the current LTS (`nvm use` reads `.nvmrc`). Node runs the TypeScript scripts directly, with no build step.

## Data and licences

- Data: [SQuAD v1.1](https://rajpurkar.github.io/SQuAD-explorer/) by Rajpurkar, Zhang, Lopyrev and Liang (2016), licensed CC BY-SA 4.0. The derived passage and question files served by the demo carry the same licence. The raw file is downloaded at build time and not committed.
- Model: [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) by the sentence-transformers project, in the [ONNX conversion by Xenova](https://huggingface.co/Xenova/all-MiniLM-L6-v2), Apache-2.0. It is downloaded at build time and not committed.
- Reranker: [ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2) by the sentence-transformers project, trained on MS MARCO, in the [ONNX conversion by Xenova](https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2), Apache-2.0. It is downloaded at build time and not committed; its scores for this data are, in `results/rerank/`.
- Fonts: Cormorant Garamond and IBM Plex Sans, SIL Open Font License, self-hosted through Fontsource.
- Code: MIT.

## What is next

Shipped, in order: BM25 and the results table ([#9](https://github.com/kamalesansam/retrieval-bench/pull/9)), the pitch page ([#12](https://github.com/kamalesansam/retrieval-bench/pull/12)), Hybrid retrieval with every setting tuned on half the articles ([#25](https://github.com/kamalesansam/retrieval-bench/pull/25)), search by meaning in the browser ([#21](https://github.com/kamalesansam/retrieval-bench/pull/21), [#27](https://github.com/kamalesansam/retrieval-bench/pull/27), [#29](https://github.com/kamalesansam/retrieval-bench/pull/29), [#30](https://github.com/kamalesansam/retrieval-bench/pull/30)), and cross-encoder reranking of the top 20, measured in the eval ([#33](https://github.com/kamalesansam/retrieval-bench/pull/33), [#35](https://github.com/kamalesansam/retrieval-bench/pull/35)) and run in the page ([#36](https://github.com/kamalesansam/retrieval-bench/pull/36)).

Not reached, and open:

1. [#4](https://github.com/kamalesansam/retrieval-bench/issues/4) Failure analysis of the questions every method misses, now including the reranker.
2. [#6](https://github.com/kamalesansam/retrieval-bench/issues/6) Embedding precision study: float32, int8 and binary vectors. One packing, the one the page ships, is already measured in "What the page runs".

The reviews of the page also left notes that did not fail a line, each with its measurement: [#13](https://github.com/kamalesansam/retrieval-bench/issues/13), [#24](https://github.com/kamalesansam/retrieval-bench/issues/24), [#31](https://github.com/kamalesansam/retrieval-bench/issues/31) and [#37](https://github.com/kamalesansam/retrieval-bench/issues/37).
