# Review: A second read, in the browser

## Round 1, 2026-12-09

Reviewer: a fresh agent, not the builder. Branch `3-reread-in-browser` (pull request 36), commit 322b362, tested on the built page at http://localhost:4173/retrieval-bench/ with Python Playwright and Chromium. Both real models were downloaded from huggingface.co in every run. The probe `daily-build/scripts/probes/retrieval-bench/reread.py` was read but not used: every result below comes from my own scripts.

What was tested: 360, 390, 430, 768, 1024 and 1280 px. Rest, loading (real, sampled every 40 ms), "slow" (weights request held for 9.5 s), "100%" while the model starts (seen in the real load), ready, failed load by a refused request, failed load by corrupt weights, retry after failure, offline after load, empty box, a question with no matching words, typing with Reread in use, Enter, "Show one it misses" three times, "Try a test question", switching through all four methods, keyboard only, the metrics disclosure, and the network before the press. The first-view bundle was compared with a build of `main` made in a throwaway worktree, since removed.

### Checklist

**A. Design**
- A1. PASS. The diff was scanned against rules 1 to 45: no gradient, no shadow, no blur, no new colour, no icon, no emoji, no em dash, no italic, no pill, no loader. Progress is text inside the pressed button.
- A2. PASS. The only CSS added is a gap of `--s2` and a `stroke-dasharray`. Both use existing tokens or no colour.
- A3. PASS. No new family or weight. The status line and the step values use Plex Sans with `tabular-nums`. Nothing is under 12 px. The headlines are unchanged.
- A4. PASS. Every figure in the two new proof paragraphs matches `results/results.json`: 87.3% and 75.6% (recall@1 0.8732 and 0.7564), 5,810 report questions, 86.0% and 73.3% held out, 23 MB and 91 MB (23,143,499 and 90,992,115 bytes), 2.6% moved (278 of 10,570), and 213 ms p50 on "Apple M3 Pro". The table column reads 0.873, 0.973, 0.983, 0.987, 0.917 and 0.934, which equals `rerank.metrics`. No buzzwords and no em dashes.
- A5. PASS. The list is the real merged top 20 reordered by the real 8-bit cross-encoder. Test question 7,077 came back first with its paragraph marked (`.is-right` count 1).

**B. Phone first**
- B1. PASS. `reread-390.jpg` and `reread-1280.jpg` are in place, plus loading, metrics, rest and steps at both widths.
- B2. PASS. At 360 px there is no sideways scroll in any state, including with the metrics open (the table is 328 px in a 328 px box). No visible control is under 44 by 44 px. "Both" is exactly 44 px wide.
- B3. PASS. All links are https. Nothing relies on `localStorage`. The model files come over https from a pinned revision.
- B4. PASS. No viewport units were added. Nothing animates.

**C. Performance**
- C1. PASS. The first-view `main` script is 22,330 bytes gzipped, against 21,269 on `main`: 1,061 bytes more, inside the 2 KB line. The HTML grows by 592 bytes gzipped. The reranker's 10,570 ranks are only in `reranker-*.js` (2,148 bytes gzipped), which loads on the press.
- C2. Does not apply: the change adds no image.
- C3. PASS. Nothing new moves. The figure is text.
- C4. See the builder's runs in `daily-build/log/2026-12-09/lighthouse/`.

**D. Motion and states**
- D1. PASS. Everything is visible at rest. The fourth button shows only once search by meaning is ready, as the spec says.
- D2. PASS. There is no motion to reduce.
- D3. PASS. Every state in the spec's table was reached and reads as written, apart from a failure while ranking (see the Noted list). Empty: "Type a question. Try a test question". No matching words: ranked, five results, steps filled in. Offline after load: the reread runs. Failed load: the button is back at "Reread, 23 MB", the sentence reads as written, the method stays as it was (Both, then Meaning), and the question and the list stay. A retry succeeds.
- D4. PASS. The new button is a `.textbtn` with the existing hover and press states, and nothing else got one.

**E. Quality gates**
- E1. FAIL. DESIGN.md was not touched on this branch and now contradicts the page. "Method switch: a group of three text buttons" is now four. The 12 px switch gap, the progress figure inside the pressed button with `aria-disabled`, the dash-dot fourth line on the curve and the Reread steps list are not recorded. DESIGN.md section 3 asks for these to be added first.
- E2. FAIL. A critique of the metrics table: the new `#scores .settings .name { white-space: normal }` lets every hyphenated model name break, at every width.
  - At 1280 px both headers orphan "v2": "all-MiniLM-L6- / v2" and "ms-marco-MiniLM-L-6- / v2". The Reranked column takes 209 of 552 px, so the Dense and Hybrid figures crowd together ("0.625 0.756").
  - On `main`, "all-MiniLM-L6-v2" stayed whole, so this is a regression for the Dense column too.
  - At 360 and 390 px the Reranked header runs to four broken lines ("ms- / marco- / MiniLM-L- / 6-v2"), which makes the header row 142 px tall.
