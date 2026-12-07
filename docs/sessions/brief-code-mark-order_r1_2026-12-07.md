# Brief: two marks on one note, the order and the spacing (r1, 2026-12-07)

Written by the desk (Opus 5.5). For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## Why

Ruled by Dann 2026-12-07 22:02, transcribed as written: *"we follow Gould, we follow Finale, we follow legibility. Make it work."* The record is `docs/memory/OPEN.md`, "TWO MARKS ON ONE NOTE: THE ORDER AND THE SPACING". Fable's measured critique is `docs/sessions/review-fable-combined-marks-critique_r1_2026-12-07.md`; read it before you start. It is the source of every figure below.

Today, when a note carries two marks beside its head (a printed accent and the singer's staccato, say), `stack` lays them outward in list order (`packages/score-parser/src/markings.ts:133-144`, called at `:166-171`). The singer's marks are appended after the print's (`apps/web/src/lib/score/singer-marks.ts:80`), so the accent sits nearest the head and the dot outside it. That is backwards.

## Sources

- The desk's page notes, `docs/sessions/gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md` (a session paraphrase of *Behind Bars* pp. 117 to 122, not the v7 extraction): item 13 (p. 119) "tenuto lines and staccato dots centred in a space"; item 14 (p. 120) "A stave-line never obscures a mark. Accents (> and ^) and wedges are usually best outside the stave ... A second mark takes the next stave-space out; never two marks in one space"; item 16 (p. 121) "The smallest signs go closest to the notehead."
- Finale Maestro's combined glyphs (`apps/web/static/fonts/finale-maestro/FinaleMaestro.otf`; picture `docs/sessions/finale-maestro-combined-marks-above_2026-12-07.png`): the dot nearest the note, and a gap between the parts of 0.124 sp (accent and staccato), measured by Fable from the outlines.
- Gould v7 rule 74 (p. 434) governs placement above the stave and is unchanged.

## The work

1. **Order.** Sort the marks beside the head by a fixed rank before `stack` lays them, nearest first: staccato, staccatissimo, and the wedge; tenuto; stress and unstress; accent; strong accent. The sort applies to printed marks and the singer's alike. A file's order of `<articulations>` children is not an engraving instruction.
2. **On the stave.** Each mark in `IN_SPACE` centres in its own space, and the next mark goes at least one space further out (item 14). Two marks never share a space. `lay` already snaps a single `IN_SPACE` mark; keep that and make the stack honour it for the second mark.
3. **Off the stave.** The gap between two stacked marks is Finale's: replace `MARK_STACK_GAP_SP = 0.25` with the value measured from Maestro's combined glyphs, about 0.12 sp. State the exact value you measure and from which glyph, and tag the constant SOURCED to the font, not JUDGEMENT.
4. **An accent never crosses a stave-line.** Accent and strong accent are not in `IN_SPACE` and nothing snaps them. Fable measured the accent crossing the top line for a stem-down head on the middle line or in the third space, today and after the reorder. Where an accent or strong accent beside the head would cross a stave-line, move it out to clear the stave, keeping the item 14 spacing from the mark beneath it.
5. **The printed detached-legato.** `PAIRS` maps `'detached-legato'` to `articTenutoStaccatoAbove/Below` and lays it unsnapped (`markings.ts:59`). Draw it as two marks, staccato then tenuto, through the same stack, so both sit in spaces. Both glyphs keep `data-marking="detached-legato"`.
6. **Leave alone.** The four Corrections toggles (Staccato, Tenuto, Fermata, Breath), the breath and caesura path (`AFTER_NOTE`), fermatas, and the above-the-stave fallback at `:168-170` except as step 4 needs it. No combined glyph is drawn anywhere.

## Done when

1. Unit tests in `packages/score-parser` pin, for heads from two ledger steps below the stave to two above, stem up and down: the dot nearest the head; no `IN_SPACE` mark on a line; two marks never in one space on the stave; no accent crossing a line; the off-stave gap equal to the measured Finale value.
2. A printed `detached-legato` draws two glyphs, each centred in a space where on the stave.
3. Every existing engraving test passes, or each one that changes is listed in the report with the before and after figures and why.
4. Gates 3, 4, and 5 and the ratchets pass. Report the counts.
5. Pictures, English desktop, of: Fable's lane 108 case (a printed accent plus her staccato, `6-accent-plus-staccato-*` in `docs/sessions/report-cloud-lane-108-singers-marks_r1_2026-12-07/`), before and after; a head on the middle line with staccato and accent, before and after; a printed detached-legato, before and after.
6. A report, `docs/sessions/report-cloud-lane-N-mark-order_r1_2026-12-07.md`, quoting code with file and line, and saying what was not measured.
