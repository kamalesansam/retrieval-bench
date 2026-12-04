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

## Headline face (issue 22), round 1, 2026-12-04

Verdict: FAIL

Three lines fail, from two small causes: one word in DESIGN.md and one number in the spec's budget. Every other line passes, and so do the four items of the issue.

Reviewed commits a8a0a5b, d10aa11 and 00894c4 against main (4f1c2e7). Measured on the build served at localhost:4173, in Chromium 145 with Playwright, and with Lighthouse 13.7.0 on Chrome 151. That build equals a fresh build of 00894c4 in every file but `og.png` (see the notes). The committed screenshots were opened before any code.

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | PASS | No breach in the diff. Rule 28: the face is not on the list. Rules 29 to 33 on the built page: no italic shipped or computed, sentence case, two families in three files, figures in the UI face with tabular digits, smallest text 12.25 px. Rule 19: the one new gap is `--s5`. Rule 40: no em dash in the 46 added lines. |
| A2 Colours are tokens | PASS | The style diff holds no colour value. Both pages compute to the five token values only. h1 and h2 are rgb(238, 241, 243) on charcoal and rgb(29, 33, 38) on paper. |
| A3 Type | FAIL | `DESIGN.md` line 101 still gives the recall figures weight 600. Line 83, `src/styles/app.css` line 319 and the page say 400 (computed 400, drawn with IBMPlexSans-Regular). All else matches: h1 and h2 are drawn with Cormorant Garamond 600 at 52 and 40 px (390) and 91.99 and 56 px (1280), h3 and buttons with Plex Sans 600, no italic. |
| A4 Copy | PASS | No string on the page changed: `index.html` and `404.html` are not in the diff. The lines added to DESIGN.md, the README and the spec hold no em dash, emoji or buzzword. Their measurements hold: 23,396 and 70,236 bytes, x-height 0.386, cap height 0.625, "paragraph back." 6.016 em and "Wrong paragraph in," 7.815 em. |
| A5 Real content | PASS | The hero still ranks five real paragraphs for test question 3,854 at all six sizes. The four figures equal the results file: 0.7546, 0.9102, 0.9377, 0.9587. |
| B1 Screenshots at both widths | PASS | `pitch-page-390.jpg` is 390 by 6,266 px and `pitch-page-1280.jpg` 1280 by 5,001 px, the heights of the build. Against fresh captures they differ only in the timing words of the status line and in JPEG noise on the yellow buttons. `docs/screenshot.png` and `public/og.png` show the new face. |
| B2 Phone layout and tap targets | PASS | scrollWidth equals the viewport at 360, 390, 768, 1024 and 1280 px, and at all 1,197 widths tried from 320 to 2560 px. Text gutters are 16 px at 360 and 390. No control is under 44 px. Strings of 79, 99 and 120 characters in the search box add no sideways scroll at 360 or 390. |
| B4 Viewport units | PASS | The diff adds no viewport unit. `100svh` appears once, on the 404 (`src/styles/notfound.css` line 5). No `dvh`. |
| C1 Budget | FAIL | The three font files weigh 70,236 bytes. The spec's line is 70 KB (`docs/specs/pitch-page.md` line 109). At 1,000 bytes to the KB, the unit the design checker and round 5 of this file use, that is 236 bytes over. The rest is inside: script 14,364 bytes gzipped (20 KB), CSS 3,898 (8 KB), first view 677,277 bytes (800 KB). |
| C2 Images | PASS | No image on the page changed. The 404 picture is still AVIF, 29,854 bytes, with a WebP fallback and `sizes`. It shows only the search, in the UI face, so it is not out of date. `public/og.png` is 1200 by 630, 46,939 bytes. |
| C3 What animates | PASS | The diff adds no transition or animation. Transitions are on `transform` (`tokens.css` line 246, `app.css` line 231) and the one keyframe fades opacity (`app.css` line 117). |
| C4 Mobile performance score | PASS | Three runs: 100, 100, 100. Layout shift 0 and LCP 0.75 s in each. The LCP element is the h1. The 404 scores 100. |
| D1 Nothing hidden at rest | PASS | 0 elements under opacity 1 at rest at 360, 390 and 1280. No animation is running 5 s after load. |
| D2 Reduced motion | PASS | With reduced motion the question and five rows are in place 1 s after load and the button transition is 0 s. The diff adds no motion. |
| D4 Hover and press | PASS | Hover and press rules are still only on the primary button, text buttons, result rows and disclosures. The diff adds none. |
| E3 Accessibility | PASS | Heading order is h1, three h2, four h3, h2, as before. Headline contrast is 14.26:1 on both grounds. 29 tab stops, each with the 2 px accent outline, and the 7 on paper with the inner charcoal ring. |
| F1 Acceptance criteria | FAIL | Nine of ten hold. Criterion 10 fails on its budget half, for the reason in C1. Its Lighthouse half holds. 1, 2 and 3 as A1, A2 and the page checks of A3 (criterion 3 is about the page, and the A3 failure is in DESIGN.md). 4 as A5. 5 as B2. 6: three lines and two lines at 360, 390 and 1280. 7: the hero search is done 1.8 s after load. 8: success, empty, too common, no match, loading, slow and error were reached and read as written. 9 as E3. |
| F2 No leftovers | PASS | The 46 added lines hold no to-do note, filler or disabled code. The one new CSS comment says why the hero gap is larger on the wide layout (`app.css` line 654). |

