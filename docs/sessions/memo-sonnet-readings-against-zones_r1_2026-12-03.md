# Memo: Dann's ten readings against the ten zones, r1, 2026-12-03

Scope: arithmetic only, run through the project's own code. No source file in the clone or in the user's tree was changed. The bridge shell was used read only (git state and md5s), and this memo is its one write.

## Headline

Of the eight sung readings, none trip. Eight are inside on both axes, none are outside on fR1, none outside on fR2, none outside on both. This holds under the box test (the window and the half span as numbers) and under the ellipse test (the shape the chart draws). Two placeholder dots (ɪ and ɨ) sit outside their own zones on fR1, but a placeholder is not a reading.

## Setup and provenance

- Clone: `git clone --branch Shane --single-branch https://github.com/DannMitton/Ilya.git` over HTTPS in a cloud container. It worked. HEAD is `26e1d367752e4f46ce0b723cfcd231099444185b` ("N.261: lanes 99 and 100 merged ...").
- Install: `pnpm install --frozen-lockfile` worked with no flag needed, exit 0, pnpm v10.28.0, node v22.23.5. pnpm printed one warning: build scripts of protobufjs@7.6.6 were ignored. Nothing here needs it.
- Runner: the clone's own `vite-node@3.2.4` (from `node_modules/.pnpm`), because no `vite-node` binary is linked at the root. The script is `/home/claude/work/scratch/measure.ts`, outside the clone, and takes the clone path as its argument. It imports `zones.ts` and `sung.ts` from the clone. It reimplements no zone maths, except the ellipse containment test, which restates the drawing's own formula (see below) because the project has no containment function for it.
- Match check against the user's machine (`$HOME/mnt/ilya-rewrite`, read only): branch Shane, HEAD `26e1d367`, and identical md5 on `zones.ts` (2275acdf...), `plausibility.ts` (29aa2c59...), `resolve-values.ts` (5a52c78d...), `stand-ins.ts` (d16721a7...), `ChartLayers.svelte` (94056d02...), and `sung.ts` (c956e290...). The user's tree has uncommitted changes in `docs/memory/DANN.md`, `QUEUE.md`, and `STATE.md` plus untracked briefs. None are source files in the path measured.

## 1. What a zone is

A zone is an ellipse per vowel: its fR1 extent is the plausibility guard's window (the Bozeman band for the declared type's bucket with the margins applied, or for ɪ ɨ a ʌ a window centred on the singer's own anchors), and its fR2 centre is the type's template value computed with nothing sung (`zones.ts:86-127`, `Zone` at `:46-58`, the fR2 centre at `:89`, `:104`, `:115`). Its fR2 half-height is the fixed `FR2_HALF_SPAN_SEMITONES` (`zones.ts:41`, a value of 2.5, marked JUDGEMENT and "Ilya's own estimate" at `:34-39`), and the chart draws it as an ellipse centred at the geometric mean of the fR1 window with semi-axes of half the log fR1 window and the half span (`ChartLayers.svelte:52-61`, `tap.ts:30-38`).

Supporting lines read: `windowFor` `plausibility.ts:202-226`; `applyMargins` `:170-172` (floor divided by 2^(3/12), ceiling multiplied by 2^(2/12), from `:124-127`); `bucketFor` `:135-143` (`bass` and `bass-baritone` route to `bass`; anything not in its list, including `basso-cantante`, routes to `union`); `anchorF1sFor` `:179-185` (every stored reading that is not `estimated`, so provisional ones anchor); bass bands `CORE_BANDS.bass` `:75-82`; `resolveVowelValues` `resolve-values.ts:47-160`; `isSung` `sung.ts:14`; `isPersonal` at five stable core vowels, `sung.ts:41-60`.

## Inputs as built

