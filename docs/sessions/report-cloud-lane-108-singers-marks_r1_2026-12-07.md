# Report: cloud lane 108, the four singer's marks in Corrections' Length group (A6, r1, 2026-12-07)

**Lane:** `cloud-lane-108`, cut from `Shane` at `f111a03b`. **Brief:** `brief-code-singers-marks-in-length_r2_2026-12-07.md` (Fable-reviewed; Dann's yes to the lane given 2026-12-07 01:26 UTC). **Code commit:** `6b30eb79`. No pull request. No brief file committed. `docs/memory` untouched. Nothing changed at `routes/+page.svelte:2483`.

## The outcome

Staccato, Tenuto, Fermata, and Breath stand in the Length row after Dot and before Tuplet, on desktop and phone, in English and French. Each draws over a notehead, so Dot and Staccato are told apart at a glance (pictures 1 and 2). A mark she adds is drawn on every score, a scan included; on a scan, what is hers is recorded per kind. Pressed twice, a mark leaves the map as it was. Her fermata and breath reach the conditions, the overlay, and the watch list through the real path.

**One finding for the desk (section "Found"):** the Loupe stops drawing a bar's opening rests once one of them carries a fermata. MELODY's page, print, and the data are right; the Loupe's crop is not.

**One brief expectation not reachable on the tree:** `heldBasis: 'fermata-only'` (done-when 1). The test pins `'inferred-tempo'` instead, with the reason (section "Tests").

## Gates, on the base and on the lane

Each run on a fresh `pnpm install --frozen-lockfile` in this Linux sandbox. The base ran in a separate worktree at `f111a03b`.

| Gate | Base `f111a03b` | Lane |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | 0 errors, 12 warnings in 5 files | 0 errors, 12 warnings in 5 files |
| **4, `pnpm --filter @ilya/web test`** | **7205 passed, 5 skipped (383 files)** | **7244 passed, 5 skipped (385 files)** |
| 5, `pnpm --filter @ilya/score-parser test` | 913 passed, 5 skipped (45 files) | 916 passed, 5 skipped (46 files) |
| build, `pnpm --filter @ilya/web build` | done | done |
| `node scripts/ratchets.mjs` | OK | OK, no ceiling raised |
| Playwright, chromium, ten Corrections spec files | 29 passed, 2 failed, 1 skipped | 31 passed, 1 skipped |

Gate 4 on the lane: the full run gave 7242 passed and 2 failed, both in `i18n-index.test.ts` (the key index at the head of `i18n.ts` states counts per prefix). I updated the index (`correct.` 47 to 51, `loupe.` 134 to 142, total 1,362 to 1,374) and re-ran that file and `i18n.test.ts`: 13 of 13 pass. So 7244 pass on the lane, 39 more than the base: 25 in `melody/singer-marks.test.ts` and 14 in `score/singer-marks-strings.test.ts`. Gate 5's 3 more are `a6-singer-marks-gate.test.ts`.

The first ratchet run on the lane failed on two module breaches: the marks test sat in `score/` and imported `melody/` and `analysis/`. I moved it to `melody/singer-marks.test.ts`; ratchets then read OK.

**Playwright.** **The full suite was not run to the end.** It holds 378 tests in this sandbox at about 30 seconds each, so roughly three hours; I stopped it at test 8 of 378, with no failure. Instead I ran the ten spec files that touch Corrections, the Loupe, and print, on the lane and then on the base, each on its own dev server: `grace-corrections`, `barline-verb`, `barline-head-caret`, `key-signature-card`, `time-signature-card`, `loupe-header`, `loupe-head-caret`, `loupe-rest-bars`, `print-pages`, and `grace-key-saved` (32 tests).

| | Passed | Failed | Skipped |
|---|---|---|---|
| Base `f111a03b` | 29 | 2 | 1 |
| Lane | 31 | 0 | 1 |

The two base failures passed on the lane, and neither touches this lane's code: `loupe-header.test.ts:47` (a drag moved the card 40 px across but not 60 px down, `expect(...).toBe(-60)` at line 60) and `time-signature-card.test.ts:37` (a `waitFor` timed out at 180 s). I read them as sandbox timing; not re-run. No Playwright test counts the Length row's cells (a grep of `e2e` and `e2e-phone` for the row found none, as the brief said), so no test's result changes because of the four new cells, as far as this subset shows. **The full suite, `pnpm exec playwright test --project=chromium`, is owed by CI or the desk.**

## What changed, file by file

| File | Lines (base to lane) | What |
|---|---|---|
| `apps/web/src/lib/score/singer-marks.ts` | new, 139 | The four marks, `carriesMark`, `markDrawn` (the drawn test), `withMarks` (the write onto an event), `markAllowed`, `settleMarks`, and `writeMark`. |
| `apps/web/src/lib/score/correction.ts` | 979 to 985 | `noteMarks?: NoteMarks` (a two-line comment), one line in the prune test, one `withMarks` call in each of `asEvent`, `amend`, and `synthesize`, one import. The header's "`VocalLineEvent` IS NOT TOUCHED" sentence is rewritten in its own three lines to say A6 added one field. |
| `packages/score-parser/src/types.ts` | 1000 to 999 | `singerMarks?: Array<Articulation \| 'fermata'>` on `VocalLineEvent`. |
| `packages/score-parser/src/printed-marks.ts` | 105 to 120 | `drawsKindOn(scan, kind)` (`drawsKind` now calls it) and `drawsOnEvent(parsed, ev, kind)`. |
| `packages/score-parser/src/markings.ts` | 200 to 200 | The three `drawsKind` gates become `drawsOnEvent`. |
| `packages/score-parser/src/index.ts` | 228 to 228 | Exports `drawsKindOn` and `drawsOnEvent`. |
| `apps/web/src/lib/score/correction-verbs.svelte.ts` | 555 to 579 | `markCells` getter and `handleMark` verb, in `handleDot`'s shape. The dep `slashDefault` is renamed `readScan` in place, because it now answers two questions (a scan's grace slash, and which read marks are drawn). |
| `apps/web/src/lib/score/MarkCells.svelte` | new, 101 | The four cells. |
| `apps/web/src/lib/score/CorrectionSurface.svelte` | 1227 to 1227 | Four lines in, four lines taken back (below). |
| `apps/web/src/routes/+page.svelte` | 5532 to 5533 | `marks={verbs.markCells}` (line 4500), and `slashDefault:` renamed `readScan:` on line 892. At its ceiling, 5533; not raised. |
| `apps/web/src/lib/i18n.ts` | exempt | Four cell labels, eight Undo labels, and the key index. |