### Done when

| Item | Result | Numbers |
| --- | --- | --- |
| The h1 holds three lines and every h2 two at 360, 390, 768, 1024 and 1280 px, with no sideways scroll | PASS | 3 lines and 2, 2, 2, 2 lines at each of the five widths, and at 1280 by 609. scrollWidth 360, 390, 768, 1024 and 1280. It holds at every width tried from 345 to 2560 px. Least room to spare is 4.6 percent, at 360 px: "paragraph back." is 312.8 px and "Wrong paragraph in," 312.6 px in a 328 px column. The 404 h1 holds two lines from 320 px up. |
| The swap from the fallback face moves nothing: layout shift stays at 0 | PASS | Headline file held back 2 s: 0 layout-shift entries at 390 by 844 and 1280 by 800, and at 360, 768 and 1024. In Georgia and after the swap the h1 is 163.78 px and 3 lines at 390 (289.73 px at 1280) and every h2 86.38 px and 2 lines (120.94 px). No box moves or changes height. All three files held back: one entry of 0.0056 at 390 and one of 0.00005 at 1280, both from result snippets in the UI face. A build of main gives the same two numbers, so this change adds nothing to them. The 404: 0 entries, h1 109.19 px and 2 lines before and after. |
| `scripts/check_demo.py` passes at 390 and 1280 px on the page and on the 404 | PASS | Exit 0 on both. 0 failures and 0 warnings at both widths. |
| Lighthouse mobile performance stays at 90 or more | PASS | 100, 100, 100. Layout shift 0. LCP 753, 753 and 752 ms. |

### Fix list

1. In `DESIGN.md` line 101 (Recall ladder), change the figure weight from 600 to 400, so that it agrees with line 83, with `src/styles/app.css` line 319 and with the page. Unblocks A3.
2. In `docs/specs/pitch-page.md` line 109, write the font budget as 71 KB, or as 70,236 bytes. The three files weigh 70,236 bytes, so the 70 KB written there is 236 bytes short. Bringing the files to 70,000 bytes or less would also do. Unblocks C1 and F1.

Notes, not failures:

