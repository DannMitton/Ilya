# Measurements and rulings that the score code rests on

The comment beside the code gives the reason for a rule. This page keeps the figures and the rulings behind it in one place, so that a person who changes the rule knows what to measure again. If you measure again, change both.

## Diction marks (`packages/score-parser/src/diction-marks.ts`)

- Dann, 2026-07-30: "# means a break in phonation, a lift or an interruption as opposed to continuous phonation. Its function is to signal the stopping of assimilative processes. But alone, # has no phonetic/phonemic value."
- Dann, the same day: "# should never take a syllable slot. You could ignore it or concatenate it with the prior phoneme, whichever makes things easier."
- Measured 2026-07-30 on the six songs of *Sunless*: the mark appears 16 times. Against Mitton's 2019 dataset, the error per vowel falls from 264.51 quavers (18.46 per cent of sung time) to 116.77 (8.15 per cent). Without `vowelResolverAbstentions` it is 9.75 per cent.

## Tempo (`tempo-seam.ts`)

- Dann, 2026-07-17: "The tempo inference tier is not authoritative. It gives a less-intuitive singer a credible, honest place to start, always overridable."
- Dann, 2026-10-08, on a score with no tempo at all: "Failing all three, it returns something, and this something can be edited easily by the user."
- After Jeanne Lamon, as Dann received it (2026-10-14): the felt beat is where a dancing body lands. The band of 60 to 72 beats a minute is a judgement under that principle, not a source.
- Measured 2026-07-31: a ramp (rit., accel.) over a whole piece at 25 per cent either way moves the total by 10.7 per cent. A tempo read from a word already declares a band of 70 per cent, so the ramp is mentioned only where the tempo has no band.

## The octave a line is read in (`vocal-octave.ts`)

- Measured 2026-09-23: a MusicXML pitch under an octave clef is already the sounding pitch. *Sunless* 2 stores A2 to E♭4, the span in Mitton 2020, p. 92.
- Dann, 2026-10-08, ruled that the reading goes both ways, by one octave at most, and that a line that fits as written is never moved: "I think we should let it benefit high voices browsing low anthologies."
- Not established: which octave an MNX file written by hand means under an octave clef. No such file has been seen.

## A first bar that is a pickup (`pickup.ts`)

- Walk finding, ruled by Dann 2026-09-24: *Sunless* 2 printed 2/4 over its two-beat pickup, and 4/4 at bar 2. The dissertation prints 4/4 once, over the incomplete bar.
- That a first bar shorter than bar 2's metre is a pickup under it is a default, not a ruling.

## How long a note sounds (`phonation.ts`)

- Measured 2026-07-30 on *Sunless*, converted by `musx2mxl`: reading the note's shape closes 197 of 207 bars, and reading `<duration>` closes 183. Two bars close under neither.

## Tessitura (`tessitura.ts`)

- *Sunless* 4 gives E3 to C4: Mitton 2020, p. 99, and the workbook's rows 52 to 71.

## Spelling a transposed note (`transposition.ts`)

- The rule for which notes are plain in a key agreed with the engraving on 97.6 per cent of the notes measured, against 96.2 per cent for a rule that also called the chromatic inflection plain. `PLAIN_INTERVAL` says what separates them.
