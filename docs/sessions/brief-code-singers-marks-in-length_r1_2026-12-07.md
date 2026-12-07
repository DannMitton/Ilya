# Brief: the four singer's marks in Corrections' Length group (A6, r1, 2026-12-07)

r1, written by the desk (Opus 5.5) 2026-12-07 01:2x UTC (2026-12-06 20:2x Eastern), Dann present. **Fable review owed before any lane runs** (`../memory/CONTRACT.md` §1 item 19). Tree: `Shane` at `f111a03b`, working tree clean, read by the desk this session. Paths under `apps/web/src/lib/` unless given in full.

## What this is for

A singer reading MELODY sees the staccati, tenuti, fermatas, and breath marks Ilya read from her score. Corrections lets her fix a note's length, pitch, tie, and grace, but not those four marks, so Ilya draws a marking it does not let her fix (`../memory/OPEN.md:4530`, the reason put to Dann 2026-11-22). Each of the four changes how long her voice sounds, which is the test Dann ruled them in on (2026-09-17, `spec-n92-edit-surface_r1_2026-09-17.md:81`). The marks also feed INSIGHTS and, later, playback (`OPEN.md:1591`, N.152).

**LOOKED, 2026-12-07 01:2x UTC, by the desk, on a dev server at `marks.localhost:5173`, desktop 1440 by 900:** «Средь шумного бала» from `apps/web/src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml`, MELODY, the Loupe on bar 10's first note (C♯5, quarter), CORRECTIONS. **MEASURED from the page's own buttons:** the Length row holds Sixty-fourth, Thirty-second, Sixteenth, Eighth, Quarter, Half, Whole, Dot, and Tuplet; the 30 correction controls on screen include no staccato, tenuto, fermata, or breath.

## Ruled, and never put to Dann again

- **The group and the strings.** Dann 2026-11-29 21:48 (`OPEN.md:5246-5262`, transcribed as written there): *"They all belong on the Corrections groups Length with the minimal curation you suggest"*. Four nouns in the existing Length group, beside Dot: **Staccato, Tenuto, Fermata, Breath.** No new group label, no sentence verbs.
- **The French, ratified 2026-11-29 21:51** (`OPEN.md:5264`): « staccato », « tenuto », « point d'orgue », « respiration ». These go in RATIFIED, as ratified, with curly apostrophes where a French apostrophe stands (« point d’orgue »; the lane checks the file's own convention for apostrophes in French strings and follows it, and says which it found).
- **The breath sits on the note it follows.** The drawn mark shows where it lands, as the score does (`OPEN.md:5260`).
- **Scope of this item:** the four marks only. The tie to the note before and the page flag for a measure left over are AFTER the release (Dann 2026-11-22 19:44, `OPEN.md:4530`).

## What exists, read

- **The correction record.** `score/correction.ts:49-172`, `NoteCorrection`: every field is optional, ADDITIVE, absent means untouched; `tied?: 'start' | 'none'` (`:104`) is the model for a value the singer can force on or force off against the read. `CorrectionMap` is keyed by event id (`:175`). One save site (N.27, `:62-64`).
- **Applying it.** `applyCorrections` (`score/correction.ts:520` onward) builds the corrected line; `+page.svelte:981-988` derives `correctedScore` from `layer.score`, which MELODY, the Loupe, and INSIGHTS read (`+page.svelte:4360`, `ingested={correctedScore}`).
- **The verbs.** `score/correction-verbs.svelte.ts:349-355`, `handleDot`: reads the current state, pushes an undo label (`loupe.undo.dotOn` / `dotOff`, `i18n.ts:499-501`), and writes one field through `#correct`. `:266` lists the settle fields `['pitch', 'base', 'dots', 'type', 'tied']`.
- **The Length row.** `score/CorrectionSurface.svelte:535-560`: the duration cells, then Dot (`:547-557`, `aria-pressed`, `class:engaged`, glyph cell), then Tuplet. `CorrectionSurface.svelte` is 1227 lines against a ceiling of 1227 (`scripts/ratchets.json:20`).
- **The data.** `packages/score-parser/src/types.ts:520-528`: `fermata?: FermataInfo` and `articulations?: Articulation[]` on `VocalLineEvent`; `Articulation` (`:657-667`) includes `'staccato'`, `'tenuto'`, `'breath-mark'`.
- **The drawing.** `packages/score-parser/src/markings.ts:164-198`: articulations beside the head, a breath mark above the stave after its note (`:177-187`), a fermata above unless the file inverted it (`:190-196`). Each is gated by `drawsKind` (`printed-marks.ts:48-50`): on a score read from a scan only `slur`, `accent`, and `fermata` are drawn (`SCAN_DRAWN_KINDS`, `:35`), because staccato, tenuto, and breath have no measured accuracy on Dann's proofed pages (`:23-31`).

