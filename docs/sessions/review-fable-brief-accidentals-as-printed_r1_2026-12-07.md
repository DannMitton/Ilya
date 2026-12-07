# Review: brief "MELODY draws the accidentals a MusicXML score prints" (A7, N.190, part 1 of 2; r1)

**Verdict: BLOCK.** Four blocking findings, each repaired by text in the brief. One of them (finding 3) is a choice the desk's own record has already made the other way, and it touches a ruling of Dann's (N.102), so the desk settles it before r2. The split into part 1 and part 2 honours his rulings. An r2 that carries the four repairs can go to a lane; the amendments can ride in the same revision.

Reviewer: Fable 5.2, 2026-12-06 Eastern (2026-12-07 UTC). Read on `Shane` at `a6ae4644`; the working tree was dirty only in three untracked briefs under `docs/sessions/`. No source file differed from the commit. Brief read in full (53 lines, md5 `4caaa958`). Rulings read: `docs/memory/OPEN.md:3217-3223` (N.190), `:3237-3239` (one glyph), `:4527`. Gould: `~/Downloads/gould-vocal-engraving-rules_v7_2026-08-05.md`, line 1 reads "(v7)"; the v6 file's line 1 reads "(v6)".

## Findings

### 1. BLOCKING. A printed sign outlives the pitch it was printed for

Read: `apps/web/src/lib/score/correction.ts:755-803` (`amend`), `packages/score-parser/src/transposition.ts:219-227`, `:333-360`, `apps/web/src/lib/score/key-signature.ts:9-17`.

Every path that changes a read note's pitch spreads the read event and replaces `pitch` alone:

- `correction.ts:762-780`: `const out: VocalLineEvent = { ...ev, type, ... ...(c.type === 'rest' ? { pitch: undefined } : c.pitch ? { pitch: c.pitch } : {}),`
- `transposition.ts:224`: `e.pitch ? { ...e, pitch: transposePitch(e.pitch, semitones) } : e,`
- `transposition.ts:352`: `return { ...e, pitch: fewerAccidentals(carrySpelling(e.pitch, letters, midi)) };`
- The key signature card's 'follow' re-spelling (`key-signature.ts:13`).

A field on the event that says "the print shows a flat" rides through all four. Under step 3 as written ("the renderer draws what was printed where the note carries a printed accidental"), a singer who corrects a printed B flat to B natural in Corrections still sees the flat, and MELODY's Transposition ruler draws the home key's signs on the moved notes. Today both draw correctly, so the lane would make them worse. The brief's step 6 covers notes she enters (`synthesize`, `correction.ts:806-841`, builds a fresh event, so those are safe) and says nothing of notes she amends.

Repair, a new step between 3 and 4:

- **The guard, in the one decision.** A printed sign is drawn only where it agrees with the note's pitch as drawn: the sign's alteration equals `pitch.alter`. Where it does not, the note falls to the rule. The guard lives beside `advanceAccidentalState` in `accidental-carry.ts`, so every walker gets it (finding 2).
- **A transposed drawing takes the rule whole** (DESK DEFAULT, JUDGEMENT; the desk may rule the other way): `engraveInKey` and `transposeScore` drop the printed field, because a page in another key is no longer a replication of the print. Without this, a printed redundant sign survives a move only where its kind happens to survive, which no singer could predict.
- Done-whens: (a) a parsed note with a printed flat, corrected to natural through `applyCorrections`, draws no flat; Restore draws the printed flat again. (b) The new fixture through `engraveInKey` at any stop but home draws no glyph the rule alone would not draw.

An octave shift (`vocal-octave.ts:123-132`) keeps the sign and is right to. The key card's 'keep' keeps it and is right to; the printed field is the flag `key-signature.ts:15-16` says the parser lacks, which is a note for a later lane, not this one.

### 2. BLOCKING. The brief names the wrong twin, and nothing measures room for a printed sign