- E3. PASS. The new button is reached by Tab (five presses from the search box). It shows the 2 px accent ring on `:focus-visible` in every state. Focus stayed on it through a real load: 0 samples off it in about 900 samples. While loading its accessible name is "Reread, loading", then "Reread, starting", and it is marked disabled. A second Enter during the load sent no new request.
- E4. PASS. Nothing writes data. The fetches go to huggingface.co at the commit pinned in `scripts/source.ts`.

**F. Done means**
- F1. PASS. See the acceptance criteria below.
- F2. PASS. There are no TODOs, placeholders or commented-out code in the diff. `npm test` passes 122 of 122 and `tsc --noEmit` is clean.

### Acceptance criteria

1. PASS. No breach of rules 1 to 45, and no new colour, family or weight. Checked from the diff and the computed styles.
2. PASS. Before the press, no request matched `ms-marco` or `reranker-`, either after the page loaded or after the first model was ready. Checked over the CDP network log.
3. PASS. The press transferred 23,361,867 bytes: the weights (23,157,047 bytes), the tokenizer and config files, and the 2.6 KB chunk. That rounds to 23 MB, which is what the button says.
4. PASS. One line of buttons at 360, 390, 430, 768, 1024 and 1280 px.
   - At 360 px this was checked in every real state.
   - At the other widths it was checked with each label put into the button: "23 MB", "99%", "slow", "100%" and ready.
   - The switch row (44 px), the status line and the list kept their exact top and height through the real load, the slow state, the failure and a 3-line status sentence.
5. PASS. The status line reads "Ranked 2,067 paragraphs both ways and reread the top 20 in N ms." and is followed by the test-question sentence. The right paragraph is marked.
6. PASS. Real scores ("Scores from -11.2 to 9.9."). Positions read "It was first before the second read too." and, for a question with no matching words, "It was number 5 before the second read."
7. PASS. The table and the curve show Reranked from `results.rerank`. The line is drawn dash and dot, and the legend names it. Every number in the two paragraphs matches (A4).
8. PASS. Every state was reached (D3). The sentence for a model that fails while it ranks is the same constant, and its path (`failReread`: rest label, switch to Both, sentence, list kept) was checked by reading the code only. See the Noted list.
9. PASS. See E3.
10. PASS. See B2.

### Told apart

PASS. Beside the five siblings on `looks/board.png` (pale green Caslon form, buff Baskerville sheet, salmon news-serif chart, bone and bordeaux didone book, ivory flared-Roman slip), this page is still the only charcoal hero with a yellow accent and a display Garamond. The fourth button adds nothing that borrows from any of them.

### Refined

PASS. The voice is still Cormorant Garamond 600 and is unchanged. The new parts are Plex Sans text buttons and a dash-dot hairline, with nothing heavy, condensed or blocky. The broken model names in the table are a layout fault, listed under E2.

### Verdict: FAIL

1. **Metrics table headers (E2).** Remove the blanket `#scores .settings .name { white-space: normal }`.
   - Keep each model name whole at 768 px and wider, as `main` did for "all-MiniLM-L6-v2".
   - Below the wide layout, let a name break at one chosen point only: after "ms-marco-", and after "all-" if Dense needs it. Use non-breaking hyphens (U+2011) for the rest of each name, or a narrow-width-only rule. No line should be only "v2", "6-v2" or "ms-".
   - Check that the Reranked column no longer squeezes the Dense and Hybrid figures together at 1280 px.
   - Screenshot the open table again at 360, 390 and 1280 px, and recheck that there is no sideways scroll at 360 px.
2. **DESIGN.md (E1).** Update the "Method switch" entry: four text buttons, a gap of `--s2` (12 px) and why. Describe the fourth button's states: "Reread, 23 MB", "Reread, N%", "Reread, slow", "Reread, 100%" and "Reread", with `aria-disabled` and the hidden "loading" or "starting" name. Add to the "Steps" entry that Reread has its own four steps. Add to "Charts and marks" that the fourth series is dash and dot.

### Noted, not failed

- While loading, Chromium computes the accessible name as "Reread , loading", with a space before the comma, because the visible figure is a separate aria-hidden span. Putting the comma inside the hidden span's neighbour, or setting an `aria-label` on the button for the loading states, would remove it.
- The status line prints four-digit times without a separator ("in 2643 ms"). Every other number on the page has one ("2,067"). A slow phone will show five digits.
- I could not force a failure while ranking from outside the page, so that path was checked by reading the code only.
- In one run, a weights request held by Playwright and then aborted after about 10 s left the button at "Reread, slow". A refused request and corrupt weights both failed correctly, so this looks like a Playwright routing artifact rather than a page fault. Worth one manual check with a dropped connection.
- The table and the paragraphs say "Reranked" while the switch says "Reread". The spec chose this on purpose; noted only for consistency.
- At 360 px the chart legend puts "Reranked" alone on a second line. It is readable and nothing overflows.

