# Search by meaning in the browser

Issue 2. This spec adds to `docs/specs/pitch-page.md`, which still describes everything it does not mention here.

## Goal

A visitor can rank the paragraphs by meaning, and by keywords and meaning together, in their own browser, and sees what each step did with their question. It serves the site's one goal: show real, measured engineering. Until now the page measured three methods and let the visitor try one.

## Phone, 390 px

At rest, one new row sits in the search, between the search box and the status line: the text button "Load search by meaning, 28 MB". Nothing else on the first screen changes, and nothing is downloaded.

On tap:

- The button gives way to one line of text in the same row: "Loading the language model, 43%." The number is the share of the download that has arrived. It climbs from the press to the last byte and never steps back. If the number has not changed for eight seconds: "Still loading. A slow connection can take a while.", and the percentage returns the next time it changes. When the files are in, for the moment the model takes to start: "Starting the language model."
- When the model is ready, the row becomes a switch of three text buttons: "Keywords", "Meaning", "Both". "Meaning" is underlined, which marks it as the one in use, and the question in the box is ranked again by meaning. The status line says "Ranked 2,067 paragraphs by meaning in N ms."
- A tap on another button of the switch ranks the same question that way. "Both" says "Ranked 2,067 paragraphs both ways in N ms."
- Everything the search did before works in every mode: typing ranks as you type, a test question marks its right paragraph, "Show the top ten" lists ten rows. "Show one it misses" picks a question that the method in use missed in the test.
- "How it works", four bands down, follows the method in use (see Content).

The row is 44 px tall in every state, so the status line and the list never move.

## Laptop, 1280 px

The same row in the same place, in the right two fifths of the hero. The switch sits on one line at every width from 360 px.

## Content

Numbers in braces come from `results/results.json` at build time.

**The row.**

- At rest, a text button: "Load search by meaning, 28 MB".
- Loading: "Loading the language model, N%." N is the share of the download that has arrived, with the model's weights, the runtime and the paragraph vectors each counted at the size it has on the wire. All three sizes are known before the first byte, so N never has to be taken back, and the figure on screen never falls. When N has not changed for eight seconds: "Still loading. A slow connection can take a while.", until N changes again. When every byte is in: "Starting the language model.", which stays on screen until the model has started.
- Ready, a group named "Rank by" for screen readers, with three text buttons: "Keywords", "Meaning", "Both". The one in use is underlined and carries `aria-pressed="true"`.
- Failed: "The language model did not load." with the text button "Try again" beside it.
- In a browser without WebAssembly: "This browser cannot run the language model. Keyword search still works."

**Status line, when a ranking is shown.**

- Keywords: "Ranked {passages} paragraphs in N ms." (as before)
- Meaning: "Ranked {passages} paragraphs by meaning in N ms."
- Both: "Ranked {passages} paragraphs both ways in N ms."
- For a test question each of them adds the sentence it added before: "Test question N: the right paragraph came back first.", "... is ranked N." or "... is not in the top ten."
- The time covers everything between the question and the ranking. With Meaning and Both that includes the language model reading the question.

The sentences "Every word in that question is too common to search on. Add a name, a place or a date." and "No paragraph has those words." belong to Keywords. Meaning ranks any text, and so does Both: with no keyword match its ranking is the meaning ranking.

**How it works.** The headline and the sentence under it stay. Under that sentence one line says which search the steps below show, because the switch that chooses it is a screen above: "These steps show the keyword search.", "These steps show search by meaning." or "These steps show the two rankings merged." The build writes the first of the three, since the page opens on the keyword search. The four steps change with the method in use. For Keywords they are the four steps of the pitch page spec.

For Meaning:

1. "Read the question", then the question.
2. "Turn it into {denseDims} numbers", then the first six of them and how many follow: "0.043, -0.021, 0.118, 0.007, -0.064, 0.052 and 378 more". "A small language model reads the whole question and writes its meaning as {denseDims} numbers. Two questions that mean the same get numbers that are close, even when they share no words."
3. "Compare it with every paragraph", then "Closest paragraph: 0.71 out of 1." "Each of the {passages} paragraphs was turned into {denseDims} numbers when this site was built. The score says how close two sets of numbers are. 1 is a perfect match and 0 is no relation."
4. "Sort by closeness", then "Best match: (article title)." "Every one of the {passages} paragraphs gets a score, and the highest comes first."