Read: `accidental-carry.ts:135-158`, `staff-renderer.ts:1383-1413`, `:1569-1573`, `:2288`, `:2712`, `page-layout.ts:233-256`.

The brief: "The paginator walks the same function (`page-layout.ts:237`, `accidental-carry.ts:122-154`) so widths and drawing agree; any change to what is drawn must reach both." `page-layout.ts:237` is a comment line; the call is `:256`. `accidentalStateAtEndOf` returns the carry state and no width. Under the brief's own rule (the state advances by the rule alone) it needs no change at all.

The width twin is `columnInk`, which the brief does not name (`staff-renderer.ts:1406-1413`):

```
const mark = advanceAccidentalState(pitch, accState.fifths, accState.measureAcc, accState.prevMeasureAcc);
if (mark === 'required') {
  const w = M.accidentalW(pitch.alter);
  if (w > 0) left = Math.max(left, M.headHalfW(base) + ACC_GAP_PX + w);
} else if (mark === 'courtesy') {
  const w = M.courtesyClusterW(pitch.alter);
```

A lane that follows the brief changes the draw loop (`:2712`) and the state walk, leaves `columnInk` alone, and draws a redundant sign into room the spacer never reserved. No done-when would catch it: none measures a width.

Repair:

- Step 3 names the deciders by line. One new function in `accidental-carry.ts` (the lane names it) takes the event's pitch and its printed sign, calls `advanceAccidentalState`, applies finding 1's guard, and returns what is drawn: nothing, a bare sign, or a parenthesized sign. Its callers: the draw loop `staff-renderer.ts:2712`; `columnInk` `:1406`; and `doubleAccidentalsDrawn` `transposition.ts:429`, whose own comment says "DRAWN, NOT SPELLED". `accidentalStateAtEndOf` (`accidental-carry.ts:153`) keeps its bare call.
- `InkMetrics.courtesyClusterW` and `courtesyParts` (`staff-renderer.ts:1210-1212`, `:1247-1272`) are the exported shape the cluster leaves behind. Say that they go or become the single glyph's width, and that `COURTESY_GAP_SP` (`:213`, exported) goes with them.
- Done-when: `columnInk(...).left` for a note whose printed sign the rule would not draw equals `headHalfW + ACC_GAP_PX +` the sign's width, in the shape of `staff-renderer.test.ts:1366-1374`. It fails on the base.

### 3. BLOCKING. What a bare note draws in a score that prints signs: the brief and `OPEN.md` disagree, and on Sunless that is the lane's whole visible effect

Read: brief step 3 and done-when 1; `OPEN.md:3223`; the fixture.

The brief: "the rule (`advanceAccidentalState`) only where it carries none", and done-when 1 expects Ilya's own courtesies to remain ("expected: only courtesies and required signs on notes the print gives none"). The desk's plan in `OPEN.md:3223`: "departs from N.102's rule-drawn courtesy for a read score, whose reason, a singer oriented across a bar, the print serves better; the rule stays for notes the singer enters".

