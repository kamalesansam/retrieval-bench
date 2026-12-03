# Pitch page: review

## Round 1, 2026-12-04

**Verdict: FAIL.** 17 of 24 checklist lines pass. 7 of 10 acceptance criteria pass. Eleven fixes are listed at the end, most important first.

What was reviewed: branch `11-pitch-page`, the build served locally (the HTML matches `dist/` byte for byte). Everything below was measured in headless Chromium from 320 to 1920 px wide, with the screenshots read before the code. `npm test` (43 tests), `npm run typecheck` and `npm run eval:check` pass. Other browser engines and real phones were not tested.

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | FAIL | Rule 44. Step 2 says “was” is in almost every paragraph. It is in 960 of 2,067 (46.4%). No other breach found: computed styles show no gradient, shadow, blur, radius, margin, italic or capitals, and the sources hold no em dash or emoji. |
| A2 Colours are tokens | PASS | Every painted colour on both grounds computes to one of the six token values. |
| A3 Type | PASS | Two families, weights 400, 600 and 700, and the shipped files render on all 26 text elements sampled. Sentence case. Smallest text is 12.25 px (one subscript), then 14 px. Every digit in the UI face is 0.6 em wide, so numbers are tabular everywhere. |
| A4 Copy | FAIL | The “was” claim above. “A script in the repo produces every number on this page” is too wide: 260 KB and 580 KB are typed by hand. The chart axis says “passages” where the page says “paragraphs”. No buzzwords, em dashes or emojis. |
| A5 Real content | PASS | A real search, a real ranking, real counts. All 13 outbound links answer 200. |
| B1 Screenshots at both widths | PASS | Current 390 and 1280 px screenshots came with the review request and were read first. The copies saved in the repo are older (fix 11). |
| B2 Phone layout and tap targets | FAIL | At rest there is no sideways scroll from 320 to 1920 px and gutters are 16 px. A pasted long string widens the page to 560 px at 390 px. The three footer links are 18 px tall. |
| B3 In-app browsers | PASS | Only https links. No use of browser storage. |
| B4 Viewport units | PASS | `svh` once, on the 404. No `dvh`. |
| C1 Script budget | PASS | Script 9.5 KB gzipped (budget 20). CSS 3.5 KB (8). Fonts 62.9 KB (63). First view about 662 KB (800). |
| C2 Images | PASS | The page has none. The 404 image is 29 KB in a modern format with a fallback, has its size set, and sits in the first view. |
| C3 What animates | PASS | Transitions on transform only. One opacity fade of 0.4 s. |
| C4 Mobile performance score | PASS | Three runs: 100, 98, 98. Largest paint at 0.8 s, blocking time 30 to 50 ms. Layout shift was 0, 0.09 and 0.09 (see D3). |
| D1 Nothing hidden at rest | PASS | Every element computes to opacity 1 once the first ranking is in. The code has no scroll observer. |
| D2 Reduced motion | PASS | The question and the ranking are in place 0.13 s after load. No typing, no fade, transitions off. |
| D3 States | FAIL | Slow network: the result list has no height until the script runs, then the page jumps 487 px. Error, empty and no-match collapse the same list. Typing at a normal pace makes it vanish and come back. |
| D4 Hover and press | PASS | Only on buttons, links, result rows and disclosures. |
| E1 Interface audit | FAIL | Open findings: fixes 7, 10 and 11. |
| E2 Design critique at 390 px | FAIL | Open findings: fixes 6, 8 and 9. |
| E3 Accessibility | PASS | Landmarks, one h1, headings in order, a labelled input, 29 tab stops in reading order, a ring that shows on both grounds, text contrast of 14.26:1 and 11.46:1. An automated accessibility audit scores 100 on both pages. |
| E4 Security of writes | PASS | Nothing writes data. No storage, cookies or third-party requests. All dynamic text is set as text, never as markup. |
| F1 Acceptance criteria | FAIL | Criteria 1, 5 and 8 fail. |
| F2 No leftovers | PASS | The diff holds no to-do notes, filler copy or disabled code. |
| G Site essentials | PASS | The 404 page is in the site's own style. Both pages have their own title and description. The share image is 1200 by 630. Icons, a manifest, robots.txt and sitemap.xml are there. The one image has alt text. Each page has a way on. No personal data is collected. Two points are left to the owner below. |

### Acceptance criteria

| # | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| 1 | No breach of rules 1 to 45 | FAIL | Rule 44, the “was” sentence. |
| 2 | Every colour is one of the six tokens or the three band properties | PASS | The stylesheets hold no other colour and the computed styles agree. |
| 3 | Two families, three files, sentence case, no italic, tabular numbers, nothing under 12 px, no digits in h1 or h2 | PASS | As A3. No h1 or h2 holds a digit, the 404 included. |
| 4 | Every number on the page equals `results/results.json` | PASS | Checked 10,570, 2,067, 48, 3,854, the four recall figures, the three counts under the field, the six metrics and the four word counts in step 3. Five tapped marks agreed with the live search. The two download sizes are not in that file. They match the gzip sizes today (582 KB and 264 KB). |
| 5 | At 360 and 390 px no horizontal scroll, gutters of 16 px, every button, input and summary 44 by 44 px | FAIL | At rest it holds: gutters 16 px, smallest control 68 by 44 px. A pasted address or a 45-letter word makes the page scroll sideways (560 and 454 px wide at 390 px, the same at 360 px). |
| 6 | The h1 holds three lines at 360, 390 and 1280 px | PASS | The same three lines at each width: “Ask a question.”, “Get the right”, “paragraph back.” |
| 7 | Nothing waits at opacity 0. The hero search ends in under 5 s and is skipped under reduced motion | PASS | It starts 0.17 s after load and is done at 2.2 s. Under reduced motion it does not run. |
| 8 | Every state in the table can be reached and reads as written | FAIL | Every sentence appears as written. The slow-network row says layout comes first. It does not (fix 1). |
| 9 | Keyboard only: every control reachable, ring visible on both grounds, skip link works | PASS | Every button, link, input and summary is reached. The skip link moves focus into the search box. The field of marks is pointer only, as the spec decided. |
| 10 | Mobile performance of 90 or more, inside the budget | PASS | 100, 98, 98. Budget as C1. |

