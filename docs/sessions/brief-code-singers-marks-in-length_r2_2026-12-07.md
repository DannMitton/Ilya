# Brief: the four singer's marks in Corrections' Length group (A6, r2, 2026-12-07)

**r2, 2026-12-07 01:4x UTC (2026-12-06 20:4x Eastern), by the desk (Opus 5.5): Fable's review of r1 applied in full** (`review-fable-brief-singers-marks-in-length_r1_2026-12-07.md`: BLOCK, three blocking findings, seven amendments, two notes; 184,041 tokens, 32 tool uses, 5.4 minutes). The desk spot-checked the three load-bearing claims on the tree before applying them: `types.ts` is 1000 lines under `newFileMaxLines` 1000 (`scripts/ratchets.json:3`), `+page.svelte` 5532 against 5533, and the prune test at `correction.ts:384-396` lists eleven fields by name. Fable's review states an r2 carrying the three repairs can go to a lane; no delta review is owed. **Dann's yes to the lane is still owed.**

r1 (md5 `04e87b1d`) is superseded. Tree: `Shane` at `f111a03b`. Paths under `apps/web/src/lib/` unless given in full.

## What this is for

A singer reading MELODY sees the staccati, tenuti, fermatas, and breath marks Ilya read from her score. Corrections lets her fix a note's length, pitch, tie, and grace, but not those four marks, so Ilya draws a marking it does not let her fix (`../memory/OPEN.md:4530`). Each of the four changes how long her voice sounds, which is the test Dann ruled them in on (2026-09-17, `spec-n92-edit-surface_r1_2026-09-17.md:81`). The marks also feed INSIGHTS, MELODY's own overlay, and, later, playback (`OPEN.md:1591`, N.152).

**LOOKED, 2026-12-07 01:2x UTC, by the desk, on a dev server at `marks.localhost:5173`, desktop 1440 by 900:** «Средь шумного бала» from `score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml`, MELODY, the Loupe on bar 10's first note (C♯5, quarter), CORRECTIONS. **MEASURED from the page's own buttons:** the Length row holds Sixty-fourth, Thirty-second, Sixteenth, Eighth, Quarter, Half, Whole, Dot, and Tuplet; the 30 correction controls on screen include no staccato, tenuto, fermata, or breath.

## Ruled, and never put to Dann again

- **The group and the strings.** Dann 2026-11-29 21:48 (`OPEN.md:5246-5262`, transcribed as written there): *"They all belong on the Corrections groups Length with the minimal curation you suggest"*. Four nouns in the existing Length group, beside Dot: **Staccato, Tenuto, Fermata, Breath.** No new group label, no sentence verbs.
- **The French, ratified 2026-11-29 21:51** (`OPEN.md:5264`): « staccato », « tenuto », « point d'orgue », « respiration ».
- **The breath sits on the note it follows.** The drawn mark shows where it lands, as the score does (`OPEN.md:5260`).
- **Scope:** the four marks only. The tie to the note before and the page flag for a measure left over are AFTER the release (Dann 2026-11-22 19:44, `OPEN.md:4530`).

## What exists, read

