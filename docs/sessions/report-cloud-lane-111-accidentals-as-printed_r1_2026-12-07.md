# Report: cloud lane 111, MELODY draws the accidentals a MusicXML score prints, and Corrections can bracket one (A7, N.190 parts 1 and 2)

Lane 111, 2026-12-07. Brief: `brief-code-accidentals-as-printed_r3_2026-12-07.md` (r3). Branch `cloud-lane-111`, cut from `Shane` at `a6ae4644` (N.274).

## The result in one paragraph

Both parts are built and every gate this lane can run is green (Playwright below). On `sunless-01-engraved.musicxml` MELODY now draws exactly the 16 signs the voice part prints and nothing else: the two courtesies Ilya added (bar 3, B natural; bar 6, F sharp) are gone, on the page at 1440 and at 390 px and in the Loupe. A parenthesized sign of any origin is one Finale Maestro glyph. Corrections has a fourth ACCIDENTAL cell, Parentheses (FR « Parenthèses », a draft for Dann's sitting), which brackets a sign, takes the brackets off, or adds a bracketed sign, and never changes the pitch. `+page.svelte` is unchanged. Two things want the desk's eye: the cell's drawing (two options pictured), and four test baselines outside the brief's named files that the intended change moved (§ Files outside the brief).

## Step 1: the base, measured first

Read on `a6ae4644`, clean tree. The voice part P1 of `sunless-01-engraved.musicxml`, every note that prints a sign or draws one. "Printed" is read from the XML; "drawn" from the renderer's own glyphs (`data-of-event`), through `paginateScore` (unit run, Finale Maestro metrics, 624 px content width) and through `renderSystemSlice(m, m)`, the Loupe's call. The live page agrees (below).

| Bar | Note (id) | Printed | Drawn on the page | Drawn in the Loupe bar | Rule decides |
|---|---|---|---|---|---|
| 2 | Bb3 (`m1-3-4`) | flat | flat | flat | required |
| 2 | F3 (`m1-1-1`) | natural | natural | natural | required |
| 3 | B3 (`m2-0-1`) | none | (natural) | (natural) | courtesy |
| 4 | Bb3 (`m3-0-1`) | flat | flat | flat | required |
| 5 | F3 (`m4-3-4`) | natural | natural | natural | required |
| 6 | F#3 (`m5-1-4`) | none | (sharp) | (sharp) | courtesy |
| 6 | Ab3 (`m5-9-8`) | flat | flat | flat | required |
| 7 | Bb3 (`m6-3-4`) | flat | flat | flat | required |
| 10 | Bb3 (`m9-0-1`) | flat | flat | flat | required |
| 10 | F3 (`m9-1-2`) | natural | natural | natural | required |
| 11 | C4 (`m10-0-1`) | natural | natural | natural | required |
| 11 | Bb3 (`m10-1-4`) | flat | flat | flat | required |
| 11 | Ab3 (`m10-3-4`) | flat | flat | flat | required |
| 12 | Bb3 (`m11-3-4`) | flat | flat | flat | required |
| 13 | Bb3 (`m12-3-4`) | flat | flat | flat | required |
| 14 | Bb3 (`m13-0-1`) | flat | flat | flat | required |
| 15 | Bb3 (`m14-0-1`) | flat | flat | flat | required |
| 16 | F3 (`m15-3-8`) | natural | natural | natural | required |

Alike: 16. Printed and not drawn: 0. Drawn and not printed: 2.

The live app agrees, read in Chromium from the page's own glyphs at 1440 by 900 and at 390 by 844: 18 notes draw a sign on MELODY, two of them parenthesized (`m2-0-1`, bar 3, natural; `m5-1-4`, bar 6, sharp), and the Loupe opened on each draws the same courtesy (twice in the DOM, once per copy the Loupe holds). Expected from Fable's walk: 16, 0, 2. **Measured: 16, 0, 2.** No difference.

Grace notes: 0 printed signs on grace notes in either Sunless file (`sunless-01-engraved`, `sunless-01-finale-lone-v`), and 0 grace notes. `tchaikovsky-op38-3-voice.musicxml` prints 0 signs on its voice part and draws 6 required signs and no courtesy at the base.

(The coordinator's rule 2 made the brief the lane's first commit; this table is the second.)

### Step 1 after, on `cloud-lane-111`

The same reads, on the lane's tree.

| Bar | Note (id) | Printed | Drawn on the page | Drawn in the Loupe bar |
|---|---|---|---|---|
| 2 | Bb3 (`m1-3-4`) | flat | flat | flat |
| 2 | F3 (`m1-1-1`) | natural | natural | natural |
| 3 | B3 (`m2-0-1`) | none | nothing | nothing |
| 4 | Bb3 (`m3-0-1`) | flat | flat | flat |
| 5 | F3 (`m4-3-4`) | natural | natural | natural |
| 6 | F#3 (`m5-1-4`) | none | nothing | nothing |
| 6 | Ab3 (`m5-9-8`) | flat | flat | flat |
| 7 | Bb3 (`m6-3-4`) | flat | flat | flat |
| 10 | Bb3 (`m9-0-1`) | flat | flat | flat |
| 10 | F3 (`m9-1-2`) | natural | natural | natural |
| 11 | C4 (`m10-0-1`) | natural | natural | natural |
| 11 | Bb3 (`m10-1-4`) | flat | flat | flat |
| 11 | Ab3 (`m10-3-4`) | flat | flat | flat |
| 12 | Bb3 (`m11-3-4`) | flat | flat | flat |
| 13 | Bb3 (`m12-3-4`) | flat | flat | flat |
| 14 | Bb3 (`m13-0-1`) | flat | flat | flat |
| 15 | Bb3 (`m14-0-1`) | flat | flat | flat |
| 16 | F3 (`m15-3-8`) | natural | natural | natural |

Alike: 16. Printed and not drawn: 0. Drawn and not printed: 0.

Live app, read the same way: 16 notes draw a sign on MELODY at 1440 by 900 and at 390 by 844, none parenthesized; the Loupe opened on `m2-0-1` and on `m5-1-4` draws nothing on either. **Expected 16, 0, 0; measured 16, 0, 0.**

Required signs drawn on a bare note (step 3, item 4, a note marked as printing no sign whose rule says required): **none** on either Sunless file. On this lane's fixture, one, by design: bar 2's F sharp printed `natural-sharp`, which is read as no sign, draws the rule's required sharp.

What else the ruling removes, measured: `tools/e16-harness/close-fixture/close-fixture.musicxml` (prints 3 signs, all required) drew one rule courtesy on the base (`m2-1-12`, a natural) and draws none now. `sunless-01-finale-lone-v.musicxml` loses the same two courtesies as the engraved file. `tchaikovsky-op38-3-voice.musicxml` prints nothing and is unchanged: 6 required signs, no courtesy, before and after.

## What was built

### Part 1: the print

- **The read** (`notations.ts`, `readPrintedAccidental`, `unmarkUnprintedPart`). Each note keeps `accidentalDisplay.print`: `{ alter, parens }` for `sharp`, `flat`, `natural`, `double-sharp`, `flat-flat`, or `'none'`. `parentheses="yes"` sets `parens`; `bracket`, `cautionary`, and `editorial` change nothing drawn (counted in the fixtures: 0 of each on both Sunless files and on the close fixture; the lane's fixture holds one `cautionary`). Any other value, and `print-object="no"`, is `'none'`; an unknown value raises an `unrecognised-element` warning naming it. A part that prints no sign keeps no mark at all (a scan; the Tchaikovsky fixture; `sun3-2`, checked in a test). The parser spends no line: the field rides the existing `pitch` spread, and the post-pass shares the `assignWordContexts` line (`musicxml-parser.ts` 1167 of 1167).
- **The one field** (`types.ts`, one line, 999 to 1000 of 1000): `accidentalDisplay?: { print?: { alter: number; parens: boolean } | 'none'; form?: 'parens' | 'bare' }`. The lane named it after MusicXML's and MNX's own term.
- **The one decision** (`accidental-carry.ts`, `accidentalDrawn`), in the brief's order: the guard, the singer's record, an agreeing print, a note printed with no sign (required only), a note with no mark (the rule whole). The bar's state advances by `advanceAccidentalState` alone. Callers: the draw loop, `columnInk`, `doubleAccidentalsDrawn`. `accidentalStateAtEndOf` is unchanged.
- **Another key** (`transposition.ts`, `withoutPrint`): `transposeScore` and `engraveInKey` drop `print` and keep `form`. The octave shift and the key card are untouched; the guard decides under `'follow'`.
- **One glyph** (`smufl-metadata.ts`, `PreparedSmuflFont.parens`; `staff-renderer.ts`). The codepoint is read from each face's own `optionalGlyphs` at preparation, never from `SMUFL_CODEPOINTS`. `COURTESY_GAP_SP`, `courtesyParts`, and `courtesyClusterW` are gone; **`courtesyClusterW` became `parensW`**, the single glyph's width, or for Leland the sum of the two registry parentheses and the sign, which then abut. Placement: the right edge on the bare sign's anchor, moved right off the `nx - 16` floor at a bar's opening as a required sign is. Every glyph is wrapped by `partOfEvent`. Primitive mode keeps its text parentheses. **`syntheticSmuflFont` takes Maestro's five codepoints** (U+F5D5 to U+F5D9) through `optionalGlyphs`, with a box of 2.36 spaces.
- Widths, from the font metadata: Maestro's single glyph is flat 1.728, natural 1.728, sharp 1.936 staff spaces, against the old cluster's 1.996, 1.816, and 2.108.

SOURCED, Gould v7 rule 124: accidentals sit "always entirely to the right of a barline". The `nx - 16` floor against the barline at `nx - 18` is the code's own (JUDGEMENT, unchanged).

### Part 2: the bracket button

- **The record**: `NoteCorrection.accidentalForm`, `'parens'` or `'bare'`, ADDITIVE; in `withCorrection`'s prune list; carried onto the event by `withForm` at the three places `withMarks` is applied (`correction.ts` 985 to 991 of 1000).
- **The press and the settle** (`accidental-brackets.ts`, new): `drawnAt` walks the line the verbs already hold (`line()` with its grace stops, `graces()`, `keyOf`; no new dependency), and gives what the note draws now and with no record, from one carry. `pressParens` writes the brief's step 10 and stores nothing where the result equals the drawing with no record. `'bare'` adds nothing.
- **The verbs** (`correction-verbs.svelte.ts`, 579 to 607): `handleParens`, routed also from `handleAccidental('parens')`; Undo in the existing `'change'` shape, from "B♭4" to "(B♭4)"; disabled and inert in a gap, on a rest, and on a grace note.
- **The cell** (`ParensCell.svelte`, new, in `MarkCells.svelte`'s shape): rides in `verbs.markCells` as `parens`, so **`+page.svelte` is unchanged (5533 of 5533)**. `aria-pressed` and `engaged` when the note draws a bracketed sign. Measured with its own box, drawn 22 px tall (`ACCIDENTAL_H`). `CorrectionSurface.svelte`: two lines added (the import and the cell), paid by shortening one comment block and one comment (1227 of 1227).
- **The string**: `notation.tool.parens`, EN *Parentheses*, FR « Parenthèses », ADOPTED, marked in the table's comment as awaiting Dann's eye. The cell's `aria-label` and `title` read it.

## Step 8: what homr's `lift` is

**From the code: NOT ESTABLISHED.** `LIFT_TOKENS` (`third_party/homr-web/src/transformer/vocabulary.ts:363`) are `.`, `_`, `#`, `##`, `N`, `b`, `bb`; `generate-main.ts:453-460` sends a lift straight to `<alter>` through `LIFT_TO_ALTER` (`:272-278`), and nothing in `third_party/homr-web/src/` applies a key signature to a lift (a grep for `fifths`, `keySignature`, and `LIFT_TO_ALTER` finds no such pass). So whatever the model emits is what reaches `<alter>`, and the code cannot say what the model was trained to emit.

**From a tracked read, INFERENCE: the sounding alteration.** `tch-2.musicxml` is in D major (`<fifths>2</fifths>`); of its 73 notes on F and C, **70 carry an `<alter>`**. A model that emitted the printed sign would leave almost all of them bare, since a key's sharps are printed once at the clef. (`sun3-2.musicxml` is in C and cannot tell.)

## The tests

- **Done-when 2**: `packages/score-parser/src/fixtures/a7-printed-accidentals.musicxml` (new, with a provenance file) and `printed-accidentals.test.ts` (new, 8 tests). The glyph-by-glyph test fails on the base: on `a6ae4644` the fixture draws `flat, double-flat, (natural) as three glyphs, sharp, sharp, sharp, (natural) as three glyphs` and none of the redundant or parenthesized prints.
- **Done-when 3**: `accidental-brackets.test.ts`, "an entered note keeps its courtesy": the entered F natural after bar 3's printed F sharp draws the rule's bracketed natural; the read C beside it, printed with no sign, draws nothing.
- **Done-when 4**: the guard, a redundant printed flat corrected to natural draws a natural and no flat, and Restore draws the flat; `engraveInKey` at three stops draws exactly what the unprinted fixture draws. On the base the first half passes (the base draws by the rule), as the brief says.
- **Done-when 5**: `columnInk(...).left` for the redundant printed flat equals `headHalfW + 1.5 + accidentalW(-1)`. Fails on the base.
- **Done-when 6**: `accidentalRun` and the A7 `clusterXs` take the parenthesized codepoints; the courtesy test asserts the flat then U+F5D6. **Removed by name**: "the courtesy cluster breathes (N.102 increment 1a)", its three tests: "takes the full gap on both sides where the floor does not bind", "closes the gap part way, and no further, where the floor binds by less than two gaps", "spends the gap entirely and then moves the cluster, where the floor binds by more". Also replaced: "abuts the three glyphs and lands the cluster where the bare accidental would end" (by "hangs the one glyph from where a bare accidental would end, mid-measure"). The three-face test prepares Maestro, Bravura, and Leland from `apps/web/static/fonts/` and draws a bracketed F sharp: U+F5D7, U+F5E2, and Leland's U+E26A, U+E262, U+E26B abutting.
- **Done-when 7**: `apps/web/src/lib/score/accidental-brackets.test.ts` (new, 8 tests), through `BarLayer` and `CorrectionVerbs` as the page wires them. Every case the brief lists passes.
- **Done-when 8**: `apps/web/e2e/correction-parens.test.ts` (new): passes on the lane (12.8 s). It cannot pass on the base, which has no cell.
- **Done-when 10**: `sun3-2.musicxml` (homr, 0 `<accidental>`, 122 `<alter>`) draws the glyph sequence measured on `a6ae4644`, note by note, but for its one courtesy (`m2-11-16`), which was `( natural )` and is one glyph. Pinned in `printed-accidentals.test.ts`. `tch-2.musicxml` likewise (`m9-1-4`).

## Systems (done-when 9)

Read from the live app's `svg[data-system]` (bars counted from 1).

| Fixture | Width | Before: pages, systems' first bars | After |
|---|---|---|---|
| sunless-01-engraved | 1440 | 2; 1, 4, 7, 9, 11, 13, 15, 18 | 2; 1, 4, 7, 9, 11, 13, 15, 18 |
| sunless-01-engraved | 390 | 2; 1, 4, 7, 9, 11, 13, 15, 18 | 2; 1, 4, 7, 9, 11, 13, 15, 18 |
| tchaikovsky-op38-3-voice | 1440 | 3; 1, 10, 18, 26, 34, 42, 48, 55, 62, 69, 77, 83, 91 | the same |
| tchaikovsky-op38-3-voice | 390 | 3; the same thirteen | the same |

No system moved. One honest note: the first of four reads at 390 px on the lane gave the Sunless song seven systems (13 to 15 and 16 to 18 at the end); two further reads at 390 on the lane, and two on the base, gave the eight above. I read it as a read taken before the page settled, not as a difference; it is reported rather than dropped. The unit run (`paginateScore`, 624 px) agrees: 1, 4, 7, 9, 11, 13, 16 for Sunless and 14 systems for Tchaikovsky, before and after.

## Pictures (done-when 11)

In `report-cloud-lane-111-accidentals-as-printed_r1_2026-12-07/` beside this report, and in `/mnt/project-files/lane-111/`. Each name says before (`a6ae4644`) or after, EN or FR, desktop (1440 by 900) or phone (390 by 844), at device scale 2.

- `sunless-bars-1-3-*` and `sunless-bars-4-6-*`: bars 3 and 6, before (bracketed natural, bracketed sharp) and after (none).
- `a7-fixture-*`: the lane's fixture, before (the rule) and after (the print): the redundant flat and double flat, the cautionary natural bare, the parenthesized natural, D natural beside a printed natural, the C sharp whose sign is not printed.
- `a7-unprinted-courtesy-at-bar-opening-*`: the rule's courtesy on the first note of a bar (bars 2 and 4), before three glyphs with gaps, after one glyph.
- `corrections-row-off-*` (before and after, EN and FR), `corrections-row-engaged-after-*`, and `corrections-row-engaged-alt-parentheses-only-after-*`: the row with the new cell, off and engaged; the last shows the brief's alternative drawing, the two registry parentheses alone, swapped in the page for the picture only.
- `cells-*.json`: the three existing cells' boxes, read from the live page. **To the pixel, before and after, at both widths and in both languages: each 6.844 by 22 px, viewBoxes `-1.5 -52.5 24 77`, `-3.5 -39 24 77`, `0 -39 24 77`.** The new cell is 12.563 by 22 px.

The desk chooses the cell's drawing from the two pictures (`PARENS_CELL_GLYPH` in `ParensCell.svelte` holds both; the lane ships Maestro's bracketed natural).

## Lines under each ceiling

| File | Ceiling | Base | Lane |
|---|---|---|---|
| `packages/score-parser/src/types.ts` | 1000 (new-file limit) | 999 | 1000 |
| `packages/score-parser/src/musicxml-parser.ts` | 1167 | 1167 | 1167 |
| `packages/score-parser/src/staff-renderer.ts` | 3413 | 3413 | 3332 |
| `apps/web/src/routes/+page.svelte` | 5533 | 5533 | 5533 |
| `apps/web/src/lib/score/CorrectionSurface.svelte` | 1227 | 1227 | 1227 |
| `apps/web/src/lib/score/correction.ts` | 1000 | 985 | 991 |
| `apps/web/src/lib/score/correction-verbs.svelte.ts` | 1000 | 579 | 607 |

No ceiling raised; `scripts/ratchets.json` is untouched. `staff-renderer.ts` could be lowered to 3332; the lane leaves that to the desk (rule 6).

## Files outside the brief

The brief names the source files and its new tests, and asks that every test whose result changes be named. These four files are not named in it; the lane changed each only to re-pin a baseline the ruled change moves, and names them so the desk can rule on them:

1. `apps/web/src/lib/approval/__approved__/sunless-01-engraved.primitive.svg`: two lines removed, the two courtesies (`m2-0-1` `(♮)`, `m5-1-4` `(♯)`); nothing else moved.
2. `packages/score-parser/src/approval/__approved__/sunless-01-engraved.parsed-score.json`: 336 lines added, `accidentalDisplay` on the 96 notes (16 signs, 80 `'none'`); nothing removed.
3. `apps/web/src/lib/melody/strophic-byte-baseline.json` and its test's header comment: three page hashes re-taken (`sunless-01-engraved`, `sunless-01-finale-lone-v`, `close-fixture`, each losing Ilya's courtesies), and the lane's fixture added.
4. `packages/score-parser/src/key-change.test.ts`: two md5s re-taken (`tch-2`, `sun3-2`), each drawing one courtesy as one glyph; the sequence test in `printed-accidentals.test.ts` shows nothing else changed in `sun3-2`.
5. `apps/web/src/lib/i18n.ts`'s key index (the count of `notation.` 16 to 17, the total 1,374 to 1,375, and `ParensCell.svelte` named), which the one new key requires.

The lane's fixture sits beside the hand-written fixtures in `packages/score-parser/src/fixtures/`, so `melody/markup-pages.test.ts`, which counts tracked scores under `apps/`, `docs/`, and `tools/`, **does not move** (the brief expected it to). `fixture-rule.test.ts` and `strophic-byte-baseline.test.ts` each gain one test for it.

## Gates

Base: `a6ae4644`, a clean worktree with `pnpm install --frozen-lockfile`. Lane: `cloud-lane-111` at the commit named at the head of the report's push.

| Gate | Base | Lane |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | 0 errors, 12 warnings in 5 files | 0 errors, 12 warnings in 5 files |
| 4, `pnpm --filter @ilya/web test` | 385 files; 7244 passed, 5 skipped (7249) | 386 files; 7254 passed, 5 skipped (7259) |
| 5, `pnpm --filter @ilya/score-parser test` | 46 files; 916 passed, 5 skipped (921) | 47 files; 923 passed, 5 skipped (928) |
| 7, `pnpm test:integration` | 7 files; 159 passed | 7 files; 159 passed |
| `node scripts/ratchets.mjs` | OK | OK, no ceiling raised |
| Playwright, `--project=chromium` | Not run in full. Every lane failure re-run on the base (below) | 373 of 379 run before I stopped it; 340 passed, 2 skipped, the rest failed (below). The 6 not run are in `loupe-appliance.test.ts`, run in full afterwards |

Gate 4, +10: `accidental-brackets.test.ts` 8, and one each in `fixture-rule.test.ts` and `strophic-byte-baseline.test.ts` for the new fixture. Changed results, re-pinned (§ Files outside the brief): the primitive approval, the three strophic hashes, the i18n index's two tests. Gate 5, +7: `printed-accidentals.test.ts` 8 and three A7 tests in `staff-renderer.test.ts`, less the three "breathes" tests and "abuts the three glyphs"; three tests renamed (listed under done-when 6, and "draws the cluster in ink" now "draws the courtesy in ink"); the parser approval and the two `key-change.test.ts` hashes re-pinned.

Playwright detail. The full lane run used three workers against a lane dev server that had been up for hours, through many hot reloads. Every Loupe test in it timed out waiting for `.print .strip img`. The cause was the stale server, not this lane: `loupe-aperture-rig.ts` imports `loupe-print.svelte.ts` by path, and after hot reloads that import can reach a second copy of the module, so the synthetic scan never reaches the page. On a freshly started lane server the same test failed the way the base fails, at `.print .unplaced`. I then ran `loupe-aperture.test.ts` and `loupe-appliance.test.ts` in full on a fresh lane server and on the base, side by side:

| Run | Lane | Base |
|---|---|---|
| `loupe-aperture` and `loupe-appliance` together | 26 passed, 1 failed (`loupe-aperture.test.ts:42`) | 26 passed, 1 failed (`loupe-aperture.test.ts:42`) |

Each other failure, re-run alone, with one worker:

| Test | Lane, alone | Base, alone | Reading |
|---|---|---|---|
| `insights-key-lines.test.ts:780` | failed | failed | fails on the base too |
| `insights-page.test.ts:224` | failed (twice) | failed | fails on the base too |
| `repertoire-recedes.test.ts:13` | passed | failed once, then passed | unstable on both |
| `time-signature-card.test.ts:192` | passed | passed | contention in the three-worker run |
| `welcome-sheet.test.ts:400` | passed | passed | contention in the three-worker run |
| `calibrate-new.test.ts` (whole file; `:50` failed in an earlier partial run) | 40 passed | 40 passed | contention |
| `correction-parens.test.ts` (new) | passed | not on the base | the lane's own test |

No Playwright result changes because of this lane, as far as these runs show. NOT ESTABLISHED: a full base run with the same settings, which I did not do. The base was served on port 5174 with a copy of the config pointed there (`playwright.m111.config.ts`, in the scratch base checkout only, not committed).

## For the desk

- **The QUEUE row** (the lane does not edit `docs/memory/`): *MNX read of `accidentalDisplay`: does the converter's MNX carry note-level `accidentalDisplay` on the Sunless `.musx`?* **NOT ESTABLISHED** from the cloud: no `.musx` or MNX of Sunless is tracked (`git ls-files` finds none), and `mnx-parser.ts:24` still says note-level `accidentalDisplay` is "not parsed". Until it is read, a Finale file keeps the rule whole and the bracket cell works on it.
- **Whichever of lanes 110 and 111 merges second re-measures its base**, as the brief says. On the Tchaikovsky fixture this lane changes no system and no drawn sign (it prints none and draws no courtesy on its voice part), so lane 110's `headBound` there should not move from this lane; measured on MELODY, not on lane 110's own probe.
- **A8 (printed slurs)** can start once this merges: `staff-renderer.ts` is the shared file.
- **Open, as the brief left it**: the button can bracket a sign and never hide one, a printed redundant sign included (Fable r2 finding 11). The ruled gesture is "brackets"; the string drafted is *Parentheses*. Both are for Dann's sitting.
- **Not established**: whether Maestro's single glyphs look right beside its bare signs on a real song that prints them. No tracked song prints a redundant or parenthesized sign on its sung line; only the lane's fixture does.
