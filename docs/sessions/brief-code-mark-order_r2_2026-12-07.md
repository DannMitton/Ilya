# Brief: two marks on one note, the order and the spacing (r2, 2026-12-07)

Written by the desk (Opus 5.5). r2 applies Fable's review of r1 (`docs/sessions/review-fable-brief-mark-order_r1_2026-12-07.md`, SEND WITH AMENDMENTS: three blocking, seven non-blocking, all taken). Supersedes r1.

For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## Why

Ruled by Dann 2026-12-07 22:02, transcribed as written: *"we follow Gould, we follow Finale, we follow legibility. Make it work."* The record is `docs/memory/OPEN.md`, "TWO MARKS ON ONE NOTE: THE ORDER AND THE SPACING". The details are the desk's; the lane does not take questions back to Dann. Fable's measured critique is `docs/sessions/review-fable-combined-marks-critique_r1_2026-12-07.md`; read it before you start. It is the source of every figure below.

Today, when a note carries two marks beside its head (a printed accent and the singer's staccato, say), `stack` lays them outward in list order (`packages/score-parser/src/markings.ts:133-144`, called at `:166-171`). The singer's marks are appended after the print's (`apps/web/src/lib/score/singer-marks.ts:80`), so the accent sits nearest the head and the dot outside it.

## Sources

- The desk's page notes, `docs/sessions/gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md` (a session paraphrase of *Behind Bars* pp. 117 to 122, not the extraction): item 13 (p. 119), on the stave "tenuto lines and staccato dots centred in a space"; item 14 (p. 120), "A stave-line never obscures a mark. Accents (> and ^) and wedges are usually best outside the stave; they may come onto it when they would otherwise be far from the note; > is clearest centred in a space. A second mark takes the next stave-space out; never two marks in one space"; item 16 (p. 121), "The smallest signs go closest to the notehead."
- Finale Maestro's combined glyphs, measured by Fable from `apps/web/static/fonts/finale-maestro/FinaleMaestro.otf` (critique, "The glyphs"): gap between the parts 0.124 sp for staccato and accent (`articAccentStaccatoAbove`), 0.312 sp for staccato and tenuto (`articTenutoStaccatoAbove`), 0.208 sp for tenuto and accent (`articTenutoAccentAbove`). Marcato with staccato nests the dot inside the wedge and gives no gap.
- Gould rule 74 (p. 434), the same words in v6 and v7: placement above the stave. Unchanged by this lane.

## Definitions

- **On the stave:** a mark whose ink, as placed, would overlap the band from the top stave-line's ink to the bottom stave-line's ink. **Off the stave:** its ink lies wholly above the top line or wholly below the bottom line.
- **Crosses a line:** the mark's ink overlaps a stave-line's ink (the line's centre plus or minus half `staffLineThickness`) by more than 0.02 sp. The tolerance exists because an accent (0.920 sp tall) is taller than a space's clear air (0.909 sp); centred in a space it touches each line by about 0.006 sp, which is not a crossing.

## The work

1. **Order.** Sort the marks beside the head before `stack` lays them, by a fixed rank, nearest first: staccato and staccatissimo; tenuto; stress and unstress; accent; strong accent. The sort is stable within a rank. It applies to printed marks and the singer's alike; a file's order of `<articulations>` children is not an engraving instruction. The result does not depend on input order.
2. **On the stave.** A staccato, staccatissimo, tenuto, or accent that lands on the stave centres in a space (items 13 and 14). Each further mark takes the next space out, so two marks never share a space. This adds accent to the space-centring that `IN_SPACE` gives today. **Consequence, stated:** a lone accent on the stave moves to a space centre. Fable measured lone accents on stem-down B4, C5, and D5 crossing the top line today; after this step none does. List every note position whose lone accent moves in the report.
3. **Off the stave.** The first mark keeps today's placement, including today's snap (`markings.ts:120-126`), so a lone mark off the stave does not move. Each further mark is laid at a fixed gap from the ink of the mark beneath it, with no snap. The gap is Finale's for that pair, from a table: staccato or staccatissimo then accent, 0.124 sp; staccato or staccatissimo then tenuto, 0.312 sp; tenuto then accent, 0.208 sp (all SOURCED to Maestro, as measured above). Every other pair keeps today's 0.25 sp (`MARK_STACK_GAP_SP`), tagged JUDGEMENT. A stack that starts off the stave and would reach onto it follows step 2 for the marks that land on it.
4. **Strong accent.** Its place in the order is step 1's. No other change: item 11 says it "usually goes above the stave whatever the stems", and this lane does not take that up. Name it as a row in the report if a strong accent is seen crossing a line.
5. **The printed detached-legato.** `PAIRS` maps `'detached-legato'` to `articTenutoStaccatoAbove/Below` and lays it as one unsnapped glyph (`markings.ts:59`). Expand it into staccato then tenuto **after** the `drawsOnEvent` filter at `:166`, and lay both through the same stack, so both obey steps 2 and 3. Both glyphs keep `data-marking="detached-legato"`. **No glyph is drawn twice in one stack:** if the note also carries the singer's staccato, one dot is drawn, carrying her kind (`data-marking="staccato"`), because `apps/web/src/lib/melody/singer-marks.test.ts:131` counts it.
6. **Leave alone.** The four Corrections toggles (Staccato, Tenuto, Fermata, Breath), the breath and caesura path (`AFTER_NOTE`), fermatas, and the above-the-stave fallback at `markings.ts:170-172`. For a stem-up note, marks go below the head, and the fallback already moves a stack that would hang below the stave to above it; nothing in this lane sends a mark below the stave. No combined glyph is drawn anywhere.
7. **A8 interaction.** Step 2 can raise the top of a stem-down note's marks, which raises the `n188-markings` viewBox top that A8's report records. State the before and after viewBox top in the report so A8's figures can be re-based.

## Done when

1. A fixture with two marks on one note exists (none does today). Add one to `packages/score-parser` with, at least: staccato plus accent, staccato plus tenuto, tenuto plus accent, a detached-legato, and a lone accent, on heads from two ledger steps below the stave to two above, stem up and stem down.
2. Unit tests pin, on that fixture: the order of step 1 at every position; no mark on the stave crossing a line (by the definition above); never two marks in one space on the stave; off the stave, each pair's gap equal to its table value within 0.01 sp; no mark below the bottom stave-line's ink for a stem-up note; the same output for the marks given in either order.
3. A test through `withMarks` (`singer-marks.ts`): her staccato added to a printed accent draws one glyph of each kind, the dot nearer the head.
4. A test that `out.top` and `out.bottom` still bound every mark drawn, after the reorder and the detached-legato expansion.
5. A printed detached-legato draws two glyphs, each centred in a space where on the stave; with her staccato added it draws one dot, not two.
6. Every existing engraving test passes, or each that changes is listed with its before and after figures and why.
7. Gates 3, 4, and 5 and the ratchets pass. Report the counts.
8. Pictures, English desktop: Fable's lane 108 case (`6-accent-plus-staccato-*` in `docs/sessions/report-cloud-lane-108-singers-marks_r1_2026-12-07/`), before and after; a stem-down head on the middle line with staccato and accent, before and after; a lone accent on stem-down C5, before and after; a printed detached-legato, before and after.
9. A report, `docs/sessions/report-cloud-lane-N-mark-order_r1_2026-12-07.md`, quoting code with file and line, listing every moved lone accent and the viewBox figures of step 7, and saying what was not measured.