- Declared type: Basso cantante is a Tier 2 label under Tier 1 `bass` (`voiceTypes.ts:42`). Tier 2 only labels; the id that routes is the Tier 1 id (`voiceTypes.ts` header comment; `profileStore.ts:101-110`). I passed `'bass'`. See "What I could not establish" for how firmly the app passes that.
- Profile: eight sung readings with the fR1 and fR2 given. Stable (`confidence: 'high'`, `reading: 'captured'`): ɛ and o. "Marked provisional" built as `confidence: 'low'`, `reading: 'provisional'` (the mapping `analyze.ts` uses is described at `resolve-values.ts:69-71`; I did not open `analyze.ts`). `f2Quality: 'clear'` assumed. ɪ and ɨ are absent from the profile, as a placeholder dot is.
- Check on the construction: the code reports `coreCount = 2`, `isPersonal = false`, which matches the app's "You have sampled 2 of the 6 core vowels so far ([ɛ] and [o])". The placeholder dots the code produces for ɪ and ɨ under `'bass'` are ɪ (454, 1600) and ɨ (425, 1101), identical to the dots read off the running app.

## 2 and 3. The ten zones against the ten readings (half span used: 2.5 semitones, `zones.ts:41`, read by the code from `FR2_HALF_SPAN_SEMITONES`)

Hz. Box test: fR1 inside means low <= reading <= high; fR2 inside means the band edges, centre x 2^(-2.5/12) to centre x 2^(2.5/12). Ell is the normalised ellipse distance (1.0 is the edge of the drawn shape; under 1 is inside).

| Vowel | fR1 window low | fR1 window high | fR2 centre | fR2 band low | fR2 band high | Reading fR1 | Reading fR2 | fR1 | fR2 | Ell |
|---|---|---|---|---|---|---|---|---|---|---|
| i (sung) | 246.9 | 370.0 | 1705.0 | 1475.7 | 1969.9 | 273 | 1658 | in | in | 0.540 |
| e (sung) | 329.6 | 554.4 | 1532.0 | 1326.0 | 1770.0 | 365 | 1622 | in | in | 0.725 |
| ɪ (placeholder) | 316.6 | 422.6 | 1599.5 | 1384.4 | 1848.0 | 454 | 1600 | out | in | 1.496 |
| ɨ (placeholder) | 313.4 | 418.3 | 1101.3 | 953.2 | 1272.4 | 425 | 1101 | out | in | 1.110 |
| ɛ (sung) | 415.3 | 659.3 | 1311.0 | 1134.7 | 1514.7 | 531 | 1352 | in | in | 0.223 |
| a (sung) | 566.7 | 756.4 | 1114.3 | 964.5 | 1287.4 | 681 | 1080 | in | in | 0.348 |
| ɑ (sung) | 440.0 | 784.0 | 1013.0 | 876.8 | 1170.4 | 586 | 999 | in | in | 0.097 |
| ʌ (sung) | 492.8 | 657.8 | 1168.0 | 1010.9 | 1349.5 | 587 | 1052 | in | in | 0.755 |
| o (sung) | 329.6 | 554.4 | 826.0 | 714.9 | 954.3 | 425 | 744 | in | in | 0.724 |
| u (sung) | 246.9 | 392.0 | 804.0 | 695.9 | 928.9 | 289 | 702 | in | in | 0.992 |

All ten zones have `basis: 'guard'` and `voiceTypeBucket: 'bass'`, because the sung anchors give ɪ ɨ a ʌ a window.

Where each sung reading sits against the fR2 centre, in semitones (a negative number is a lower fR2 than the centre): i -0.48, e +0.99, ɛ +0.53, a -0.54, ɑ -0.24, ʌ -1.81, o -1.81, u -2.35. The half span is 2.5, so u is 0.15 semitone from the fR2 edge of its band, and 0.992 of the way to the edge of the drawn ellipse. u is the closest call. The fR1 distances: i is 1.5 semitones from its window floor (273 against 246.9), and no other sung vowel is closer than that to an fR1 edge.

## 4. Counts

Eight sung vowels (run at `/home/claude/work/scratch/measure.ts`, type `bass`):

- Outside on fR1 alone: 0.
- Outside on fR2 alone: 0.
- Outside on both: 0.
- Inside on both: 8.

The ellipse test (the drawn shape) gives the same: 8 inside, 0 outside. No sung reading sits in a corner of a box and outside its ovoid.

