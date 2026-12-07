# Review: drawing Finale Maestro's combined marks (Fable, r1, 2026-12-07)

Read from: Dann's tree, branch `Shane` at `f507439f`, working tree dirty in `docs/memory/QUEUE.md` and two untracked files in `docs/sessions/` (the brief and the desk's picture). No code is dirty. No git write was made, no server was started, and no test was run. Brief: `docs/sessions/brief-fable-combined-marks-critique_r1_2026-12-07.md`.

Tags: SOURCED (quoted, with where), MEASURED (my own reading of the font or the code's arithmetic, method given), INFERENCE, JUDGEMENT.

## Recommendation

**Reorder `stack`, smallest sign nearest the head, and draw no combined glyph.** On the stave the reordered stack is the better picture: it keeps the dot and the tenuto centred in a space and puts the second mark one space out, which is what the page notes say Gould asks for, and a combined glyph cannot do both. Keep the four toggles (point 1 holds), and run it as a small lane of its own in `markings.ts`, not inside A8.

One question for Dann is at the end.

## What I measured

**The glyphs.** `FinaleMaestro.json` gives only each glyph's outer box, and `glyphsWithAnchors` has no entry for any `artic*` glyph. So the place of the dot inside a combined glyph is not in the metadata. I rendered each glyph from `FinaleMaestro.otf` with FreeType (Pillow, `~/Downloads/_desk-trocr/venv`) at 2000 px per em, 500 px per stave space, and read the ink bands row by row. The outer boxes I read match the JSON to 0.004 sp, which is the check on the method. In stave spaces, y up from the glyph's near edge:

| Glyph (Above) | Near part | Gap | Far part | Near part's centre against the box's centre, x |
|---|---|---|---|---|
| `articAccentStaccatoAbove` U+E4B0 | dot 0.000 to 0.404 | 0.124 | accent 0.528 to 1.448 | dot 0.108 left |
| `articTenutoStaccatoAbove` U+E4B2 | dot 0.000 to 0.404 | 0.312 | line 0.716 to 0.856, 1.296 wide | dot 0.004 left |
| `articTenutoAccentAbove` U+E4B4 | line 0.000 to 0.140, 1.412 wide | 0.208 | accent 0.348 to 1.268 | line 0.094 left |
| `articMarcatoStaccatoAbove` U+E4AE | one band, 0.000 to 1.334: the dot is inside the wedge | none | | |

The Below glyphs are exact mirrors. The single glyphs: dot 0.416 by 0.404, tenuto 1.144 by 0.140, accent 1.652 by 0.920, marcato 1.132 by 1.294. So the dot and the accent in the combined glyphs are the single glyphs' shapes; the tenuto line is longer in both combined glyphs (1.296 and 1.412 against 1.144).

**The arithmetic.** I replayed `lay` and `stack` (`markings.ts:116-144`) and the placement at `:166-171` in stave spaces, with the notehead box from the JSON (`noteheadBlack`, 0.504 above and 0.528 below its centre), `MARK_HEAD_GAP_SP` 0.3, `MARK_STACK_GAP_SP` 0.25, `SNAP_TOL_SP` 0.05, and `staffLineThickness` 0.091. I ran every head from two ledger steps below the stave to two above, five ways: today's order, the reordered stack, and the combined glyph laid with no snap, with the snap on the whole box, and with a snap on the near part alone (which the code does not have today). This is arithmetic on the code's numbers, not a render. Nothing was drawn.

## 1. The combined glyph against the stave

**MEASURED. Laid as `lay` works today, a combined glyph puts the dot on a stave-line.**

- With `inSpace` false (how `'detached-legato'` is laid today, since `IN_SPACE` at `markings.ts:51` does not hold it): for a stem-down head on a line, the dot's centre lands 0.01 sp from the next line. Head on the middle line: dot 0.80 to 1.21 above the middle line, and the line is at 1.00. Head on the fourth line: dot 1.80 to 2.21, on the top line. For a head in a space the dot centres by luck (0.01 sp off).
- With `inSpace` true: `lay` centres the whole box (`:121`, `centre = bottom - inkH / 2`). The accent-staccato box's centre is 0.724 up and the dot's is 0.202 up, a difference of 0.522 sp. So snapping the box puts the dot's centre 0.02 sp from a line at every pitch. This is the worst of the three.

So the answer to the brief's first question is yes: one box loses the dot's in-space centring, unless `lay` gains a third mode that snaps on the near part's centre. That mode needs each glyph's inner offsets, which are in no metadata file, for each of three fonts (`notation-fonts.ts:36-40`: Bravura, Leland, and Finale Maestro; their combined glyphs have different boxes, for example `articAccentStaccatoAbove` is 1.448 tall in Maestro, 1.68 in Bravura, and 1.376 in Leland). INFERENCE: either a hand-measured table per font, or the combined path runs on Maestro only and the other two fall back to `stack`.

**MEASURED. Even with a near-part snap, the far part is where Finale put it, not where the stave wants it.**

- Tenuto-staccato: the line's centre is 0.584 sp beyond the dot's. With the dot centred in a space, the tenuto line's ink is 0.514 to 0.654 sp beyond the dot's centre and a stave-line's ink is 0.455 to 0.546. They overlap by 0.03 sp: the tenuto line sits fused to the stave-line. Inside the stave that is a stem-down head on the middle line or in the third space (the line at 2.01 to 2.15, the top stave-line's ink at 1.95 to 2.05).
- Accent-staccato and tenuto-accent: the accent crosses the top stave-line for the same two heads (1.83 to 2.75 and 1.78 to 2.70).

