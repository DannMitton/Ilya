# Memo: what Ilya hears in the seven core vowels

Revision 1, 2026-12-25, by a cloud lane. Code: `apps/web/src/lib/voice/engine/type-guess.ts` and `apps/web/src/lib/voice/range-check.ts`.

## What Dann asked for (2026-12-25, UTC)

- 03:25: with no type named, "Ilya makes an informed (reasonable?) guess from your phonation samples" that "will usually correspond with a traditional voice type", with no label until the singer chooses one. Also a response for a singer whose resonances clearly indicate another type.
- 03:34, "I like it", to: "Ilya says what it hears. The singer chooses what to call it." (Claude's sentence.)
- 03:35: "it's reasonable for Ilya to use the ovoid configuration for a voice type that it determines is close enough to the actual sample values even if not all of them match", and Ilya offers it "or for the user to continue as laballess".

## The rule

1. It needs all seven core vowels. Below seven it says nothing.
2. It compares the first resonances of [i e ɛ ɑ o u] with the centres of Bozeman's four sets, in semitones. The closest set is the one at the smallest root mean square distance. [a] has no Bozeman band.
3. A second set within 0.25 semitones of a tie is named too. Beyond 5 semitones from every set, Ilya says nothing.
4. With no type chosen, the chart draws the closest set's ovals. It is one real set, never an average (Dann, 2026-11-19).
5. With a type chosen, Ilya speaks only if at least one set lies between hers and the closest one, the margin is 0.75 semitones or more, and both still hold with any one vowel left out.
6. Ilya never offers a type that the typed range reaches past, by the range note's own limits.
7. The range note (approved 2026-09-30) stays out while the resonances raise a question about her type, asked or answered.

## What was measured

Distances between the centres of the sets, in semitones: soprano to mezzo-soprano and tenor 0.75; mezzo-soprano and tenor to baritone 1.33; baritone to bass 1.42. Mezzo-soprano and tenor share one set, so vowels cannot tell them apart.

**Real voices: one singer.** Mitton 2020, Table 5.3, and Dann's profile of 2026-12-17 both come out bass (distance 1.51 and 2.04; baritone 2.28 and 2.79). Between the two, single vowels moved by as much as 3.4 semitones (standard deviation 2.27) and the whole voice by 0.28.

**Simulated voices.** Singers were drawn round each set's centre with the spread between speakers (0.74 semitones) and the scatter of vowels measured in Hillenbrand et al. 1995 (45 men, 48 women, spoken American English).

| Measure of "closest" | Right set |
|---|---|
| Root mean square distance | 77.5% |
| Mean absolute distance | 77% |
| Mean shift | 67% |
| Median shift | 65% |

With the full rule, the types named include the true one 89% of the time for sopranos, 82% for mezzo-sopranos and tenors, 86% for baritones, and 94% for basses. The mismatch note reaches a correctly chosen type 0.1% of the time or less, and catches 49% to 95% of far mismatches.

**If vocal fry raises every resonance by one semitone,** those figures fall to 57% for mezzo-sopranos and tenors, 55% for baritones, and 62% for basses, and the note wrongly reaches up to 4.7% of correct choices. Swerdlin, Smith, and Wolfe (2010, JASA 127(4), 2590-2598) measured creak raising the first resonance by 45 ± 50 Hz.

## Limits

- NOT ESTABLISHED on real singers of any type but bass. No published set of sung first resonances by voice type was found.
- The simulation assumes that Bozeman's centres are the true middle of each type, so its figures are optimistic.
- Johnson and Kempster (JOV 25(5), 538-543) call range and timbre "the primary determinants" of type. In their nine men the centre of the singing range separated bass, baritone, and tenor with no overlap. Using the typed range to narrow the guess is a possible next step.

## The range note's limits

Boldrey 1994, p. 11, extended general ranges, from `draft-voice-type-slice-b-copy_r1_2026-09-30.md` (the desk read them from Dann's photos; this lane did not see the page), widened by 3 semitones below and 2 above. The approved copy is unchanged except « étendue » for « ambitus » (Dann's ruling, 2026-12-16).

## DESK DEFAULTS

- The four thresholds; a countertenor is never told that the resonances differ.
- "Keep", "Carry on without a type", and "That's right" are stored with the voice, so each note is answered once. A changed closest type, or a changed range note, asks again.
- A legend line says that the ovals come from the closest type until she chooses. It names no type.

## Rulings this changes

- Lane 106, 2026-12-04 (Claude's default): no ovals when no type is named. Still true below seven vowels.
- 2026-12-16: the closer-staff offer, recorded as dropped without Dann's words. Reopened by him.
- "Ilya does not claim to name the type" (2026-11-19): Ilya now offers one and still never sets one.

The simulation is `voice-type-guess-sim_2026-12-25.txt` beside this memo.