## The change

1. **The record.** One ADDITIVE field on `NoteCorrection`, `marks?: Partial<Record<'staccato' | 'tenuto' | 'fermata' | 'breath', 'on' | 'off'>>`, with a comment block in the file's own style. `'on'` is the singer adding the mark, `'off'` the singer removing one the read has; an absent key is the read. A map written before this reads back identically. The shape is the lane's to refine if the file's patterns suggest a better one; it says why. DESK DEFAULT.
2. **Applying it.** `applyCorrections` writes the marks onto the corrected event: `'on'` adds the articulation (or a `fermata: {}` above), `'off'` removes it. **A singer's mark is drawn on every score, a scan included**: it is her decision, not a detection, so `drawsKind`'s accuracy gate does not apply to it. The lane chooses how the drawing knows a mark is hers (a flag on the event, a set beside it) and names the choice; `drawsKind` keeps its meaning for the read's own marks. DESK DEFAULT.
3. **The cell's state is what is drawn.** A cell is engaged when that mark is drawn on the note in hand. On a scan, a staccato the reader wrote but Ilya does not draw shows as off, and pressing it draws a staccato that is hers. This is the principle of N.190: Corrections changes what the singer can see (`../memory/STATE.md`, N.190; INFERENCE: the desk applies it here).
4. **The verbs.** Four handlers in `correction-verbs.svelte.ts`, or one taking the mark, in the shape of `handleDot`: read the drawn state, push an undo label, write `marks[kind]` as `'on'` or `'off'`, or delete the key where the new value equals the read (so toggling twice leaves no record). Add `'marks'` to the settle list at `:266` only if the settle logic needs it; the lane says which. Undo and redo work as they do for Dot.
5. **The cells.** Four cells after Dot and before Tuplet, each a glyph cell like Dot's, `aria-label` and `aria-pressed` as Dot has them, from the music font's own glyphs: `articStaccatoAbove`, `articTenutoAbove`, `fermataAbove`, `breathMarkComma` (`packages/score-parser/src/smufl-metadata.ts:140-156`, whose comment at `:133-137` records all twenty marking glyphs present in Finale Maestro, Leland, and Bravura). **Disabled in a gap** (no note yet), as Tuplet is. **On a rest:** Fermata only; the other three disabled. **On a grace note:** all four disabled. DESK DEFAULT on both.
   - **No net line added to `CorrectionSurface.svelte`.** The four cells go in a new component (`MarkCells.svelte`, the lane's call) rendered from the Length row, and the lane takes back the line its include costs elsewhere in the file, or reports the figure and lowers nothing it did not shorten. The ceiling is not raised.
6. **Strings.**
   - The four cell labels, RATIFIED: EN Staccato, Tenuto, Fermata, Breath; FR « staccato », « tenuto », « point d’orgue », « respiration ». Keys `correct.staccato`, `correct.tenuto`, `correct.fermata`, `correct.breath`, beside `correct.dot` (`i18n.ts:372`). The capital follows the sibling: EN "Dot" is capitalized and FR « Point » too (`:372`), so the lane checks whether the ratified lowercase French is a label convention or a style the cell overrides, and reports it. Pin all eight where the tree pins Corrections' ratified strings (the only file of that name, `voice/chart/ratified-strings.test.ts`, is the chart's; the lane finds the right home and names it).
   - **Eight undo labels, DESK DRAFTS, NOT RULED**, in the shape of `loupe.undo.dotOn` / `dotOff` (`i18n.ts:499-501`): EN "staccato added" / "staccato removed", "tenuto added" / "tenuto removed", "fermata added" / "fermata removed", "breath added" / "breath removed"; FR « staccato ajouté » / « staccato retiré », « tenuto ajouté » / « tenuto retiré », « point d’orgue ajouté » / « point d’orgue retiré », « respiration ajoutée » / « respiration retirée » (the agreement follows each noun: « point d’orgue » masculine, « respiration » feminine; checked by the desk against its referent, `CONTRACT.md` §7). EN goes in the file as the desk's draft, FR in the DRAFT block, never RATIFIED. Both go to Dann at his next sitting.

