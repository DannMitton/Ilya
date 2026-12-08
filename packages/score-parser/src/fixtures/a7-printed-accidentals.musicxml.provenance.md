# Provenance: a7-printed-accidentals.musicxml

Written 2026-12-07 by cloud lane 111 (brief `brief-code-accidentals-as-printed_r3_2026-12-07.md`, done-when 2).

**What it is.** A hand-written MusicXML (the file says so on line 2: "Written by hand for the tests; not a score"): one voice part, 4 bars of 4/4 in C major, no lyrics. It holds the printed cases A7 draws: a redundant sign, a parenthesized sign, a cautionary sign printed bare in the bar after an alteration, a redundant double flat, an unknown value (`natural-sharp`), a `print-object="no"` sign, and a bare natural beside `<accidental>natural</accidental>` on the same unaltered pitch.

**Where it came from.** Written by hand. No converter, no source.

**Its readers.** `packages/score-parser/src/printed-accidentals.test.ts`, `apps/web/src/lib/score/accidental-brackets.test.ts`, and `apps/web/e2e/correction-parens.test.ts`.

**What it is NOT checked against.** Any source or truth: none exists. No tracked song prints a redundant or parenthesized sign on its sung line (brief, "What could not be established").
