# Brief for Fable: critique of drawing Finale Maestro's combined marks (r1, 2026-12-07)

Written by the desk (Opus 5.5). Read-only task. Do not write to the repository except your review file.

## Context

Tree: `Shane` at `f507439f`, working tree dirty only in `docs/memory/QUEUE.md` and one untracked picture.

Lane 108 added four singer's marks to Corrections (Staccato, Tenuto, Fermata, Breath). These are the four Dann ruled in on 2026-09-17, on the test that each changes how long the voice sounds. Accent and marcato were left out. Your own as-built read (`docs/sessions/review-fable-lane108-as-built_r1_2026-12-07.md`, finding 9) found that when a note carries a printed accent and her staccato, the accent is drawn nearest the head and the staccato outside it. The order comes from list order in `stack` (`packages/score-parser/src/markings.ts:133-144`, called at `:166-171`).

Evidence the desk gave Dann:
- Gould v7 extraction (`~/Downloads/gould-vocal-engraving-rules_v7_2026-08-05.md`; AGENTS.md still names v6) has no rule on the order of two marks on one note. Rule 74 covers placement above the stave.
- The desk's page notes, `docs/sessions/gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md` items 13, 14, and 16: tenuto lines and staccato dots are centred in a space; a second mark takes the next stave-space out; "The smallest signs go closest to the notehead."
- Finale Maestro (`apps/web/static/fonts/finale-maestro/FinaleMaestro.otf` and `.json`) has single glyphs `articAccentStaccatoAbove/Below`, `articMarcatoStaccatoAbove/Below`, `articTenutoStaccatoAbove/Below`, and `articTenutoAccentAbove/Below`. The desk rendered the three Above glyphs (`docs/sessions/finale-maestro-combined-marks-above_2026-12-07.png`): the dot is at the bottom, nearest the note.

Dann asked whether to align Corrections' controls to Finale's combined expressions, "They already exist in the Maestro font so it should be easy? Critique?"

The desk's critique to him:
1. **Controls stay as four single toggles.** Combined cells would bring accent back in through pairs, double a row that already wraps to three lines on a phone, and make "drop just the dot" a swap rather than a toggle.
2. **The drawing uses the combined glyph** when a note carries exactly one of those pairs (printed or hers), so Finale's own spacing and order apply. Any other pairing falls back to `stack`, reordered smallest sign nearest the head.
3. It goes inside the A8 slur lane (brief `docs/sessions/brief-code-a8-slur-shape_r3_2026-12-07.md`).

Dann's instruction now: "Consult Fable first."

## Your task

Critique the desk's three points and Dann's idea. Read the code, do not trust this brief. In particular:

- **The combined glyph against the stave.** `lay` snaps `IN_SPACE` marks so a staccato or tenuto centres in a space (`markings.ts` around `:115-126`). A combined glyph is one box. Does drawing it lose the dot's in-space centring on the stave, or put the accent on a line (Gould p. 120, item 14 in the page notes)? Measure with the JSON's bounding boxes and the stave-space arithmetic in `lay`; say what you measured.
- **Everything downstream that reads one `<text data-marking="kind">` per mark**: tests, the Loupe's crop (`loupe-ink.ts`), slur clearance (`out.top`/`out.bottom`), A8's mark-to-slur clearing, the engraving tests. List what would break or need a second path.
- **Whether a reordered `stack` alone (no combined glyphs) gives the same picture** with less risk. If so, say so plainly.
- **Whether point 1 holds.** If you think combined controls are right, argue it.
- **Whether this belongs in A8 or a lane of its own.**

Tag each claim SOURCED (quote and page or rule), INFERENCE, or JUDGEMENT. End with a recommendation in two or three sentences that Dann can rule on, and one question for him if one is needed.

Write the review to `docs/sessions/review-fable-combined-marks-critique_r1_2026-12-07.md`. Canadian spelling, Oxford comma, no em dashes.
