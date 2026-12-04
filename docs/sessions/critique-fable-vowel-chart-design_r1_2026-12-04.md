# Critique: the desk's vowel-chart proposal (Fable, r1, 2026-12-04)

Filed by the desk 2026-12-04 as returned by Fable (subagent), on the desk's 18:5x proposal and Dann's 18:54, 18:57, and 18:59 messages (`../memory/INBOX.md`). Read on `Shane` at `f316a7d0`. Its scratch script (`rms.py`) was in the session scratchpad and does not survive; the figures below are as Fable reported them. Not re-run by the desk.

## Verdict

Points 2 and 3 are sound with amendments. Point 1 (routing to the nearest staff) does not survive the soprano and tenor tests and should not ship as routing. Point 4 rests on a premise the only fry data in hand contradicts. Dann's 18:57 principle is breached in more places than the four ratios. Answer to "Can we?": bass against soprano, yes; neighbouring staves, no. And Ilya does not need to: it already holds a continuous measure (the tract scale) that needs no archetype.

## 1. Nearest staff

**Fry data.** SOURCED `i18n.ts:1327`: "First sing it as you usually do, to set the shape of your vocal tract. Then stop, keep that shape, and begin again in vocal fry. Ilya measures only the fry." `types.ts:39-44`: values are "fry-derived vocal-tract RESONANCE estimates". The default picker reads "from the take alone" (`analyze.ts:9-11`).

**Re-run, COMPUTED** from the memo's six core readings (273, 365, 531, 586, 425, 289 Hz; fR2 1658, 1622, 1352, 999, 744, 702):
- Both resonances: bass 1.58, baritone 2.86, tenor-mezzo 4.08, soprano 4.81. Reproduced. But the fR2 half is circular: the bass fR2 template is his own Table 5.3 (`stand-ins.ts:46`).
- fR1 only (what the proposal specifies): 1.80, 3.32, 4.57, 5.32. Leave-one-out holds.
- Staff spacing (mean semitones): bass to baritone 1.42, baritone to tenor-mezzo 1.33, tenor-mezzo to soprano 0.75. Soprano and tenor-mezzo differ on [i], [o], [u] only.

