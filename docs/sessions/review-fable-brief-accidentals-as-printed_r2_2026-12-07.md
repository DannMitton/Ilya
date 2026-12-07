# Review: brief "MELODY draws the accidentals a MusicXML score prints, and Corrections can bracket one" (A7, N.190, parts 1 and 2; r2)

**Verdict: BLOCK.** Two blocking findings, both in step 3, and one repair text settles both. r2 repairs all eleven r1 findings; nine are right as written, and two (5 and 7) carry a small fault each, listed as amendments. Part 2's press semantics are coherent and implementable, with one undefined cell in the table (finding 3) and two controls to say out loud (finding 4). An r3 that carries the two blocking repairs and the amendments can go to a lane with no third review.

Reviewer: Fable 5.2, 2026-12-06 Eastern (2026-12-07 UTC). Read on `Shane` at `a6ae4644`. The working tree was dirty in `docs/memory/OPEN.md`, `QUEUE.md`, and (from part way through this review) `ENVIRONMENT.md`, plus untracked briefs and reviews under `docs/sessions/`; no source file differed from the commit. Brief read in full (102 lines, md5 `967684ca`). Ruling read: `docs/memory/OPEN.md:3225-3227`. Gould: `~/Downloads/gould-vocal-engraving-rules_v7_2026-08-05.md`, line 1 reads "(v7)".

## Findings

### 1. BLOCKING. Step 3 gives a note the singer enters no courtesy on a score that prints, and the ruling says it gets one

Read: `OPEN.md:3227`; the brief's ruling 3 and step 3 items 4 and 5; `correction.ts:806-840` (`synthesize`).

The ruling, as recorded: "the rule (N.102) still draws courtesies on scans, on files that print no signs, and on notes the singer enters." The brief repeats it under ruling 3. Step 3 then says:

- item 4: "A bare note in a part that prints at least one `<accidental>` draws the rule's `'required'` sign, and **no courtesy**";
- item 5: the rule whole for "an entered note's part when the read printed none".

An entered note carries no printed sign (`synthesize` builds a fresh event), so on Sunless it is "a bare note in a part that prints", and item 4 takes its courtesy away. A singer who enters a B natural in the bar after a printed B flat gets nothing, against the ruling. No done-when tests an entered note on a score that prints.

Repair: with finding 2, below.

### 2. BLOCKING. Nothing says where "this part prints its signs" lives, and the renderer draws from slices that cannot see it