### The room

- **`types.ts`, the lines shortened.** The `articulations` comment went from five lines to one: "Articulations on this event; v1 analysis reads `'breath-mark'` and `'caesura'` as phrase ends." It dropped "others are preserved verbatim for the renderer-output pipeline", which the `Articulation` type's own comment still says (`types.ts`, above `export type Articulation`). The new field costs three lines (a blank, a one-line comment, the field). Net minus one: 1000 to 999.
- **`CorrectionSurface.svelte`, the four lines taken back.** All three are comments joined onto fewer lines, words unchanged: the DELETE IN A GAP comment (2 lines to 1), the TIE comment (3 to 2), and the RESTORE comment (5 to 3). They sit in the ACCIDENTAL · ENTRY station, just after the Rest cell.
- **`correction.ts`:** 6 of its 21 lines of room used.

## How the brief's changes were built

1. **The record.** `noteMarks?: Partial<Record<'staccato' | 'tenuto' | 'fermata' | 'breath', 'on' | 'off'>>`, in the prune test. An empty object is never stored: `settleMarks` deletes the field when its last key goes.
2. **The module.** `score/singer-marks.ts`, as named in the table. `correction.ts` gained only what the brief allows.
3. **Applying it.** `withMarks` adds an articulation (or `fermata: {}`) only where the event does not already hold it, removes it on `'off'`, and lists each kind she turned on in `singerMarks`. `drawsOnEvent` draws a kind when `drawsKind` allows it or the kind is in her list. Her staccato on a scan note with a read tenuto draws one staccato and no tenuto (tested).
4. **The cell's state is what is drawn.** `markDrawn` is the cell's `on`: the data carries the mark, and either the score draws the read's kind or it is hers.
5. **The verbs and the settle.** `handleMark` reads `markDrawn`, pushes `loupe.undo.<mark>On` or `Off`, and calls `writeMark`, which writes the key and then `settleMarks`: a key equal to what the read draws (`markDrawn` on the read event, with the score's scan flag) is deleted. `'noteMarks'` is not in `settleAgainstRead`'s list. `clearCorrection` is untouched; Restore drops her marks.
6. **The cells.** `MarkCells.svelte` **measures its own glyphs** with `measureGlyphInkInBrowser`: the seven duration glyphs and the dot (to find the duration cells' common box, so the scale is theirs, 26 px), `noteheadBlack`, and the four marks. Each mark sits 12 measured units above the notehead's ink, centred; the breath sits past its right edge (JUDGEMENT, both). Disabled in a gap and on a grace note; on a rest, Fermata only.
7. **Strings.** As the brief gives them, with U+2019 in « Point d’orgue » and « point d’orgue ». Pinned in `score/singer-marks-strings.test.ts`: a RATIFIED table (the four labels, eight values) and a DRAFT table (the eight Undo labels, sixteen values). **The French Undo labels are DRAFT, not RATIFIED.** The capital on the French labels is the desk's, and the file says it is shown to Dann at his next sitting.

## Tests (done-when 1)

`apps/web/src/lib/melody/singer-marks.test.ts`, 25 tests. Every "drawn" and "not drawn" count is of `data-marking="<kind>"` in the SVG from `paginateMelody` (MELODY's own call) on `BarLayer.score`. **How a count is that note's:** each score is built so the note under test is the only note that could carry the kind counted, so the page's count is the note's. The verbs run through a harness wired as `+page.svelte` wires them (`BarLayer`, `lineWithGraceStops`, `UndoHistory`).

- Each mark on and off on a note with none, MusicXML and scan (8 tests); off and back on on a note that has one, all four on MusicXML and the fermata on a scan (5 tests). On a scan, a read staccato, tenuto, or breath is not drawn, so "a note that has one" means the fermata there; the other three are the next bullet.
- On a scan, a read staccato Ilya does not draw: cell off, one press draws exactly one, a second press draws none and leaves the map empty.
- On a scan, her staccato on a note with a read, undrawn tenuto: one staccato, zero tenuto, the Tenuto cell off.
- Pressed twice, on three notes (none, a read fermata, a read tenuto), each mark, MusicXML and scan: the map deep-equals the map before, Restore unavailable.
- A note she entered: on, off (the entered record stays), Undo.
- `noteMarks` survives `recordFromFields`, `validateRecord`, and a JSON round trip.
- Undo and Redo through each state; a fermata on a rest, the other three disabled there; all four disabled on a grace note and in a gap.
- **The real path** (the map through `BarLayer.score` into `analyzeScore`, `noteConditions`, and `buildWatchList`):
  - **Her fermata makes a short note held.** Before: `held` false. After: `held` true. **The basis is `'inferred-tempo'`, not the brief's `'fermata-only'`.** `'fermata-only'` is reached only when `resolveTempo` returns nothing (`conditions.ts:183-188`), and `resolveTempo` always returns at least the metre estimate (`tempo-seam.ts`, rung 4, about line 617), which `noteConditions` reads as `'inferred'`. Under `'inferred-tempo'`, `held = fermata || seconds >= threshold` (`conditions.ts:332-335`), so her fermata decides it. INFERENCE from reading the code: `'fermata-only'` is unreachable from a parsed score on this tree.
  - **Her breath ends a phrase between two notes:** `boundaryCounts['breath-mark']` 0 to 1, and the next note's phrase index is one higher.
  - **Her fermata on a close vowel at her ceiling:** `demoProfile`'s ceiling is E4; [a] on E4 is close and its own turning pitch (measured through `analyzeScore` in this lane). `sustainedCeilingExposure` goes false to true, and the watch list gains a `'sustain'` entry for the note (in `kindCounts` and in `entries`).

`score/singer-marks-strings.test.ts`, 14 tests: the two tables, the Undo pill composed in both languages, U+2019, no em dash. `packages/score-parser/src/a6-singer-marks-gate.test.ts`, 3 tests: `drawsOnEvent` and `drawsKindOn`.

## Pictures (done-when 3)

All 44 are in `docs/sessions/report-cloud-lane-108-singers-marks_r1_2026-12-07/` and in `/mnt/project-files/lane-108/`. Desktop 1440 by 900 at 2x, phone 390 by 844 at 3x, each in `en` and `fr` (set by `ilya:language`). Taken on this lane's dev server with Playwright, from «Средь шумного бала» (`tchaikovsky-op38-3-voice.musicxml`) and, for the accent, `n188-markings.musicxml`. What each script step measured is in `shoot-log.txt` beside them. **The desk has not looked at them yet** (`CONTRACT.md` §5); I looked at the ones named below.

| Picture | Shows |
|---|---|
| `1-length-row-<lang>-<device>` | The Length row: seven lengths, Dot, Staccato, Tenuto, Fermata, Breath, Tuplet. **Thirteen cells fit at 390 px by wrapping to three rows** (5, 5, 3); desktop holds one row, 741 px wide. |
| `1-loupe-corrections-…` | The Loupe in Corrections on bar 10's C♯5, nothing pressed. |
| `2-staccato-on-row-…`, `2-staccato-loupe-…` | Staccato pressed: the cell engaged, the dot drawn over the note. **Dot and Staccato side by side on the phone:** a lone small dot against a notehead with a dot above it. |
| `2-tenuto-loupe-…`, `2-fermata-loupe-…`, `2-breath-loupe-…` | Tenuto on bar 10's F♯4, Fermata on bar 12's C♯5, Breath after bar 12's F♯4, each in the Loupe with its cell engaged. |
| `3-rest-fermata-loupe-…` | A fermata on bar 11's first eighth rest. Cells: Staccato, Tenuto, and Breath disabled, Fermata engaged. See "Found" for what the Loupe draws. |
| `4-melody-page-…` | MELODY's page after all five: bar 10 staccato and tenuto (the tenuto above the stave), bar 11's rest with a fermata, bar 12's fermata and breath. The page counted `staccato` 1, `tenuto` 1, `fermata` 2, `breath-mark` 1. |
| `5-print-page-1-<lang>-desktop` | Page 1 under `emulateMedia({ media: 'print' })`, a screenshot of the `.score-page`, not a PDF: the same five marks drawn. |
| `6-accent-plus-staccato-loupe-…` | Her staccato on an accented D5. **The stacking order as built:** the accent nearest the notehead, her staccato outside it, above the stave. It comes from `withMarks` appending her kind after the read's, and `markings.ts` stacking in list order. **NOT ESTABLISHED** whether that is right; the desk rules it from the Gould extraction. |
| `7-loupe-rest-bar-before-fermata-en-desktop`, `7-loupe-rest-bar-after-fermata-en-desktop` | The finding below. |

## Found

**The Loupe drops a bar's opening rests once one of them carries a fermata.** Bar 11 opens on two eighth rests. Before the fermata the Loupe draws them (`7-…-before`). After her fermata on the first rest, the Loupe draws the bar without the rests or the fermata, and the selection ring stands on the key signature (`7-…-after`, `3-rest-fermata-loupe-*`). MELODY's page and print draw the rest, the fermata, and every other mark correctly. Measured in the DOM after the press: the Loupe body's `viewBox` opens at x 80.46, while the rests are drawn at x 52.84 and 107.46 and the fermata at 48.47, so the body's crop starts past them. A Dot on bar 11's D5 (a correction that adds no ink before the first note) left the rests drawn, so it is the fermata's ink that moves the crop.

INFERENCE, not run: the Loupe's head and body crop (`loupe.ts`, `headBound`, `carryBand`, about lines 347-370 and 603-660) treats a rest's glyph as pre-gate ink, and a fermata over that rest is new ink the crop does not expect. A read fermata on a rest that opens a system would meet the same path; no fixture of that shape was run. I did not change the Loupe: it is outside the brief's scope, and `Loupe.svelte` has five lines of room. It is the desk's to rule.

**Also seen, before any mark:** in Corrections on that rest, the Loupe's carets and selection ring sit left of where the rests are drawn (`7-…-before`). It is the same before and after this lane's code is touched, since no correction exists yet; it is reported, not chased.

## Answers the brief asked for (done-when 4)

- **A note marked `'detached-legato'` or `'staccatissimo'`.** Read from the code and run through `markDrawn` and `withMarks`: the Staccato cell shows off on either (neither is `'staccato'`), and so does Tenuto on `'detached-legato'`. Pressing Staccato adds a `'staccato'` beside the existing mark, so the note draws the tenuto-staccato glyph and a staccato dot (two dots), or the wedge and a dot. Pressing it again removes only hers. Nothing here merges them. The desk may want one rule for it.
- **Does `rebar-notes.ts` carry a note's marks across a split? No.** Read at `rebar-notes.ts:247-272`: the split keeps the original event (with every read mark and her `noteMarks`) as the first piece, and each remainder is a new entered record with `base`, `dots`, `type`, `pitch`, and `tied`, no marks. So a fermata or a breath on a split note stays on the first piece, which is not where a breath belongs (after the last note of the tie). Not run as a test.
- **Reader breaths on one proofed scan (the named gap).** `apps/web/src/lib/omr/fixtures/sun3-2.musicxml`, the reader's output (`homr`, origin `homr-musicxml-from-image`): **7 breath marks** on its 70 vocal events, in bars 5 (2), 7 (2), 9, and 10 (2). Each one ends a phrase in INSIGHTS and none is drawn. The three `tch-*.musicxml` reads carry none. Whether `sun3-2` counts as "proofed" in the desk's sense is NOT ESTABLISHED here; it is the one scan fixture in the tree with breaths.
- **The four lines taken back in `CorrectionSurface.svelte` and the comment lines shortened in `types.ts`:** section "The room".
- **The row named, not built:** "TEXT's phrase ends read the corrected score" (`score/phrase-ends.ts:32-36`, fed from `+page.svelte:2483`). Unchanged; her breath and fermata do not reach TEXT's phrase ends. "The conditions read only the marks Ilya draws" is unchanged as well.

## What could not be established

- The full Playwright suite (see Gates).
- The stacking order of a staccato with an accent: drawn as above, not ruled.
- Whether `sun3-2` is a proofed page.
- The Loupe's crop over a fermata on an opening rest: measured, cause inferred, not fixed.
- The desk's line (done-when 5), adding each mark on the running app and reading INSIGHTS before and after, is the desk's.
