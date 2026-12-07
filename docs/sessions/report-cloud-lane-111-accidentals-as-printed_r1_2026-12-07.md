# Report: cloud lane 111, MELODY draws the accidentals a MusicXML score prints, and Corrections can bracket one (A7, N.190 parts 1 and 2)

Lane 111, 2026-12-07. Brief: `brief-code-accidentals-as-printed_r3_2026-12-07.md` (r3). Branch `cloud-lane-111`, cut from `Shane` at `a6ae4644` (N.274).

## Step 1: the base, measured first

Read on `a6ae4644`, clean tree. The voice part P1 of `sunless-01-engraved.musicxml`, every note that prints a sign or draws one. "Printed" is read from the XML; "drawn" from the renderer's own glyphs (`data-of-event`), through `paginateScore` (unit run, Finale Maestro metrics, 624 px content width) and through `renderSystemSlice(m, m)`, the Loupe's call. The live page agrees (below).

| Bar | Note (id) | Printed | Drawn on the page | Drawn in the Loupe bar | Rule decides |
|---|---|---|---|---|---|
| 2 | Bb3 (`m1-3-4`) | flat | flat | flat | required |
| 2 | F3 (`m1-1-1`) | natural | natural | natural | required |
| 3 | B3 (`m2-0-1`) | none | (natural) | (natural) | courtesy |
| 4 | Bb3 (`m3-0-1`) | flat | flat | flat | required |
| 5 | F3 (`m4-3-4`) | natural | natural | natural | required |
| 6 | F#3 (`m5-1-4`) | none | (sharp) | (sharp) | courtesy |
| 6 | Ab3 (`m5-9-8`) | flat | flat | flat | required |
| 7 | Bb3 (`m6-3-4`) | flat | flat | flat | required |
| 10 | Bb3 (`m9-0-1`) | flat | flat | flat | required |
| 10 | F3 (`m9-1-2`) | natural | natural | natural | required |
| 11 | C4 (`m10-0-1`) | natural | natural | natural | required |
| 11 | Bb3 (`m10-1-4`) | flat | flat | flat | required |
| 11 | Ab3 (`m10-3-4`) | flat | flat | flat | required |
| 12 | Bb3 (`m11-3-4`) | flat | flat | flat | required |
| 13 | Bb3 (`m12-3-4`) | flat | flat | flat | required |
| 14 | Bb3 (`m13-0-1`) | flat | flat | flat | required |
| 15 | Bb3 (`m14-0-1`) | flat | flat | flat | required |
| 16 | F3 (`m15-3-8`) | natural | natural | natural | required |

Alike: 16. Printed and not drawn: 0. Drawn and not printed: 2.

The live app agrees, read in Chromium from the page's own glyphs at 1440 by 900 and at 390 by 844: 18 notes draw a sign on MELODY, two of them parenthesized (`m2-0-1`, bar 3, natural; `m5-1-4`, bar 6, sharp), and the Loupe opened on each draws the same courtesy (twice in the DOM, once per copy the Loupe holds). Expected from Fable's walk: 16, 0, 2. **Measured: 16, 0, 2.** No difference.

Grace notes: 0 printed signs on grace notes in either Sunless file (`sunless-01-engraved`, `sunless-01-finale-lone-v`), and 0 grace notes. `tchaikovsky-op38-3-voice.musicxml` prints 0 signs on its voice part and draws 6 required signs and no courtesy at the base.

(The coordinator's rule 2 made the brief the lane's first commit; this table is the second.)