### Design critique, 390 px

What works. The first screen says what the project does in one sentence and shows a real question already answered. The right paragraph as a paper block in the charcoal band is the one strong image, and it is real output. Two type roles, one accent, no cards, icons or filler bands. Nothing reads as a template. A first-time visitor gets it within five seconds at 390 by 844. With browser bars taking the height down to about 664 px, the paper block starts at the fold and the status line above it still says the right paragraph came back first.

What weakens it.

- Under the field there is a blank of 140 px that nothing explains. It reads as a layout fault (fix 6).
- In step 3 the bar runs against the number beside it and is never named (fix 8).
- The third legend sample can barely be seen (fix 9).
- Text buttons have no underline at rest, so on a touch screen “Try a test question” and its neighbours read as bold sentences. This follows DESIGN.md, so it is noted and left to the owner.
- At 1280 px the left half stays empty for 600 to 700 px beside the steps and beside the roadmap. The spec lays it out that way. Noted only.

### Fix list

1. **Reserve the height of the result list.** Unblocks D3 and criterion 8. `#hits` is 1 px tall until the script adds the skeleton rows. When the first paint comes before the script, everything under the search box drops 487 px. With the script 1.5 s late the layout shift is 0.096 at 390 by 844, 0.090 at 412 by 823, 0.075 at 360 by 800 and 0.077 at 1280 by 800. Two of the three performance runs hit it on localhost. The same list collapses on the error, on an empty box and on a no-match, and the tools jump back up 487 px. Change: give the list the height of five rows in CSS, or put the five skeleton rows in the HTML, and keep that height whenever the list holds fewer than five rows. Two smaller cases of the same kind: the field's box is reserved at 448 px and drawn at 476 px at 390 px (368 and 485 px at 1280 px), and at 360 px the longest status sentence takes three lines where two are reserved.

2. **Do not say “no match” in the middle of a word.** Unblocks D3 and criterion 8. The search runs 150 ms after each key. At a normal typing pace the status line says “No paragraph shares a word with that question” after “Wh” and “Every word in that question is too common” after “In”, and the list empties each time. Typing “In which year did the Normans conquer England?” at 170 ms per key gives four jumps of 487 px in the first eight keys. At 1280 by 800 the next band flashes into view each time. Change: while the visitor is typing, keep the last ranking on screen. Show those two sentences on submit (Enter or the Search button), or once the visitor has stopped typing for about a second.

3. **Correct the sentence in step 2.** Unblocks A1 (rule 44), A4 and criterion 1. “Words such as “the” and “was” are in almost every paragraph” is true for “the” (2,046 of 2,067, 99.0%) and false for “was” (960, 46.4%). “in” is in 1,896 (91.7%). Change the example word or the claim, in `index.html` and in the spec. In the same pass: where the page says a script produces every number, say “every score”, or fill the two download sizes at build time. On the chart axis, change “passages” to “paragraphs”.

4. **Let long input wrap.** Unblocks B2 and criterion 5. Paste `https://en.wikipedia.org/wiki/Computational_complexity_theory` into the search box at 390 px. Step 1 prints it on one line and the page becomes 560 px wide. A 45-letter word makes it 454 px, through step 2 and the step 3 table, which is set not to wrap. Change: allow breaks inside long strings in `#step-question`, in `#step-words` and in the first column of the weights table.

5. **Give the three footer links a 44 px target.** Unblocks B2. The credit link, the dataset link and the licence link are 18 px tall. At 390 px the last two sit on neighbouring lines, 21 px apart. Change: make each target at least 44 px tall without overlap, or have the owner record an exception for links inside a sentence in the spec.

6. **Close the blank under the field.** Unblocks E2. At rest there are 140 px of empty band between the readout and the next paragraph at 390 px, and 161 px at 1280 px. The gap between blocks elsewhere is 48 px. It comes from the three lines kept for the readout plus the row kept for the hidden “Run it in the search box” button. Change: do not hold that space before a mark is tapped. The visitor's own tap may move what follows.

7. **Keep “paragraph back.” together in the h1.** Unblocks E1. From about 492 to 959 px wide the headline breaks as “Get the right paragraph” and then “back.” alone. That covers every tablet width, and DESIGN.md lists 768 px as tested.

8. **Say what the bar in step 3 measures.** Unblocks E2. Each row shows a word, a count and a bar. The bar is the word's weight, so it gets longer as the count beside it gets smaller (360 short, 28 long), and nothing names it. Change: label it, with a column head or one short sentence.

9. **Make the third legend sample visible.** Unblocks E2. The sample for “Missed the top ten” is a 1 px outline in the hairline tone, 1.26:1 against the paper. Change: draw that outline in the text colour.

10. **Announce the questions message.** Unblocks E1. When the questions file fails, only `#sample-hint` changes, and it is not a live region. A screen reader user who presses “Try a test question” hears nothing. Change: add `role="status"` to `#sample-hint`.

11. **Bring the documents back in line with the build.** Unblocks E1.
    - Retake `docs/specs/screenshots/pitch-page-390.jpg`, `pitch-page-1280.jpg` and `docs/screenshot.png` once the fixes are in. They show an older build: 6,146 px tall at 390 px against 6,214 now, 4,928 against 5,040 at 1280 px, and the three text buttons on one row.
    - Spec: the phone wireframe and the second decision put the field before the four figures. The build shows the figures first. Make them agree. Add the strings the build has and the spec lacks: the skip link, the article-list line, the readout's failure line, the three step lines for unusable questions, the chart labels, the table heads and captions, the field's label for screen readers, the share description, and the 404 title and description.
    - DESIGN.md: add the type values the stylesheet uses and the file does not list (h3 leading 1.3, stat leading 1.1 and tracking -0.02em, standfirst measure 30rem, the reserved heights of 3em and 4.5em). The tapped mark's outline is 1 px, not 2. The self-running search stops on input inside the search block only, not on any tap. Section 9 names a “demo checker” that is not in the repo.