For Both:

1. "Read the question", then the question.
2. "Rank by keywords", then "Best match by keywords: (article title)." With no match: "No paragraph has those words." With no word left to search on: "Every word in that question is too common to search on.", the sentence Keywords gives the same question. "The keyword search ranks the paragraphs by the words they share with the question."
3. "Rank by meaning", then "Best match by meaning: (article title)." "The language model ranks them by how close their meaning is to the question's."
4. "Merge the two lists by position", then "Best match: (article title). It is number N by keywords and number N by meaning." When the paragraph is outside the first {rrfDepth} of a list, that half reads "outside the first {rrfDepth} by keywords" or "outside the first {rrfDepth} by meaning". When every word was too common there is no keyword list at all, so the line reads "Best match: (article title). It is number N by meaning. There was no keyword ranking to merge." "A paragraph earns 1 / ({rrfK} + its position) from each list, and the two are added up. A paragraph near the top of both lists beats one that leads only one."

Under the steps, in place of the old closing paragraph: "The keyword method is called BM25. Its index is written from scratch in TypeScript, with no search library. Search by meaning runs the all-MiniLM-L6-v2 language model in your browser." Links: "Read the index code", "Read the vector search code", "Read the merge code".

**Proof, inside the metrics disclosure,** a new paragraph after the one on the processor: "The search at the top of this page runs Dense and Hybrid on less: a {liveModelMb} MB build of the language model where the test used {fullModelMb} MB, and paragraph numbers stored in a quarter of the space. Scored that way on every test question, Dense has the right paragraph in its top ten for {liveDenseR10} of them and Hybrid for {liveHybridR10}. Single questions move: the right paragraph lands on another rank than in this table for {liveDenseMoved} of the questions with Dense and {liveHybridMoved} with Hybrid."

**What is next.** Row 2 reads "Search by meaning", Shipped. Its line: "A language model matches a question to a paragraph even when they share no words. It runs in your browser." It links pull request 30, the one that ships it.

**Footer.** One sentence more: "The language model is all-MiniLM-L6-v2 by the sentence-transformers project, in the ONNX conversion by Xenova, under the Apache 2.0 licence." One link control more: "all-MiniLM-L6-v2".

## Motion

Nothing new moves. The percentage is text that changes. No spinner, no bar.

## Data and states

Inputs, all fetched only after the tap on "Load search by meaning":

| File | From | Bytes over the wire |
| --- | --- | --- |
| `onnx/model_quantized.onnx`, the 8-bit build | huggingface.co, at the revision pinned in `scripts/source.ts` | 22,973,870 |
| `tokenizer.json`, `tokenizer_config.json`, `config.json` | the same | 206,561 |
| ONNX Runtime's WebAssembly build and its loader | this site | 3,717,249 gzipped (14.3 MB unpacked) |
| `data/passages.i8.bin`, the paragraph vectors at one byte per value | this site | 794,012 |
| Transformers.js and the code that calls it | this site | 157,407 gzipped |

Together 27,849,099 bytes in the 13 requests that deliver a file, measured in Chromium against the local build on 2026-12-07 with response headers counted: 28 MB, the figure on the button. The browser keeps the model in its cache, so a second visit loads it from there.

The paragraph vectors are the ones the eval scores. CI embeds the paragraphs at full precision, `scripts/pack.ts` packs them to one byte per value, and `scripts/eval.ts` packs them the same way and scores all {questions} questions against them with 8-bit question vectors (`results.packed`). The build fails if the file's size is not the size the eval recorded.

