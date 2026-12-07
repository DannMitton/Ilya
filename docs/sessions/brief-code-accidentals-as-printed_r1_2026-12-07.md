# Brief: MELODY draws the accidentals a MusicXML score prints (A7, N.190, part 1 of 2; r1, 2026-12-07)

**r1, 2026-12-07 02:4x UTC, by the desk (Opus 5.5).** Fable review owed before it is sent (`CONTRACT.md` §1 item 19). Tree: `Shane` at `a6ae4644` (N.274). Paths under `packages/score-parser/src/` unless given in full. Runs beside the hygiene lane and the Loupe lane, which edit nothing here. **A8 (printed slurs) waits for this lane to merge**, because both draw on `staff-renderer.ts`.

## What this is for, and the ruling

Dann 2026-10-19 13:09 (`../memory/OPEN.md`, N.190, transcribed as written there): *"I think it is incumbent on us to replicate the notation from the score, even when the publisher has given a redundant accidental, whether it is parenthesized or not? It's my understandn ing that Corrections provides the means for users to alter these? I just want the user to start with an accurate replication of the scan."* Placed BEFORE the release by his ruling of 2026-11-22 (`OPEN.md:4527`). And 2026-10-19 15:28 (`OPEN.md`, A COURTESY ACCIDENTAL IS ONE GLYPH): *"Yes lets use the sinbgle glyphs you found for parenthesized courtesy accidentals."*

**This lane is part 1: keep what a MusicXML score prints, and draw it.** Part 2, Corrections' gesture to show, hide, or parenthesize a drawn accidental, is **not in this lane**: the desk's plan says it "is designed with Dann first" (`OPEN.md`, N.190, item 3), and his design is not yet given. The scan reader's side is a measure only (step 5).

## What exists, read by the desk on `a6ae4644`

- **The parser keeps the pitch, not the printed sign.** `musicxml-parser.ts` contains no reader of `<accidental>` (a grep for `accidental` returns no line). 1167 lines, at its ceiling (`scripts/ratchets.json:22`).
- **The decision is one function,** `advanceAccidentalState` (`accidental-carry.ts:90-107`): `'required'` where the pitch departs from the key or the bar, `'courtesy'` where the bar before altered the step (N.102), else `'none'`. It mutates `measureAcc` and `prevMeasureAcc`. The paginator walks the same function (`page-layout.ts:237`, `accidental-carry.ts:122-154`) so widths and drawing agree; **any change to what is drawn must reach both.**
- **A courtesy is drawn as three glyphs**, `accidentalParensLeft`, the sign, `accidentalParensRight`, with `COURTESY_GAP_SP` = 0.2 between them (`staff-renderer.ts:196-213`, `:1247-1267`, `:2773-2802`), and a primitive-mode branch after it. `staff-renderer.ts` is 3413 lines, at its ceiling (`scripts/ratchets.json:10`).
- **`types.ts` is 999 lines** against `newFileMaxLines` 1000 (`scripts/ratchets.json:3`). A new field there must be paid for, as lane 108 paid (a shortened comment); or the new data lives in a module of its own.
- **Fixtures:** `apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml` prints 58 accidentals (36 flat, 21 natural, 1 sharp; none with `parentheses`); `tchaikovsky-op38-3-voice.musicxml` prints none.

## Steps