### Left to the owner

- Rule 40 and quoted text. 98 of the 2,067 source paragraphs contain an em dash, and one shows in row 3 of the default ranking at 768 px. This review treated verbatim source text as exempt. A line in the spec would settle it.
- Text buttons with no underline at rest (see the critique).
- The field of marks is pointer only by a recorded decision. Keyboard users get random test questions, not a chosen mark. Criterion 9 passes on that basis.
- The page has no analytics, and the only contact route is the profile link in the footer. If both are intended, the spec should say so.
- Not testable here: how the host serves the 404 and compresses the two data files (the 580 KB and 260 KB figures assume gzip), the font swap on a phone that has no Arial, other browser engines, and real in-app browsers. Performance was measured on localhost with simulated throttling.

## Round 2, 2026-12-04

**Verdict: FAIL.** 20 of 24 checklist lines pass. 9 of 10 acceptance criteria pass. All eleven round 1 fixes are in. Four fixes are listed at the end: one is a new fault that came with a round 1 fix, one is a side effect of what round 1 asked for, one was missed in round 1, one is a leftover.

What was reviewed: the new build served locally (HTML, script and stylesheet match `dist/` byte for byte), with the same methods as round 1: script held back after first paint, typing at a normal pace, pasted long strings, tap targets, and widths from 320 to 1920 px, in headless Chromium. `npm test` (43 tests), `npm run typecheck` and `npm run eval:check` pass.

### Round 1 fixes

| # | Round 1 fix | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Reserve the height of the result list | Fixed | With the script held 1.5 s after first paint the layout shift is 0 at ten sizes from 320 by 640 to 1920 by 1080 (round 1: up to 0.096). The list is 488 px before and after. The field has the same size before and after the script at 40 widths. The longest status sentence takes three lines at 320 to 360 px and three are held. The error line is 2 px taller than the held height at 320 to 430 px. |
| 2 | No “no match” in the middle of a word | Fixed | Typing at 170 and 220 ms per key, at 390 and 1280 px: no jump and no sentence. The sentence comes 1.0 s after the last key, or at once on Enter. |
| 3 | Correct the sentence in step 2 | Fixed | It names “the” (2,046 of 2,067, 99.0%) and “of” (1,972, 95.4%). The note says “every score”. The axis reads “k (paragraphs read)”. The manifest holds no number. |
| 4 | Let long input wrap | Fixed | Seven long strings (a pasted address, words of 45 and 81 letters, 70 digits, 120 letters) at 320, 360, 390, 768 and 1280 px: the page never gets wider than the screen. The wrap rule brought a new fault, fix 1 below. |
| 5 | 44 px footer targets | Fixed | The three footer links are 44 px tall. No visible control is under 44 px at 13 sizes. |
| 6 | Close the blank under the field | Fixed | The gap under the readout is 51 px at 360, 390, 768 and 1280 px (was 140 and 161). The button row is hidden until a mark is tapped. |
| 7 | Keep “paragraph back.” together | Fixed | The same three lines at every width from 320 to 1300 px. |
| 8 | Say what the bar measures | Fixed | Heads “Word”, “Paragraphs with it” and “Weight”, and a sentence that gives the direction. The table's layout fails on phones, fix 1 below. |
| 9 | Third legend sample | Fixed | Its outline computes to the text colour, 14.26:1. |
| 10 | Announce the questions message | Fixed | `#sample-hint` has `role="status"`. |
| 11 | Documents in line with the build | Fixed | The repo screenshots are 6,239 and 4,998 px tall, as the page is now. The spec has the built order and all 116 strings are in the build. DESIGN.md lists the type values, the 1 px ring and the held heights, and no longer names a missing tool. |

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | PASS | No breach found. Step 2 is now true. Computed styles and sources are as clean as in round 1. |
| A2 Colours are tokens | PASS | The same five painted values. The legend outline is now the text colour. |
| A3 Type | PASS | Two families, three weights, smallest text 12.25 px. The new table heads are 14 px at 600. |
| A4 Copy | PASS | The three round 1 points are corrected. The new sentences are true and plain. |
| A5 Real content | PASS | The canvas was read back pixel by pixel at eleven combinations of width and screen density: 7,976 full squares, 1,935 small squares and 659 empty cells, each in its place. Five tapped marks agreed with the live search. |
| B1 Screenshots at both widths | PASS | 390, 768 and 1280 px screenshots came with the request and were read first. The repo copies match the build. They need retaking after fix 1. |
| B2 Phone layout and tap targets | PASS | No sideways scroll from 320 to 1920 px, at rest or with long strings. Gutters 16 px. All 30 visible controls are at least 44 px. |
| B3 In-app browsers | PASS | Only https links. No use of browser storage. |
| B4 Viewport units | PASS | `svh` once, on the 404. No `dvh`. |
| C1 Script budget | PASS | Script 9.6 KB gzipped (budget 20). CSS 3.8 KB (8). Fonts 62.9 KB (63). First view about 663 KB (800). |
| C2 Images | PASS | The 404 image is 30 KB in a modern format with a fallback, 358 by 716 with its size set. |
| C3 What animates | PASS | Transitions on transform only. One opacity fade. |
| C4 Mobile performance score | PASS | Five runs: 99, 100, 100, 100, 100. Layout shift 0 in all five. |
| D1 Nothing hidden at rest | PASS | Opacity 1 everywhere. No scroll observer. |
| D2 Reduced motion | PASS | Question and ranking in place 0.12 s after load. Transitions off. |
| D3 States | FAIL | The hero list now holds still in every state, and loading, error, offline and success read as written. Two faults remain. On a slow network the steps block arrives late and moves the page (fix 2). In the empty and no-match states the way on is off the first screen (fix 3). |
| D4 Hover and press | PASS | Only on buttons, links, result rows and disclosures. |
| E1 Interface audit | FAIL | One stale rule and two stale lines (fix 4). |
| E2 Design critique at 390 px | FAIL | The step 3 table breaks words in the middle (fix 1). The three round 1 findings are fixed. |
| E3 Accessibility | PASS | 29 tab stops in reading order, a ring that shows on both grounds, three live regions, table heads with their scope. An automated accessibility audit scores 100 on both pages. |
| E4 Security of writes | PASS | Nothing writes data. Typed markup stays text. |
| F1 Acceptance criteria | FAIL | Criterion 8 fails. |
| F2 No leftovers | PASS | The diff holds no to-do notes, filler copy or disabled code. |
| G Site essentials | PASS | As round 1. The two points left to the owner are now written in the spec as waiting. |

