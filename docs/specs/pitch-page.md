# Pitch page

## Goal

A visitor who has never heard of retrieval understands in five seconds what this project does, sees it work without doing anything, and can check every claim. It serves the site's one goal: show real, measured engineering.

## Phone, 390 px

At rest, top to bottom:

1. **Top bar** (charcoal): the name on the left, "Source on GitHub" on the right.
2. **Hero** (charcoal): the headline in three lines, the standfirst, then the search. The search box holds a real test question and the five best paragraphs are listed under it. The first row is a paper block marked "Right paragraph".
3. **Proof** (paper): headline, one paragraph, the four recall figures, the field of 10,570 marks with its legend, the note on how the scores are made, and a closed disclosure with all six metrics.
4. **Why it matters** (charcoal): headline and two short paragraphs.
5. **How it works** (paper): headline, then four numbered steps that explain the search in the hero.
6. **What is next** (charcoal): headline, six roadmap rows, then the primary button to the source.
7. **Footer** (paper): credit and licences.

On tap:

- A result row opens to show its whole paragraph.
- "Show the top ten" lists ten rows. "Try a test question" runs a random test question. "Show one it misses" runs one the search gets wrong.
- A mark in the field shows that question and its outcome under the field, with a button that runs it in the search box and scrolls there.
- Typing in the search box ranks as you type. A question that matches nothing yet keeps the last ranking on screen. The sentence that says so comes on submit, or after one second without typing.

## Laptop, 1280 px

One wide layout from 960 px wide and 600 px tall. The hero puts the headline and standfirst in the left three fifths and the search in the right two fifths. Every later band puts its headline (and, in the proof, the recall figures) in the left half and its content in the right half. Content is at most 1280 px wide with a 56 px inset at most.

## Content

Numbers in braces come from `results/results.json` at build time.

**Head.** Title: "retrieval-bench: a search engine measured on {questions} questions". Description: "Ask a question and get the right paragraph back. A search engine written from scratch, running in your browser and scored on {questions} test questions." Social card: "retrieval-bench" and "A search engine written from scratch, scored on {questions} test questions. Try it in your browser." Web manifest: "A search engine written from scratch and measured on a public set of test questions."

**Skip link.** "Skip to the search".

**Top bar.** "retrieval-bench". "Source on GitHub".

**Hero.** h1: "Ask a question. Get the right paragraph back." Standfirst: "A search engine written from scratch, running in your browser. On {questions} test questions it puts the right paragraph in its top ten {r10} of the time."

**Search.** Label: "Ask about any of {articles} Wikipedia articles". Button: "Search". Row mark: "Right paragraph". Between the search box and the status line sits the row for the language model, "Load search by meaning, 28 MB" at rest (`docs/specs/meaning-search.md`). Text buttons: "Show the top ten" (then "Show the top five"), "Try a test question", "Show one it misses". Hint: "The test questions load on request, 260 KB.", then "Loading the questions.", then "{questions} test questions loaded." Disclosure: "See the {articles} articles", holding "The list appears when the paragraphs have loaded." and then the article titles. Name of the result list for screen readers: "Ranked paragraphs". Without JavaScript: "The live search needs JavaScript. The numbers on this page do not."

Status lines:

- Loading: "Loading {passages} paragraphs, 580 KB."
- Slow, after 8 s: "Still loading. A slow connection can take a while."
- Indexed: "Indexed {passages} paragraphs in N ms."
- Searched: "Ranked {passages} paragraphs in N ms." For a test question, add "Test question N: the right paragraph came back first.", "... is ranked N." or "... is not in the top ten."
- Empty: "Type a question." with the button "Try a test question" beside it.
- Only common words: "Every word in that question is too common to search on. Add a name, a place or a date."
- No match: "No paragraph has those words." with the button "Try a test question" beside it.
- Error: "The paragraphs did not load. Check your connection." with the button "Try again".
- Questions loading, when asked for from the status line: "Loading the questions."
- Questions failed: "The questions did not load. Check your connection and try again." under the lower buttons. In the status line: "The questions did not load. Check your connection." with the button "Try a test question" beside it.

The featured question is test question 3,854, "Who was the first person in space?", from the Apollo program article. `scripts/eval.ts` fails if the search stops ranking its paragraph first.