| State | Design |
| --- | --- |
| Empty | "Type a question." with "Try a test question" beside it, in every mode. |
| Loading | The row says what is loading and how far it is. The search keeps working with keywords meanwhile. While the model reads a question the last ranking stays on screen. |
| Error | "The language model did not load." with "Try again". The question stays in the box, and the keyword ranking stays on screen. The parts that did not fail are still downloading, and nothing they report is allowed over that sentence. A press on "Try again" starts the whole load again and can succeed. |
| Offline | Once the model is loaded, all three modes work without a network. Before that the load fails with the error line. |
| Slow network | The percentage shows that the download is alive. When it has not changed for eight seconds the row says that the connection is slow, and goes on saying so until the percentage changes. That covers a line so slow that one percent takes longer than that, and a host that takes the request and never answers. |
| No results | Meaning and Both rank any text. Keywords keeps its two sentences. |
| Permission denied | Does not apply: the page asks for no permission. |
| Validation | Does not apply: any text is a valid question. |
| Success | The switch appears with "Meaning" in use and the ranking changes. A keyboard press put focus on the row, where the space bar still scrolls; focus moves on to "Meaning" if it is still on the row and the row is on screen. |

## Budget

First view: no new request. The script of the first view grows by at most 3 KB gzipped and stays under 25 KB. On request: 28 MB, as the button says.

## Acceptance criteria

1. No breach of rules 1 to 45, and no new colour, family or weight. (A1, A2, A3)
2. Before the tap, the page requests nothing from huggingface.co, no `.wasm` file and no vector file. (C1)
3. The figure on the button is the measured transfer of everything the tap downloads, rounded to whole megabytes. (A4)
4. The row is 44 px tall in every state at 360, 390, 768 and 1280 px, and the status line and the list do not move when the state changes. While a load runs, no sentence but the one for a slow connection stands still for more than eight seconds. (D3)
5. With the model ready, each of the three buttons ranks the question in the box, marks itself as in use, and the right paragraph of a test question is marked in each mode. (A5)
6. The band "How it works" names the method the steps belong to, and the steps show real values from the last search. (A5)
7. Every state in the table can be reached and reads as written. (D3)
8. Keyboard only: the load button, the three switch buttons and "Try again" are reachable, show the focus ring, and focus is never lost to the page after a press, in any state and at any point of the load. (E3)
9. At 360 px there is no sideways scroll in any state, and every control is at least 44 by 44 px. (B2)
10. Every number in the new paragraph of the proof equals `results/results.json`. (A4)

## Out of scope

Reranking (issue 3). Running the model in a worker. WebGPU. Showing the three rankings side by side. Remembering the chosen method between visits. Telling a visitor whose browser already holds the model that nothing will be downloaded.

## Decisions taken

- One list and a switch, not three lists side by side. Three columns do not fit a phone, and a switch lets the visitor watch one question change rank.
- The first tap selects Meaning, since that is what the button offered.
- The model's files come from huggingface.co at a pinned revision, which is what the eval downloads. The runtime and the vectors come from this site.
- The plain WebAssembly build of the runtime is used, not the default one with WebGPU support: it is half the size, and a question of a dozen words needs no graphics card.
- The model runs on the page's main thread. One question takes tens of milliseconds, so it runs at most once every 300 ms while the visitor types, where keywords wait 150 ms for a pause. Running at most that often, in place of waiting for a pause, keeps the list answering through a slowly typed question.
- The figure on the button is typed by hand from the measured transfer, like the two file sizes already on the page.
- The percentage counts the three large parts, the weights, the runtime and the vectors, each at the size it has on the wire. Together they are 98.7 percent of the download, so the figure stays within a few points of the bytes that have arrived. The weights alone are 82 percent, but the runtime is 3.7 MB and took 19 seconds of its own on a slow line when it was left uncounted. The build writes the runtime's size into the page, unpacked and gzipped, and the weights' and the vectors' sizes come from `results/results.json`, so every total is known at the press. If the server says it sends the runtime at another size, for example unpacked, the page counts that size.
- The code that loads the model is loaded on the press as well (`src/ui/engine.ts`), together with the vector search, so the first view's script carries only the row and its sentences.
- The page downloads the runtime's two files itself and hands the runtime their bytes. The library would fetch them, but only once the weights are in, which left the longest silent moment of the load at its end. A download the page makes itself can also be tried again: a start the runtime has already failed cannot be.
- The proof stays as it is: the headline figures, the field and the recall ladder are the keyword method's.

## Owner decisions and exceptions

- 2026-12-06, decided on issue 2 from the measurements of issue 26: the page loads the 8-bit build on request and says its size on the control, the metrics table keeps the full-precision scores, and the page says how often a live ranking differs.
- No exception to a rule has been asked for or taken.