### Acceptance criteria

| # | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| 1 | No breach of rules 1 to 45 | PASS | None found. |
| 2 | Every colour is one of the six tokens or the three band properties | PASS | Stylesheets and computed styles agree. |
| 3 | Two families, three files, sentence case, no italic, tabular numbers, nothing under 12 px, no digits in h1 or h2 | PASS | As A3. The status line and the readout now set tabular figures as well. |
| 4 | Every number on the page equals `results/results.json` | PASS | Same checks as round 1, and the canvas count above. |
| 5 | At 360 and 390 px no horizontal scroll, gutters of 16 px, every button, input and summary 44 by 44 px | PASS | Holds at rest and with long pasted strings. |
| 6 | The h1 holds three lines at 360, 390 and 1280 px | PASS | And at every width between 320 and 1300 px. |
| 7 | Nothing waits at opacity 0. The hero search ends in under 5 s and is skipped under reduced motion | PASS | Done 2.2 s after load. |
| 8 | Every state in the table can be reached and reads as written | FAIL | Slow network says layout comes first. The steps block still comes late (fix 2). The empty row says the test-question button sits right under the sentence. It sits about 600 px lower (fix 3). |
| 9 | Keyboard only: every control reachable, ring visible on both grounds, skip link works | PASS | As round 1. The field stays pointer only, now recorded as waiting on the owner. |
| 10 | Mobile performance of 90 or more, inside the budget | PASS | 99, 100, 100, 100, 100. Budget as C1. |

### Fix list

1. **Stop the step 3 table from breaking ordinary words.** Unblocks E2. From 320 to 457 px wide the Word column is 51 px, with 35 px for the text. At 390 px, in the default state, “person” reads “pers” then “on”, and “space” reads “spa” then “ce”. With an everyday question all seven words break, “discovered” over three lines. It happens from 320 to 473 px and again from 960 to 1017 px. Cause: the word cells may break anywhere, so the table sizes that column to the head “Word”, while “Paragraphs with it” may not wrap and takes 135 px. Change: give the Word column a real width, for example with a fixed table layout or a middle head that wraps, so that only a word longer than the column breaks. Retake the screenshots after it.

2. **Hold the space of the four steps.** Unblocks D3 and criterion 8. Until the first search has run, “How it works” shows one sentence, 49 px tall at 390 px. The four steps then take 781 px. A visitor who has scrolled there while the paragraphs are loading sees the next band move 733 px. The layout shift is 0.48 at 390 by 844 and 0.35 at 1280 by 800. This is not a regression. It was there in round 1 and that review missed it. Change: show the four steps from first paint, as a skeleton of the featured question (the same lines with the text hidden) or as that question's real steps written into the HTML at build time. Keep the sentence for an emptied box.

3. **Bring the way on back beside the sentence in the empty and no-match states.** Unblocks D3 and criterion 8. With the list held at 488 px, “Try a test question” sits about 600 px under the sentence that points to it. It is off the first screen at 360 by 800, 390 by 844, 430 by 932, 768 by 1024 and 1280 by 800. The spec's empty row still says the button sits right under the sentence. This is a side effect of round 1's fix 1, which asked for the held height. Change: keep the held height and put the action in the status line, the way the error line carries “Try again”. For example, end both sentences with a “Try a test question” text button. Then correct the empty row in the spec.

4. **Remove one stale rule and two stale lines.** Unblocks E1. In `src/styles/app.css` the wide layout still sets `#field { aspect-ratio: 3 / 2 }`. It wins the cascade at 1280 px (the computed value is “3 / 2”). It does nothing where the stylesheet can compute the field's size. In a browser that cannot, it reserves 368 px for a field drawn at 485 px, which is the round 1 fault again. Delete it. In DESIGN.md section 4 the roadmap line still calls the title an “inline link”. The same section now names that component “Row link”. In section 5, `--s7` is said to separate the blocks inside a band, but the stylesheet uses it for the two columns only.

### Left to the owner