SOURCED, the desk's page notes, `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md:22-23`, items 13 and 14 (pp. 119 and 120), the desk's paraphrase and not the extraction: "tenuto lines and staccato dots centred in a space", "A stave-line never obscures a mark", "A second mark takes the next stave-space out; never two marks in one space."

Interpretation: a combined glyph's fixed gap (0.124, 0.208, or 0.312 sp) is Finale's spacing for marks clear of the stave. On the stave, item 14 asks for a whole space between the two marks' centres, and the glyph cannot give it.

**MEASURED. The reordered stack does give it.** Staccato then tenuto, both in `IN_SPACE`: the dot centres in the first clear space and the line centres in the next one out, at every pitch I ran, with no stave-line through either. That is items 13 and 14 as the notes word them.

**MEASURED. The accent crossing a stave-line is the same either way, and is there today.** The reordered stack crosses the top line for the same two heads as the combined glyph (accent 1.95 to 2.87). Today's order crosses a line for three heads (middle line, third space, fourth line). Accent is not in `IN_SPACE`, so no path snaps it. Item 14 says accents "are usually best outside the stave". That is a separate question from this one, and neither option answers it.

**INFERENCE, a standing defect this turned up.** A printed tenuto-staccato (`'detached-legato'`, `PAIRS` at `markings.ts:59`) is already the combined glyph laid with no snap. By the arithmetic above, on a stem-down head on the middle line or the fourth line its dot is on a stave-line, and on a head in the third space its tenuto line is on the top line. I did not render it. A row for the desk.

## 2. What reads one `<text data-marking="kind">` per mark

Nothing downstream needs the kind to do geometry. What a combined glyph breaks is the per-kind handle.

| Reader | Where | Effect of one element for two kinds |
|---|---|---|
| Slur clearance | `ties-and-slurs.ts:350`, `marks.top.get(id)` and `marks.bottom.get(id)`; filled by `record`, `markings.ts:146-154` | None. It reads the outermost ink per event. |
| A8's clearing check | brief r3 line 243, the slur against a "marking" box in the live DOM | None. One box in place of two. |
| The Loupe's crop | `loupe-ink.ts:142`, `el.hasAttribute('data-marking')` | None. It reads the span, not the kind. The accent-staccato glyph is as wide as the accent. |
| `e2e/loupe-mark-on-first-entry.test.ts:63` | `[data-marking="fermata"]` | None. |
| `n188-markings.test.ts:188-189`, `:287-291`, `:346`, `:400-407` | counts and y by kind | None today. MEASURED: I parsed every `.musicxml` under `packages/score-parser/src/fixtures` and `apps/web`; no note in any of them carries two articulations. A new test of a pair would have to choose a handle. |
| `melody/singer-marks.test.ts:131` | counts `data-marking="${kind}"` for "drawn" | None today (no test puts her mark on a note with a drawn printed one). The lane's own definition of "drawn" stops working for a pair: her staccato beside a printed accent would count zero staccati. A second attribute, or a kind list, would be needed. |
| `smufl-metadata.ts:138-153`, `REQUIRED_GLYPHS` | the metric cache | Six names to add. All three fonts carry the boxes. |
| Gould p. 122, item 17 | not built | INFERENCE. "Accents at the beginning and end of a slur usually go outside it", while item 16 keeps tenuto and staccato inside. If a later lane wants the slur to pass between a staccato and an accent, one glyph makes that impossible. Two glyphs keep it open. A8 r3 does not ask for it. |
| The owed rule on compounds | as-built review, finding 5 | A combined path meets it head on: her Staccato and Tenuto both pressed would draw the glyph that `'detached-legato'` draws, while the cells still test `'staccato'` and `'tenuto'` exactly (`singer-marks.ts:45-47`). The reorder leaves that rule as it stands. |

## 3. Does a reordered `stack` alone give the same picture?