**Synthetic voices, COMPUTED** (staff centres, 1.5 semitone scatter per vowel, six vowels, leave-one-out guard, "between" when the top two RMS differ by under 0.5, Fable's proposed margin; 20,000 simulated voices per case, seeded):

| True staff | Named right | Between | Unstable | Named wrong |
|---|---|---|---|---|
| Soprano | 37% | 59% | 2% | 1.7% |
| Tenor-mezzo | 20% | 74% | 3% | 3.7% |
| Baritone | 35% | 58% | 5% | 2.5% |
| Bass | 67% | 28% | 4% | 1.1% |

- Two drawn examples: a soprano (372, 596, 593, 660, 526, 408) scored soprano 0.73, tenor-mezzo 0.92, fails leave-one-out. A tenor (374, 592, 661, 693, 557, 387) scored soprano 0.88, tenor-mezzo 1.02, fails leave-one-out.
- The guards work (few confident errors). But the honest output for a non-bass is "between" most of the time. The method is only decisive for the bass, the outlier.

**The fatal case, COMPUTED.** Dann's 2026 readings sit a mean 1.44 semitones below the bass centres. His 2018 Table 5.3 values sit 0.23 above. One voice, two occasions, 1.67 apart: more than any gap between staves. Give simulated voices that 1.44 offset and a baritone is confidently named bass 38% of the time, a soprano confidently mis-named 16% and named right 2%. Whether fry in this app reads low against Bozeman's charts for every voice is NOT ESTABLISHED; one voice says it can. The guards cannot see a uniform offset.

**[i] spread.** 12 × log2(1990/1658) = 3.16 semitones, COMPUTED. As a repeat spread, NOT ESTABLISHED: 1990 was taken 2026-11-13 (`OPEN.md:3817`) with the old picker, which chased the asked vowel's expected peak; the path picker became default 2026-11-17 (`bdb9b00f`). Two instruments, not two takes. Fable withdraws its earlier use of it.

## 2. Layered disclosure

Dann is right: the sourcing serves the scholar. JUDGEMENT. But the singer needs one fact to read the chart: what an area means. Layering is correct. The link is for Bozeman and Howell; write it for them.

- EN: "Each coloured area shows where Ilya expects that vowel in your voice, judging from the other vowels you have recorded."
- FR (draft, his to rule): « Chaque zone colorée montre où Ilya attend cette voyelle dans votre voix, d'après les autres voyelles que vous avez captées. »

No staff name in the line. That removes the bass problem from it entirely.

## 3. Ovals

Keep them. JUDGEMENT. Two cautions:
- Vennard's book is not in the library (`method-phrase-length_r1_2026-09-22.md:19`), so "after Vennard" cannot be verified from the repo. Dann himself noted "Vennard's ovoids are long and narrow while ours are quite plump" (`dann-rulings-verbatim_2026-11-12.md:32`).
- From memory, UNVERIFIED: Vennard's loops follow Peterson and Barney, elongated along the diagonal because both resonances rise together as the tract shortens. If so, the form that teaches most is that tilt: the long axis shows "this vowel in larger and smaller instruments". Ilya's upright ovals teach nothing about that. Worth checking against his copy before deciding.

## 4. Ten vowels

**The premise fails on the data.** COMPUTED, convex hull of Table 5.3 (all twenty values at `extract.ts:6-9`), log axes: the perimeter is [u], [i], [ɪ], [ɛ], [a], [o]. [e] and [ɑ] are inside. So bright [a] is on the perimeter (it is the most open vowel, 711 Hz against [ɑ] 617), and [ɪ] is too. One informant; but it is the only fry set there is.

**"Between" holds on fR2 only.** COMPUTED from the same table: [ɨ] fR1 is 5.4 semitones above [i] and 2.7 above [u]; [a] is above both [ɑ] and [ɛ]. Only [ʌ] and (within 0.5) [ɪ] sit between their neighbours on fR1.

**Sources.**
- SOURCED `research-vowel-synthesis-methods_r1_2026-11-20.md` §0.2: [ɨ] lies between [i] and [u] on F2 in all nine speakers of Padgett and Tabain, but the fraction ranges 0.13 to 0.54; Mitton's is 0.67. §0.1: its F1 step from [i] is "not stable from person to person".
- Grayson gives articulation, not acoustics: [ɨ] "velarized version of the /i/-phoneme" (pp. 93-94, `citations.csv:81`); fronted [a] interpalatally (pp. 104-105, `citations.csv:12`). His pages for [ɪ] and [ʌ]: NOT FOUND in docs.
- Bozeman on these four: NOT FOUND.

**This is already ruled.** `OPEN.md:4425-4435` and Dann 2026-11-21 09:32: [ʌ] and [ɪ] filled because her own vowels bound them; [a] asked for, never filled ("Every singer can sing a bright-a"); [ɨ] assisted, less confident. The proposal re-derives that and loses the [a] ruling.

**Recommendation, JUDGEMENT:** [ʌ] and [ɪ]: relational areas from her own neighbours, wider. [ɨ]: a tall area, fR2 between her [i] and [u], fR1 from her [i] up to about 1.37 times it, said to be a range. [a]: no area until sung; then it is a perimeter dot. Before the neighbours are sung: no area, a dot only.

## 5. What would embarrass him: the bass audit

Miller 2008 "basses are outliers": NOT FOUND. The repo cites two Millers for 2008 (Richard, `OPEN.md:512`; Donald, `ENVIRONMENT.md:4738`), neither for that claim. He should name which, with a page.

Where bass or his own data stands in for other voices:
1. `derivations.ts:21-24`, `:31-34`: all four interior vowels, both resonances.
2. `divergence.ts:22`: 1.365 and 0.67 again.
3. `stand-ins.ts:46`, `:109-111`: every voice type's fR2 template is his bass fR2 times a scale measured against the bass staff. Every soprano zone's horizontal position is his.
4. `stand-ins.ts:119-126`: the tract scale compares her fR2 to that same pattern, so half its terms are bass-shaped.
5. `plausibility.ts:113-120`: the 3 semitone floor, set from his own 255 Hz [u], applied to every type.
6. `closed-phase.ts:7-9`: tuned on bass [i] and [u]. Treble validation NOT ESTABLISHED.
7. `extract.ts:6`: his table as priors; now behind `?measure=shipped` only.
8. No bass fallback found: unknown types go to `union` or `middle` (`plausibility.ts:142`, `stand-ins.ts:59`).
9. Nearest-staff routing itself: validated on him, decisive only for basses.

Also: do not tell Bozeman his fR1 staves yield a tract-length ratio, or that fry dots are comparable to his bands, without asking him. Both are NOT ESTABLISHED.

## Recommended design, plainly

1. Under five stable core vowels and no declared type: dots only, no areas.
2. From five: place each vowel's area from her other recorded vowels, using first resonances only and Bozeman's proportions scaled to her. No staff is chosen, no bass data enters, and a reading never vouches for itself.
3. Staff proximity, if shown at all, is a sentence behind the link, defaulting to "between".
4. Interior vowels as in point 4.
5. Before any singer sees it: real soprano and tenor fry sets through items 2 and 4. Synthetic voices only test arithmetic.

## Not established

- Whether fry reads systematically below Bozeman's charts; whether his bands are sung values.
- Any treble or tenor fry data. None exists in the repo.
- Vennard's actual figure; Grayson on [ɪ] and [ʌ]; Bozeman on the four interior vowels.
- Real per-vowel scatter (assumed 1.5 semitones) and the picker behind the memo's 1658 Hz.
- Item 2 of the recommended design is untested; Fable did not simulate it.

---

# Addendum: Mitton (2020), p. 134, and what a fixed area can claim for a treble voice (Fable, 2026-12-04)

Returned after Dann's 18:57 and 18:59 messages reached Fable. Nothing above is withdrawn. Fable saw p. 134 only as the desk's paraphrase.

## (a) Is p. 134 evidence against using Mitton's ratios and templates for trebles?

It is evidence of scope, and that is enough. INFERENCE. Table 5.3 was gathered from one bass, for a study whose author says its conclusions hold for the low male voice (`INBOX.md`, 2026-12-04 18:59; and his earlier objection at `INBOX.md:951`). Section 5's list stands, with p. 134 as the citation. Wording: "Mitton's proportions are wrong for trebles" is NOT ESTABLISHED; "Mitton's proportions are untested outside one bass, and the study is scoped to the low male voice" is SOURCED and is the sentence to use.

## (b) Does a treble's calibration reading depend on the pitch it was taken at?

How Ilya takes a reading:
- SOURCED `i18n.ts:1327`: sing the vowel as usual, keep the shape, then fry; "Ilya measures only the fry."
- SOURCED `count-in.ts:2-7`: Breathe 2 s, Sing 4 s, Shape 2 s, then fry; "nothing is captured until the fry step."
- SOURCED `i18n.ts:1294`: "Ilya reads its resonances rather than your sung pitch, so comfort matters more than pitch here." No pitch is prescribed.
- SOURCED `detector.ts:4-5`: fry pulses in a "20-80 Hz pulse band".
- Whether the sung pitch is stored with the take: NOT ESTABLISHED; nothing found that asks for or stores it.

The measurement does not depend on pitch (INFERENCE: fry harmonics every 20 to 80 Hz, far below any fR1). The shape being measured can, and for trebles will (INFERENCE from general singing acoustics, not a repo file): a soprano who sings [i] or [u] above its first resonance opens the vowel; if she keeps that shape into fry, Ilya reads the opened vowel. Bozeman's soprano [i] band is E4 to A4 and [u] F4 to B4 (`plausibility.ts:51`, `:56`). For the low male voice this barely arises (p. 134: only [i] at or through D4), so Dann's own takes could never expose it. **Bass-audit item 10: the capture ritual itself.**

What this changes:
1. A fixed area can honestly claim only where the vowel sits when sung low enough that no tuning is needed.
2. A reading outside its area may be a correct vowel sung high; for close vowels in treble voices an "outside" note should not fire unless the sung pitch is known to be below the area.
3. Nearest-staff matching worsens: the close vowels [i e o u] decide it and are the ones a treble tunes.
4. The per-voice placement recommended above needs the same control.

Recommended, JUDGEMENT:
- Ask every singer to sing the vowel at a comfortable low or middle pitch before the fry, and say why in one clause.
- Record the sung pitch with each take.
- Ask Bozeman and Howell directly: are the staff bands untuned vowel values, and at what pitch should a treble set her vowel before fry?
- The drafted plain line stays true only with the pitch instruction in place; otherwise add "when sung in the lower part of your range" or draw no close-vowel areas for treble voices.

Not established: the text of p. 134 beyond the paraphrase; whether a held shape survives the two silent seconds and the change to fry; how far real sopranos open [i] and [u] at pitches they choose unprompted (no treble fry data in the repo).