- **The read.** The headlines now read as refined: a book face, quiet, with fine strokes that hold on charcoal and on paper, on the page and on the 404. Nothing in them reads as a game font any more. What still reads as heavy is the sans at 600. It sets 89 of the 159 text elements at rest. It is heaviest in the four step titles and their numbers at 19 to 24 px, which sit beside a serif h2 and outweigh it. On a phone the full-width yellow Search block is now the loudest thing on the first screen. The field of marks is a pixel grid and reads as blocky by design.
- **The f and the i crowd each other in "In the top five,".** The tracking of -0.015em turns the fi ligature off, so the hook of the f sits half a pixel from the dot of the i at 40 px, and 1 px at 56 px. It is the one spot where the new face looks unfinished. Tried in the browser, not in the source: `font-feature-settings: "liga" 1` on h1 and h2 brings the single fi glyph back, keeps the tracking, and leaves every heading's line count and height as they are at 360, 390, 768, 1024 and 1280.
- **The served build is one file behind.** `dist/og.png` is still the card from main, with the old headline face. The build ran 15 s before `public/og.png` was saved. A fresh build picks up the new card. Rebuild before anyone looks at the preview's social image.
- **One h2 re-breaks at the swap.** In the fallback the last h2 breaks as "The baseline is" and "set. Now to beat it.". After the swap it breaks as "The baseline is set." and "Now to beat it.". Its box does not change and the browser counts no shift. Main does the same with its own faces. A break after "set.", as the h1 has after its first sentence, would hold it.
- **Phones without Georgia.** The fallback is matched only where Georgia is installed. I could not test Android. As a stand-in I made the Georgia rule miss: the h1 then sets in a bold serif on 5 lines, and the swap shifts the first screen by 0.11 at 360 px and 0.10 at 390 px. Main, with its Arial rule made to miss, shifts by 0.10 at both. So the weakness is old, and it is the largest risk left in the swap.
- **The UI face still moves text under the first screen.** With all fonts held back, blocks under the first screen move when the UI face arrives: 26 px at 1024 and 1280, and up to 44 px at 360. Main does the same. `DESIGN.md` line 87 says the swap does not move the page. That holds for the first screen only.
- **Under 345 px the headings take more lines.** The h1 takes 4 lines from 332 to 344 px and 5 lines from 320 to 331 px. Two h2 take 3 lines there. Round 5 recorded three lines from 320 px for the old face. The spec tests from 360.
- **The gap under the h1.** The standfirst starts 26 px under the headline's descenders at 360 and 390, 24 px at 768, and 33 px at 1024 and 1280. From about 600 to 959 px that is 24 px under a 61 to 78 px headline, and it reads tight. The extra step in `app.css` line 655 covers the wide layout only.
- **The font budget rose in this change.** It went from 63 KB to 70 KB to make room for the new face. That is the owner's to accept.
- **The record of the weight.** The spec quotes the owner on the face ("find luxury typography"), not on the weight. If the owner chose 600, add those words. The weight departs from the type section of the owner's rules, as the spec says.
- **No headline line touches another.** Line 2 of the h1 clears line 3 by 6.9 px at 52 px and 13.3 px at 92 px. The g of "right" falls between the h and the b under it. The ink of the face spans 1.008 em, so a leading of 1.05 leaves 0.04 em where a descender meets an ascender. No heading touches the text under it at any of the six sizes. Check again if the headline copy changes.
- **Large text.** At a text size of 200 percent a 360 px phone scrolls sideways by 54 px, where main scrolls by 32 px. Both builds hold at 150 percent.
- `npm test` (67 tests) and `npm run typecheck` pass.

Not tested:

- Safari, Firefox and real phones. Everything here is Chromium on macOS.
- Android and any other system without Georgia or Arial, beyond the stand-in above.
- Text rendering on Windows.
- The deployed host and the CI run.
- Screen readers.
- `npm run eval:check`, and the offline row of the states table.
- Checklist lines B3, D3, E1, E2, E4 and G, which this round was not asked to grade.

## Headline face (issue 22), round 2, 2026-12-04

Verdict: PASS

Both failures of round 1 are fixed. The three changes made from the notes hold. No line fails. One thing found in this round is worth fixing before the page ships: see the first note.

Reviewed commit 74c11d8. The preview at localhost:4173 equals a fresh build of it in every file, the social card included. Measured as in round 1: Chromium 145 with Playwright, and Lighthouse 13.7.0 on Chrome 151.

### Round 1 fix list

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Recall ladder weight in DESIGN.md | Fixed | `DESIGN.md` line 101 now says 400. It agrees with line 83, with `src/styles/app.css` line 320 and with the page (computed 400, drawn with IBMPlexSans-Regular). |
| 2 | Font budget in the spec | Fixed | `docs/specs/pitch-page.md` line 109 now says 71 KB and names the bytes. The three files weigh 70,236 bytes. The README says "about 70 KB". |

### Changes made from the notes

| # | Change | Result | Evidence |
| --- | --- | --- | --- |
| 3 | Ligatures back on in h1 and h2 | PASS | `src/styles/tokens.css` line 110, and both headings compute to it. "five" is now one fi glyph. All five headings of the page and the 404 h1 keep the line counts, the breaks and the heights of round 1 at six sizes. "In the top five," is 0.5 px wider at 40 px. No ink of one line touches another. The setting also joins T and h in two headings (second note). |
| 4 | Hero gap `--s5` at every width | PASS | `src/styles/app.css` line 45. The standfirst, the label and the search sit 8.00 px lower at 360, 390 and 768, and where they were at 1024 and 1280. The standfirst now starts 34 px under the headline's descenders at 360 and 390 (26 in round 1), 32 px at 768 (24), and 33 px at 1024 and 1280. First screen at 360 by 740: the Search button ends at 601 px and row 1 starts at 697 px, its title in view. At 390 by 844: row 1 is whole, from 671 to 769 px. |
| 5 | Step titles and numbers at 400 | PASS | `tokens.css` line 125 and `app.css` line 525. The four titles and their numbers compute to Plex Sans 400 and are drawn with IBMPlexSans-Regular, at 19 px (360, 390) and 24 px (1280). Each title holds one line at six sizes. At 360 the third title is 284.1 px in a 291.6 px column: it took two lines in round 1. Nothing in the block is wider than the block. With the UI face held back, each title has the same height in the fallback and after the swap at five widths. |
| 6 | The record of the weight | PASS | Spec line 147 lists the 600 weight as waiting on the owner, default shipped, and calls it the builder's choice. |

### Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| A1 Rules 1 to 45 | PASS | No breach in commit 74c11d8. Rule 19: the hero gap is `--s5`. Rule 31: step titles and numbers use the 400 file, which ships. Rule 40: no em dash in the 13 added lines. |
| A3 Type | PASS | DESIGN.md and the build now agree on every weight. Line 101: figures 400. Line 81: h3 Plex Sans 400. Line 79: `font-feature-settings: "liga" 1` on h1 and h2. h1 and h2 are still drawn with Cormorant Garamond 600 at the sizes of round 1. Two families, three files, no italic, smallest text 12.25 px. |
| A4 Copy | PASS | Graded again because the docs changed. No string on the page changed. The 13 added lines hold no em dash, emoji or buzzword, and what they state holds: 70,236 bytes in three files, step titles and figures at 400. |
| B1 Screenshots at both widths | PASS | Graded again because they were retaken. `pitch-page-390.jpg` is 390 by 6,274 px and `pitch-page-1280.jpg` 1280 by 5,001 px, the heights of the new build. Against fresh captures they differ only in the timing words of the status line and in JPEG noise on the yellow buttons. `docs/screenshot.png` and `public/og.png` show the wide first screen, which this commit does not change, and still match fresh captures. |
| B2 Phone layout and tap targets | PASS | scrollWidth equals the viewport at 360, 390, 768, 1024 and 1280 px, and at all 1,197 widths tried from 320 to 2560 px. Text gutters are 16 px at 360 and 390. No control is under 44 px. Strings of 79, 99 and 120 characters in the search box add no sideways scroll at 360 or 390. |
| C1 Budget | PASS | Fonts 70,236 bytes against 71 KB. Script 14,364 bytes gzipped (20 KB). CSS 3,907 (8 KB). First view 677,285 bytes (800 KB). |
| C4 Mobile performance score | PASS | One run, as asked: 100. Layout shift 0. LCP 753 ms. |
| D1 Nothing hidden at rest | PASS | 0 elements under opacity 1 at rest at 360, 390 and 1280. No animation is running 5 s after load. |
| E3 Accessibility | PASS | Heading order is unchanged and the step titles are still h3. Contrast 14.26:1 on both grounds. 29 tab stops, each with the 2 px accent outline, and the 7 on paper with the inner charcoal ring. |
| F1 Acceptance criteria | PASS | All ten hold. 10 now holds on both halves: 100, and fonts inside the 71 KB line. 6: three lines and two lines at 360, 390 and 1280. 7: the hero search is done 1.8 s after load, and in place 1 s after load under reduced motion. 8: success, empty, too common, no match, loading, slow and error were reached again and read as written. The rest as in round 1. |
| F2 No leftovers | PASS | The 13 added lines hold no to-do note, filler or disabled code. The wide-only rule for the hero gap is removed, not left behind. |

A2, A5, B4, C2, C3, D2 and D4 were not graded again. Commit 74c11d8 holds no colour, no content, no viewport unit, no page image, no transition and no hover rule.

### Done when

| Item | Result | Numbers |
| --- | --- | --- |
| The h1 holds three lines and every h2 two at 360, 390, 768, 1024 and 1280 px, with no sideways scroll | PASS | 3 lines and 2, 2, 2, 2 lines at each of the five widths and at 1280 by 609, with the breaks of round 1. scrollWidth equals the viewport at each. It holds at every width tried from 345 to 2560 px. Least room to spare is 4.6 percent, at 360 px. The 404 h1 holds two lines from 320 px up. |
| The swap from the fallback face moves nothing: layout shift stays at 0 | PASS | Headline file held back 2 s, at 390 by 844 and 1280 by 800: 0 layout-shift entries on the page and on the 404. In Georgia and after the swap the h1 of the page is 163.78 px and 3 lines at 390 (289.73 px at 1280) and every h2 86.38 px and 2 lines (120.94 px). No box moves or changes height. The page also holds at the 35 other sizes tried from 351 px up, sideways phones among them. All three files held back: 0.0056 at 390 and 0.00005 at 1280, as in round 1 and on main. The 404 does not hold at every size: see the first note. |
| `scripts/check_demo.py` passes at 390 and 1280 px on the page and on the 404 | PASS | Exit 0 on both. 0 failures and 0 warnings at both widths. |
| Lighthouse mobile performance stays at 90 or more | PASS | 100. Layout shift 0. LCP 753 ms. |