**Plainly: yes for three of the four pairs, to within about 1.5 px at the default 12 px stave space, and it is the better picture on the stave.** MEASURED differences between the reordered stack and Finale's glyph:

- **Staccato and accent.** Same two shapes. The stack's gap is 0.25 sp, Finale's is 0.124: the accent stands 0.126 sp (1.5 px) further out. The stack centres both marks on the head; the glyph, centred by its box as `lay` does (`:129`), puts the dot 0.108 sp (1.3 px) left of the head's centre. SOURCED, page notes item 12 (p. 118): "Articulation is centred in line with the notehead". The stack is the one that does that.
- **Tenuto and accent.** Gap 0.25 against 0.208. The glyph's line is 1.412 wide against the single tenuto's 1.144, and 0.094 sp left.
- **Staccato and tenuto.** Different on purpose: a whole space between centres (item 14) against Finale's 0.584.
- **Staccato and marcato.** Not the same. Finale nests the dot inside the wedge (1.336 tall); a stack is 1.948 tall. This pair needs a printed marcato and her staccato on one note, and marcato is not a control. JUDGEMENT: leave it stacked until a real score shows it.

The risk: the reorder is a sort of `beside` at `markings.ts:166` by a fixed rank (dot and wedge, tenuto, stress and unstress, accent, marcato). It adds no glyph, no table, no `data-marking` change, and no font work. It also reorders marks the file printed, which is right: a file's order of `<articulations>` children is not an engraving instruction. If Dann wants Finale's tighter look for the accent pair, the gap is one constant, and `MARK_STACK_GAP_SP` is already tagged JUDGEMENT.

SOURCED for the order, page notes item 16 (p. 121): "The smallest signs go closest to the notehead." Neither extraction states it. I checked line 1 of both files in `~/Downloads`: "(v6)" and "(v7)". Neither holds a rule on two marks on one note; rule 74 is the same words in both. `AGENTS.md` names v6 as binding and `markings.ts:21` cites v7. The order therefore rests on the desk's page notes, which is a paraphrase of Dann's scan and not a numbered rule.

## 4. Does point 1 hold?

Yes. JUDGEMENT, with these grounds:

- The record is per kind (`NoteMarks`, `singer-marks.ts:34`; `withMarks`, `:69-96`), and so are `drawsOnEvent`, the prune, and the undo labels. A combined cell is a second way to write the same two keys.
- Staccato with tenuto is already two presses. The other three pairs each hold accent or marcato, which Dann ruled out on 2026-09-17 by the test in the brief. A combined cell would bring them back by the side door.
- The row already wraps to three lines on a phone (as-built review, finding 11).

Finale's combined expressions are a palette for placing marks. The singer's task in Corrections is to say what a note carries, one fact at a time. I would not argue for combined cells.

## 5. A8 or its own lane?

Its own lane. JUDGEMENT, with these grounds:

- A8 is the slur's shape in `ties-and-slurs.ts`; this is the order of marks in `markings.ts`. They share one seam, `marks.top` and `marks.bottom`.
- MEASURED: no fixture note carries two marks, so the reorder moves none of A8's recorded slur measurements, in either order of landing. They do not need each other.
- A8 is at r3 with two reviews behind it. Adding a mark rule makes its report answer two questions.
- The lane is small: the sort, a test that pins dot nearest the head for each pair in both directions and both marks centred in a space for staccato with tenuto, and one picture each on a line and in a space.

If Dann would sooner have one lane fewer, it can ride A8 as a separately reported step. I would not put a combined-glyph path in A8 under any reading.

## On Dann's idea itself

"They already exist in the Maestro font so it should be easy" is half right. Drawing the glyph is easy. Placing it is not: the font's metadata says how big the glyph is and not where its dot is, and the dot is the part the stave has a rule about. The idea is sound for marks clear of the stave, where Finale's spacing is all there is to honour, and the stack gets within 1.5 px of it there. On the stave, which is where a voice part's notes mostly are, the stack follows Gould and the glyph follows Finale.

## What I could not establish

- **Any render.** Every position above is arithmetic on `lay` with the JSON's boxes and my FreeType reading of the outlines. I drew nothing in the app.
- **Positions above the stave for stem-up notes** depend on the stem tip, which I took as 3.5 sp. I draw no conclusion from those rows.
- **Gould's own words.** Items 12 to 17 are the desk's paraphrase of pp. 118 to 122. I did not read the scan.
- **Bravura's and Leland's inner offsets.** I read their outer boxes only.
- **The standing `'detached-legato'` defect** in section 1: inferred, not rendered.

## Question for Dann

When a singer adds Staccato to a note that prints an accent, is the accent's distance from the dot yours to set by eye (a constant, today 0.25 of a stave space, Finale's is about half that), or should it match Finale's glyph?