**Proof.** h2: "In the top five, nine times in ten." Paragraph: "Each test question was written from one paragraph. The test asks one thing: does the search bring that paragraph back, and how high?" Figures: "Came back first {r1}", "In the top five {r5}", "In the top ten {r10}", "In the top twenty {r20}". Caption: "Each mark is one of the {questions} test questions, in the order the test set lists them." Text for screen readers: "{questions} marks, one for each test question. {nFirst} came back first, {nTop} more were in the top ten and {nMiss} missed the top ten." Legend: "Came back first: {nFirst}", "In the top ten: {nTop}", "Missed the top ten: {nMiss}". Readout at rest: "Tap a mark to read its question. The questions load on request, 260 KB." While the questions load: "Loading the questions." Readout after a tap: "Question N: (the question) The right paragraph came back first." or "... was ranked N." or "... missed the top ten." If the questions fail: "The questions did not load. Check your connection and tap a mark again." Button: "Run it in the search box". Note: "A script in the repo produces every score on this page. Each pull request runs it again on all {questions} questions, and the build fails if the scores do not match the ones shown here." Links: "See the results file", "See the check that runs". Disclosure: "See all six metrics and the recall curve". Inside it: the table (caption "Retrieval metrics on the test set", columns "Metric" and one per method, each headed by the method's name with its settings on the line under it: "BM25", "k1 0.9, b 0.75", then "Dense", "all-MiniLM-L6-v2", then "Hybrid", "k 2"; rows Recall@1, 5, 10, 20, MRR@10, nDCG@10), "Dense is search by meaning. A small language model turns each question and each paragraph into {denseDims} numbers, and the paragraph whose numbers are closest comes first. On this test set BM25 finds more right paragraphs than Dense, whether you read the top one or the top twenty." (the build fails if the recall curves stop saying so), "The two miss different questions. Dense has the right paragraph in its top ten for {denseOnly} questions where BM25 does not, and BM25 for {bm25Only} where Dense does not.", "Hybrid merges the two rankings by position, so a paragraph near the top of either list rises. It has the right paragraph in its top ten for {hybridR10} of the questions, against {r10} for BM25. BM25 alone still puts it first a little more often." (the build fails if either comparison stops being true), "The settings of BM25 and Hybrid were picked on {tuneQuestions} of the questions, taken from half of the articles. On the other {reportQuestions}, which had no say in the choice, the top-ten figures are {heldOutHybrid} for Hybrid, {heldOutBm25} for BM25 and {heldOutDense} for Dense.", "A language model's arithmetic differs a little from one processor to the next. So the check lets each Dense and Hybrid score differ by {denseTolerance}, while every BM25 score has to match exactly.", "Recall@k is the share of questions whose paragraph is in the top k. MRR@10 averages one over the rank of that paragraph, counting zero below rank 10. With one right paragraph per question, nDCG@10 is one over log2(rank + 1).", "Read these as numbers for this test set. Its {passages} paragraphs come from {articles} articles, which makes the search easier than searching all of Wikipedia.", and the chart with the caption "Recall@k for k from 1 to 20.", a legend under it with a sample of each line beside its name ("BM25" solid, "Dense" dashed, "Hybrid" dotted), the axis labels "k (paragraphs read)" and "recall", and the title "Recall@k for BM25, Dense and Hybrid" for screen readers. The chart has no value labels: the table above it has the exact figures, and so does the chart's description for screen readers.

**Why it matters.** h2: "Wrong paragraph in, wrong answer out." "An AI assistant does not know your documents. A search step picks a few paragraphs, and the model writes its answer from those." "If the search picks the wrong ones, the answer is wrong, however good the model is. retrieval-bench tests that search step on its own, so every change to it shows up as a number."

**How it works.** h2: "From your question to a ranking." "These steps follow the search box at the top. Change the question and they change with it." From first paint the four steps show the featured question: the eval writes its words, counts and best match into the results file, and the build writes them into the HTML. When the box is emptied: "The steps appear when the search at the top has a question."

1. "Read the question", then the question.
2. "Drop the common words", then the words with the dropped ones struck through. "Words such as “the” and “of” are in almost every paragraph, so they cannot tell one paragraph from another." (Measured: “the” is in 99.0% of the paragraphs, “of” in 95.4%.)
3. "Weigh each word by how rare it is", then a table with the columns "Word", "Paragraphs with it" and "Weight": one row per word with its count and a bar. Table caption for screen readers: "How many of the {passages} paragraphs have each word, and how much the word weighs". "A word in fewer of the {passages} paragraphs says more about which one you want, so it weighs more." With no word left: "No words are left to weigh."
4. "Score every paragraph and sort", then "Best match: (article title)." and "Every one of the {passages} paragraphs gets a score, and the highest comes first." With no word left: "No words are left to score." With no match: "No paragraph has any of these words." The timing stays in the status line of the search, so this step has no text that changes length between first paint and the first live search.

"The keyword method is called BM25. Its index is written from scratch in TypeScript, with no search library. Search by meaning runs the all-MiniLM-L6-v2 language model in your browser." Links: "Read the index code", "Read the vector search code", "Read the merge code". Since issue 2 the steps follow the method in use: `docs/specs/meaning-search.md` has the steps for Meaning and for Both.

**What is next.** h2: "The baseline is set. Now to beat it."

1. "Keyword search". "BM25, written from scratch and scored on every test question." Shipped. Links to pull request 9.
2. "Search by meaning". "A language model matches a question to a paragraph even when they share no words. It runs in your browser." Shipped. Links to pull request 30.
3. "Both at once". "Keyword and meaning rankings merged into one list, scored on every test question." Shipped. Links to pull request 25.
4. "A second read". "A stronger model re-reads the top twenty and reorders them." Next. Issue 3.
5. "Where it fails". "The questions every method misses, grouped by cause." Planned. Issue 4.
6. "Smaller vectors". "How much accuracy is lost when the embeddings are stored in less space." Planned. Issue 6.

"The source, the tests and the results file are public." Primary button: "Open the source on GitHub". Text link: "Read the case study".

**Footer.** "A project by Sam Kamalesan. Code under the MIT licence. Questions and paragraphs from SQuAD v1.1 by Rajpurkar and others, used under CC BY-SA 4.0. The paragraph files served here carry the same licence. The language model is all-MiniLM-L6-v2 by the sentence-transformers project, in the ONNX conversion by Xenova, under the Apache 2.0 licence." Links: "Sam Kamalesan on GitHub", "SQuAD v1.1", "CC BY-SA 4.0", "all-MiniLM-L6-v2".

**404.** Title: "Page not found: retrieval-bench". Description: "This page does not exist. Go back to the retrieval-bench search." h1: "This page does not exist." "The link may be old, or the address may have a typo." Button: "Go to the search". Image: a real screenshot of the search, alt "The retrieval-bench search listing the five best paragraphs for a test question".

## Motion

The four moments in DESIGN.md section 10, and nothing else. The hero search runs once and takes about 2 s, so it needs no pause control. A tap, click or key press in the search ends it at once. Under reduced motion the question and the ranking are there from the start.

## Data and states

Inputs: `public/data/corpus.json` (580 KB over the wire, on load), `public/data/questions.json` (260 KB, only on request), `results/results.json` (bundled).

| State | Design |
| --- | --- |
| Empty | "Type a question." with "Try a test question" beside it in the status line. The list keeps its height. |
| Loading | Five skeleton rows with the size of real rows. The list holds the height of five rows, the field holds its final size and the four steps of "How it works" are in the HTML from first paint, before the script runs. The status line says what is loading and how big it is. |
| Error | One sentence and "Try again". Whatever the visitor typed stays in the box and is searched once the load succeeds. |
| Offline | Once the paragraphs are loaded the search needs no network. The questions file fails with its own sentence, and the same button tries again. Loading and failure show where the visitor pressed: under the lower buttons, and in the status line when "Try a test question" was pressed there ("Loading the questions.", then on failure "The questions did not load. Check your connection." with the button still beside it). |
| Slow network | Text and layout first. After 8 s the status line says it is still loading. |
| No results | "No paragraph has those words." with "Try a test question" beside it in the status line. While the visitor is typing, the last ranking stays; the sentence comes on submit or after one second without typing. The list keeps its height. |
| Permission denied | Does not apply: the page asks for no permission. |
| Validation | Does not apply: any text is a valid question. The two sentences for unusable questions appear in the status line on submit or after a pause, never in the middle of a word. |
| Success | The ranking itself, with the timing in the status line. |

## Budget

JS 25 KB gzipped on first view (22 KB since issue 2, which added the method switch, the steps of two more methods and the scores of the search as the page runs it). The language model and everything it needs load only on request, 28 MB (`docs/specs/meaning-search.md`). CSS 8 KB gzipped. Fonts 71 KB (70,236 bytes in three files; the serif headline face is 7 KB heavier than the condensed one it replaced). No hero image. First view under 800 KB.

## Acceptance criteria

1. No breach of rules 1 to 45. (A1)
2. Every colour in the CSS is one of the six tokens in DESIGN.md or one of the three band properties. (A2)
3. Two families, three files, sentence-case headlines, no italic, tabular numbers, nothing under 12 px, no digits in h1 or h2. (A3)
4. Every number on the page equals `results/results.json`. (A4, A5)
5. At 360 and 390 px there is no horizontal scroll, gutters are at least 16 px and every button, input and summary is at least 44 by 44 px. (B2)
6. The h1 holds three lines and every h2 two lines at 360, 390 and 1280 px. (B1)
7. Nothing waits at opacity 0 for an observer. The hero search finishes in under 5 s and is skipped under reduced motion. (D1, D2)
8. Every state in the table can be reached and reads as written. (D3)
9. Keyboard only: every control is reachable, the focus ring is visible on both grounds, and the skip link works. (E3)
10. Lighthouse mobile performance is 90 or more, and the page is inside the budget. (C1, C4)

## Out of scope

Reranked retrieval (issue 3). A dark mode switch. Dense and hybrid search in the browser were out of scope here and shipped with issue 2: their spec is `docs/specs/meaning-search.md`.

## Decisions taken

- The copy speaks to the visitor and lets the product be the subject. It does not use "I".
- The proof shows the four figures, then the field of marks. The recall curve stays in the disclosure. With the dense method (issue 18) and the hybrid (issue 5) it has three lines, but the headline figures, the field and the search are still BM25, so the curve is detail for a reader who wants it.
- Each further method adds a column and a line in another stroke (dashed, then dotted) and no colour. With two lines the names sat on the chart. With three the curves run a few pixels apart on a phone, so since issue 5 the names sit in a legend under the chart, in the same pattern as the legend of the field.
- The field shows questions in test-set order, so harder articles show as lighter streaks. Sorting them would hide that.
- The field is a pointer feature. Keyboard users reach the same questions through "Try a test question" and "Show one it misses".
- The roadmap is static HTML, so it is there without JavaScript. A run that ships a step edits its row.
- Primary buttons sit on dark bands only, because the accent has 1.24:1 against the paper.
- Paragraphs from the test set and text the visitor types are shown as they are, em dashes included. The script marks them `data-quoted`. Rule 40 is applied to the page's own copy.
- Footer links are link controls of 44 px under the legal sentence, not links inside it.
- The file sizes on the page (580 KB and 260 KB) are typed by hand from the gzipped files. The scores are not: they come from the results file.
- The results file drops the commit hash. It named a branch commit that a squash-merge removes.
- Headings use the headline face's standard ligatures, so fi in "five" and Th in "The" and "This" are joined. Tracking alone would switch them off and leave the f of "five" touching its i.
- The 404 headline breaks after "This page" at every width. Left to the browser it set on one line in the fallback face and on two after the swap on tablets, and the page moved.

## Owner decisions and exceptions

- 2026-12-04, Sam: "make it look attractive, like the person should have a good experience, like a startup pitch, imagine like an investor is watching it".
- 2026-12-04, Sam, on the rule list: "follow these btw and build it".
- 2026-12-04, Sam, on the first headline face (Sofia Sans Condensed 700): it read as a game font. "find luxury typography". The headlines are now Cormorant Garamond 600, a display Garamond, with their sizes, leading and fallback measured again (issue 22). If it is withdrawn, the earlier face and scale are in commit a4b57a5.
- Waiting on Sam, default shipped: the headlines are set at 600, the semibold of the new face. The owner's rules ask for the headline face in one bold weight. The owner asked for the face, not for a weight: 600 is the builder's choice, because the bold of this face loses its fine strokes. Step titles and the four large figures are set at 400 for the same request.
- No other exception to a rule has been asked for or taken.
- Waiting on Sam, default shipped: the field of marks answers to a pointer only. Keyboard users reach the same questions through "Try a test question" and "Show one it misses".
- Waiting on Sam, default shipped: the page has no analytics, and the way to reach Sam is the GitHub profile link in the footer.
- Waiting on Sam, default shipped: rule 40 is applied to the page's own copy. Paragraphs quoted from the test set keep their own punctuation.
