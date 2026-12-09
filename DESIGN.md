# DESIGN.md: retrieval-bench

Sources of truth, in order: the owner's design rules (45 numbered "never" rules and a review checklist, kept outside this repo), then `results/results.json` for every number on the page. If this file and a source disagree, the source wins and this file is fixed.

Add to this file first, then use. A colour, size, spacing step or radius that is not here does not exist.

## 1. Visual theme and atmosphere

The page is a test bench: an instrument that measures search. It opens with the instrument already running, then shows every reading it took.

- **Pages and bands.** Full-width bands alternate between cool charcoal and cool paper. The hero is charcoal.
- **Density.** One idea per band. Whitespace is the layout.
- **The memorable thing.** In the hero, the right paragraph comes back as a paper block inside the charcoal band. In the proof, all 10,570 test questions are drawn as marks.
- **Type.** The product's job is reading, so the headlines are set in a book face, Cormorant Garamond. Everything the instrument itself says is in a technical sans.
- **Mood.** Exact, plain, confident, quiet, measured.

## 2. Colour palette and roles

| Token | Value | Role |
| --- | --- | --- |
| `--page` | `#eef1f3` | Ground of light bands. Text on dark bands. |
| `--dark` | `#1d2126` | Ground of dark bands. Text on light bands. |
| `--accent` | `#ffd60a` | Fill of the primary button and focus rings. Nothing else. |
| `--on-accent` | `#1d2126` | Text on the accent. |
| `--skeleton` | `color-mix(in srgb, var(--dark) 12%, var(--page))`, about `#d5d8da` | Skeletons, hairlines and chart gridlines on light bands. |
| `--skeleton-dark` | `color-mix(in srgb, var(--page) 14%, var(--dark))`, about `#3a3e43` | The same jobs on dark bands. |