## Every other site that reads these marks, and what this changes there

`CONTRACT.md` §4 requires a brief that changes how a value is computed to name every other site computing it. These read the marks:

- **INSIGHTS, through `correctedScore`** (`+page.svelte:4360`; `insights/InsightsPane.svelte:178-199`, `noteConditions`). A singer's fermata makes a note held (`packages/score-parser/src/conditions.ts:312-338`, `heldBasis: 'fermata-only'` where no tempo says so), and a breath or fermata ends a phrase there (`conditions.ts:173`). **So her marks change what INSIGHTS says. That is the point of the marks and it is in scope;** the lane adds one test each: a fermata she adds makes the note held, and one she removes unmakes it; a breath she adds is a phrase end to the conditions.
- **TEXT's phrase ends do not read the corrected score.** `+page.svelte:2483` passes `ingestedScore.result.score`, the read, to `musicPhraseEnds` (`score/phrase-ends.ts:36-40`, which ends a phrase at a rest, a fermata, a breath mark, or a caesura). So a breath she adds will not change where TEXT ends a phrase, and neither does any correction today. **Out of scope for this lane, DESK DEFAULT:** it is a separate row ("TEXT's phrase ends read the corrected score"), because it can change a transcription and touches every correction, not only the marks. The lane changes nothing at `:2483` and says in its report that the row exists.
- **`analysis/gates.ts:359`** calls `noteConditions` on `i.analysisScore`; the lane reads where that score comes from and reports whether it is the corrected one.
- **Print** draws MELODY's own render; the lane confirms a singer's mark prints, in one picture.

## Scope

Corrections' Length group, the correction record, `applyCorrections`, the drawing's gate for a singer's mark, and the tests above. Not the reader, not `SCAN_DRAWN_KINDS`, not TEXT's phrase ends, not accent or marcato (ruled out 2026-09-17), not the tie backward or the page flag.

## Done when

1. **Tests:** each mark toggles on and off on a note with none, and off and back on a note that has one, on a MusicXML score and on a score whose `source.origin` is `homr-musicxml-from-image`; a scan's undrawn staccato shows the cell off and pressing it draws a staccato; toggling twice leaves no key in the map; a stored map from before the field reads back identically; undo and redo restore each state; Fermata on a rest works and the other three are disabled there; all four are disabled on a grace note and in a gap; the INSIGHTS cases above; the strings pinned.
2. **Gates**, each measured on the lane's own base first: gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test` (baseline plus this lane's tests), gate 5 `pnpm --filter @ilya/score-parser test`, the build, `node scripts/ratchets.mjs` (no ceiling raised), and `pnpm exec playwright test --project=chromium`, reporting every test whose screen or result changes.
3. **Pictures**, desktop and phone, English and French: the Length row with the four cells; a note with each mark added, in the Loupe and on MELODY's page; a breath after a note; a fermata on a rest; one printed page carrying a singer's mark. **The desk looks at every picture before Dann sees one** (`CONTRACT.md` §5).
4. **The desk's line, not the lane's:** on the running app, add each mark to a note of «Средь шумного бала» and read INSIGHTS before and after the fermata.

## Searched before proposing

`docs/sessions/` and `docs/memory/` for "singer's marks", "four marks", staccato, tenuto, fermata, breath: the spec (`spec-n92-edit-surface_r1_2026-09-17.md:81`), the strings record (`strings-owed-four-singers-marks_r1_2026-11-26.md`, superseded in its English by `OPEN.md:5246`), the ruled home (`OPEN.md:5246-5270`), the BEFORE/AFTER split (`OPEN.md:4530`), and the plan's A6. The tree for an existing marks verb: none in `correction-verbs.svelte.ts` (grep for staccato, tenuto, fermata, breath returned nothing there).

## What could not be established

- Whether `analysis/gates.ts:359`'s score is the corrected one; not read.
- Whether a fermata on a rest is reachable in Corrections today, that is, whether the Length row shows on a rest; not looked at.
- Whether any Playwright test counts the Length row's cells.
- The French undo labels are desk drafts.
- NOT ESTABLISHED beats a complete invented answer.