## Round 2, 2026-12-09

Reviewer: a fresh agent, not the builder and not the round 1 reviewer. Branch `3-reread-in-browser` (pull request 36), commit 5d3ec2e, on the built page at http://localhost:4173/retrieval-bench/ (the served `main-CjE5eRu8.js` carries the new `top 20` column, so `dist/` matches the commit). Tested with my own Python Playwright scripts in Chromium. Both real models were downloaded from huggingface.co in every run. The probe `reread.py` was read and not used. The screenshots in `docs/specs/screenshots/reread-*.jpg` were opened before any code.

What was tested: 360, 375, 390, 414, 430, 768, 1024 and 1280 px. Rest, a real load sampled through every label, keyboard only from the search box, a second Enter during the load, "slow" (weights held 9.5 s), a refused request, corrupt weights, a slow load that then fails, retry, offline after load, empty box, a question with no matching words, typing with Reread in use, Enter, "Try a test question", "Show one it misses" three times, all four methods in turn, the metrics disclosure at every width, and the network before the press.

### Checklist

**A. Design**
- A1. PASS. The fix commit adds one CSS comment and changes header text only. No rule from 1 to 45 is broken anywhere in `git diff main...3-reread-in-browser`: no gradient, shadow, blur, new colour, icon, emoji, em dash, italic, pill or loader.
- A2. PASS. The chart strokes resolve to `--fg` and `--quiet`. The only new CSS values are `--s2` and a `stroke-dasharray`.
- A3. PASS. Fonts in use at 360 px are Cormorant Garamond 600 and Plex Sans 400 and 600 only, with nothing under 12 px (the smallest is 12.25 px, the subscript in log2, which predates this branch). The table cells and the status line set `tabular-nums`. The button's percentage measures the same width for "11%", "44%" and "88%" (96.1 px each), because Plex Sans digits are tabular by default.
- A4. PASS. The two proof paragraphs on the page read 87.3%, 75.6%, 5,810, 86.0% and 73.3%, 23 MB, 91 MB, 2.6%, 213 ms and "Apple M3 Pro". These match `rerank.metrics` recall@1 0.8732, `methods.hybrid` 0.7564, `split.reportQuestions` 5810, `rerank.heldOut` 0.8596, `hybrid.heldOut` 0.7329, `rerankQ8.model.bytes` 23,143,499, `rerank.model.bytes` 90,992,115, `rerankQ8.moved` 278 of 10,570, and `rerankQ8.latency` 213 ms on "Apple M3 Pro". The Reranked column reads 0.873, 0.973, 0.983, 0.987, 0.917 and 0.934, which matches `rerank.metrics` when rounded. The model name now sits in that paragraph, as the spec says.
- A5. PASS. The list is the real merged top 20, reordered by the real 8-bit model. Test question 2,596 is "ranked 4" with `.is-right` on its row (count 1). For "who founded the university", step 4 reads "Best match: University of Chicago. It was first before the second read too."

**B. Phone first**
- B1. PASS. `reread-390.jpg`, `reread-1280.jpg`, and loading, metrics, rest and steps at both widths, are all re-shot on this commit.
- B2. PASS. At 360 px there is no sideways scroll at rest, while loading, when ready, when failed or with the metrics open: `scrollWidth - innerWidth` is 0, and the table is 328 px in a 328 px box. No visible control on the page is under 44 by 44 px ("Both" is 44 by 44).
- B3. PASS. The new links are https (pull request 36, huggingface.co). Nothing uses `localStorage`.
- B4. PASS. No viewport units were added and nothing animates.

**C. Performance**
- C1. PASS. The first-view `main` script is 22,331 bytes gzipped, 1 byte more than in round 1 and still within 2 KB of `main`. The reranker code is only in `reranker-*.js` (2,278 bytes gzipped), which arrived on the press.
- C2. PASS (does not apply). The branch adds no image.
- C3. PASS. Nothing new moves.
- C4. PASS. The builder's runs in `daily-build/log/2026-12-09/lighthouse/pr36-run1..3.json` are mobile, on this page, at 05:52Z (commit 322b362): 96, 100 and 100. The changes since then are header text and a comment inside a closed disclosure, and the first-view script grew by 1 byte. Not re-run, as briefed.

**D. Motion and states**
- D1. PASS. Everything is visible at rest. The fourth button stays hidden until search by meaning is ready.
- D2. PASS. There is no motion to reduce.
- D3. PASS. Every state in the spec's table was reached and reads as written:
  - Empty: "Type a question. Try a test question".
  - No matching words ("zzqx vvbn"): five rows, the steps filled in, "Scores from -11.3 to -8.8."
  - Offline after load: the reread runs (2,388 ms).
  - Refused weights, from Both: the sentence, the rest label, Both still in use, and the question, the list and the geometry unchanged. A retry succeeds.
  - Corrupt weights, from Meaning: the same, with Meaning kept.
  - "Reread, slow" at 9.5 s, and Keywords still ranks meanwhile.
  - A failure while ranking was checked from the code only (`failReread`). See the Noted list.
