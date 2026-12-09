# A second read, in the browser

Issue 3, the browser half. The measured half shipped in pull requests 33 and 35. This spec adds to `docs/specs/pitch-page.md` and `docs/specs/meaning-search.md`, which still describe everything it does not mention.

## Goal

A visitor who has loaded search by meaning can have a second language model read the question together with each of the merged top 20 and reorder them, in their own browser, and the page shows what that reading measured on every test question. It serves the site's one goal: show real, measured engineering.

## Phone, 390 px

At rest nothing changes on the first screen. The row under the search box still offers "Load search by meaning, 28 MB".

Once the language model is ready, the switch has a fourth text button after "Both": "Reread, 23 MB". The four sit on one line from 360 px, with the gap between them one step smaller than before (12 px in place of 16 px), so the line fits.

On tap of "Reread, 23 MB":

- The button stays where it is and says how far the download is: "Reread, 43%". The figure climbs and never steps back. If it has not changed for eight seconds the button says "Reread, slow" until the figure changes again. When every byte is in, for the moment the model takes to start: "Reread, 100%". Each of these words is no wider than "23 MB", so the four buttons keep one line at 360 px (measured: "Reread, slow line" and "Reread, starting" broke the line there). The other three buttons keep working meanwhile, and the search goes on with the method in use.
- When the second model is ready the button reads "Reread", is underlined as the method in use, and the question in the box is ranked again: the merged ranking's top 20, reordered by the second model. The status line says "Ranked 2,067 paragraphs both ways and reread the top 20 in N ms."
- If the download fails, the button goes back to "Reread, 23 MB", the method in use does not change, and the status line says "The second model did not load. Press Reread to try again."
- While the visitor types with Reread in use, the last ranking stays on screen and the reread runs once the box has been quiet for 500 ms. Enter runs it at once.

## Laptop, 1280 px

The same switch in the same place. Nothing else moves.

## Content

Numbers in braces come from `results/results.json` at build time.

**The fourth button.** "Reread, 23 MB" at rest. Loading: "Reread, N%", N the share of the second model's weights that has arrived. "Reread, slow" after eight seconds with no change. "Reread, 100%" once every byte is in, while the model starts. Ready: "Reread". The figure is hidden from screen readers. While a load runs the button's accessible name is "Reread, loading", and "Reread, starting" once every byte is in; a press on it does nothing.

**Status line in Reread.** "Ranked {passages} paragraphs both ways and reread the top 20 in N ms." For a test question it adds the sentence the other methods add. The time covers everything from the question to the ranking, with both language models.

**How it works**, when Reread is in use. The line over the steps: "These steps show the merged ranking read a second time." The steps:

1. "Read the question", then the question.
2. "Merge keywords and meaning", then "Best match before the second read: (article title)." Under it: "The keyword ranking and the meaning ranking are merged by position, as under Both, and the first 20 go on."
3. "Read the question with each paragraph", then "Scores from S to T." (the lowest and highest of the 20, to one decimal). Under it: "A second language model reads the question and one paragraph together, as one text, and scores how well the paragraph answers it. That is closer reading than comparing two sets of numbers, and 20 times the work."
4. "Sort by the new scores", then "Best match: (article title). It was number N before the second read." When it was already first: "Best match: (article title). It was first before the second read too." Under it: "Only the order of the 20 changes. A paragraph the merged ranking left out stays out."

**Proof, in the metrics disclosure.** The table and the recall curve get a fourth method, "Reranked", with the setting "top 20", from `results.rerank`. The model's name is in the paragraph under the table and in the footer: with it in the header the table did not fit 360 px without breaking every name at its hyphens (review round 1). Dense's model name still breaks where its column is narrow. A model's name breaks only after a hyphen that scores.ts marks with a <wbr> (after "all-" and "MiniLM-"), never inside its last two parts ("L6-v2"). Measured in Chromium on 2026-12-09, every even width from 340 to 1440 px: twice at 342 to 392 px, once at 394 to 456 px and at 960 to 982 px (where the wide layout starts and the table is narrowest), whole everywhere else. DESIGN.md records the rule (review rounds 2 and 3). Its line is drawn dash and dot, and the legend names it. A new paragraph, after the one on the live search:

"Reranked reads Hybrid's top 20 again with a second language model, ms-marco-MiniLM-L-6-v2, which reads the question and each paragraph together. It puts the right paragraph first for {rerankR1} of the questions, against {hybridR1} for Hybrid. On the {reportQuestions} questions that had no say in any setting the figures are {heldOutRerankR1} and {heldOutHybridR1}. It cannot bring in a paragraph that Hybrid left out of its top 20, so its top-twenty figure is Hybrid's."