### Fix list

None.

Notes, not failures:

- **New, and worth fixing before this ships: the 404 heading on tablets.** With the headline file held back, the 404 h1 sets on one line in the Georgia fallback and on two after the swap. This happens at every single-column width from 620 to 959 px, and on phones held sideways (667 by 375, 844 by 390, 932 by 430). The swap then shifts the layout by 0.047 to 0.054 upright (0.050 at 768 by 1024) and by 0.029 to 0.038 sideways. At 360, 390, 1024 and 1280 it holds. Main does the same the other way round, two lines to one, by 0.047 to 0.056 from 600 px. So it is old, and I passed the item on the same ground as in round 1. The cause: the heading measure is 18ch, and a ch is 15 percent wider in the fallback than in the web face (0.547 em against 0.477 em), so the box changes at the swap. The 404 h1 is the one heading whose whole text fits one box and not the other. Tried on the served page, not in the source: a break after "This page" in `404.html` line 20, as the page's h1 has after its first sentence, keeps two lines before and after the swap at 22 sizes from 320 to 1920 px, with no shift. With nothing held back, 30 loads of the 404 showed no shift, so it takes a slow connection to see it.
- **A correction to round 1.** That shift was already in my round 1 run. The printout was cut short and I did not report it. Round 1's sentence "The 404: 0 entries" holds at 360, 390 and 1280 only.
- **The ligature setting also joins T and h.** "The baseline is set." and the 404's "This page" now open with a joined Th. That makes the first 3.6 px narrower at 40 px and the second 4.6 px narrower at 52 px. It is the face's own standard ligature and it is well drawn, but nobody asked for it, so show it to the owner. The standard set of this file also holds TT, gg and the other f pairs (fb, ff, fh, fj, fk, fl, ft), which a later headline may meet. `DESIGN.md` line 79 names only fi.
- **The read, again.** With the step titles and their numbers at 400, the steps no longer outweigh the serif h2 beside them. The sans at 600 now sets 85 of the 159 text elements, against 89 in round 1. The yellow Search block on phones and the field of marks are as they were.
- **The fold at 390 by 844.** The fold now cuts the second snippet line of row 2. In round 1 that line ended 1 px under the fold. At 360 by 740 the fold still falls inside row 1, under its title.
- **Two documents on the weight.** `DESIGN.md` line 63 still gives the owner's request as the reason the weight is not a bold. The spec now says the weight is the builder's choice and waits on the owner. One sentence in DESIGN.md would bring them in line.
- **Left open on purpose, for the follow-up issue.** The fallback on systems without Georgia or Arial. The UI face moving text under the first screen at the swap, with the numbers of round 1 (`DESIGN.md` line 87 still says the swap does not move the page). The last h2, which still breaks as "The baseline is" and "set. Now to beat it." in the fallback. Headings under 345 px. Text at 200 percent. One more for that issue: from 345 to 350 px the h1 of the page takes four lines in the fallback and three after the swap, a shift of 0.039. From 351 px up it holds.
- `npm test` (67 tests) and `npm run typecheck` pass.

Not tested:

- Safari, Firefox and real phones. Everything here is Chromium on macOS, the ligature setting included.
- Android and any other system without Georgia or Arial.
- Text rendering on Windows.
- The deployed host and the CI run.
- Screen readers.
- `npm run eval:check`, and the offline row of the states table.
- Checklist lines B3, D3, E1, E2, E4 and G, which this round was not asked to grade.

### After round 2, by the builder

Two things from round 2's notes went in after the verdict. No reviewer has graded them as a round.

- The 404 headline now breaks after "This page" (`404.html` line 20), the change the reviewer tried on the served page. Measured again with the headline file held back for 1.5 s: two lines before and after the swap, no sideways scroll and no layout-shift entry at 360, 390, 620, 768, 900, 959, 960, 1024 and 1280 px, and at 844 by 390. `check_demo.py` passes on the 404.
- `DESIGN.md` and the spec now name both ligatures the setting joins, fi and Th.