- D4. PASS. The fourth button is a `.textbtn` with the existing states. Nothing else gained a hover state.

**E. Quality gates**
- E1. PASS. Round 1's fix item 2 is done. DESIGN.md now records four buttons with the `--s2` gap and why (measured: 3.5 px to spare at 360, against "3 px" in the text), the fourth button's five labels, `aria-disabled` and the hidden ", loading" and ", starting", the second read's four steps, and the dash and dot line `10 4 1 4` (the CSS matches). `npm test` passes 122 of 122 and `tsc --noEmit` is clean.
- E2. FAIL. Round 1's fix item 1 is only partly addressed, and what is left is justified with a claim that measures false.
  - Fixed: no line is "v2", "6-v2" or "ms-" at any width. The Reranked header is "Reranked / top 20" everywhere. At 768, 1024 and 1280 px "all-MiniLM-L6-v2" stays whole. At 1280 px Dense is 154 px and Hybrid 72 px, so the figures no longer crowd together. The header row is 103 px at 360 and 390 px, down from 142.
  - Not met: at 360, 375 and 390 px the Dense header still breaks at two hyphens ("all- / MiniLM- / L6-v2", four lines with "Dense"). Round 1 asked for one chosen break.
  - The comment added to `src/styles/app.css` says a name breaks "on a phone, never from 430 px up". The commit message says "no header has to break at 430 px and up". At 414 and 430 px Dense breaks as "all-MiniLM- / L6-v2".
  - Neither DESIGN.md nor the spec records the rule for model names in that header.
  - The re-shoot at 360 px that round 1 asked for is missing (there is no `reread-metrics-360.jpg`).
  - Measured for the fix: one break does not fit 360 px with the other columns as they are. With "all-" breakable and the rest non-breaking, the table needs 345 px in a 328 px box. With only "MiniLM-L6-v2" kept whole, it needs 361 px. So the two breaks may be the right answer at 360 px, but then they have to be stated truthfully.
- E3. PASS. Tabbing from the search box reaches "Reread, 23 MB" in five presses, with a 2 px `rgb(255, 214, 10)` solid outline at a 2 px offset on `:focus-visible`. Focus and the visible ring held for the whole real load, 0 samples off. The accessible name went "Reread, 23 MB", then "Reread , loading" (disabled), then "Reread" (pressed). A second Enter mid-load sent no new weights request (2 before, 2 after). Focus stayed on the button after the load and after a failure.
- E4. PASS. Nothing writes data. Fetches go to huggingface.co at the pinned revision `a09144355adeed5f58c8ed011d209bf8ee5a1fec`.

**F. Done means**
- F1. PASS. All 10 acceptance criteria below pass.
- F2. PASS. No TODOs, placeholders, lorem ipsum or commented-out code. The one inaccurate comment is graded under E2.

### Acceptance criteria

1. PASS. No breach of rules 1 to 45, and no new colour, family or weight (A1 to A3).
2. PASS. Over the CDP network log, nothing matched `ms-marco` or `reranker-` before the press. This held after page load, after search by meaning was ready, and after switching all three methods, "Try a test question", "Show one it misses", opening the metrics and an Enter search.
3. PASS. The press transferred 23,361,739 bytes: the weights at 23,156,921, `tokenizer.json` at 198,260, two config files and the 2,619-byte chunk. That rounds to 23 MB, which is what the button says.
4. PASS. The switch holds one 44 px line at 360, 390, 430, 768, 1024 and 1280 px with each label put in: "23 MB", "99%", "slow", "100%" and ready. At 360 and 1280 px, through real loads, the row, the status line and the list kept their exact top and height in every sample. The same held after the slow and the failed states.
5. PASS. The status reads "Ranked 2,067 paragraphs both ways and reread the top 20 in 3805 ms." For a test question it adds the test-question sentence. The right paragraph is marked.
6. PASS. "These steps show the merged ranking read a second time." Only `steps-rerank` is shown. It shows real scores ("Scores from -8.2 to 7.7.") and real positions.
7. PASS. The table, the curve and the legend ("BM25, Dense, Hybrid, Reranked") come from `results.rerank`. The paragraph numbers match (A4).
8. PASS. Every state in the spec's table was reached and reads as written (D3), apart from a failure while ranking, which was checked from the code only.
9. PASS. See E3.
10. PASS. See B2.

Also checked:
- Typing with Reread in use: the old list stays on screen, and the reread starts about 440 ms after the last key is observed, which matches the 500 ms of quiet.
- Enter starts the search at once (status 2,787 ms, list replaced at 2,790 ms after the last key).
- "Show one it misses" three times gave questions 671, 4,571 and 1,504. Their full-precision codes in `rerank.ranks` are "0", "c" and "0", all misses, and Reread stayed in use.