Each band sets three local properties from these tokens: `--bg`, `--fg` and `--quiet` (the band's skeleton tone). Components read only those three, so the same component works on either ground.

There is no secondary text colour. Hierarchy comes from size and weight.

Measured contrast:

| Pair | Ratio | Passes |
| --- | --- | --- |
| `--dark` text on `--page` | 14.26:1 | AA and AAA |
| `--page` text on `--dark` | 14.26:1 | AA and AAA |
| `--on-accent` text on `--accent` | 11.46:1 | AA and AAA |
| `--accent` ring on `--dark` | 11.46:1 | 3:1 for UI parts |
| `--accent` ring on `--page` | 1.24:1 | Fails alone, so the ring is two-tone on light grounds |
| `--dark` text on `--skeleton` | 11.30:1 | AA and AAA |
| `--page` text on `--skeleton-dark` | 9.49:1 | AA and AAA |

- **Focus ring.** `outline: 2px solid var(--accent); outline-offset: 2px` on `:focus-visible`. On light bands a 2 px `--dark` ring is drawn by `::before` inside the accent outline. No `box-shadow`.
- **Primary buttons sit on dark bands only**, where the accent has 11.46:1 against the ground.
- **Charts and marks** use `--fg` and `--quiet` only. A second series is told apart by line style and a direct label, never by a new colour. In the metrics table each method's settings sit under its name, every setting kept whole except a model's name. A model's name breaks only after a hyphen that scores.ts marks with a <wbr> (after "all-" and "MiniLM-"), never inside its last two parts ("L6-v2"). Measured in Chromium on 2026-12-09, every even width from 340 to 1440 px: twice at 342 to 392 px, once at 394 to 456 px and at 960 to 982 px (where the wide layout starts and the table is narrowest), whole everywhere else. At 342 px the table is exactly as wide as its box; below the 360 px floor it overflows. The Reranked column names only "top 20"; the paragraph under the table names its model. The recall curve's four lines are solid (BM25), dashed 6 5 (Dense), dotted 1 5 (Hybrid) and dash and dot 10 4 1 4 (Reranked), each named in the legend under the chart.
- No campaign colours. No `color-scheme: dark`.

## 3. Typography

One job per family, two families in all.

| Job | Family | Weight | File (latin subset, WOFF2) | Bytes |
| --- | --- | --- | --- | --- |
| The voice: h1 and h2 | Cormorant Garamond | 600 | `cormorant-garamond-latin-600-normal.woff2` | 23,396 |
| The fittings: everything else | IBM Plex Sans | 400 | `ibm-plex-sans-latin-400-normal.woff2` | 22,588 |
| The fittings, emphasis | IBM Plex Sans | 600 | `ibm-plex-sans-latin-600-normal.woff2` | 24,252 |

Total 70,236 bytes. Both families are under the SIL Open Font License and are self-hosted through Fontsource. A weight that is not in this table is not used. There is no monospace face and no italic.

The pairing sets a book face against an engineered text face. Cormorant Garamond is a display Garamond with long ascenders and a small body (x-height 0.39 and cap height 0.63 of the em, against 0.52 and 0.70 for Plex Sans), so it is used only large, for h1 and h2. Plex Sans has the higher x-height, so it carries everything under 17 px and every number. No line sets both faces at one size.

The voice is one weight, 600. It is not a bold. The owner asked for a refined headline face on 2026-12-04, and the builder chose the semibold, because a heavier cut of this face loses the fine strokes that make it one. The weight waits on the owner's word (see the spec).

Scale, generated with `slope = (max - min) / 890`, `intercept = min - slope * 390`:

| Token | Phone to laptop | Value | Used for |
| --- | --- | --- | --- |
| `--fs-hero` | 52 to 92 px | `clamp(3.25rem, 2.154rem + 4.494vw, 5.75rem)` | h1 |
| `--fs-h2` | 40 to 56 px | `clamp(2.5rem, 2.062rem + 1.798vw, 3.5rem)` | h2 |
| `--fs-stat` | 32 to 44 px | `clamp(2rem, 1.671rem + 1.348vw, 2.75rem)` | The four recall figures |
| `--fs-standfirst` | 19 to 24 px | `clamp(1.1875rem, 1.051rem + 0.562vw, 1.5rem)` | Hero standfirst, h3 |
| `--fs-prose` | 17 to 18 px | `clamp(1.0625rem, 1.035rem + 0.112vw, 1.125rem)` | Paragraphs |
| `--fs-ui` | 16 px | `1rem` | Inputs, buttons, result titles |
| `--fs-small` | 14 px | `0.875rem` | Labels, snippets, status, captions, legal |

Element rules:

- **h1 and h2:** the voice, 600, sentence case, `line-height: 1.05` (h2 1.08), `letter-spacing: -0.015em`, `text-wrap: balance`, measure 18ch. Tracking switches a face's ligatures off, and without its fi ligature the f of "five" runs into the dot of the i, so both headings turn the face's standard ligatures back on (`font-feature-settings: "liga" 1`). That joins fi in "five" and Th in "The" and "This". The leading stays above 1 because the face's ascenders and descenders together span almost the whole em.
- **Fit:** the sizes come from the measured width of the longest line of each heading: "paragraph back." is 6.02 em wide and "Wrong paragraph in," 7.82 em. At every width from 360 px each fits its column with at least 4 percent to spare, so the h1 holds three lines and every h2 two. No digits in an h1 or h2, except on the 404. Two words that must not be split sit in an inline block (`.keep`): they stay together when they fit and still wrap on a line too narrow for them.
- **h3:** Plex Sans 400 at `--fs-standfirst`, `line-height: 1.3`. Step titles and their numbers sit beside a serif h2, so they are regular: at 600 they outweighed it.
- **Standfirst:** Plex Sans 400 at `--fs-standfirst`, `line-height: 1.35`, measure 30rem.
- **Recall figures:** Plex Sans 400 at `--fs-stat`, `line-height: 1.1`, `letter-spacing: -0.02em`.
- **Paragraphs:** Plex Sans 400, `line-height: 1.45`, measure 34rem.
- **Numbers:** Plex Sans with `font-variant-numeric: tabular-nums`.
- **Leading:** UI 1.4, small 1.5.
- **Loading:** `font-display: swap`. Fallback faces are local faces (Georgia for the voice, Arial for the fittings) metric-matched from the shipped files (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`), so the swap does not move the page. Only the display face is preloaded.
- `font-synthesis: none`.

## 4. Component stylings

- **Primary button** (`.btn-primary`): accent fill, `--on-accent` text, Plex Sans 600 at 16 px, 48 px tall, 24 px side padding, square. Hover `translateY(-1px)`, press `scale(0.98)`, both 150 ms on `--ease-standard`. No opacity change and no darker tint.
- **Text button and link control** (`.textbtn`): Plex Sans 600, no fill, no border. An underline at a 3 px offset appears on hover and `:focus-visible`. Hit area at least 44 by 44 px. A text button that does not apply yet is `disabled` and invisible but keeps its place, so nothing moves when it appears.
- **Row link** (the title of a roadmap row): underlined at rest at a 3 px offset, 600, 44 px tall. There are no links inside sentences: a sentence that needs links gets a row of text buttons under it, as in the footer.
- **Search field:** 16 px text, 48 px tall, a 1 px `--fg` border, transparent ground, square. The label sits above in 14 px 600. The field keeps room for a whole question (19rem); on a narrow screen the button wraps under it and fills the row.
- **Method row:** one row of 44 px between the search field and the status line. At rest it holds the text button "Load search by meaning, 28 MB": a control that starts a large download says its size. While the load runs it holds one sentence in 14 px with the percentage in tabular digits, the sentence for a slow connection whenever that percentage has not changed for eight seconds, and "Starting the language model." once every byte is in. Then it holds the method switch. A failed load puts one sentence and the text button "Try again" there, and a browser that cannot run the model gets a sentence of its own. Only that last sentence is long enough to take two lines, which is 42 px of text. The row holds 44 px in every state, so nothing under it moves.
- **Method switch:** a group of four text buttons, "Keywords", "Meaning", "Both" and "Reread", with a gap of `--s2` (12 px) where other rows of links have `--s3`: at 16 px the four do not fit one line at 360 px, at 12 px they do with 3 px to spare. The one in use carries `aria-pressed="true"` and keeps an underline of `--ring` thickness at the 3 px offset. The others get the hairline underline of a text button on hover and focus. No fill, no border, no new colour.
- **The fourth button:** it loads the second model on request, so it says its size at rest, "Reread, 23 MB", and tells its own download where the visitor pressed: "Reread, N%" with N climbing and never falling, "Reread, slow" when N has not changed for eight seconds, and "Reread, 100%" while the model starts. Each of these words is no wider than "23 MB", so the line holds at 360 px. The figure is `aria-hidden`; a visually hidden ", loading" (", starting" at 100%) gives screen readers its state, and `aria-disabled="true"` makes a press during the load do nothing. Focus stays on the button through the load. Ready, it reads "Reread" and is the method in use. A failed load puts it back at rest and says so in the status line under it: "The second model did not load. Press Reread to try again."
- **Result row:** a `details` element. The summary shows the rank, the article title in 600, and a two-line snippet in 14 px with matched words in 600 and underlined. Opening it shows the whole paragraph. Rows are separated by 1 px `--quiet` lines. Every row has the same height.
- **The right paragraph:** the row whose paragraph the test question was written from swaps `--bg` and `--fg`, and carries the words "Right paragraph" in 14 px 600.
- **Skeleton:** the same row markup with `color: transparent; background: var(--quiet)`, square. The swap moves nothing.
- **Held space:** the result list is at least five rows tall and the status line three lines (4.5em) from first paint. The field's width and height are computed in the stylesheet from the number of marks. Text that appears only after a tap (the readout under the field and its button) holds no space. The method row is 44 px in all of its states.
- **Quoted text:** paragraphs from the test set and words the visitor typed carry `data-quoted`. They are shown as they are and may wrap anywhere, so a pasted address never widens the page.
- **Recall ladder:** a `dl`. Label in prose size on the left, figure in `--fs-stat` 400 on the right, rows separated by 1 px `--quiet` lines.
- **Field of marks:** a canvas, one cell per test question in test-set order. Cells are 4, 5 or 6 px by the width of the field. A full square means the right paragraph came back first, a small square means it was in the top ten, an empty cell means it was not. A tapped cell is redrawn with its neighbours cleared and a 1 px `--fg` ring. Colours come from `--fg` only. The legend shows the three marks in the text colour.
- **Steps:** an ordered list with real numbers. Step titles are h3. Step 3 is a table with the headers Word, Paragraphs with it and Weight, in fixed columns of 40, 30 and 30 percent, so only a word longer than its column breaks. The weight is a bar in `--fg` on `--quiet`, 8 px tall. The build writes the steps of the featured question into the HTML, so they are there from first paint. Search by meaning, the merged search and the second read have four steps each in lists of their own, in the same markup. The second read's are: Read the question; Merge keywords and meaning (the best match before the second read); Read the question with each paragraph (the lowest and highest of the 20 scores, to one decimal); Sort by the new scores (the best match and where it stood before). Only the list of the method in use is shown, and a line of 14 px under the band's standfirst says which method that is, because the switch that chooses it is a screen away.
- **Roadmap:** an ordered list. Each title is a row link, with one line of text and a status word (Shipped, Next, Planned) in 14 px 600.
- **Disclosure** (`details` outside the result list): the summary is a text button, 44 px tall.
- **Error line:** one sentence and one next action. The question the visitor typed stays in the field.
- **Way on:** in the empty and no-match states the text button "Try a test question" sits in the status line, beside the sentence, as "Try again" does in the error line. Its loading and failure sentences show in the status line too, where it was pressed. After a keyboard press, focus moves to the search box on success and to the new button on failure. The method row holds focus differently, because its press is answered minutes later: the press moves focus to the row itself (`tabindex="-1"`), so focus never falls to the page and the space bar still scrolls. When the switch or "Try again" appears, focus moves on to it only if focus is still on the row and the row is on screen. A visitor who has read on keeps their place.
- **404:** one headline, one sentence, one button back, one real screenshot of the search.

## 5. Layout principles

- **Spacing scale:** `--s1` 8, `--s2` 12, `--s3` 16, `--s4` 24, `--s5` 32, `--s6` 48, `--s7` 64 px. `--s7` separates the two columns of the wide layout.
- **Band padding:** `--band`, 64 to 128 px: `clamp(4rem, 2.247rem + 7.191vw, 8rem)`.
- **Side inset:** `--inset: clamp(16px, 3.5vw, 56px)`. Content is at most 1280 px wide.
- **Component dimensions:** `--content` 1168 px (the widest content, 1280 minus two 56 px insets), `--hit` 44 px (smallest tap target), `--control` 48 px (inputs and buttons), `--topbar` 64 px, `--plus` 12 px (the plus mark and the legend samples), `--hairline` 1 px (rules, borders and underlines), `--ring` 2 px (focus rings and the bars of the plus mark). Underlines sit 3 px under the text.
- `gap` on flex and grid. No per-element margins.
- **Radius:** `--radius-none: 0` everywhere. No panel radius is defined.

## 6. Depth and elevation

Depth comes from colour only: the alternation of bands, and the right paragraph as a paper block in a charcoal band. No shadows, blurs or gradients.

| Layer | z-index |
| --- | --- |
| Page content | auto |
| Two-tone focus ring (`::before`) | auto, inside its control |
| Skip link, when focused | 1 |

## 7. Do's and don'ts

- Do take every number from `results/results.json`. The build replaces `{{tokens}}` in the HTML and fails if a headline claim is no longer true (`src/site-tokens.ts`).
- Do keep one primary button per band at most.
- Do write for a visitor who has never heard of retrieval. Say "paragraph", "question", "search".
- Don't add a colour for a new method. Use line style and labels.
- Don't add a monospace face, an eyebrow label, a card grid or an icon set.
- Rules 1 to 45 of the owner's list apply. The ones this project leans on most: 5, 6, 10, 11, 14, 16, 22, 28 to 34, 40.

## 8. Responsive behaviour

- Phone layout by default: one column.
- One wide layout at `(min-width: 960px) and (min-height: 600px)`: the hero puts the headline beside the search, and each band puts its headline beside its content.
- Tested at 360, 390, 430, 768, 1024 and 1280 px, and at 1280 by 609.
- `svh` for heights. Nothing is animated in `dvh`. Tap targets are at least 44 px.

## 9. Agent prompt guide

Tokens at a glance: `--page #eef1f3`, `--dark #1d2126`, `--accent #ffd60a`, voice Cormorant Garamond 600, fittings IBM Plex Sans 400 and 600, radius 0, spacing 8 12 16 24 32 48 64, hairline 1, ring 2.

Prompts that work:

1. "Add the dense retriever to the proof band: a second column in the metrics table and a dashed second line on the recall curve, named in the legend under the chart. No new colour."
2. "Add a fifth method to the method switch as one more text button. Measure the line at 360 px first: four already use it with 3 px to spare. The one in use keeps its underline. The right paragraph stays an inverted row."
3. "Mark the roadmap step for issue 2 as Shipped and link its pull request."

Before handing off: screenshot 390 and 1280 px and look at both; check 360 px for sideways scroll and every control for a 44 px target; grep the diff for banned faces, em dashes and emojis; check every colour resolves to a token; run `npm test`, `npm run typecheck`, `npm run eval:check` and `npm run build`.

## 10. Motion

Tokens: `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`, `--dur-press: 150ms`, `--dur-fade: 400ms`.

The whole list of moving moments:

| Moment | Trigger | What moves | Reduced motion |
| --- | --- | --- | --- |
| The hero search runs once | The paragraphs finish loading and the visitor has not touched the search | The featured test question appears one character every 45 ms, then the ranking fades in over 400 ms. About 2 s in all, so no pause control is needed. A tap, click or key press in the search ends it at once. | The question and the ranking are there from the start. |
| Button press | Hover and press on a primary button | `translateY(-1px)`, then `scale(0.98)`, 150 ms | No transition. |
| Row disclosure | Opening a result row or a disclosure | The plus mark turns 45 degrees in 150 ms | It changes without a transition. |
| Jump to the search | "Run it in the search box" under the field | The page scrolls smoothly to the search | The page jumps there. |

Nothing else moves. Sections are visible at rest. `src/ui/motion.ts` is the one place that reads the reduced-motion setting, and it reads it live.