1. **Measure first.** On `sunless-01-engraved.musicxml`, for every printed `<accidental>`: the note, the sign, and what `advanceAccidentalState` decides for it today. Report three counts: printed and drawn alike; printed and not drawn (a redundant or cautionary sign the print carries); drawn and not printed (a sign Ilya adds). **This table is the lane's first commit** and goes in the report.
2. **The parser keeps each note's printed accidental**: the sign (MusicXML's value list, at least `sharp`, `flat`, `natural`, `double-sharp`, `flat-flat`) and whether `parentheses="yes"` (and `bracket`, `cautionary`, `editorial`, reported if present). A note with no `<accidental>` keeps nothing, which is not the same as an explicit natural. Pay for every line under the ceilings; no ceiling raised.
3. **The renderer draws what was printed** where the note carries a printed accidental, and the rule (`advanceAccidentalState`) only where it carries none. **The bar's state still advances by the rule** for a printed sign, so a later note in the bar is judged correctly. Paginator and draw loop decide alike.
4. **A parenthesized accidental is one glyph**: `accidentalFlatParens`, `accidentalSharpParens`, `accidentalNaturalParens`, `accidentalDoubleFlatParens`, `accidentalDoubleSharpParens`, for a printed parenthesized sign **and** for the rule's own courtesy. The three-glyph cluster and its gap arithmetic go (the gap's reason is now the font's, per the ruling). Keep the cluster's anchor: its right edge where a bare accidental's would be. Primitive mode keeps its text parentheses. Check each glyph name in `FinaleMaestro.json` before drawing it.
5. **The scan reader, measured not changed:** does the read path (homr, `apps/web/src/lib/omr/`) carry a printed accidental apart from the pitch it implies? Answer from the code with file and line, or NOT ESTABLISHED. A scan-read score keeps today's rule-drawn behaviour in this lane.
6. **Notes the singer enters** keep the rule: they have no print.

## Done when

1. Step 1's table, before and after: after, "printed and not drawn" is 0, and "drawn and not printed" is counted and each instance named (expected: only courtesies and required signs on notes the print gives none, if any).
2. A test fixture (a small new MusicXML, or an edit to a copy, never to an existing fixture) holds a redundant sign, a parenthesized sign, a cautionary sign in the bar after an alteration, and a double flat. A unit test, through `renderAnalyzedStaff` or the page path, counts each drawn glyph by SMuFL name and fails on the base.
3. The rule's own courtesy now draws one glyph: an existing courtesy test, updated, counts `accidentalSharpParens` (or its kind) and no `accidentalParensLeft`.
4. Pictures, desktop and phone 390 px, of MELODY on `sunless-01-engraved.musicxml` at three bars that carry a printed sign Ilya did not draw before, and of a courtesy before and after. English only; no string changes. **The desk looks at every picture before Dann sees one.**
5. Gates, each measured on the lane's base first: gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test`, gate 5 `pnpm --filter @ilya/score-parser test` (base plus this lane's tests), gate 7 `pnpm test:integration`, `node scripts/ratchets.mjs` OK with no ceiling raised, and `pnpm exec playwright test --project=chromium`, reporting every test whose result changes. `markup-pages.test.ts` counts tracked `.musicxml` files: a new fixture moves gate 4 and the report says by how much.

## Constraints

Cloud lane rules, `../memory/CONTRACT.md` §4: push only to this lane's own `cloud-lane-N`; never `Shane` or `main`; no pull request. **Engraving numbers come only from `gould-vocal-engraving-rules_v6` or v7**, quoted with a rule number, or are tagged JUDGEMENT (`AGENTS.md`); never cite *Behind Bars* from memory. Measure the live render. No string changes. Canadian spelling, no em dashes. **Do not touch** `apps/web/src/lib/score/Loupe.svelte`, `loupe-ink.ts`, `loupe.ts` (the Loupe lane) or `library/binder.ts`, `LoupePrintStrip.svelte`, `loupe-print.svelte.ts` (the hygiene lane).

## Report

`docs/sessions/report-cloud-lane-N-accidentals-as-printed_r1_2026-12-07.md`: step 1's table before and after, step 5's answer, the lines paid under each ceiling, the gate lines before and after, and the pictures beside it.

## Searched before proposing

`OPEN.md` (N.190, the single-glyph ruling, N.192), `QUEUE.md` row 229, `docs/sessions/` for "accidental": `brief-n102-courtesy-accidentals_r1_2026-09-02.md`, `memo-n102-courtesy-accidentals_r1_2026-09-02.md`, `brief-n92-slice2-accidentals_r1_2026-08-24.md`. N.192 (key changes) is built (`accidental-carry.ts` imports `keyInForce`, `keyChangeLayout` in `staff-renderer.ts:1896`).

## What could not be established

- Whether homr reports a printed accidental apart from pitch. Step 5.
- Whether a parenthesized single glyph sits where the three-glyph cluster's sign sat. The pictures settle it.
- What any song in Dann's library prints beyond `sunless-01`.
- Part 2's gesture: his to design.