And after it: "The search at the top of this page rereads with a {liveRerankMb} MB build of that model, where the test used {fullRerankMb} MB. The right paragraph lands on another rank than in this table for {liveRerankMoved} of the questions. Scoring one question's 20 paragraphs with it took {rerankP50} ms at the median on an Apple M3 Pro using all its cores, outside a browser. A web page runs it on one core, so there a reread takes seconds. The status line shows how long it takes on your device."

**What is next.** "A second read" turns to Shipped and links this pull request. Its line: "A second model reads the question with each of the top twenty and reorders them. It runs in your browser." "Where it fails" turns to Next.

**Footer.** One sentence more: "The reranking model is ms-marco-MiniLM-L-6-v2 by the sentence-transformers project, in the ONNX conversion by Xenova, under the Apache 2.0 licence." One link control more: "ms-marco-MiniLM-L-6-v2".

**Under the steps,** one sentence more at the end of the closing paragraph: "The second read runs ms-marco-MiniLM-L-6-v2." One link more: "Read the reread code".

## Motion

Nothing new moves. The figure is text that changes.

## Data and states

Fetched only on the press of "Reread, 23 MB": the 8-bit weights `onnx/model_quantized.onnx` (23,143,499 bytes) and three small tokenizer and config files from huggingface.co at the commit pinned in `scripts/source.ts`, and the chunk of code that runs them from this site. The runtime is already in from search by meaning. The figure on the button is the measured transfer, rounded to whole megabytes.

| State | Design |
| --- | --- |
| Empty | "Type a question." with "Try a test question", as in every mode. |
| Loading | The button says how far it is. The search keeps working with the method in use. While the second model reads a question, the last ranking stays on screen. |
| Error | The button goes back to "Reread, 23 MB", the status line says "The second model did not load. Press Reread to try again.", the question stays in the box and the ranking on screen stays. A press starts the load again and can succeed. If the model fails while it ranks, the switch goes to Both and the same sentence shows. |
| Offline | Once loaded, Reread works without a network. Before that the load fails as above. |
| Slow network | "Reread, slow" after eight seconds with no change in the figure, until it changes. |
| No results | Reread ranks any text, as Both does. |
| Permission denied | Does not apply: the page asks for no permission. |
| Validation | Does not apply: any text is a valid question. |
| Success | The button reads "Reread" and is underlined, and the list shows the new order. Focus stays on the button. |

## Budget

First view: no new request, and the first view's script grows by at most 2 KB gzipped. On request: 23 MB, as the button says.

## Acceptance criteria

1. No breach of rules 1 to 45, and no new colour, family or weight. (A1, A2, A3)
2. Before the press on "Reread, 23 MB", the page requests no file of the second model. (C1)
3. The figure on the button is the measured transfer of everything the press downloads, rounded to whole megabytes. (A4)
4. The four buttons of the switch sit on one line at 360, 390, 768 and 1280 px in every state of the fourth, and the status line and the list do not move when its state changes. (D3, B2)
5. With Reread in use, the list is the merged top 20 reordered by the second model, the status line says so, and the right paragraph of a test question is marked. (A5)
6. "How it works" names the second read and shows the real scores and positions of the last search. (A5)
7. The table and the recall curve show Reranked from `results.rerank`, and every number in the two new paragraphs equals `results/results.json`. (A4)
8. Every state in the table can be reached and reads as written. (D3)
9. Keyboard only: the fourth button is reachable in every state, shows the focus ring, and focus stays on it through the load. (E3)
10. At 360 px there is no sideways scroll in any state, with the metrics disclosure open, and every control is at least 44 by 44 px. (B2)

## Out of scope

Running the models in a worker. Rereading under Keywords or Meaning alone. Showing the order before and after side by side. A reread deeper than 20.

## Decisions taken

- The reread is a fourth method in the switch, not a control of its own: it reorders the merged list, so it is one more way to rank, and the visitor can switch back and watch the order change.
- It needs search by meaning first, because it reorders the merged ranking. That keeps the first screen as it is.
- The progress lives in the pressed button, where the visitor pressed, so the other three keep working during the 23 MB.
- Only the weights are counted in the figure: they are 97% of the download, and the small files come first.
- The reread runs after 500 ms of quiet while typing, in place of the 300 ms rhythm of the first model: it reads 20 paragraphs, and in Chromium on an Apple M3 Pro one reread took 2.1 to 3.7 s (measured 2026-12-09), more on a phone. Running it on every few keys would queue reads behind each other.
- The page runs the model on one core. Several cores need a cross-origin-isolated page, which GitHub Pages cannot serve (it sets no such headers).
- The table shows the full-precision reranker, as it shows the other methods at full precision, and the paragraph says what the page's smaller build changes.
- "Show one it misses" with Reread in use picks a question the full-precision reranker missed in the test.

## Owner decisions and exceptions

- 2026-12-08: the 8-bit reranker was measured on every question before the page offers it (pull request 35).
- No exception to a rule has been asked for or taken.