Placeholder vowels, reported separately: ɪ (454, 1600) and ɨ (425, 1101). Under the box test both are outside on fR1 and inside on fR2: ɪ is 1.24 semitones past its window ceiling (422.6), and ɨ is 0.28 semitone past its ceiling (418.3). Under the ellipse test both are outside (1.496 and 1.110). So on the chart these two dots would sit outside their own ovoids.

Can a placeholder dot trip anything? It is not a reading: it is not in the stored profile, `isSung` is false for it (`sung.ts:14`), and `zones.ts:121-124` creates it only for a vowel with no sung reading. A recovery card is described as keyed to an excursion by a reading, and nothing for the card is built yet, so what it would key on is NOT ESTABLISHED. What the code shows is that no capture event exists for a placeholder, so it cannot be an excursion of a take.

## 5. The design question

No, most of his sung readings do not trip: zero of eight do, so on this voice and these readings the 2.5 semitone fR2 half span is not what makes the no-tolerance rule fire, and neither is the Bozeman fR1 window. The nearest approach is u on fR2 (0.15 semitone of margin), and ʌ, o, and u all sit between 1.8 and 2.4 semitones from their fR2 centres.

## 6. Sanity check

What the chart would have to look like for these numbers to be right: eight of ten dots inside their own ovoid and two outside, the two being the unsung placeholders ɪ and ɨ, drawn at (454, 1600) and (425, 1101), each past the top fR1 edge of its own ellipse (fR1 is the vertical axis, so the dot is past the edge on the side of higher fR1), with ɨ barely so. Sung u would sit very near the fR2 edge of its ovoid (0.992 of the way).

What I checked, because a result of "none trip" or "all trip" is a result to suspect:

1. The profile construction: the code's own `coreCount` is 2 and `isPersonal` is false, matching the app's "2 of the 6 core vowels" line.
2. The voice type: the code's placeholder dots under `'bass'` reproduce the on-screen placeholders to the hertz.
3. A contrast run with `'basso-cantante'` as the id (see "What I could not establish"): it routes to `union`, produces different placeholder dots (ɪ 546, 1804; ɨ 466, 1242) that do not match the screen, and trips five of eight sung vowels on fR2 alone (i, a, ʌ, o, u). I report it only to show the measure turns on the id the app passes; it is not the answer.
4. The clone matches the user's tree on HEAD and on the md5 of the six files read.
5. The fR2 centres for ɪ and ɨ equal the stand-in values (1599.5 and 1101.3), and the placeholder dots are the same to the hertz in fR2 (1600 and 1101), as `zones.ts:104-115` and `:123` predict for a vowel with nothing sung.

## What I could not establish

- That the running app passes `'bass'` and not `'basso-cantante'` as the voice type to `buildChartModel`. I read that the component takes a `voiceType` prop (`VowelCapture.svelte:50,66,110`; `VowelSpaceSheet.svelte:30,37,55`) and that the stored `voiceType` holds the Tier 1 id (`profileStore.ts:101-110`), but I did not trace the prop to the store. The match of the placeholder dots to the screen under `'bass'`, and the mismatch under `'basso-cantante'`, is the evidence; that is an inference from agreement of numbers, not a read of the call site.
- Whether the readings I built carry the same `confidence`, `f2Quality`, and `reading` as the stored ones. "Marked provisional" was mapped to low confidence on the strength of a comment (`resolve-values.ts:69-71`), not on `analyze.ts`, which I did not open. Neither field changes any zone: zone centres come from the template with nothing sung (`zones.ts:89,104`), and fR1 windows read only the fR1 values of non-estimated readings (`plausibility.ts:179-185`). Stability affects only `isPersonal`, which came out as the app reports.
- What a recovery card would test against: the ellipse, the box, or the window and half span separately. The design is not built. I report both tests, and they agree on every sung reading.
- Whether the card would fire at capture time on a take with different numbers from the stored reading. These are the stored readings only. A take is a new reading and can land elsewhere, so this measure says nothing about how often a fresh take trips.
- The placeholder dots are the readings' own figures as given to me; I did not compute whether the app draws them where the code puts them on screen. I did not see the app.
- I did not run the project's own test suite.