### Told apart

PASS. Beside the five sketches on `looks/board.png` (the pale green Caslon form, the buff Baskerville sheet, the salmon news-serif chart, the bone and bordeaux didone book, and the ivory flared-Roman slip), this is still the only charcoal hero with a yellow accent and a display Garamond. The change adds one text button and a header word.

### Refined

PASS. The voice is still Cormorant Garamond 600. The new parts are Plex Sans text buttons, a dash and dot hairline, and a lighter table header than in round 1. Nothing is heavy, condensed or blocky.

### Verdict: FAIL

34 of 35 lines pass, and 1 fails (E2).

1. **Metrics table header (E2).** Make the stated rule true and record it.
   - Either change the comment in `src/styles/app.css` (and the line in the spec's Decisions) to what happens: Dense's name breaks at its hyphens below 768 px, once at 414 to 430 px and twice at 360 to 390 px. Add why: one break does not fit 360 px, since the table then needs 345 px in a 328 px box.
   - Or change the layout so that the comment holds: whole from 430 px, one break below.
   - Either way, add the rule for model names in the metrics header to DESIGN.md's component list.
   - Add `reread-metrics-360.jpg`.

### Noted, not failed

- Round 1's stuck "Reread, slow" after an abort is explained. transformers.js retries the weights request once after a failure, and the earlier test held that retry. With the first request held 9.5 s and then reset, and the retry refused, the page fails correctly: the sentence shows and the button is back at "Reread, 23 MB". Two requests were seen.
- The accessible name while loading is still "Reread , loading", with a space before the comma (round 1 note, not changed).
- The status line still prints four-digit times without a separator ("in 3805 ms") while every other number has one (round 1 note).
- The `#reread` button does not set `tabular-nums`, though DESIGN.md says the meaning row's percentage is in tabular digits. Plex Sans digits are tabular by default, so nothing visible changes. Setting it would match the documented pattern.
- A reread blocks the page's one thread for 2.4 to 5.6 s on this Mac, and keys typed meanwhile land only afterwards. This is within the spec (workers are out of scope), but it is the slowest moment on the page.
- When a second-model load finishes, Reread becomes the method in use even if the visitor picked another method during the load. The spec asks for this, but it can surprise someone who switched away.
- A failure while ranking still could not be forced from outside the page, so it was checked from the code only.

## Round 3, 2026-12-09

Reviewer: a fresh agent, not the builder and not the round 1 or round 2 reviewer. Branch `3-reread-in-browser` (pull request 36), commit 4c3199c, on the built page at http://localhost:4173/retrieval-bench/. Tested with my own Python Playwright scripts in Chromium. The screenshots in `docs/specs/screenshots/reread-*.jpg` were opened before any code.

What I relied on: `git diff 5d3ec2e 4c3199c` changes one CSS comment, one TypeScript doc comment, one line of DESIGN.md, one paragraph of the spec, this file, and adds `reread-metrics-360.jpg`. No behaviour changes, and the served script is still `main-CjE5eRu8.js`, the same file round 2 tested. So the download, loading, failure, keyboard and network results of rounds 1 and 2 stand and were not repeated. I re-ran: the header breaks at every even width from 320 to 1440 px, overflow at 360 px with the metrics open, the switch at 360 px after a real load of search by meaning, the proof paragraphs and the Reranked column against `results/results.json`, `npm test` and `tsc --noEmit`.

### The header breaks, measured

Dense's setting "all-MiniLM-L6-v2", line by line, from 342 to 1440 px in 2 px steps (fonts loaded: Cormorant Garamond 600, IBM Plex Sans 400 and 600):

| Width | Lines |
|---|---|
| 342 to 392 px | all- / MiniLM- / L6-v2 |
| 394 to 430 px | all-MiniLM- / L6-v2 |
| 432 to 456 px | all-MiniLM-L6- / v2 |
| 458 to 958 px | whole |
| 960 to 982 px | all-MiniLM-L6- / v2 |
| 984 px and up | whole |

At the briefed widths the stated rule holds: two breaks at 360 and 390 px (and 375), one at 414 and 430 px, none at 768, 1024 and 1280 px. The table is 328 px in a 328 px box at 360 px.

But the rule as written, "never from 768 px up", is false. From 960 px the wide layout starts and the table narrows to 414 px, so at 960 to 982 px Dense breaks once, and it leaves "v2" alone on the last line (screenshot taken at 960 px, header row 83 px against 64 px at 984 px). The same "v2" line appears at 432 to 456 px. A lone "v2" is the line round 1 asked to remove and round 2 recorded as gone "at any width".

### Checklist

**A. Design**
- A1. PASS. The round 3 diff is comments and docs. The branch diff was graded in round 2 and nothing in it has changed: no rule from 1 to 45 is broken, and the new lines have no em dash, emoji or TODO (grepped).
- A2. PASS. No colour value changed. The served CSS and script are those of round 2.
- A3. PASS. Fonts loaded are Cormorant Garamond 600 and IBM Plex Sans 400 and 600 only. The table figures are unchanged and set in tabular digits.
- A4. PASS. The two proof paragraphs read 87.3%, 75.6%, 5,810, 86.0%, 73.3%, 23 MB, 91 MB, 2.6%, 213 ms and "Apple M3 Pro". They match `rerank.metrics.recall.1` 0.8732, hybrid 0.7564, `split.reportQuestions` 5810, `rerank.heldOut` 0.8596, hybrid held out 0.7329, `rerankQ8.model.bytes` 23,143,499, `rerank.model.bytes` 90,992,115, `rerankQ8.moved` 278 of 10,570 (2.63%), and `rerankQ8.latency.p50Ms` 213 on "Apple M3 Pro". The model name ms-marco-MiniLM-L-6-v2 matches `rerank.model.id`. The Reranked column reads 0.873, 0.973, 0.983, 0.987, 0.917, 0.934, each equal to `rerank.metrics` rounded to three places.
- A5. PASS. Real merged top 20 and the real model, as tested in round 2; no behaviour changed.

**B. Phone first**
- B1. PASS. `reread-metrics-360.jpg` now exists (328 by 2273, the open disclosure) and shows the header as served: "all- / MiniLM- / L6-v2". The 390 and 1280 px shots are present.
- B2. PASS. At 360 px with the metrics open, `scrollWidth - innerWidth` is 0, with the table 328 px in a 328 px box. Overflow first appears below 342 px, outside the tested widths. The switch buttons are each 44 px tall, "Both" 44 by 44.
- B3. PASS. No change since round 2: https links only, no `localStorage`.
- B4. PASS. No viewport units added, nothing animates.

**C. Performance**
- C1. PASS. The served `main` is the same file as round 2 (22,331 bytes gzipped). The comments are stripped by the build.
- C2. PASS (does not apply). No image added to the page.
- C3. PASS. Nothing moves.
- C4. PASS. The builder's mobile runs in `daily-build/log/2026-12-09/lighthouse/` scored 96, 100 and 100 on 322b362. Since then only header text and comments changed, inside a closed disclosure. Not re-run, as briefed.

**D. Motion and states**
- D1. PASS. Visible at rest. The switch row stays hidden until search by meaning is ready, as before.
- D2. PASS. No motion.
- D3. PASS. Relied on round 2's run of every state; no behaviour changed in 4c3199c.
- D4. PASS. No new hover state.

**E. Quality gates**
- E1. PASS. `npm test` passes 122 of 122 and `tsc --noEmit` is clean.
- E2. FAIL. Round 2's fix list is done for the briefed widths: the comment, DESIGN.md and the spec now state "twice at 360 to 390 px, once at 414 to 430 px", with the reason (345 px of a 328 px box), and the 360 px shot is added. But all three also say "never from 768 px up", and that is false: at 960 to 982 px the name breaks once as "all-MiniLM-L6- / v2". The ranges between the stated ones are left out too, and at 432 to 456 px the one break also leaves "v2" alone. The rule is stated truthfully only at the seven sample widths, not as a rule.
- E3. PASS. Unchanged since round 2. The comments touch no markup or focus style.
- E4. PASS. Nothing writes data.

**F. Done means**
- F1. PASS. All 10 acceptance criteria below pass.
- F2. PASS. No TODOs, placeholders or commented-out code. The false comment is graded under E2.

### Acceptance criteria

1. PASS. No breach of rules 1 to 45, no new colour, family or weight (A1 to A3).
2. PASS. Relied on round 2 (nothing matching `ms-marco` or `reranker-` before the press); no loading code changed.
3. PASS. Relied on round 2 (23,361,739 bytes on the press, "23 MB" on the button); the button still reads "Reread, 23 MB".
4. PASS. At 360 px, after a real load of search by meaning, the four buttons sit on one 44 px line with each label put in: "Reread, 23 MB" (row ends at 341 px, a 19 px gutter), "Reread, 99%", "Reread, 100%", "Reread, slow" and "Reread". The other widths and the no-shift samples were done in round 2 and nothing has changed.
5. PASS. Relied on round 2; the 390 and 1280 px shots show "Ranked 2,067 paragraphs both ways and reread the top 20" with the right paragraph marked.
6. PASS. Relied on round 2; no change to the steps.
7. PASS. The table, curve and legend come from `results.rerank`, and every figure matches (A4).
8. PASS. Relied on round 2 (D3).
9. PASS. Relied on round 2 (E3).
10. PASS. No sideways scroll at 360 px with the metrics open (B2).

### Told apart

PASS. No pixel of the page changed since round 2, which judged it against `looks/board.png`: still the only charcoal hero with a yellow accent and a display Garamond.

### Refined

PASS. Unchanged since round 2: Cormorant Garamond 600 for the voice, Plex Sans for the rest, nothing heavy or condensed.

### Verdict: FAIL

34 of 35 lines pass, and 1 fails (E2).

1. **Metrics table header (E2).** The rule still says something the page does not do. Either:
   - state it as measured in `src/styles/app.css`, DESIGN.md section 2 and the spec's Proof paragraph: two breaks to 392 px, one to 456 px (at 432 to 456 px as "all-MiniLM-L6- / v2"), whole from 458 to 958 px, one break again at 960 to 982 px where the wide layout's table is 414 to 425 px, whole from 984 px; or, simpler and better,
   - keep "L6-v2" whole (for example a non-breaking hyphen, U+2011, in that part of the setting, or wrap "L6-v2" in a `nowrap` span), so no line is ever "v2" alone, then re-measure every width from 360 to 1440 px and write the rule from that sweep, not from the sample widths.

### Noted, not failed

- The sweep found overflow below 342 px (21 px at 320 px). That is outside the tested widths and the 360 px floor.
- Round 2's notes stand: "Reread , loading" has a space before the comma, the status line prints "3805 ms" without a separator, `#reread` does not set `tabular-nums` (Plex digits are tabular already), a reread blocks the thread for seconds, and a finished load switches to Reread even if the visitor moved away.
- The spec's acceptance criterion 4 lists 360, 390, 768 and 1280 px, while DESIGN.md's tested widths include 430 and 1024. The criterion still passes at all of them.

## Round 4, 2026-12-09

Reviewer: a fresh agent, not the builder and not the round 1, 2 or 3 reviewer. Branch `3-reread-in-browser` (pull request 36), commit cb99b7c, on the built page at http://localhost:4173/retrieval-bench/. The served script is `main-9ZP4-JCW.js`, and it carries the new `wbr` code from `settingSpan`, so `dist/` matches the commit. Tested with my own Python Playwright scripts in Chromium. The screenshots `reread-metrics-360.jpg`, `-960.jpg` and `-1280.jpg` were opened before any code.

What I relied on: `git diff 4c3199c cb99b7c` changes `settingSpan` in `src/ui/scores.ts` (a setting of three or more hyphen parts becomes nowrap pieces joined by `<wbr>`, the last two parts kept as one piece), one CSS comment, one line of DESIGN.md, one paragraph of the spec, this file and two screenshots. Nothing touches loading, the switch, the states, focus or the network, so the download, state, keyboard and network results of rounds 1 to 3 stand and were not repeated. I re-ran: the header sweep at every even width from 340 to 1440 px with the metrics open, sideways scroll, the switch at 360 px after a real load of search by meaning, the table and the proof paragraphs against `results/results.json`, `npm test`, `tsc --noEmit`, and the first-view script size.

### The header breaks, measured

Every header cell was read line by line from per-character rects, at every even width from 340 to 1440 px (fonts loaded: Cormorant Garamond 600, IBM Plex Sans 400 and 600).

| Width | Dense's setting | Header row | Sideways scroll |
|---|---|---|---|
| 340 px | all- / MiniLM- / L6-v2 | 103 px | 1 px (below the 360 px floor) |
| 342 to 392 px | all- / MiniLM- / L6-v2 | 103 px | none |
| 394 to 456 px | all-MiniLM- / L6-v2 | 83 px | none |
| 458 to 958 px | whole | 64 px | none |
| 960 to 982 px | all-MiniLM- / L6-v2 | 83 px | none |
| 984 to 1440 px | whole | 64 px | none |

No line at any width is "v2", "6-v2", "L6-" or "ms-". The other headers read "BM25 / k1 0.9, / b 0.75" (or one settings line from 458 px), "Hybrid / k 2" and "Reranked / top 20", and their settings never break inside. The table is exactly as wide as its box at every width from 342 px; at 340 px the table pushes the page 1 px wide. The rule in `src/styles/app.css`, DESIGN.md section 2 and the spec's Proof paragraph ("twice at 342 to 392 px, once at 394 to 456 px and at 960 to 982 px, whole everywhere else") matches this sweep at every one of the 551 widths. The three screenshots show the same: "all- / MiniLM- / L6-v2" at 360, "all-MiniLM- / L6-v2" at 960, whole at 1280.

### Checklist

**A. Design**
- A1. PASS. The round 4 diff adds a `wbr` element and nowrap spans, no style values. No rule from 1 to 45 is broken: no em dash, emoji or TODO in the added lines (grepped), no new colour, shadow, radius or icon.
- A2. PASS. No colour value changed in the diff.
- A3. PASS. Fonts loaded are Cormorant Garamond 600 and IBM Plex Sans 400 and 600 only. The table figures are unchanged and set in tabular digits.
- A4. PASS. The two proof paragraphs read 87.3%, 75.6%, 5,810, 86.0%, 73.3%, 23 MB, 91 MB, 2.6%, 213 ms and "Apple M3 Pro", matching `rerank.metrics` recall@1 0.8732, hybrid 0.7564, `rerank.heldOut` (5,810 questions, 0.8596), hybrid held out 0.7329, 23,143,499 and 90,992,115 bytes, 278 of 10,570 moved and 213 ms p50. All 24 figures of the table equal `methods[*].metrics` and `rerank.metrics` rounded to three places (0 mismatches, checked by script).
- A5. PASS. Relied on rounds 2 and 3; the ranking code did not change.

**B. Phone first**
- B1. PASS. `reread-metrics-360.jpg`, `-390.jpg`, `-960.jpg` (new) and `-1280.jpg` (re-shot) are present and show the header as served.
- B2. PASS. At 360 px with the metrics open, `scrollWidth - innerWidth` is 0, before and after loading search by meaning; the table is 328 px in a 328 px box. The switch buttons are 44 px tall, "Both" 44 by 44.
- B3. PASS. No change since round 2: https links only, no `localStorage`.
- B4. PASS. No viewport units added, nothing animates.

**C. Performance**
- C1. PASS. The first-view `main` script is 22,377 bytes at `gzip -9`, 46 more than in rounds 2 and 3, so 1,108 bytes over `main`'s 21,269, within the 2 KB line. No new request before the press.
- C2. PASS (does not apply). No image added to the page.
- C3. PASS. Nothing moves.
- C4. PASS. The builder's mobile runs in `daily-build/log/2026-12-09/lighthouse/` scored 96, 100 and 100 on 322b362. Since then only header markup inside a closed disclosure and 46 gzipped bytes changed. Not re-run, as briefed.

**D. Motion and states**
- D1. PASS. Visible at rest; the switch row stays hidden until search by meaning is ready.
- D2. PASS. No motion.
- D3. PASS. Relied on round 2's run of every state; cb99b7c changes no state code.
- D4. PASS. No new hover state.

**E. Quality gates**
- E1. PASS. `npm test` passes 122 of 122 and `tsc --noEmit` is clean.
- E2. PASS. Round 3's fix item is done by its second, preferred route: "L6-v2" is one nowrap piece, so no line is ever "v2" alone, and the rule was re-written from a full sweep. My own sweep of 340 to 1440 px matches the stated ranges exactly in all three files. The header is two or three tidy lines where it breaks and whole elsewhere.
- E3. PASS. The `wbr` and spans add no text: each header's text is unchanged ("Dense all-MiniLM-L6-v2"). Focus and the switch are unchanged since round 2.
- E4. PASS. Nothing writes data.

**F. Done means**
- F1. PASS. All 10 acceptance criteria below pass.
- F2. PASS. No TODOs, placeholders or commented-out code; the comments now say what the page does.

### Acceptance criteria

1. PASS. No breach of rules 1 to 45, no new colour, family or weight (A1 to A3).
2. PASS. Relied on rounds 1 and 2 (nothing matching `ms-marco` or `reranker-` before the press); no loading code changed.
3. PASS. Relied on round 2 (23,361,739 bytes on the press); the button still reads "Reread, 23 MB".
4. PASS. At 360 px, after a real load of search by meaning, the four buttons sit on one 44 px line (top 378 px for all four) with each label put in: "Reread, 23 MB" (right edge 341 px), "Reread, 99%" (328), "Reread, 100%" (338), "Reread, slow" (329) and "Reread" (285). Other widths and the no-shift samples: round 2, unchanged.
5. PASS. Relied on round 2; no ranking code changed.
6. PASS. Relied on round 2; no change to the steps.
7. PASS. Table, curve and legend come from `results.rerank`, and every figure matches (A4).
8. PASS. Relied on round 2 (D3).
9. PASS. Relied on round 2 (E3).
10. PASS. No sideways scroll at 360 px with the metrics open (B2); every control at least 44 by 44 px.

### Told apart

PASS. Beside the five sketches on `looks/board.png` (pale green Caslon form, buff Baskerville sheet, salmon news-serif chart, bone and bordeaux didone book, ivory flared-Roman slip), this is still the only charcoal hero with a yellow accent and a display Garamond. The change is where one header line breaks.

### Refined

PASS. The voice is Cormorant Garamond 600, the fittings Plex Sans. The header now breaks only between whole name parts, which reads cleaner than round 3's lone "v2". Nothing is heavy, condensed or blocky.

### Verdict: PASS

35 of 35 lines pass.

### Noted, not failed

- At 340 px, below the 360 px floor, the table pushes the page 1 px wide. DESIGN.md says it overflows below the floor; it first does at 340 px.
- Round 2's notes stand: "Reread , loading" has a space before the comma, the status line prints "3805 ms" without a separator, `#reread` does not set `tabular-nums` (Plex digits are tabular already), a reread blocks the thread for seconds, and a finished load switches to Reread even if the visitor moved away.
- The spec's acceptance criterion 4 lists 360, 390, 768 and 1280 px, while DESIGN.md's tested widths include 430 and 1024 (round 3 note).