- **The correction record.** `score/correction.ts:49-169`, `NoteCorrection`: every field optional and ADDITIVE, absent means untouched; `tied?: 'start' | 'none'` (`:103`) is the model for a value forced on or off against the read. `CorrectionMap` keyed by event id (`:175`). One save site (N.27, `:62-64`; `document.svelte.ts:331`, `:472`).
- **The prune test.** `withCorrection` (`correction.ts:372-400`) removes a record whose eleven named fields (`:384-396`) are all undefined.
- **Three event builders** in `correction.ts`: `asEvent` (`:539-549`, a read grace note made a full note), `amend` (`:750-796`), and `synthesize` (`:800-834`, a note the singer entered). `asEvent` and `synthesize` build the event from the record alone.
- **The verbs.** `score/correction-verbs.svelte.ts:349-355`, `handleDot`, the two-state verb and the model for a mark (the surface's Dot cell is wired to the three-state `handleDotCell`, `:439-454`, which is not the model). `:266` lists the settle fields. `#readOf` (`:270-272`) returns undefined for an entered note.
- **Undo and redo** snapshot the whole `CorrectionMap` (`undo-history.svelte.ts`), so any verb that calls `pushUndo` then `setCorrections` is undone and redone with no further work.
- **The Length row.** `score/CorrectionSurface.svelte:535-560`: the duration cells, Dot (`:548-557`), Tuplet (`:558-560`, a word, not a glyph). The `cell` snippet and the measured glyph boxes live in the same file (`:281-295`, `:340-359`); `DOT_GLYPH` is SMuFL `augmentationDot` (`:213-214`).
- **The data.** `packages/score-parser/src/types.ts:520-528`: `fermata?` and `articulations?` on `VocalLineEvent`; `Articulation` (`:655-665`).
- **The drawing.** `packages/score-parser/src/markings.ts:164-198`, each mark carrying `data-marking="<kind>"` (`:130`), each gated by `drawsKind` (`printed-marks.ts:48-50`): on a scan only `slur`, `accent`, and `fermata` are drawn (`SCAN_DRAWN_KINDS`, `:35`).
- **The scan test the page already has:** `slashDefault` at `+page.svelte:892` is `isReadScan` of the read score.

## The change

1. **The record.** One ADDITIVE field on `NoteCorrection`, **`noteMarks`** (DESK DEFAULT; "marks" already means the bar's barline, time signature, and key in this module, `correction.ts:403`, `score/barline-marks.ts`, `score/entry-marks.ts`): `noteMarks?: Partial<Record<'staccato' | 'tenuto' | 'fermata' | 'breath', 'on' | 'off'>>`. `'on'` is the singer adding the mark, `'off'` removing one the read draws; an absent key is the read. **Add the field to the prune test at `correction.ts:384-396`.** An empty `noteMarks` object is never stored: the field is deleted when its last key goes. The comment in `correction.ts` is at most five lines and points to the new module.
2. **The module.** The marks logic goes in a new module, `score/singer-marks.ts` (the lane names it): the four kinds, the "drawn" test, the function that writes marks onto an event, and the settle. `correction.ts` gains the field, its short comment, one line in the prune test, and one call in each of the three builders (`asEvent`, `amend`, `synthesize`).
3. **Applying it, and what is hers.** The write puts the marks onto the corrected event: `'on'` adds the articulation (or `fermata: {}`, above) **only where the event does not already hold it**, so `'on'` never draws a mark twice; `'off'` removes it. **A singer's mark is drawn on every score, a scan included**: it is her decision, not a detection. **What is hers is recorded PER KIND**, as a list of kinds on the event, never as one boolean, so a scan note where the reader wrote a tenuto Ilya does not draw and the singer adds a staccato draws one staccato and no tenuto. `drawsKind` keeps its meaning for the read's own marks; the drawing draws a kind when `drawsKind` allows it OR the kind is in her list. **The list lives on `VocalLineEvent` in `types.ts`, paid for by shortening a comment in `types.ts` by the same number of lines** (the file is at the 1000-line limit); the lane reports the lines. DESK DEFAULT: a set on `ParsedScore` would also land in `types.ts` and must survive `sliceScore`, `scoreInPerformanceOrder`, `shiftVocalOctave`, and `keyRuler.draw`, so the event field is the smaller change.
4. **The cell's state is what is drawn.** A cell is engaged when that mark is drawn on the note in hand. On a scan, a staccato the reader wrote but Ilya does not draw shows the cell off, and pressing it draws hers (N.190's principle, Corrections changes what she can see; INFERENCE, the desk applies it here).
5. **The verbs**, in the shape of `handleDot` (`correction-verbs.svelte.ts:349-355`): read the drawn state, push an undo label, write `noteMarks[kind]`. **The settle, replacing r1's rule: delete the key where the new value equals WHAT THE READ DRAWS**, meaning the read has the mark and `drawsKind(score, kind)` is true. On a scan the baseline for staccato, tenuto, and breath is therefore always off. For an entered note and a read grace note made a full note, `#readOf` returns undefined, so the baseline is off and `'off'` is never stored. The settle needs the score's origin, which `settleAgainstRead` (`correction.ts:459-493`) does not have, so **the marks settle is its own function in the new module; `'noteMarks'` does not join the settle list at `correction-verbs.svelte.ts:266`.** The verbs learn whether the score is a scan from the dep the page already hands in, `slashDefault` (`+page.svelte:892`), under a truthful name if the lane renames it in place. `clearCorrection` (`correction.ts:410-424`) drops the note's marks with Restore; that is right, and the lane leaves it.
6. **The cells.** Four cells after Dot and before Tuplet, in a new component (`MarkCells.svelte`, the lane's call), each with `aria-label` and `aria-pressed` as Dot has them. **Each mark is drawn over a notehead in its cell** (JUDGEMENT, the desk's default): `articStaccatoAbove` alone at the notes' scale is a small dot, as the augmentation dot beside it is, and the two cells would differ only in their labels. The glyphs: `articStaccatoAbove`, `articTenutoAbove`, `fermataAbove`, `breathMarkComma` (`packages/score-parser/src/smufl-metadata.ts:140-156`; the comment at `:133-137` records all twenty marking glyphs present in Finale Maestro, Leland, and Bravura). `MarkCells.svelte` either measures its own glyphs with `measureGlyphInkInBrowser` or takes the `cell` snippet as a prop; the lane says which. **Disabled in a gap**, as Tuplet is. **On a rest:** Fermata only, the other three disabled. **On a grace note:** all four disabled. DESK DEFAULT on both.
7. **Strings.**
   - **The four cell labels.** EN Staccato, Tenuto, Fermata, Breath; FR « Staccato », « Tenuto », « Point d’orgue », « Respiration », with U+2019 (the file's convention: 124 French values use it, 3 do not; write it as `’` or check `repr`). **The capital is a DESK DEFAULT**: every label in the Length row is capitalized in both languages (`i18n.ts:369`, `:372`, `:374-380`, `:562`, `:563`), and the ruling gives the four French words inside a sentence (`OPEN.md:5264`), so the capital is the row's convention applied to his words. **It is the one thing about these labels shown to Dann at his next sitting.** Keys `correct.staccato`, `correct.tenuto`, `correct.fermata`, `correct.breath`, beside `correct.dot` (`i18n.ts:372`).
   - **Eight undo labels, DESK DRAFTS, NOT RULED**, in the shape of `loupe.undo.dotOn` / `dotOff` (`i18n.ts:499-501`), lowercase because the pill composes « Annuler : %s » (`:497`): EN "staccato added" / "staccato removed", "tenuto added" / "tenuto removed", "fermata added" / "fermata removed", "breath added" / "breath removed"; FR « staccato ajouté » / « staccato retiré », « tenuto ajouté » / « tenuto retiré », « point d’orgue ajouté » / « point d’orgue retiré », « respiration ajoutée » / « respiration retirée » (agreement checked against each noun by the desk and by Fable).
   - **Pinning.** Corrections' strings are pinned in `score/correction.test.ts:205-211`, and there is no DRAFT block for Corrections. One new test file in `score/`, with a RATIFIED table (the eight labels) and a DRAFT table (the sixteen undo values), in the shape of `insights/draft-strings.test.ts:10-27`.

## Room

Four files the design touches are at or near their limits. No ceiling is raised.

- `packages/score-parser/src/types.ts`: 1000 lines, no listed ceiling, so `newFileMaxLines` 1000 applies (`scripts/ratchets.json:3`). Paid for by a shortened comment in the same file (change 3).
- `score/correction.ts`: 979 lines, 21 of room. The field, a comment of at most five lines, one prune-test line, three builder calls; everything else in the new module.
- `routes/+page.svelte`: 5532 against 5533, one line of room. The marks model rides one prop, as `grace={verbs.graceCells}` does at `:4499`; the scan test reuses `slashDefault` (`:892`).
- `score/CorrectionSurface.svelte`: 1227 against 1227. The new component costs four lines at least (an import as at `:44`, a prop type as at `:109`, a destructure, the render). **The lane takes back four lines in the same file and reports where.** There is no second path: the gate fails otherwise.

## Every other site that reads these marks, and what this changes there

`CONTRACT.md` §4 requires a brief that changes a value to name every other site that reads it. Fable's grep of `packages/*/src` and `apps/web/src`, tests excluded:

| Site | Reads | Score it gets | This lane |
|---|---|---|---|
| `packages/score-parser/src/conditions.ts:172-173` | breath, caesura (phrase end) | corrected (`+page.svelte:4360`, `:4396`) | in scope: her breath is a phrase end there |
| `conditions.ts:312-338` | fermata (held note, `heldBasis: 'fermata-only'`) | corrected | in scope: her fermata makes a note held. **A fermata ends no phrase in the conditions** (`:70` has no fermata); r1 was wrong there. |
| `packages/score-parser/src/sustain.ts:99`, called at `conditions.ts:323` and `overlay-engine.ts:222` | fermata | corrected | in scope: her fermata can turn on `sustainedCeilingExposure`, MELODY's own overlay |
| `analysis/watchlist.ts:282`, `:434` | fermata (its own `isLongSustain`) | corrected, via `buildWatchList` (`InsightsPane.svelte:198`, `MarkupPane.svelte:743`) | in scope: her fermata can add a `'sustain'` watch line |
| `analysis/gates.ts:359` | conditions | corrected (`insights/insights.ts:772`, `melody/MarkupPane.svelte:867`, both from `correctedScore`) | in scope, through the conditions |
| `score/phrase-ends.ts:32-36` | rest, fermata, breath, caesura | **the read** (`+page.svelte:2483`) | **out of scope, DESK DEFAULT**: a separate row, "TEXT's phrase ends read the corrected score", because it can change a transcription and touches every correction. The lane changes nothing at `:2483` and names the row in its report. |
| `omr/join-pages.ts:299` | `<fermata>` in the reader's XML | before parsing | untouched |

**A gap that exists today and is named, not fixed:** on a scan, a breath the reader wrote stays in the data (`printed-marks.ts:28-30`) and `conditions.ts:172-173` reads it with no `drawsKind` test, so INSIGHTS ends a phrase at a breath she cannot see. After this lane her Breath cell shows off on that note and cannot remove it. **Out of scope, DESK DEFAULT, its own row: "the conditions read only the marks Ilya draws."** The lane reports how many such breaths one proofed scan carries. Staccato and tenuto are read by no analysis; the fermata is drawn on a scan, so it has no such gap.

## Scope

Corrections' Length group, the correction record, the new module, the three builders, the drawing's gate for a singer's mark, and the tests below. Not the reader, not `SCAN_DRAWN_KINDS`, not TEXT's phrase ends, not the conditions' reading of undrawn marks, not accent or marcato (ruled out 2026-09-17), not the tie backward or the page flag.

## Done when

1. **Tests.** **Every "drawn" and "not drawn" assertion counts `data-marking="<kind>"` on that note's event in the rendered SVG**, through the call the page uses, never on `articulations` alone.
   - Each mark toggles on and off on a note with none, and off and back on a note that has one, on a MusicXML score and on a score whose `source.origin` is `homr-musicxml-from-image`.
   - On a scan, a note whose read staccato is not drawn shows the cell off, and pressing it draws **exactly one** `data-marking="staccato"`.
   - On a scan, a note with a read tenuto (undrawn) where she adds a staccato draws exactly one `data-marking="staccato"` and zero `data-marking="tenuto"`.
   - Toggling twice leaves **the map deep-equal to the map before the first press**, and `restoreAvailable` false.
   - A mark on an entered note: on, off, undo.
   - A map holding `noteMarks` survives `recordFromFields`, `validateRecord`, and reload, in the shape of `library/barline-record.test.ts:37-39`.
   - Undo and redo restore each state. Fermata on a rest works and the other three are disabled there; all four are disabled on a grace note and in a gap.
   - **Through the real path** (the map through `applyCorrections` or `BarLayer.score`, `bar-layer.ts:57`, into `noteConditions`; never a hand-built event): a short note with no tempo mark is `held` false before her fermata and true after, `heldBasis: 'fermata-only'`; a note followed directly by a note (not a rest, which already ends a phrase) has the boundary `'breath-mark'` after her breath; her fermata on a close vowel at her ceiling changes `overlay-engine.ts:222`'s result and adds a `'sustain'` line at `watchlist.ts:434`.
   - The strings pinned, RATIFIED and DRAFT.
2. **Gates**, each measured on the lane's own base first: gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test` (baseline plus this lane's tests), gate 5 `pnpm --filter @ilya/score-parser test`, the build, `node scripts/ratchets.mjs` (no ceiling raised), and `pnpm exec playwright test --project=chromium`, reporting every test whose screen or result changes.
3. **Pictures**, desktop and phone (390 px), English and French: the Length row with the four cells, **the Dot and Staccato cells side by side, told apart at arm's length on the phone**; a note with each mark added, in the Loupe and on MELODY's page; a breath after a note; a fermata on a rest; an accented note with her staccato added (the stacking order is NOT ESTABLISHED; the desk rules it from the Gould extraction off this picture); one printed page carrying a singer's mark. **The desk looks at every picture before Dann sees one** (`CONTRACT.md` §5).
4. **The lane's report also says:** what a note marked `'detached-legato'` or `'staccatissimo'` shows and does when a cell is pressed; whether `rebar-notes.ts` carries a note's marks across a split; the count of reader breaths on one proofed scan (the named gap); the four lines taken back in `CorrectionSurface.svelte` and the comment lines shortened in `types.ts`.
5. **The desk's line, not the lane's:** on the running app, add each mark to a note of «Средь шумного бала» and read INSIGHTS before and after the fermata.

## Searched before proposing

`docs/sessions/` and `docs/memory/` for "singer's marks", "four marks", staccato, tenuto, fermata, breath: the spec (`spec-n92-edit-surface_r1_2026-09-17.md:81`), the strings record (`strings-owed-four-singers-marks_r1_2026-11-26.md`, superseded in its English by `OPEN.md:5246`), the ruled home (`OPEN.md:5246-5270`), the BEFORE/AFTER split (`OPEN.md:4530`), and the plan's A6. The tree for an existing marks verb: a grep of `correction-verbs.svelte.ts` for staccato, tenuto, fermata, and breath returns 0 lines.

## What could not be established

- Whether a rest can be taken in the Loupe today, so that Fermata on a rest is reachable. `CorrectionSurface.svelte:100`, `:663` (`selectedIsRest`) and a Length row with no rest condition suggest yes; not run.
- Whether any Playwright test counts the Length row's cells. A grep of `apps/web/e2e` and `apps/web/e2e-phone` found none; a grep is not a run.
- Whether thirteen cells fit the Length row at 390 px. Done-when 3's phone picture settles it.
- The stacking order of a staccato with an accent: no engraving rule read.
- Whether `rebar-notes.ts` carries marks across a split.
- Print.
- The capital on the French labels and the eight undo labels are the desk's.
- NOT ESTABLISHED beats a complete invented answer.