- The spec records the reading of rule 40 (it applies to the page's own copy, and quoted text carries `data-quoted`) as a builder decision. The owner should confirm it.
- Text buttons with no underline at rest now include the three footer links.
- The held status line leaves one empty line above the list at 390 and 1280 px and two at 768 px. Noted, not failed.
- Not tested: browsers without the CSS math functions (there the field falls back to rough aspect ratios), a raised default font size (the unbreakable pair in the h1 needs 281 px at a 320 px screen), engines without scroll anchoring (there fix 2 would also move the page for visitors further down), real phones and the host.

## Round 3, 2026-12-04

**Verdict: FAIL.** 22 of 24 checklist lines pass. 9 of 10 acceptance criteria pass. All four round 2 items are fixed. One fix is left, and it is a fault that came with the round 2 fix for the way on.

What was reviewed: the new build served locally (HTML, script and stylesheet match `dist/` byte for byte), with the same methods as rounds 1 and 2, in headless Chromium from 320 to 1920 px wide. `npm test` (43 tests), `npm run typecheck` and `npm run eval:check` pass.

### Round 2 items

| # | Round 2 item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Step 3 table breaks ordinary words | Fixed | Fixed columns of 40, 30 and 30 percent. No word of the featured question or of an everyday question breaks at any width from 320 to 1920 px. No text sticks out of its cell. A word breaks only when it is longer than the column, about 15 letters at 390 px. Fewer than 1 in 100 test questions hold a word that long. |
| 2 | Hold the space of the four steps | Fixed | The four steps are in the HTML from first paint, written from `results/results.json`. The block has the same height before the script and after the first live search at ten sizes, and the same text and bar widths at 390 and 1280 px. With the paragraphs held back and the visitor at “How it works” the layout shift is 0 at 390 by 844 and 1280 by 800 (was 0.48 and 0.35). A fresh run of the project's code gives the same words, counts and best match as the file. |
| 3 | Way on beside the sentence | Fixed, with a new fault | “Type a question.” and “No paragraph has those words.” each carry a “Try a test question” text button, 137 by 44 px, on the first screen from 360 by 800 to 1920 by 1080. The page does not move. What the button says while it waits or fails is out of sight: fix 1 below. |
| 4 | Stale rule and stale lines | Fixed | The wide-layout `aspect-ratio` rule is gone. DESIGN.md says row link and gives `--s7` the column gap only. |

Also checked: the two words kept together in the h1 are now an inline block. The headline holds the same three lines from 320 to 1300 px, and the pair wraps instead of widening the page down to 240 px wide and with text enlarged to 125 percent at 360 px.

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | PASS | No breach found. The new sentences are plain and true. Computed styles and sources are clean. |
| A2 Colours are tokens | PASS | The same five painted values on both grounds. |
| A3 Type | PASS | Two families, three weights, smallest text 12.25 px, the shipped files on all 26 text elements sampled. |
| A4 Copy | PASS | New strings: “Type a question.”, “No paragraph has those words.”, “Best match: Apollo program.” and one sentence under step 4. No buzzwords, em dashes or emojis. |
| A5 Real content | PASS | The steps written into the HTML equal the steps after the first live search, to the pixel. |
| B1 Screenshots at both widths | PASS | 390, 768 and 1280 px screenshots came with the request and were read first. The repo copies match the build (6,239 and 5,001 px tall). |
| B2 Phone layout and tap targets | PASS | No sideways scroll from 320 to 1920 px, at rest, with long strings, or in the empty, no-match and too-common states. Gutters 16 px. No visible control under 44 px at 13 sizes. |
| B3 In-app browsers | PASS | Only https links. No use of browser storage. |
| B4 Viewport units | PASS | `svh` once, on the 404. No `dvh`. |
| C1 Script budget | PASS | Script 9.7 KB gzipped (budget 20). CSS 3.8 KB (8). Fonts 62.9 KB (63). First view about 663 KB (800). |
| C2 Images | PASS | Unchanged. The 404 image is 30 KB with a fallback and its size set. |
| C3 What animates | PASS | Transitions on transform only. One opacity fade. |
| C4 Mobile performance score | PASS | Five runs: 100 each. Layout shift 0 in all five. |
| D1 Nothing hidden at rest | PASS | Opacity 1 everywhere. The steps are now on the page before the script runs, and without JavaScript. |
| D2 Reduced motion | PASS | Question and ranking in place 0.12 s after load. Transitions off. |
| D3 States | FAIL | Loading, slow, error, empty, no match and success hold still and read as written. One fault: the new status-line button says nothing on the first screen while the questions load or when they fail (fix 1). |
| D4 Hover and press | PASS | Only on buttons, links, result rows and disclosures. |
| E1 Interface audit | PASS | No finding beyond the one counted under D3. |
| E2 Design critique at 390 px | PASS | The step 3 table reads cleanly from 320 to 430 px. No new finding. |
| E3 Accessibility | PASS | 29 tab stops at rest, a ring on both grounds, the new button has a ring and a 44 px target. An automated accessibility audit scores 100 on both pages. |
| E4 Security of writes | PASS | Nothing writes data. Typed markup stays text. The build escapes what it writes into the HTML. |
| F1 Acceptance criteria | FAIL | Criterion 8 fails. |
| F2 No leftovers | PASS | The diff holds no to-do notes, filler copy or disabled code. The stale rule is gone. |
| G Site essentials | PASS | As round 2. Three points are written in the spec as waiting on the owner. |

### Acceptance criteria

| # | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| 1 | No breach of rules 1 to 45 | PASS | None found. |
| 2 | Every colour is one of the six tokens or the three band properties | PASS | Stylesheets and computed styles agree. |
| 3 | Two families, three files, sentence case, no italic, tabular numbers, nothing under 12 px, no digits in h1 or h2 | PASS | As A3. |
| 4 | Every number on the page equals `results/results.json` | PASS | The four word counts in step 3 now come from that file too: 320, 360, 28 and 85, the same as a fresh run. |
| 5 | At 360 and 390 px no horizontal scroll, gutters of 16 px, every button, input and summary 44 by 44 px | PASS | Holds at rest, with long strings and in every state tried. |
| 6 | The h1 holds three lines at 360, 390 and 1280 px | PASS | And at every width between 320 and 1300 px. |
| 7 | Nothing waits at opacity 0. The hero search ends in under 5 s and is skipped under reduced motion | PASS | Done 2.2 s after load. |
| 8 | Every state in the table can be reached and reads as written | FAIL | The offline row says the questions file fails with its own sentence. Reached from the status-line button, that sentence is off the first screen and the visitor reads nothing (fix 1). Every other row reads as written. |
| 9 | Keyboard only: every control reachable, ring visible on both grounds, skip link works | PASS | As round 2. The new button is reachable and shows the ring. |
| 10 | Mobile performance of 90 or more, inside the budget | PASS | 100 in five runs. Budget as C1. |

### Fix list

1. **Give the status-line button a visible answer.** Unblocks D3 and criterion 8. In the empty and no-match states, press “Try a test question” beside the sentence while the questions file is slow or cannot load. “Loading the questions.” and “The questions did not load. Check your connection and try again.” are written under the lower buttons, about 640 px down. That is off the first screen at 360 by 800, 390 by 844, 768 by 1024 and 1280 by 800. On the first screen nothing changes: three seconds into a held load, and after a failed one, the status line still reads “No paragraph has those words. Try a test question”. The press looks dead. This came with round 2's fix 3. Change: when the request starts from the status line, show the loading sentence there, and on failure the failure sentence with the button still beside it. Write that into the offline row of the spec.

### Left to the owner

- After the status-line button has run, focus moves to the lower “Try a test question” without scrolling. The ring is out of view until the next key, and two buttons with that name sit next to each other in the tab order. Noted, not failed.
- The error line, and the no-match line at 320 to 360 px, are 2 px taller than the held status height. Noted, not failed.
- In the error state the steps still show the featured question, though no search has run.
- Still waiting on the owner, as the spec records: rule 40 and quoted text, the pointer-only field, and no analytics with the profile link as the only contact. Text buttons with no underline at rest are unchanged.
- Not tested: other browser engines, real phones, the host, and browsers without the CSS math functions.

## Round 4, 2026-12-04

**Verdict: FAIL.** 22 of 24 checklist lines pass. 9 of 10 acceptance criteria pass. The round 3 item is fixed. One fix is left. It is small and rare, and it came with this round's change.

What was reviewed: the new build served locally (HTML, script and stylesheet match `dist/` byte for byte, and only the script differs from round 3), with the same methods as rounds 1 to 3, in headless Chromium from 320 to 1920 px wide. `npm test` (43 tests), `npm run typecheck` and `npm run eval:check` pass.

### Round 3 item

| # | Round 3 item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Give the status-line button a visible answer | Fixed, with a new fault | Pressed in the empty and no-match states at 360 by 800, 390 by 844, 768 by 1024 and 1280 by 800, by pointer, touch and keyboard, 22 runs. With the questions file held, the status line reads “Loading the questions.” on the first screen. When the file fails it reads “The questions did not load. Check your connection.” with a “Try a test question” button of 137 by 44 px beside it. A second failure shows again. A working press runs a test question and leaves no button in the line. The page moves 2 px at most. After a keyboard press, by Enter or Space, focus is on the new button after a failure and in the search box after success, in view and with its ring. After a pointer or touch press the script leaves focus alone and the page does not scroll. The sentence under the lower buttons still changes. The offline row and the status strings in the spec, and the “Way on” line in DESIGN.md, say the same. The change also cancels a timer that the lower buttons rely on: fix 1 below. |

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | PASS | No breach found. The new sentences are plain. Computed styles and sources are clean. |
| A2 Colours are tokens | PASS | The same five painted values on both grounds. The stylesheet is the round 3 file, byte for byte. |
| A3 Type | PASS | Two families, three weights, smallest text 12.25 px, the shipped files on all 26 text elements sampled. |
| A4 Copy | PASS | Two sentences are new in the status line: “Loading the questions.” and “The questions did not load. Check your connection.” No buzzwords, em dashes or emojis. |
| A5 Real content | PASS | The steps in the HTML equal the steps after the first live search. The field was read back pixel by pixel at seven combinations of width and screen density: 7,976 full squares, 1,935 small squares and 659 empty cells. |
| B1 Screenshots at both widths | PASS | 390 and 1280 px screenshots came with the request and were read first. The repo copies match the build (6,239 and 5,001 px tall). |
| B2 Phone layout and tap targets | PASS | No sideways scroll from 320 to 1920 px, at rest, with long strings, and with the new loading and failure lines. Gutters 16 px. No visible control under 44 px at 13 sizes. |
| B3 In-app browsers | PASS | Only https links. No use of browser storage. |
| B4 Viewport units | PASS | `svh` once, on the 404. No `dvh`. |
| C1 Script budget | PASS | Script 9.9 KB gzipped (budget 20). CSS 3.8 KB (8). Fonts 62.9 KB (63). First view 665 KB (800). |
| C2 Images | PASS | Unchanged. The 404 image is 30 KB with a fallback and its size set. |
| C3 What animates | PASS | Transitions on transform only. One opacity fade. |
| C4 Mobile performance score | PASS | Five runs: 100 each. Layout shift 0 in all five. |
| D1 Nothing hidden at rest | PASS | Opacity 1 everywhere. The steps are on the page before the script runs, and without JavaScript. |
| D2 Reduced motion | PASS | Question and ranking in place 0.12 s after load. Transitions off. The status-line button answers the same way. |
| D3 States | FAIL | Loading, slow, error, empty, no match, offline and success read as written when reached one at a time. One fault: after a failed test-question press made within about a second of typing, the no-match and too-common sentences never come (fix 1). |
| D4 Hover and press | PASS | Only on buttons, links, result rows and disclosures. |
| E1 Interface audit | PASS | No finding beyond the one counted under D3. Smaller points are under “Left to the owner”. |
| E2 Design critique at 390 px | PASS | The loading sentence takes one line. The failure sentence takes one line with its button under it. Nothing is clipped and the list below moves 2 px at most. No new finding. |
| E3 Accessibility | PASS | 29 tab stops at rest and a ring on both grounds. After a keyboard press on the status-line button focus lands in view at nine sizes, short screens included. An automated accessibility audit scores 100 on both pages. |
| E4 Security of writes | PASS | Nothing writes data. Typed markup stays text. |
| F1 Acceptance criteria | FAIL | Criterion 8 fails. |
| F2 No leftovers | PASS | The diff holds no to-do notes, filler copy or disabled code. |
| G Site essentials | PASS | As round 3. The 404, titles, descriptions, social image, icons, manifest, robots file and sitemap are served. Three points are written in the spec as waiting on the owner. |

### Acceptance criteria

| # | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| 1 | No breach of rules 1 to 45 | PASS | None found. |
| 2 | Every colour is one of the six tokens or the three band properties | PASS | Stylesheets and computed styles agree. |
| 3 | Two families, three files, sentence case, no italic, tabular numbers, nothing under 12 px, no digits in h1 or h2 | PASS | As A3. |
| 4 | Every number on the page equals `results/results.json` | PASS | The HTML differs from round 3 in the script's file name only. The live figures, counts and metrics equal the file, and `npm run eval:check` reproduces it. |
| 5 | At 360 and 390 px no horizontal scroll, gutters of 16 px, every button, input and summary 44 by 44 px | PASS | Holds at rest, with long strings and in every state tried, the new failure line included. |
| 6 | The h1 holds three lines at 360, 390 and 1280 px | PASS | And at every width between 320 and 1300 px. |
| 7 | Nothing waits at opacity 0. The hero search ends in under 5 s and is skipped under reduced motion | PASS | Done 2.2 s after load. |
| 8 | Every state in the table can be reached and reads as written | FAIL | The offline row now reads as written from both buttons. The no-results row says the sentence comes after one second without typing, and the validation row says the same of the too-common sentence. After a failed press on a lower button inside that second neither comes (fix 1). |
| 9 | Keyboard only: every control reachable, ring visible on both grounds, skip link works | PASS | As round 3. The button beside the failure sentence is reachable and shows the ring. |
| 10 | Mobile performance of 90 or more, inside the budget | PASS | 100 in five runs. Budget as C1. |

### Fix list

1. **Let the text in the box get its sentence after a failed test-question press.** Unblocks D3 and criterion 8. Type a question that has no match, for example “zzqxv”, or one made of common words only, for example “is it the”. Within about a second press “Try a test question” or “Show one it misses” under the list while the questions file cannot load. The sentence under the buttons says the questions did not load. Above it nothing changes, and it stays so. Five seconds later the box holds “zzqxv”, the status line reads “Ranked 2,067 paragraphs in 3 ms. Test question 3,854: the right paragraph came back first.” and the list still shows that question's ranking with its “Right paragraph” mark. The sentence comes only on Enter or with the next key. Measured at 1440 by 900: a press up to 1.1 s after the last key leaves the old ranking, a press from 1.2 s on does not. The reach is small. It needs a failed questions file and a quick press. The lower buttons share the first screen with the box only in the two-column layout on a window about 860 px tall or more, as at 1440 by 900 and 1920 by 1080. At 1280 by 800, at 1366 by 768 and on phones they sit below it. Cause: `runQuestion` now cancels the typing timer and the one-second timer before it waits for the questions, for every caller. The round 3 script did not cancel them before the wait. That is read from the two scripts, since the round 3 build is no longer served. Change: cancel the two timers before the wait only for a press from the status line. For the lower buttons cancel them once the questions have arrived, as round 3 did. Check: block the questions file, type “zzqxv” and press the lower button 0.3 s later. Within about a second the status line must read “No paragraph has those words.” with its button, and the list must be empty.

### Left to the owner

- A keyboard user who presses the status-line button on a slow connection and tabs on before the file arrives is pulled back. On success focus goes to the search box without scrolling, and at 390 by 844 the box was then off screen. On failure focus and the page return to the status line. Noted, not failed.
- A press on the status-line button changes two live regions at once, the status line and the sentence under the lower buttons. A screen reader may say each message twice. Not tested with a screen reader.
- If a keyboard user reaches the status-line button within a second of typing a word with no match, the change of sentence takes the focused button away. The next Tab lands on the new one. The round 3 script did the same.
- The failure line is 2 px taller than the held status height from 320 to 430 px and from 1280 px up. Noted, not failed.
- Text typed while a test question is on its way is replaced when the question arrives. This was there in round 1.
- In the error state the steps still show the featured question, though no search has run.
- Still waiting on the owner, as the spec records: rule 40 and quoted text, the pointer-only field, and no analytics with the profile link as the only contact. Text buttons with no underline at rest are unchanged.
- Not tested: other browser engines, real phones, screen readers, the host, and browsers without the CSS math functions.

## Round 5, 2026-12-04

**Verdict: PASS.** 24 of 24 checklist lines pass. 10 of 10 acceptance criteria pass. The round 4 item is fixed and nothing else moved. No fix is left.

What was reviewed: the new build served locally (HTML, script and stylesheet match `dist/` byte for byte, and only the script differs from round 4, inside `runQuestion`), with the same methods as rounds 1 to 4, in headless Chromium from 320 to 1920 px wide. `npm test` (43 tests), `npm run typecheck` and `npm run eval:check` pass.

### Round 4 item

| # | Round 4 item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Let the text in the box get its sentence after a failed test-question press | Fixed | Questions file blocked, “zzqxv” or “is it the” typed, then “Try a test question” or “Show one it misses” under the list pressed 0.3 s later, by pointer and by keyboard, at 360 by 800, 390 by 844, 768 by 1024, 1280 by 800 and 1440 by 900: 40 runs. In every run the sentence came between 1.15 and 1.2 s after the last key, the list was empty at its held 488 px, the sentence under the buttons said the questions did not load, and all of it still stood 4 s later. “No paragraph has those words.” carries its button. Nine presses from 0.07 to 2 s after the last key end the same way. Round 4 lost the sentence for presses up to 1.1 s. A word that does match, pressed 0.04 s after its last key, gets its own ranking. With the file held and then failing, the sentence shows after a second and stays. |

### Also asked for in this round

| Check | Result | Evidence |
| --- | --- | --- |
| The status-line button, as in round 3 | Holds | 22 runs at four sizes by pointer, touch and keyboard, and Space at two sizes. “Loading the questions.” shows while the file is held. The failure sentence shows with its button of 137 by 44 px. A working press runs a test question and leaves no button in the line. After a keyboard press focus is on the new button after a failure and in the search box after success. Pressed inside the second after typing a word with no match, the line keeps its own messages and no other sentence writes over them (8 runs). |
| The lower buttons with the questions working | Holds | Pressed 0.06, 0.3 and 0.9 s after a word with no match or after common words only, the test question's ranking shows within 50 ms and no sentence shows (24 runs, and 4 more with the questions already loaded). With the file held 3.5 s, or on a connection of 1.6 Mbit/s, the sentence shows after a second and the ranking takes its place when the file arrives (12 runs). In all 40 runs nothing wrote over the ranking in the 3.5 s after it arrived. |

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | PASS | No breach found. No copy changed in this round. Computed styles and sources are clean. |
| A2 Colours are tokens | PASS | The same five painted values on both grounds. The stylesheet is the round 3 file, byte for byte. |
| A3 Type | PASS | Two families, three weights, smallest text 12.25 px, the shipped files on all 26 text elements sampled. |
| A4 Copy | PASS | No string changed. The sources hold no buzzwords, em dashes or emojis. |
| A5 Real content | PASS | The steps in the HTML equal the steps after the first live search. The field was read back pixel by pixel at seven combinations of width and screen density: 7,976 full squares, 1,935 small squares and 659 empty cells. Five questions run from the field agree with their stored rank. |
| B1 Screenshots at both widths | PASS | 390 and 1280 px screenshots came with the request and were read first. The repo copies match the build (6,239 and 5,001 px tall). |
| B2 Phone layout and tap targets | PASS | No sideways scroll from 320 to 1920 px, at rest, with long strings, and in the empty, no-match, loading and failure lines. Gutters 16 px. No visible control under 44 px at 13 sizes. |
| B3 In-app browsers | PASS | Only https links. No use of browser storage. |
| B4 Viewport units | PASS | `svh` once, on the 404. No `dvh`. |
| C1 Script budget | PASS | Script 9.9 KB gzipped (budget 20). CSS 3.8 KB (8). Fonts 62.9 KB (63). First view 665 KB (800). |
| C2 Images | PASS | Unchanged. The 404 image is 30 KB with a fallback and its size set. |
| C3 What animates | PASS | Transitions on transform only. One opacity fade. |
| C4 Mobile performance score | PASS | Five runs: 100 each. Layout shift 0 in all five. |
| D1 Nothing hidden at rest | PASS | Opacity 1 everywhere. The steps are on the page before the script runs, and without JavaScript. |
| D2 Reduced motion | PASS | Question and ranking in place 0.12 s after load. Transitions off. |
| D3 States | PASS | Loading, slow, error, empty, no match, too common, offline and success read as written, one at a time and in the mixes tried: a failed, slow or working test-question press right after typing, from the lower buttons and from the status line. |
| D4 Hover and press | PASS | Only on buttons, links, result rows and disclosures. |
| E1 Interface audit | PASS | No finding in the changed lines. The points noted in round 4 are unchanged. Each is under “Left to the owner” with its reason. |
| E2 Design critique at 390 px | PASS | Nothing changed at rest. After a failed press the sentence and its button sit on one line at 390 px, over an empty list of the held height. No new finding. |
| E3 Accessibility | PASS | 29 tab stops at rest and a ring on both grounds. The skip link works. After a keyboard press on the status-line button focus lands in view at nine sizes, short screens included. An automated accessibility audit scores 100 on both pages. |
| E4 Security of writes | PASS | Nothing writes data. Typed markup stays text. |
| F1 Acceptance criteria | PASS | All ten pass. |
| F2 No leftovers | PASS | The diff holds no to-do notes, filler copy or disabled code. Its comments say why the two kinds of press differ. |
| G Site essentials | PASS | As round 4. The 404, titles, descriptions, social image, icons, manifest, robots file and sitemap are served. Three points are written in the spec as waiting on the owner. |

### Acceptance criteria

| # | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| 1 | No breach of rules 1 to 45 | PASS | None found. |
| 2 | Every colour is one of the six tokens or the three band properties | PASS | Stylesheets and computed styles agree. |
| 3 | Two families, three files, sentence case, no italic, tabular numbers, nothing under 12 px, no digits in h1 or h2 | PASS | As A3. |
| 4 | Every number on the page equals `results/results.json` | PASS | Checked again in this round: the four figures, the three counts, 10,570, 2,067, 48 and the four word counts of step 3. The three counts were recounted from the stored ranks. `npm run eval:check` reproduces the file. |
| 5 | At 360 and 390 px no horizontal scroll, gutters of 16 px, every button, input and summary 44 by 44 px | PASS | Holds at rest, with long strings and in every state tried. |
| 6 | The h1 holds three lines at 360, 390 and 1280 px | PASS | And at every width between 320 and 1300 px. |
| 7 | Nothing waits at opacity 0. The hero search ends in under 5 s and is skipped under reduced motion | PASS | Done 2.2 s after load. |
| 8 | Every state in the table can be reached and reads as written | PASS | Every row was reached. The no-results and validation rows now hold after a failed press on the lower buttons. The offline row holds from both buttons. |
| 9 | Keyboard only: every control reachable, ring visible on both grounds, skip link works | PASS | As round 4. |
| 10 | Mobile performance of 90 or more, inside the budget | PASS | 100 in five runs. Budget as C1. |

### Fix list

None.

### Left to the owner

These are notes, not failures. The first six were in round 4 and were left as they are on purpose. The seventh is new to this file but not to the page.

- A keyboard user who presses the status-line button on a slow connection and tabs on before the file arrives is pulled back when it does. On success the box may then be off screen, as at 390 by 844. It takes a slow file and a second key press, and focus goes where DESIGN.md says it goes.
- A press on the status-line button changes two live regions at once, the status line and the sentence under the lower buttons. A screen reader may say each message twice. Not tested with a screen reader.
- If a keyboard user reaches the status-line button within a second of typing a word with no match, the change of sentence takes the focused button away. The next Tab lands on the new one.
- The failure line is 2 px taller than the held status height from 320 to 430 px and from 1280 px up.
- Text typed while a test question is on its way is replaced when the question arrives.
- In the error state the steps still show the featured question, though no search has run.
- When Tab brings a control to the lower edge of the window, the lower side of its ring falls just under the edge. The other three sides show. This is the browser's own scrolling, not a change of this round.
- Still waiting on the owner, as the spec records: rule 40 and quoted text, the pointer-only field, and no analytics with the profile link as the only contact. Text buttons with no underline at rest are unchanged.
- Not tested: other browser engines, real phones, screen readers, the host, and browsers without the CSS math functions.
