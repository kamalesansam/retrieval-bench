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
