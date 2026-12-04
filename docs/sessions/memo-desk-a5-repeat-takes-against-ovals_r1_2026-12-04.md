# Memo: every repeat take of [i] and [e] on record, against the ovals (r1, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, 19:59 UTC (14:59 Eastern). This is A5's done-when 4, owed before its lane is cut (`brief-code-reading-outside-its-zone_r3_2026-12-04.md:65`; Fable's delta review r2, finding A).

## The instrument

`computeZones({}, type)` from `apps/web/src/lib/voice/chart/zones.ts`, imported live from the dev server at `localhost:5173` on tree `0b94e97f` (app code clean), and the test in the A5 brief, change item 1: `dx = (ln f2Centre - ln f2) / (halfSpan * ln 2 / 12)`, `dy = (ln f1 - mid) / half`, named where `dx² + dy² > 1`. For [i] and [e] the zone is `basis: 'guard'`, and its window does not depend on what else is sung, so an empty profile gives the zone a stored profile would.

**Positive controls.** The memo's [i] 273/1658 under `bass` gives d² 0.291, whose root 0.540 is the memo's own `Ell` (`memo-sonnet-readings-against-zones_r1_2026-12-03.md:34`). The 2026-11-13 [i] 267/1990 gives `dx` -1.07, which is Fable's 1.07 half-spans (review r2, finding A).

## The readings

Ten readings of [i] and [e]. Six come from the current extractor (the path picker, build `1d1d8836`, Dann's 31 takes of 2026-11-22, read from the sidecars in `~/Downloads/_desk-2026-11-22-night/n200-takes/`). Four predate it: 2026-09-30 (closed-phase, `brief-code-guard-stamps-good-fry-provisional_r1_2026-09-30.md:9`), and 2026-11-13 (M0, `OPEN.md:3836`).

## Under `bass` (Dann's type); `bass-baritone` gives the same windows and centres and the same result

| vowel | reading | fR1/fR2 Hz | dx | dy | d² | |
|---|---|---|---|---|---|---|
| i | 2026-09-30 a, pre-path | 273/1658 | 0.19 | -0.50 | 0.291 | inside |
| i | 2026-09-30 b, pre-path | 241/1807 | -0.40 | -1.12 | 1.417 | **named** |
| i | 2026-11-13 M0, pre-path | 267/1990 | -1.07 | -0.61 | 1.522 | **named** |
| i | 2026-11-22 take 1, path | 260.3/1674.1 | 0.13 | -0.74 | 0.563 | inside |
| i | 2026-11-22 take 2, path | 263.7/1677.3 | 0.11 | -0.68 | 0.469 | inside |
| i | 2026-11-22 take 3, path | 251.8/1621.6 | 0.35 | -0.90 | 0.936 | inside |
| e | 2026-09-30, pre-path | 365/1622 | -0.40 | -0.61 | 0.526 | inside |
| e | 2026-11-22 take 1, path | 315.6/1540.2 | -0.04 | -1.17 | 1.364 | **named** |
| e | 2026-11-22 take 2, path | 335.7/1520.0 | 0.05 | -0.93 | 0.867 | inside |
| e | 2026-11-22 take 3, path | 330.8/1559.7 | -0.12 | -0.99 | 0.988 | inside |

[i] window 246.9 to 370.0 Hz, fR2 centre 1705 Hz; [e] window 329.6 to 554.4 Hz, centre 1532 Hz.

**3 of 10 named. On the current extractor, 1 of 6 named: [e] take 1, on fR1 alone** (315.6 Hz, below the window's floor of 329.6; `dx` -0.04). **No current-extractor take is named on fR2.** The one fR2 case, 267/1990, comes from the extractor that the path picker replaced (N.200 steps 0 to 3, `93bf8394`, 2026-11-15).

**What it changes in A5's item 5.** The brief put "widen the fR2 half-span first" to Dann on the strength of 267/1990. On the readings Ilya makes today, widening the fR2 half-span names nobody fewer. The reading that is named is a sound [e] whose fR1 sits under the widened Bozeman band for a bass, and his other two [e] takes sit at 0.87 and 0.99, both from fR1 (`dy` -0.93 and -0.99). INFERENCE, resting on those three numbers: the edge that matters for his voice is the [e] floor along the first resonance, not the second resonance's width.

## Under `baritone`, for scale

9 of 10 named, and all six current-extractor takes: the baritone [i] centre is 1850.4 Hz and [e]'s floor is 370.0 Hz. A bass who picks "baritone" would see the note on every [i] and [e].

## Not established

- Whether a treble or tenor's [i] and [e] fall inside their ovals: no treble or tenor fry set exists (B waits on Howell's recordings).
- Whether 315.6 Hz is his [e] or the extractor's: its sidecar reads `steadiness.steady` true, `confidence: high`, and `f2Quality: clear`, so Ilya judged it a good take.
- NOT ESTABLISHED beats a complete invented answer.
