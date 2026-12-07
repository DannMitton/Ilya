# Review: cloud lane 111 as built, MELODY draws the accidentals a MusicXML score prints, and Corrections can bracket one (A7), r1

By Fable 5.2, 2026-12-07 UTC, for the desk. Read-only.

**Verdict: MERGE WITH FOLLOW-UP.** Blocking findings in the code: none. Follow-ups: seven. Two of them the desk should settle at the merge, before anyone calls it green: CI shows one end-to-end test that this lane turns red (follow-up 1, finding 24), against the report's "no Playwright result changes because of this lane", and the cell reads the printed key while the page may be drawn in another (follow-up 2, finding 15).

## What I read, and where

- **The lane:** `cloud-lane-111` at `fc1c2e04` (five commits on `a6ae4644`: `ee7c0e6a` the brief, `f46fb242` step 1's table, `0313e87f` part 1, `509318d2` part 2, `fc1c2e04` the report and pictures), read through GitHub (`gh api`, repo `DannMitton/Ilya`): the whole compare diff, and eighteen files in full at `fc1c2e04`. The branch is not fetched locally. Every line number below is in the lane's file at `fc1c2e04` unless it says `Shane` or the base.
- **Local `Shane`:** `2f0f1087` (lane 109 merged on `a6ae4644`). The working tree was dirty: `docs/memory/ENVIRONMENT.md` and `QUEUE.md` modified, three untracked files in `docs/sessions/`. None is a file of this lane. Base files read with `git show a6ae4644:<path>`.
- **The brief** r3 (md5 `e4cf3719`, the same bytes on the lane, on `Shane`, and in the working tree), my r2 review of it, and the lane's report r1 in full.
- **The fonts' metadata** on `Shane`: `FinaleMaestro.json` 2.7, `bravura_metadata.json` 1.392, `leland_metadata.json` 0.80.
- **CI on GitHub:** the check runs of `0313e87f`, `509318d2`, and `fc1c2e04`, and, for a base, of `c01d9316` (`a6ae4644` plus documents only) and `abde3ea1` (lane 109's tip, two runs). I read the end-to-end job logs of `509318d2`, `c01d9316`, and both of `abde3ea1`, and the unit job log of `0313e87f`.
- **Pictures:** I looked at the bar-opening pair (`a7-unprinted-courtesy-at-bar-opening-*-en-desktop.png`), cropped on bar 2. The desk has looked at the rest.
- I ran no test and built nothing.

## Findings

### 1. The decision, and who calls it

1. **CHECKED. `accidentalDrawn` does the brief's five items** (`accidental-carry.ts:136-152`). The code computes them in a different order from the brief's list and reaches the same answer in every case:
   - `:142` advances the bar's state first, by `advanceAccidentalState` alone, before anything is read from the print or the record.
   - `:145`, no mark: the rule whole (required bare, courtesy in parentheses). Item 5.
   - `:146`, a printed sign whose `alter` is the pitch's: as printed. Items 1 and 3. The guard is the `print.alter === ev.pitch.alter` in that line; `Pitch.alter` is a required number (`types.ts:548`), so it cannot compare against `undefined`.
   - `:147`, `'none'` or a printed sign the guard rejects: required only, no courtesy. Item 4.
   - `:148-151`, the singer's record last: `'parens'` always; `'bare'` draws nothing where nothing would draw. Item 2. Applying it last is the same as "the record sets the form", because the record never changes whether the rule or the print gave a sign, except that `'parens'` adds one.

2. **CHECKED. The bar's state advances by the rule alone.** `advanceAccidentalState` is called in `accidentalDrawn` (`:142`), in `accidentalStateAtEndOf` (`:203-205`, unchanged), and for grace notes in the renderer (`staff-renderer.ts:1619`, `:1639`, `:2554`, unchanged). Nothing in `accidentalDrawn` writes `measureAcc` or `prevMeasureAcc` after `:142`.

3. **CHECKED. Three callers, one function.** The draw loop (`staff-renderer.ts:2679`), `columnInk` (`:1377-1379`), and `doubleAccidentalsDrawn` (`transposition.ts:429`). A fourth, new and in the brief's design, is the verbs' walk (`apps/web/src/lib/score/accidental-brackets.ts:77`, `:81-82`). No other file under `apps/` or `packages/` decides what an accidental draws (a grep of `Shane` for `advanceAccidentalState` and `accidentalStateAtEndOf` finds only the four package files).

4. **CHECKED. A drawing in another key drops the print and keeps the record.** `withoutPrint` (`accidental-carry.ts:155-159`), called at `transposition.ts:223` (`transposeScore`) and `:351` (`engraveInKey`). `engraveInKey` at home still returns its input, and the test pins it (`printed-accidentals.test.ts`, "at every stop but home").

5. **CHECKED. Who takes the rule whole.**
   - A scan: `unmarkUnprintedPart` (`notations.ts:192-195`) deletes every mark where no note of the part holds a printed sign; the test parses `sun3-2.musicxml` and finds no `accidentalDisplay`.
   - An entered note: `synthesize` builds a fresh event (`correction.ts:837-845`), with no `print`.
   - A grace made full: `asEvent` builds a fresh event (`correction.ts:555-562`).
   - A re-barred remainder is an entered entry (`rebar-notes.ts` on `Shane`, `:19`), so it has no mark.
   - A transposed drawing: finding 4.

6. **NOTE. A read note that re-barring moves keeps its mark** (`rebar.ts:312` on `Shane` spreads the event). That is a read note in a new bar, not a note "written by re-barring", so the brief's words hold; it draws its printed sign, or required only. I would leave it.

7. **NOTE. The guard compares the alteration and nothing else,** as the brief wrote it (step 3 item 1). A printed natural on D, nudged by the singer to E natural, still draws a printed natural, because 0 equals 0. Rare on a file read from MusicXML. One line for the desk's list, not for this lane.

8. **CHECKED. The parser's read** (`notations.ts:167-187`, `musicxml-parser.ts:848`, `:654`). Five values; `parentheses="yes"`; `print-object="no"` and any other value are `'none'`, the other value with a warning that names it. `musicxml-parser.ts` is 1167 lines, by the two-statements-on-one-line at `:654`. Ugly, and within the brief ("no ceiling is raised").

### 2. The glyph, and what else moved in the renderer

9. **CHECKED. The codepoints come from each face's own `optionalGlyphs`** (`smufl-metadata.ts:320-327`, `:333`), never from `SMUFL_CODEPOINTS`. I read the three metadata files: Maestro U+F5D5 to U+F5D9, Bravura U+F5E0 to U+F5E4, and Leland holds boxes for the five names and no codepoint, so `parens` answers `undefined` for it (the code asks for both a codepoint and a box). The brief's table is right.

10. **CHECKED. Leland's three abut** (`staff-renderer.ts:2720-2725`): left parenthesis at `gx`, the sign at `gx + wL`, the right parenthesis at `gx + wL +` the sign's width; `parensW` returns the sum (`:1233-1242`). The three `partOfEvent` pushes stay for that face alone. Tested at `staff-renderer.test.ts:2068` and `:2083`.

11. **CHECKED. Placement** (`:2716-2717`): the right edge on the bare sign's anchor, `nx - headHalfW - ACC_GAP_PX`, and at a bar's opening the `nx - 16` floor, the same floor the bare branch uses (`:2686`). The kept test pins the floor two pixels right of the barline (`staff-renderer.test.ts:1988-1997`). In the picture of the lane's fixture, bar 2's one glyph stands clear of the barline and of the notehead.

12. **CHECKED. `partOfEvent` wraps the one glyph** (`:2719`), so the Loupe's ink walk and the selection squircle count it; tested (`staff-renderer.test.ts:1980`). **`syntheticSmuflFont`** gains the five through `optionalGlyphs`, at Maestro's codepoints, 2.36 spaces wide (`demo-fixture.ts:201-207`, `:224`, `:229-230`), so the synthetic face goes through the same reader as a real one.

13. **CHECKED. Nothing else in `staff-renderer.ts` moved.** The 128 removed lines are: `COURTESY_GAP_SP` and its comment (20), `courtesyParts` and `courtesyClusterW` (about 20), and the courtesy branch's long comment and gap arithmetic (about 85). The 47 added are `parensW`, the two call sites, and the new branch. `columnInk`'s arithmetic is the same shape with one width swapped. Primitive mode's text is unchanged; `parensW` now returns 0 in SMuFL mode for an alteration with no glyph where the base returned 17.3, a case no pitch reaches (alterations run from -2 to 2).

14. **The tests removed or changed in `staff-renderer.test.ts`, each against the ruling** (Dann 2026-10-19 15:28, a courtesy is one glyph; brief done-when 6):

    | Base line | Test | What happened | Justified |
    |---|---|---|---|
    | `:2107` | "takes the full gap on both sides where the floor does not bind" | Removed | Yes. Named by the brief; there is no gap. |
    | `:2125` | "closes the gap part way, and no further, where the floor binds by less than two gaps" | Removed | Yes. Named by the brief. |
    | `:2147` | "spends the gap entirely and then moves the cluster, where the floor binds by more" | Removed | Yes. Named by the brief. Its floor assertion survives in the kept test at `:1988`. |
    | `:1991` | "abuts the three glyphs and lands the cluster where the bare accidental would end" | Removed; replaced by `:2051` (one glyph, the same right edge) and `:2083` (Leland's three, abutting) | Yes. The brief did not name it, the report does, and both of its claims are still tested. |
    | `:1366` | "adds the whole courtesy cluster on the left, parentheses and gaps included" | Renamed, `parensW` for `courtesyClusterW` | Yes. |
    | `:1974` | "draws the cluster in ink…" | Renamed; one glyph where it counted two parentheses | Yes. |
    | `:1982` | "binds all three glyphs to the note…" | Renamed; one glyph | Yes. |

    Added: `:2051`, `:2068` (three faces), `:2083`. The 153 removed lines are mostly `fontOfWidth` and the three bodies. Nothing about the required sign, the octave key, the tacet gap, the turning layer, or the system break lost an assertion.

### 3. Part 2

15. **FOLLOW-UP 2. The cell reads the printed key, and MELODY may be drawn in another.** The verbs walk the corrected line at the printed key, print included (`correction-verbs.svelte.ts:190-194`; `accidental-brackets.ts:62-88`). The page in another key draws `engraveInKey` of that line (`transposition-ruler.ts:183-185` on `Shane`), where the print is dropped and the rule is whole. On a file that prints, the two disagree wherever the print and the rule do. Walked on Sunless bar 3 in another key: the page draws the rule's bracketed natural; the cell is not lit; one press stores `'parens'`, lights the cell, and changes nothing she can see; at the printed key that record adds a bracketed natural the print does not have. Two presses still leave the map as it was. The brief did not say what a press does on a transposed page (step 10 says "the corrected score"; my r2 review did not catch it), so the lane built what was written. It wants a desk default and a test: either the walk drops the print when the page is not at home, or the cell is off there. NOT ESTABLISHED whether the Corrections pane is reachable today with the page in another key; I read the wiring, not the app.

16. **CHECKED. The press and the settle** (`accidental-brackets.ts:92-107`). Walked for every drawing with no record:

    | With no record | Press 1 | Press 2 |
    |---|---|---|
    | bare | `'parens'` stored, bracketed | `'parens'` equals nothing new: the record settles away, bare |
    | nothing | `'parens'` stored, bracketed | `'bare'` on nothing is nothing: settles away, nothing |
    | bracketed (the rule's, or printed) | `'bare'` stored, bare | `'parens'` equals the drawing: settles away, bracketed |

    Each row returns the map to where it began, on a read note by the prune (`withCorrection`, `correction.ts:406`) and on an entered note by the `delete` at `:104`, since an entered record is never pruned. `'bare'` adds nothing in the renderer (`accidental-carry.ts:150`) and in the walk (`drawnWith`, `:48-52`), the same rule written twice; the tests hold both to the drawn page. The pitch is never written (`:103-106` touch `accidentalForm` only).

17. **CHECKED. Undo, the disabled cases, and `aria-pressed`.**
    - Undo: the existing `'change'` shape, label to label in parentheses or back (`correction-verbs.svelte.ts:376-378`); no new string.
    - Disabled and inert in a gap, on a rest, and on a grace note: `#parensAllowed` (`:185-187`) gates the cell's `enabled`, its `on` (`:180`), and the handler (`:373`). Tested: no record is written on a rest or a grace note.
    - `aria-pressed={cell.on}` and `class:engaged` (`ParensCell.svelte:60`); the cell's styles reach it through the surface's `:global(.cell-g)` (`CorrectionSurface.svelte:1025`, `:1059`), as `MarkCells` and `GraceCells` are reached.
    - `handleAccidental('parens')` routes to `handleParens` (`:354-355`), so `+page.svelte` is untouched (5533 lines, counted).

18. **CHECKED. The record's plumbing.** `NoteCorrection.accidentalForm` (`correction.ts:178`); in the prune list (`:406`); `withForm` at all three `withMarks` places (`:555-562` a grace made full, `:808` `amend`, `:837-845` `synthesize`). `withForm` leaves a rest alone (`accidental-brackets.ts:43`). The pitch verbs merge into the record and `settleAgainstRead` deletes only the fields it names (`correction.ts:465-499` on `Shane`), so a flat pressed after a bracket keeps the bracket; tested.

19. **CHECKED. A stored song from before this lane still loads.** The field is optional. The library takes any record for `corrections` (`library.ts:261` on `Shane`, `isStringRecord`), and `migrateCorrectionIds` copies each record whole (`correction.ts:936-950`). The song's fingerprint reads id, pitch, and duration only (`fingerprint.ts:41-51`), so the new event field moves no fingerprint. A stored MusicXML song is re-ingested from its bytes on reload (`correction.ts:8-10`), so it draws the new way at its next opening: Sunless, already in a library, loses the two courtesies without being imported again.

20. **FOLLOW-UP 3. `ParensCell.svelte:6-16` still says "DESK CHOICE PENDING"** and carries both drawings (`PARENS_CELL_GLYPHS`). When the desk has chosen from the pictures, the other option and the comment go. The cell also restates two of the surface's facts as literals, `H = 22` (`:42`, the surface's `ACCIDENTAL_H`, `CorrectionSurface.svelte:270`) and U+F5D6 (`:15`); a comment names the first.

### 4. The five files outside the brief's list

21. **CHECKED. Each is the re-pin the ruled change requires, and nothing else.**
    - `approval/__approved__/sunless-01-engraved.primitive.svg`: two lines removed and none added or changed: `m2-0-1` `(♮)` and `m5-1-4` `(♯)`. No coordinate moved (primitive mode spaces by its own widths).
    - `approval/__approved__/sunless-01-engraved.parsed-score.json`: 336 lines added, none removed. Counted: 96 `accidentalDisplay` objects, 80 `"print": "none"`, 16 signs (11 with `alter` -1, 5 with 0, all `parens: false`). That is the brief's count for the voice part.
    - `melody/strophic-byte-baseline.json`: three hashes re-taken (`sunless-01-engraved`, `sunless-01-finale-lone-v`, `close-fixture`) and one added (the lane's fixture). Every other hash is untouched, the two homr reads among them, which fits: this baseline draws in primitive mode, where a rule courtesy is the same text as before, so only a change in WHICH notes draw can move it. The test file's change is its header comment.
    - `key-change.test.ts:190-194`: two md5s re-taken, `tch-2` and `sun3-2`, the two with a rule courtesy under a real face. The other five are untouched. I could not check the new hashes without a run; `printed-accidentals.test.ts` pins `sun3-2`'s glyph sequence note by note, and CI's unit job passes on `509318d2` and `fc1c2e04`.
    - `i18n.ts`: the total 1,374 to 1,375 (`:19`), `notation.` 16 to 17 with `ParensCell.svelte` named (`:56`), and the one key with its comment (`:448-449`). No other string.

### 5. Ratchets

22. **CHECKED.** `types.ts` is 1000 lines (counted) against `newFileMaxLines` 1000, and the test is `lines > config.newFileMaxLines` (`scripts/ratchets.mjs:68`), so 1000 passes and 1001 does not. **The file has no line left**; the next field on a score type needs a new module or a ceiling. `musicxml-parser.ts` 1167 of 1167, `CorrectionSurface.svelte` 1227 of 1227, `+page.svelte` 5533 of 5533, `correction.ts` 991, `correction-verbs.svelte.ts` 607: all counted. `scripts/ratchets.json` is unchanged. CI's ratchet step prints OK on the lane.

23. **FOLLOW-UP 4. `staff-renderer.ts` is 3332 against a ceiling of 3413.** The ratchet's own rule is to lower a ceiling when a file shrinks. A8 (printed slurs) draws in this file next, so the desk decides whether to lower it now and give A8 its room on purpose, or leave 81 lines standing.

### 6. Playwright

24. **FINDING, follow-up 1, owed at the merge. One end-to-end test turns red because of this lane, and the report says none does.** `loupe-appliance.test.ts:158` ("step 3 under a coarse pointer at 768 x 1024 … the window height holds across bars") failed three times of three in CI on `509318d2`, each time with the same figures, and passed in all three CI runs I have of the base's code:

    | CI run | `windowHeights`, bars 2 to 6 | Spread | Result |
    |---|---|---|---|
    | `c01d9316` (the base plus documents) | 144.109, 144.109, 145, 145, 145 | 0.891 | passed |
    | `abde3ea1` (lane 109), twice | the same | 0.891 | passed |
    | `509318d2` (this lane) | 156.953, 156.953, 157.984, 157.984, 157.984 | 1.031 | failed, `<= 1` |

    The cause is the ruled change, and it is larger than the two glyphs. The rig's song is Sunless (`loupe-appliance-rig.ts:15`). From the same logs, at 1680 wide the Loupe's strip for bar 3 goes from 682.1 to 657.1 px and for bar 6 from 792.6 to 647.1 px, and every other bar is the same to the pixel. Bar 6 was the widest bar of the song and is no longer. In the narrower windows every bar is then drawn larger: at 700 wide the strip goes from 456.0 to 512.2 px and the window from 157.8 to 177.2 px; at 800, 183.3 to 205.4; at 768 coarse, the table above. INFERENCE: the Loupe's fit in a narrow window follows the song's widest bar; I did not read the fit. The spread across bars grows with the scale and crosses the test's one pixel by 0.03.

    So the code is not wrong, and done-when 12 ("every test whose result changes named") is not met. The lane's own side-by-side run (26 passed, 1 failed, both sides) does not show it; its machine is not CI's, and CI is the shared record. The desk owes one of: a bound in `loupe-appliance.test.ts:172` that scales with the drawing, or a ruling on why the window's height differs by bar at all. **Dann should also hear the visible half:** on Sunless, in a narrow window (the rig's reads at 700, 768, and 800 px wide), the Loupe draws every bar 4 to 12 percent larger than it did.

25. **CHECKED, with that exception. The rest of the lane's reading holds against CI.** On `509318d2`: 371 passed, 4 failed, 2 flaky, 2 skipped. The other three failures (`insights-key-lines.test.ts:780`, `insights-page.test.ts:224`, `loupe-aperture.test.ts:42`) fail on `c01d9316` too. The two flaky (`repertoire-recedes.test.ts:13`, `time-signature-card.test.ts:192`) fail or flake on lane 109's runs too. `loupe-header.test.ts:47` fails on the base and passes here, which says that file is unstable, not that the lane mended it. `correction-parens.test.ts` passes in CI (5.3 s). CI's end-to-end job on `fc1c2e04` was still running when I finished; that commit adds the report and pictures only.

26. **NOTE. `0313e87f` (part 1) is red alone.** CI's unit job fails there on the primitive approval and three strophic hashes, which were re-pinned in `509318d2`. The tip is green; a bisect that lands on part 1 is not.

### 7. Merge order with lane 110

27. **CHECKED. No shared file.** Lane 110 at `7e6bbd5b` changes `Loupe.svelte`, `loupe-ink.ts`, `loupe.ts`, two tests of its own, and documents. This lane changes none of them. `ParensCell.svelte` imports `MEASURE_PX` and `measureGlyphInkInBrowser` from `loupe-ink.ts` and `centredViewBox` and `InkBox` from `loupe.ts` (`:32-33`); lane 110's diff touches none of the four. Against `Shane` at `2f0f1087` the only file both sides add is the brief, byte for byte the same.

28. **What the second merger re-measures.**
    - **The appliance rig, on Sunless.** Both lanes meet in `loupe-appliance.test.ts`: this lane changes the strip widths and the narrow-window scale (finding 24), and lane 110 changes where the head ends. Whichever merges second reads `step3.coarse`, `step2`, and `done10.sweep` again on the merged tree.
    - **Lane 110's quoted figures on a scan** (`V.musicxml`, bars 13 and 22). A rule courtesy on a scan is now one glyph, up to 0.27 of a stave space narrower mid-bar (flat 1.996 to 1.728, natural 1.816 to 1.728, sharp 2.108 to 1.936; the after figures read from `FinaleMaestro.json`). Where such a glyph is the least ink of a bar, `headBound` moves with it. NOT ESTABLISHED whether either bar holds one.
    - **Lane 110's Tchaikovsky figures** (bars 11 and 58) should not move: that file prints no sign and draws no courtesy, before or after (the lane's count, and its strophic hash is untouched).
    - **`i18n.ts`'s header** if lane 107 is merged too: 1,374 on `Shane`, 1,375 here, 1,376 on lane 107; with both, 1,377, and `i18n-index.test.ts` fails on a wrong answer.

### Housekeeping

29. **FOLLOW-UP 5. Two leftovers of the removed cluster.** `staff-renderer.ts:1122` still names `COURTESY_GAP_SP` in a comment as an example of the `_SP` convention; the constant is gone. `staff-renderer.test.ts:28` still imports `REQUIRED_GLYPHS`, whose one user (`fontOfWidth`) was removed.

30. **FOLLOW-UP 6. `ARCHITECTURE.md` does not know the field.** `VocalLineEvent.accidentalDisplay` carries two invariants a later lane can break without a failing type: the print's mark is dropped by every drawing in another key, and the bar's state advances by the rule alone. One line each, where the document lists its invariants. The desk's to place.

31. **FOLLOW-UP 7. Done-when 1 is in the report and in two approval files, not in a named test.** No unit test says "Sunless draws 16 signs and no courtesy through `paginateScore` and through the Loupe's one-bar slice". The primitive approval and the strophic hash would catch a regression on the page; nothing pins the Loupe's slice of bars 3 and 6, which was my r2 finding 2. The mark rides on each note, so the slice cannot lose it by construction; a four-line test would say so.

32. **CHECKED. Nothing else.** No file of lanes 109 or 110 is touched. No `docs/memory/` file is touched; the QUEUE row is named in the report for the desk. One string key. No pull request found; five commits, all on the lane's own branch.

## The follow-ups, in one list

1. `loupe-appliance.test.ts:158` is red on this lane in CI: re-pin or re-state its bound at `:172`, and tell Dann the Loupe draws Sunless larger in a narrow window (finding 24). At the merge.
2. What the bracket cell does while MELODY is drawn in another key: a desk default and a test (finding 15).
3. Choose the cell's drawing; remove the other and "DESK CHOICE PENDING" (`ParensCell.svelte:6-16`).
4. Lower `staff-renderer.ts`'s ceiling to 3332, or leave it for A8 on purpose.
5. The stale comment at `staff-renderer.ts:1122` and the unused import at `staff-renderer.test.ts:28`.
6. Two lines in `ARCHITECTURE.md` for `accidentalDisplay`.
7. A unit test for Sunless bars 3 and 6 through the Loupe's slice.

## What I could not establish

- **Whether the tests pass on a trial merge.** I ran none. The evidence is the lane's table and CI: the unit job is green on `509318d2` and `fc1c2e04`; the end-to-end job on `fc1c2e04` had not finished.
- **Why the Loupe's scale follows the widest bar,** and why bar 6's strip lost 145 px for one glyph. Both are read from CI's `APPLIANCE` lines, not from `Loupe.svelte`'s fit.
- **Whether the Corrections pane can be opened with MELODY in another key** (finding 15). Read from the wiring only.
- **The two new md5s in `key-change.test.ts`** and the four new strophic hashes: taken on the lane's word and on CI's green unit job.
- **The systems at 768 px.** The lane measured 1440 and 390, and one of its four reads at 390 gave seven systems where the others gave eight. Nobody has read 768, the width where the appliance test fails.
- **The three existing cells' button boxes.** The lane's `cells-*.json` hold each cell's drawing (6.844 by 22 px, the same before and after), not the button around it. The buttons are in the pictures, which the desk has seen.
- **Whether Maestro's one glyph reads well beside its bare signs on a real song.** No tracked song prints a redundant or parenthesized sign on its sung line; the brief said so and it is still true.