Read: step 3 ("takes the event's pitch, its printed sign, the singer's bracket record, and the carry"); `page-layout.ts:133-153` (`sliceScore`); `staff-renderer.ts:1383-1389` (`columnInk`'s signature); `printed-marks.ts:41-45`.

Items 4 and 5 turn on a fact about the whole part. The function's four inputs do not include it, `columnInk` receives an event and a carry and no score, and every page system is drawn from a slice:

```
vocalLine: parsed.vocalLine
  .filter((e) => e.measureIndex >= fromMeasure && e.measureIndex <= toMeasure)
```

A lane that answers "does this part print?" by looking for a printed sign among the events in hand gets the wrong answer on every system, and in every Loupe bar, that happens to hold none. Sunless bar 3 is such a bar (its one sign is the courtesy the ruling removes), so the Loupe would draw the courtesy the page does not. Done-when 1 would not catch it: step 1 does not say the table is read through `paginateScore`.

Repair for findings 1 and 2, replacing items 4 and 5 and step 2's last sentences. DESK DEFAULT, JUDGEMENT:

- **The fact rides on each note.** Where the sung part prints at least one sign, the parser marks every note it read there: its printed sign, or "printed with no sign". Where the part prints none (a scan, the Tchaikovsky fixture), no note is marked. The mark shares the one `types.ts` line with the printed sign; no field is added to `ParsedScore`.
- **A note with no mark takes the rule whole:** a scan, a file that prints nothing, a note the singer entered, a read grace note made a full note (`correction.ts:546-556`), a note written by re-barring, and every note of a transposed drawing (step 4 drops the mark with the sign).
- **A note marked "printed with no sign"** draws the rule's `'required'` and no courtesy. A printed sign the guard rejects is read as this.
- Done-whens: (a) step 1's table is read from `paginateScore`'s systems at the desktop and the 390 px widths, and from the Loupe's render of bars 3 and 6; (b) on the new fixture, a note entered through `applyCorrections` in the bar after a printed alteration draws the rule's parenthesized sign, and the read note beside it, printed bare, draws none.

The alternative, one flag on `ParsedScore` beside `source.origin` (which `printed-marks.ts:41` says survives `sliceScore` and the Loupe bundle), costs a second `types.ts` line, must be dropped by `engraveInKey` and `transposeScore` as well, and does not repair finding 1.

### 3. AMENDMENT. Step 10's table has one empty cell: a `'bare'` record on a note that draws nothing without it

Read: steps 3 (item 2), 4, 9, 10; `correction.ts:432-462` (the comment on `settleAgainstRead`).

Walked for this review, with B the drawing with no record and R the record:

| B | press 1 | press 2 |
|---|---|---|
| bare | R `'parens'`, bracketed | R settled away, bare |
| nothing | R `'parens'`, bracketed | R removed, nothing |
| bracketed | R `'bare'`, bare | R settled away, bracketed |

Each row returns the map to where it began, so step 10 is coherent, and it is implementable: because the bar's state advances by the rule alone, one walk of the corrected score gives both the drawing and the drawing without this note's record at the same carry.

The gap: a record is settled when it is written and B can change afterward. She takes the brackets off a rule courtesy (R `'bare'`), then changes the note before it so the rule draws nothing there. Or she takes the brackets off a printed redundant "(natural)", and MELODY is moved to another key, where step 4 drops the print. Step 3 item 2 ("the singer's record sets the form: bare or parenthesized") then draws a bare sign nobody asked for.

Repair, in step 9: **`'bare'` removes brackets and adds nothing.** Where the note draws nothing without a record, `'bare'` draws nothing. `'parens'` always draws the pitch's sign in brackets. Done-when 6 gains the first case above.

A record left equal to the drawing by a later change is kept and lights Restore. That is the same coarseness `correction.ts:455-461` accepts for a pitch under a key mark; say so in step 10, so the lane does not build a settle that re-reads the whole map.

### 4. AMENDMENT. The cell on a rest and on a grace note

Read: step 12 ("Disabled in a gap and on a rest, as flat is"), steps 7 and 14; `CorrectionSurface.svelte:654-663`; `correction-verbs.svelte.ts:181-184`, `:339-351`; `singer-marks.ts:98-104`.

- Flat is not disabled on a rest: `disabled={inGap}` is the whole test (`:658`). The new cell needs its own, `inGap || selectedIsRest`, and the handler returns early on a rest as `handleMark` does.
- A grace note is a stop in the line the verbs read (`+page.svelte:826`, `:888`), and the three accidental verbs act on one. Step 14 gives the button to "every note the three accidental verbs act on"; step 7 says grace notes keep the rule. A press on a grace note would then write a record that nothing draws and that lights Restore. Repair: the cell is disabled on a grace note and the handler returns (DESK DEFAULT, as `markAllowed` does); step 14 says "every full note".

### 5. AMENDMENT. The fourth glyph would change the three cells that exist

Read: `CorrectionSurface.svelte:224-228`, `:282-283`, `:307-309`, `:311-325`.

`accidentalCommon` is the common ink box of every glyph in `ACCIDENTALS`, and each cell is drawn `height * common.width / common.height` wide. Maestro's `accidentalNaturalParens` is 1.728 staff spaces wide against the sharp's 0.952 (font metadata, r1 finding 11), so adding it to the array widens the drawings of flat, natural, and sharp too. Step 12 asks for "the same ink at the same size (`accidentalCommon`, `ACCIDENTAL_H`)" and does not say the three move.

Repair: the new glyph is measured (it joins `ALL_GLYPHS`) and drawn at `ACCIDENTAL_H` through a box of its own, and the three keep theirs. Done-when 10 gains: the three cells' boxes before and after, to the pixel. The cell's codepoint is Maestro's own (U+F5D6); say that the cell falls to its word under any other face, as `:213-215` already promises.

### 6. AMENDMENT. Leland's fallback is the cluster the same step removes

Read: step 5; `staff-renderer.ts:2787-2802`.

"The three-glyph cluster goes, with `COURTESY_GAP_SP`, `courtesyParts`, and `courtesyClusterW`" and "a face that gives none (Leland) draws the sign between the two registry parentheses" cannot both hold. Repair: Leland's three glyphs abut with no gap, the width function returns their sum, and the placement is the single glyph's (right edge on the anchor, moved right at a bar's opening). The gap arithmetic and `COURTESY_GAP_SP` go; the three `partOfEvent` pushes stay for that face alone. The test of three faces asserts Leland's three characters.

### 7. AMENDMENT. Done-when 9 names files a cloud lane does not have

Read: `tools/e16-harness/.gitignore:2` (`output/`); `git ls-files 'tools/e16-harness/output/*'` returns nothing.

The two raw reads are on the Mac only. My r1 finding 7 called them tracked, and that was wrong. Repair: done-when 9 and the "What exists" bullet name `apps/web/src/lib/omr/fixtures/sun3-2.musicxml` (tracked; `<software>homr</software>`; 0 `<accidental>`, 122 `<alter>`), or `tch-1.musicxml` (0 and 84).

### 8. AMENDMENT. The room, counted

Read: `scripts/ratchets.json`, `wc -l`, `+page.svelte:887-908`, `:4497-4498`.

The brief's numbers are right: `types.ts` 999, `CorrectionSurface.svelte` 1227 of 1227, `+page.svelte` 5533 of 5533, `correction.ts` 985, `correction-verbs.svelte.ts` 579. What the brief does not count:

- **`+page.svelte`: one line at least, and it can be none for the cell.** The verbs need the corrected score to walk (`line()` is events with grace stops and no measures; `keyOf` gives the key but the walk also needs the grace list in order). That is a new dep, one line in the constructor at `:887-908`, unless the walk is built from `line()`, `keyOf`, and `graces()`, which are already handed in; the lane says which. The engaged state costs nothing if it rides in a model already passed (`marks={verbs.markCells}`, `:4498`, or `grace`), as lane 108 did.
- **`CorrectionSurface.svelte`: about six lines** (the array entry, the widened `kind` type twice, `aria-pressed`, the `engaged` class, the disabled test, the separate box of finding 5). Every one is paid by shortening comments or by a child component in the shape of `MarkCells.svelte`. Say which the desk prefers.
- **`correction.ts`: 15 lines of room.** The field, its comment, the prune line, and three call sites fit. The press, the settle, and the walk go in a new module beside `singer-marks.ts`, not here.
- **`types.ts`: one line holds both fields** if they are one object (the printed mark and the singer's form). Finding 2's repair adds no line.

### 9. CHECKED. r1's findings, one by one

| r1 | Repaired in r2 | Verdict |
|---|---|---|
| 1, the guard | step 3 item 1, step 4, done-when 3 | Right. Done-when 3 passes on the base (the base draws by rule); it is a guard against the lane's own change, which is its purpose. Say so. |
| 2, the width twin | "What exists", step 3's three callers, done-when 4 | Right. |
| 3, the bare note | ruling 3, step 3 items 4 and 5, done-when 1 | The ruling is honoured for read notes. Findings 1 and 2 above. |
| 4, done-whens that cannot fail | "What exists", done-whens 1 and 10, the first open item | Right. |
| 5, per-face codepoints | the table, step 5, done-when 5 | Right, with finding 6. |
| 6, grace notes and the turning layer | step 7 | Right for part 1. Finding 4 for part 2. |
| 7, the scan path | "What exists", step 8, done-when 9 | Right, with finding 7. |
| 8, MNX | "Out of this lane", the Report's row | Right. |
| 9, the tests | done-when 5, step 5 | Right. `clusterXs` is at `:2091`, not `:1916-1918`. |
| 10, done-when 2 | done-when 2 | Right. |
| 11, the narrower glyph | step 6, done-whens 8 and 10 | Right. Gould quotes checked against v7: rule 124 (line 436) and rule 98 (line 338) are quoted exactly; so is rule 119 (line 421). |

### 10. CHECKED. Part 2 against undo, Restore, entered notes, ties, and transposition

- **Undo.** The stack snapshots the correction map (`undo-history.svelte.ts:45`), so a press is reversed whole. The `'change'` shape takes two strings; "the label in brackets" needs no new key.
- **Restore.** `amendsNote` (`correction.ts:502-506`) counts every field but the three bar marks, so a bracket record alone lights Restore, and `clearCorrection` clears it. No edit to either.
- **The prune.** `withCorrection`'s list (`:388-401`) needs the new field, as the brief says. On an entered note the record is never pruned, so the settle deletes the field itself, as `settleMarks` does (`singer-marks.ts:123-124`).
- **`#correct`.** Its `written` filter names five fields (`correction-verbs.svelte.ts:280`); the bracket press does not go through it. The pitch verbs merge into the record and so keep the bracket, as step 11 says.
- **Entered notes.** The baseline is a walk, not the read event, so an entered note needs no special case (unlike `settleMarks`, which is handed `undefined`).
- **Ties.** A press on the second note of a tie in one bar adds a bracketed sign there. Harmless; not excluded.
- **Transposition.** The record survives and the sign is the moved pitch's. With finding 3's repair a `'bare'` record cannot draw a sign the transposed rule would not. `engraveInKey` returns its input at home (`transposition.ts:337`), so MELODY at the printed key draws the print.
- **A stored song.** `correction.ts:8-10`: "`restoreFrom` in `+page.svelte` re-ingests the STORED BYTES on reload". A MusicXML song already in the library draws the new way at its next opening. This answers the brief's fourth open item.

### 11. NOTE. The button cannot take a sign away

The ruled gesture brackets and unbrackets. A printed redundant sign, and a required sign Ilya restates on a note tied over a barline (step 3; SOURCED, rule 119, quoted in the brief), can be bracketed and never hidden. `OPEN.md:3223`'s older plan read "show, hide, and parenthesize"; the ruling of 02:39 is narrower and is what the brief builds. One line in the report's open items, so the difference is on the record and not found at a walk.

The ruling's own word is "brackets"; step 13's string is *Parentheses*. Both are drafts for Dann's sitting, as the brief says.

### 12. CHECKED. File boundaries

- **Lane 109** edits `library/binder.ts`, `LoupePrintStrip.svelte`, `loupe-print.svelte.ts`, `RootPanel.svelte`, `packages/score-parser/package.json`, and `e2e/loupe-aperture.test.ts`. This lane edits none.
- **Lane 110** owns `Loupe.svelte`, `loupe-ink.ts`, `loupe.ts`, and its new Playwright file. This lane edits none. Its brief does not carry the reciprocal line "whichever merges second re-measures its base"; one line there is owed.
- **`docs/memory/QUEUE.md`** is dirty on the desk's tree and this lane is told to add a row to it. Safer: the report names the row and the desk writes it.
- **`i18n.ts`**: neither other lane edits it. Lane 109 reads `:757` only.

### 13. NOTE. Citations

Checked and right: `correction.ts:556`, `:802`, `:839`; `correction-verbs.svelte.ts:339-351`; `+page.svelte:928`, `:4483`; `CorrectionSurface.svelte:224-228`, `:649-663`, `:654`; `i18n.ts:447`; `key-signature.test.ts:269`; `staff-renderer.ts:1406-1413`, `:2712`, `:2773-2802`, `:2804-2819`, `:1210-1212`, `:2979-2980`; `transposition.ts:224`, `:352`, `:429`; `key-signature.ts:13`; `vocal-octave.ts:123-132`; `ingest.ts:251-255`, `:280-292`; `mnx-parser.ts:24`; `musicxml-parser.ts:783`, `:850-852`; `generate-main.ts:449-461`; `vocabulary.ts:363`; `demo-fixture.ts:194-200`; `loupe-ink.ts:133`; `markup-pages.test.ts:53`; `ratchets.mjs:68`; `driver.ts:49`, `:487`; `accidental-carry.ts:90-108`, `:135-158`; `page-layout.ts:256`.

Drifted:

- `OPEN.md:4527` is now `:4531`; the desk's own entry at `:3225` moved it.
- `correction.ts:384-401`: `withCorrection` opens at `:378` and the list is `:388-401`.
- `staff-renderer.test.ts:1916-1918` holds `accidentalRun` alone; `clusterXs` is `:2091`.
- "as flat is" (step 12): finding 4.
- "One tracked homr read": finding 7.

## What I could not establish

- **What the renderer decides on Sunless, system by system.** Not run. Whether a page system of Sunless holds no printed sign depends on the breaks; bar 3 alone in the Loupe is the case read from the file.
- **Whether every layer between the parser and the renderer keeps an unknown event field.** `amend`, `sliceScore`, `shiftVocalOctave`, and `rebar.ts:223` spread the event or the score. `rebar.ts:435`, `rebar-notes.ts`, and the Loupe's bundle were not read line by line.
- **Whether the accidental verbs reach a grace note's pitch through `grace-layer.ts`.** Read from `handleAccidental` and `lineWithGraceStops` only. Finding 4's repair holds either way.
- **How wide the three cells become** if the fourth glyph joins their set. Reasoned from `drawn()` and the font's boxes, not measured in a browser.
- **Whether Maestro's glyph reads at the cell's size.** The brief's own open item; the pictures settle it.
- **homr's `lift`.** Still step 8's question.
- The gates were not run. No server was started. `node scripts/ratchets.mjs` was not re-run; the line counts are `wc -l` against `scripts/ratchets.json`.