Measured for this review (a Python walk of the fixture's voice part that restates `accidental-carry.ts:96-107`; not a run of the renderer): the voice part of `sunless-01-engraved.musicxml` prints 16 signs, the rule draws all 16 today as required signs, and the rule adds two courtesies the print does not have:

- Bar 3, B3 natural, after bar 2's printed B flat. The file: bar 2 `B3/-1 [flat]`, bar 3 `B3/0` with no `<accidental>`.
- Bar 6, F sharp 3, after bar 5's printed F natural. The file: bar 5 `F3/0 [natural]`, bar 6 `F3/1` with no `<accidental>`.

Under the brief those two stay, and Sunless after the lane differs from the base only in the shape of two glyphs. Under `OPEN.md` they go, and the page matches the print. Dann's words are "I just want the user to start with an accurate replication of the scan." The lane cannot build both.

Repair: the brief states the rule for a bare note, as a DESK DEFAULT with its reason, and the desk checks it against N.102 (Dann's ruling of 2026-09-02) before r2. The default this review recommends, JUDGEMENT:

- Where the sung part prints at least one `<accidental>`, the print is the authority on cautionaries: **a bare note draws no courtesy.** The rule's 'required' is still drawn on a bare note (a pitch the page would otherwise state wrongly), and the report names each instance. By the walk above there are none on Sunless.
- Where the sung part prints none (the Tchaikovsky fixture: `grep -c "<accidental"` is 0), the rule is whole, as today.
- Gould does not decide this. SOURCED, rule 121 (v7, line 427): "A pitch repeated immediately after a barline carries either a restated accidental or an explicit cancellation, even though the barline has technically reset it". INFERENCE: rule 121 says what good engraving does, and N.190 says Ilya replicates the print even where the print is not good engraving, so the conflict is between two rulings of Dann's and is his.

The two Sunless bars are the picture to show him: bar 3 and bar 6, before and after.

### 4. BLOCKING. Done-whens 1 and 4 cannot fail on the base, and done-when 4 cannot be met

Read: the fixture, by part.

"Prints 58 accidentals (36 flat, 21 natural, 1 sharp)" is true of the file and not of the sung line. By part: P1 (Bass, the voice) prints **16** (11 flat, 5 natural); P2 (Piano) prints 42. None carries an attribute. The tracked twin `sunless-01-finale-lone-v.musicxml` also holds 58.

- Done-when 1, "after, 'printed and not drawn' is 0": it is 0 on the base. The test passes before the lane starts.
- Done-when 4, "three bars that carry a printed sign Ilya did not draw before": there are none in this fixture. The lane would be sent to find pictures that do not exist.

Repair:

- The "What exists" bullet reads: the voice part prints 16, all of which the rule already draws; the rule adds two (bars 3 and 6).
- Done-when 1 becomes the table itself with its expected values: alike 16 before and after; printed and not drawn 0 and 0; drawn and not printed 2 before, and after either 0 or 2 by finding 3's ruling, each named.
- Done-when 4's pictures come from the new fixture (the redundant sign, the parenthesized sign, the bare cautionary, the double flat) and from Sunless bars 3 and 6.
- "What could not be established" gains: no tracked song prints a redundant or parenthesized sign on its sung line (`git ls-files '*.musicxml'` finds three files with any `<accidental>`: the two Sunless files and `tools/e16-harness/close-fixture/close-fixture.musicxml`, 3 signs, all required). The lane's only evidence for the ruling's main case is a fixture it writes itself. A real song that does is owed by the desk or Dann.

### 5. AMENDMENT. The five glyphs are not registry glyphs: each face puts them at its own codepoint

Read: `packages/score-parser/src/smufl-metadata.ts:76-78`, `:255-257`; the three metadata files under `apps/web/static/fonts/`; the `cmap` of `FinaleMaestro.otf` and `Leland.otf` (a table read written for this review).

`SMUFL_CODEPOINTS` holds one number per name for every face ("SMuFL 1.4, spec-stable codepoints", `:76`). The parenthesized signs are `optionalGlyphs`, outside the registry:

| Glyph | Finale Maestro 2.7 | Bravura 1.392 | Leland 0.80 |
|---|---|---|---|
| `accidentalFlatParens` | U+F5D5 | U+F5E0 | no codepoint in the metadata |
| `accidentalNaturalParens` | U+F5D6 | U+F5E1 | none |
| `accidentalSharpParens` | U+F5D7 | U+F5E2 | none |
| `accidentalDoubleSharpParens` | U+F5D8 | U+F5E3 | none |
| `accidentalDoubleFlatParens` | U+F5D9 | U+F5E4 | none |

All three files carry `glyphBBoxes` for the five, which is what `OPEN.md:3239` read. Maestro's font file maps U+F5D5 to U+F5D9 (glyph ids 2576 to 2580). In Bravura's metadata U+F5D5 is `timeSig6Numerator`; in Maestro's, U+F5E0 is `accidentalJohnstonSevenSharp`. Leland's `optionalGlyphs` has one entry (`sustainedBuzzRoll`), and its `cmap` maps nothing at U+F5D5 to U+F5D9 and only U+F5E0 and U+F5E1 of Bravura's five. So "no fallback is needed" (`OPEN.md:3239`) holds for the boxes and not for the characters.

The product loads Maestro alone (`notation-fonts.ts:43`; every caller but `routes/notation-font-lab/+page.svelte:38` calls `loadNotationFont()` bare), so a singer is safe with Maestro's five. The font lab under Bravura would draw a time-signature digit for a courtesy.

Repair in step 4, replacing "Check each glyph name in `FinaleMaestro.json` before drawing it": the codepoint is read from the face's own `optionalGlyphs[name].codepoint` at `prepareSmuflFont`; a face that gives none (Leland) keeps the three-glyph cluster or draws the sign with the two registry parentheses, the lane says which, and a test prepares all three faces and asserts each one's character. The DESK DEFAULT may instead be "Maestro's five in the table, the font lab's other faces reported as wrong"; either way the brief says it.

### 6. AMENDMENT. Grace notes and the turning layer: say in or out

Read: `staff-renderer.ts:1653`, `:1673`, `:2588`, `accidental-carry.ts:152`, `:154` (five calls for grace notes); `:2979-2980` (the turning layer); `musicxml-parser.ts:83` (`graceField`, `keepGrace`).

A MusicXML grace note carries its own `<accidental>`. The brief is silent, so the lane will either skip them unnoticed or widen itself. Repair: grace notes keep the rule in this lane (DESK DEFAULT), the report counts printed signs on grace notes in the fixtures (0 in both Sunless files: no `<grace>` in either), and the turning layer, which has no print, keeps the rule.

### 7. AMENDMENT. Step 5 can be answered in the brief, and it makes the scan path safe

Read: `apps/web/src/lib/omr/homr-reader.ts:1-13`, `join-pages.ts:1-5`, `scan.ts:111-114`, `third_party/homr-web/src/musicxml/generate-main.ts:272-278`, `:449-461`.

A scan becomes MusicXML and goes through the same `MusicXmlScoreParser`, so step 2 does reach it. It is safe because homr's writer emits no `<accidental>`: a grep for `accidental` in `third_party/homr-web/src/musicxml/` returns nothing, and the note writer is

```
} else if (symbol.lift !== EMPTY) {
  const alter = LIFT_TO_ALTER[symbol.lift];
  ...
  pitch.append(leaf("alter", String(alter)));
```

The two raw reads in `tools/e16-harness/output/mussorgsky---sunless-01---within-four-walls/homr-raw/` hold 0 `<accidental>`. So the answer to "does the read path carry a printed accidental apart from the pitch": **not in the XML Ilya receives.** The model's `lift` token (`transformer/vocabulary.ts:363`, `[".", "_", "#", "##", "N", "b", "bb"]`) is the only place one could live; whether it is the sign on the page or the sounding alteration is NOT ESTABLISHED here (the writer sends it straight to `<alter>` with no key state, which reads as sounding).

Repair: put this in "What exists", keep step 5 for the `lift` question alone, and add a done-when: one tracked homr read, parsed and drawn, gives the same glyph sequence before and after except that each courtesy cluster is one glyph.

With finding 3's default a scan keeps the rule whole (its part prints nothing), so the two paths are told apart by the data and no flag is needed.

### 8. AMENDMENT. A Finale file takes the other parser, and the brief does not say so

Read: `apps/web/src/lib/score/ingestion/ingest.ts:251-255`, `:280-292`; `packages/score-parser/src/mnx-parser.ts:24`; `scripts/ratchets.json:21`.

`.mnx` and `.musx` go through `MnxScoreParser`, whose header says "note-level `accidentalDisplay` (display concern, not parsed)". After this lane the same song draws the print's signs from its MusicXML and the rule's from its Finale file. The title scopes the lane to MusicXML, which is a fair cut, but a singer meets the difference. Repair: one line in "What this is for" naming MNX as out, a measure in the shape of step 5 (does the converter's MNX carry `accidentalDisplay` on the Sunless `.musx`, answered from a fixture or NOT ESTABLISHED), and a row owed in `QUEUE.md`. `mnx-parser.ts` is 1170 of 1170.

### 9. AMENDMENT. The tests the lane must rewrite, and one helper that would hide the new glyphs

Read: `packages/score-parser/src/staff-renderer.test.ts:1916-1918`, `:2058-2167`, `:2091-2097`, `:1366-1374`, `:1428`; `demo-fixture.ts:194-200`.

- `accidentalRun` matches `/>([\u{E260}-\u{E26B}])<\/text>/gu`, and `clusterXs` the same range. A glyph at U+F5D5 is outside it. An "updated" courtesy test that asserts no `accidentalParensLeft` through this helper passes with nothing drawn at all. Repair in done-when 3: the helper's range takes the five new codepoints, and the test asserts the exact sequence, flat then the parenthesized natural, as `:1924-1926` does today.
- The three tests of "the courtesy cluster breathes" (`:2107`, `:2125`, `:2147`) test arithmetic that goes. They are removed, not updated. Done-when 5's "gate 5 (base plus this lane's tests)" is then false: the report gives the base, the tests removed by name, and the tests added.
- `syntheticSmuflFont` builds a box for every name in `REQUIRED_GLYPHS` (`demo-fixture.ts:197`), so it follows the table with no edit, if the five go in the table. Under finding 5's per-face read it needs a codepoint source too; the lane says how.

### 10. AMENDMENT. Done-when 2, tightened so each case fails on the base

- **Through the parser.** The test parses the new MusicXML with `MusicXmlScoreParser` and draws the result. A hand-built event with the new field tests nothing of step 2.
- **The double flat.** A required double flat is drawn today as `accidentalDoubleFlat` (`staff-renderer.ts:487-490`), so a bare one passes on the base. The fixture's double flat is redundant or parenthesized.
- **The cautionary.** In the bar after an alteration the base draws the three-glyph cluster. If the fixture prints that sign bare (`cautionary="yes"`, no `parentheses`), the test asserts a bare sign and no parenthesis of either kind; if parenthesized, one glyph. Say which, or hold both.
- **A sign the lane does not know.** MusicXML's list is longer than five (`natural-sharp`, `natural-flat`, the quarter tones). Step 2 says "at least" five. Add: any other value keeps nothing, the note falls to the rule, and the parser's warnings name it. A note with `print-object="no"` keeps nothing.
- **The bare natural.** One note with `<alter>` absent and no `<accidental>` beside one with `<accidental>natural</accidental>`: the first draws nothing, the second a natural. This is the sentence in step 2 made a test.

### 11. AMENDMENT. The single glyph is narrower than the cluster, so systems can move

Read: `FinaleMaestro.json`, `glyphBBoxes` (font metadata, not an engraving rule).

| Courtesy | Cluster today (left, sign, right, two gaps of 0.2) | Single glyph |
|---|---|---|
| flat | 0.376 + 0.84 + 0.38 + 0.4 = 1.996 sp | 1.728 sp |
| natural | 0.376 + 0.66 + 0.38 + 0.4 = 1.816 sp | 1.728 sp |
| sharp | 0.376 + 0.952 + 0.38 + 0.4 = 2.108 sp | 1.936 sp |

`columnInk` feeds the paginator, so a score with a courtesy can break its systems differently after the lane. Repair: a done-when that reports, for both fixtures, the page count and each system's first bar before and after, and names any that moved. It also bears on the Loupe lane (finding 14).

The measure-opening floor needs a line too. Today the gap closes before the cluster moves off its anchor (`staff-renderer.ts:2793-2799`). One glyph has no gap to give, so at a bar's opening it moves right at once. SOURCED, rule 124 (v7, line 436): accidentals sit "always entirely to the right of a barline". SOURCED, rule 98 (v7, line 338): "In cramped conditions an accidental or grace note may close to within half a stave-space of a barline". The existing floor, `nx - 16` against a barline at `nx - 18`, is the code's own and carries no rule number: JUDGEMENT, unchanged by this lane. Done-when 4 gains one picture: a courtesy on the first note of a bar, before and after.

### 12. CHECKED AND RIGHT. The bar's state advances by the rule, whatever is printed

Read: `accidental-carry.ts:96-107`.

The question put: should a printed sign change how the state advances? No, and the brief's sentence in step 3 is right. `measureAcc` and `prevMeasureAcc` record what alteration stands for a step in a bar, which is a fact about pitches, not about ink. Case by case:

- Printed, and the rule says 'none' (a redundant sign): the pitch already equals what is in effect, so there is nothing to write. Writing `measureAcc[key] = pitch.alter` would change no later answer in the bar and none in the next.
- Printed, and the rule says 'required' or 'courtesy': the rule's own write is the right one, whether the print shows the sign bare or parenthesized.
- Bare, and the rule's courtesy is suppressed under finding 3's default: let the rule write anyway. A second recurrence in the bar then draws nothing, which is also what the print shows.

This holds only with finding 1's guard: a printed sign that disagreed with the pitch would be ink that contradicts the state.

One existing behaviour the lane should not "fix": the rule has no tie test, so a note tied over a barline restates its sign. SOURCED, rule 119 (v7, line 421): "Restate the accidental on a note tied over a barline (recommended)". A MusicXML file usually prints none there; under finding 3's default that note is a bare note with a required sign, drawn and reported.

### 13. CHECKED. The split into two parts, and what a singer meets between them

- His three rulings are honoured: replicate the print (13:09), before the release (`OPEN.md:4527`), one glyph (15:28). The one-glyph ruling says "Built with N.190", so it belongs here.
- Part 2 is rightly held: `OPEN.md:3223`, "the gesture is designed with Dann first".
- Between the parts a singer sees the print's redundant signs and has no verb to hide or parenthesize one. That is the gap part 2 fills, and no worse than today, when she has no such verb either. With finding 1 repaired, Corrections' three accidental verbs and the pitch nudge still do what they say on a note that carries a printed sign. Without it they do not, which is why finding 1 blocks.
- A stored song: the library keeps the source bytes (`library/driver.ts:49`, `:487`), so a MusicXML song already in her library is expected to draw the new way at its next opening with no migration. Not run; see below.

### 14. CHECKED. File boundaries against the other two lanes

- **Hygiene lane:** its brief line 3, "never edits ... `packages/score-parser/src/staff-renderer.ts`, or anything under `packages/score-parser/src/` except `packages/score-parser/package.json`". No shared file.
- **Loupe lane:** owns `score/Loupe.svelte`, `loupe-ink.ts`, `loupe.ts`. This lane, with finding 1 repaired in the renderer's guard, stays inside `packages/score-parser/src/` plus one new fixture. No shared file. `loupe-ink.ts:133` counts "accidentals, courtesy parentheses, dots" by `data-of-event`, so one glyph in place of three needs no edit there, provided the new glyph is wrapped by `partOfEvent` as the three are (`staff-renderer.ts:2800-2802`). Say so in step 4.
- **The one interaction:** the Loupe lane measures `headBound` on every system of the Tchaikovsky fixture before and after. That fixture draws by rule, so its courtesies narrow under this lane (finding 11). Whichever lane merges second re-measures its base. One line in each brief.
- **A new fixture moves gate 4** through `melody/markup-pages.test.ts:53` (`git ls-files -z -- '*.musicxml'`), as the brief says. Put the fixture where that test's expectations can take it, and say where.

### 15. NOTE. Citations checked

Correct as cited: `scripts/ratchets.json:3` (1000), `:10` (3413), `:22` (1167); `wc -l` gives `staff-renderer.ts` 3413, `musicxml-parser.ts` 1167, `types.ts` 999; `node scripts/ratchets.mjs` run once, read-only, "ratchets: OK." The parser has no reader of `<accidental>`: `grep -n -i accidental packages/score-parser/src/musicxml-parser.ts` returns no line. `staff-renderer.ts:196-213` (`COURTESY_GAP_SP = 0.2` at `:213`; its own comment at `:204-205` tags it "JUDGEMENT, and it carries no rule number"), `:1247-1267`, `:2773-2802` (`accidentalParensLeft`, the sign, `accidentalParensRight` at `:2800-2802`), the primitive branch at `:2804-2819`. `OPEN.md:4527`. `staff-renderer.ts:1896` (`keyChangeLayout`). The three session files under "Searched before proposing" exist. The Tchaikovsky fixture prints 0.

Drifted, none changes the design:

- `accidental-carry.ts:90-107`: the function closes at `:108`.
- "`accidental-carry.ts` imports `keyInForce`": it defines it, at `:21`.
- `page-layout.ts:237`: a comment; the call is `:256` (finding 2).
- "prints 58 accidentals": the file, not the sung line (finding 4).

Room, for the lane: `types.ts` has one line under the unlisted limit (`ratchets.mjs:68`, `lines > config.newFileMaxLines`), so a one-line field with no comment fits and anything more is paid for. `musicxml-parser.ts` has none: the read belongs in `notations.ts` (159 lines; `readNoteNotations(note)` already takes the `<note>`, `musicxml-parser.ts:783`), and the one spread line at `:850-852` is paid for in the parser. `staff-renderer.ts` gains room when the cluster's block at `:2773-2802` goes.

## What I could not establish

- **What the renderer itself decides on Sunless.** The counts in findings 3 and 4 come from a Python walk that restates the rule on the file's first part. The parser's choice of vocal line, and the draw loop, were not run. The lane's step 1 is the authority; if its table differs from 16, 0, and 2, this review's finding 4 is to be re-read against it.
- **Whether the voice part has 18 or 36 bars.** My read of the file found 18 `<measure>` elements in P1; the provenance file says 36 bars. Not reconciled, and it does not change the counts of signs.
- **Whether homr's `lift` is the printed sign or the sounding alteration.** Finding 7.
- **Where Leland's font file maps the five parenthesized glyphs, if anywhere.** Its metadata gives no codepoint; its `cmap` has none at Maestro's five. `Bravura.woff2` was not read (compressed); its codepoints are from its metadata alone.
- **Whether Maestro's single glyphs look right beside its bare signs.** The boxes were read, the ink was not looked at. The brief's own open item stands, and the pictures settle it.
- **Whether a stored MusicXML song is re-parsed at opening.** Read from the driver's types only (`SourceBytes`), not traced through `document.svelte.ts`.
- **Whether the converter's MNX carries `accidentalDisplay` for a Finale file.** Finding 8.
- **Whether N.102's courtesy on a read score is Dann's to re-rule or the desk's default to keep.** `OPEN.md:3223` records the departure as a DESK DEFAULT. Finding 3 leaves it with the desk.
- **Any Playwright test that counts accidental glyphs or pins a system break on these fixtures.** A grep of `apps/web/e2e` and `e2e-phone` for the parenthesis codepoint found none. A grep is not a run.
- **Print.** Not looked at.
- The gates were not run. No server was started.
