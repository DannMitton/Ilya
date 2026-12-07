# Report: cloud lane 110, r2: the desk's two findings walked and repaired (2026-12-07)

**Lane:** `cloud-lane-110`. r1 is `d14f37fc` (`report-cloud-lane-110-loupe-mark-on-a-first-entry_r1_2026-12-07.md`, which stands except where this report corrects it). **Asked for:** the desk's r2 request, relayed 2026-12-07 04:35 UTC, carrying two blocking findings from Fable's read of `d14f37fc`, both inferred from the code and not run. Each was walked before any change. No pull request; pushed to `cloud-lane-110` only.

Pictures are beside this file, in `report-cloud-lane-110-loupe-mark-on-a-first-entry_r2_2026-12-07/`. Each walk has a `-base-` (`a6ae4644`), an `-r1-` (`d14f37fc`), and an `-r2-` picture, desktop 1440 by 900, English.

## The outcome

Both findings were real, and both are repaired. On both walks r2 now draws exactly what the base draws, to the tenth of a pixel. Bar 11's repair from r1 still holds. No unmarked bar of the fixture moved, and `pageMetrics` is unchanged.

## Walk 1: a fermata on the first NOTE after opening rests

`docs/sessions/measure-set3-four-below_2026-10-11/after/drops/V.musicxml`, a wordless score. Bar 13 is a half rest, a quarter rest, then A4. Bar 22 is a half rest, then F4. I took the first note and pressed Fermata. The fermata's ink and each panel's window are in px, with the body's clip applied.

| | Base | r1 | r2 |
|---|---|---|---|
| bar 13 | 1077.7 to 1104.7, whole in the body | **split**: 973.1 to 1000.1 in the carry panel, which ends at 980.1 (7.0 px shown), and 1081.3 to 1108.3 in the body, whose clip opens at 1088.3 (20.0 px shown) | 1077.7 to 1104.7, whole in the body |
| bar 22 | 1029.8 to 1056.8, whole in the body | **split**: 7.0 px in the carry panel, 20.0 px in the body | 1029.8 to 1056.8, whole in the body |

The rests stay whole in the carry panel in all three, and the ring holds the taken note in all three. Pictures 9 (bar 13) and 10 (bar 22). In the r1 pictures the fermata's left edge shows at the carry panel's right edge, apart from the rest of it in the body.

**The ledger-line half of the finding was not walked.** No bar with a first note on a ledger line and a fermata was opened. The vitest row below covers it with numbers I chose, not measured ones.

## Walk 2: a taken caret's box

Fixture bar 11, Corrections, the rest `m10-0-1` taken, then a tap on the caret after it, and on the caret after the second rest. The caret's x is its hit rectangle's centre, which moves with the drawn mark.

| Caret after | Caret, px | Base box | r1 box | r2 box |
|---|---|---|---|---|
| first rest `m10-0-1` | 989.0 | 980.6 to 997.5, on the caret | **873.9 to 890.8**, among the rests in the carry panel | 980.6 to 997.5, on the caret |
| second rest `m10-1-8` | 1071.2 | 1058.4 to 1084.0, on the caret | **951.7 to 977.3** | 1058.4 to 1084.0, on the caret |

Pictures 11 and 12. In every walk-2 picture the clef menu stands open over the page's title; the script's tap on the page opened it, and it does not touch the Loupe.

## The repairs

1. **`headEnd` decides per marking** (`score/loupe-ink.ts`), as the desk suggested. A marking that ends at or left of the music's own bound joins the band, and the carry panel draws it. A marking that reaches past that bound still counts where the head ends, as on the base. The per-bar test is gone, and with it the `headerRight` parameter. `pageMetrics` calls it the same way. The comment now records why r1's per-bar rule failed, with walk 1's numbers.
2. **Only an entry's box takes the carry panel's map** (`Loupe.svelte`): `pageRing && carry && { ...carry, leftPx: headWidth + meterWidth }`. A caret's box keeps the body's map, because the carets are drawn in the body.
3. **The comment in `score/loupe.ts`** above `carryBand` no longer says a straddling ledger line "is still whole". It now says the line is cut at the seam today and that the desk files it as its own row.

| File | r1 lines | r2 lines |
|---|---|---|
| `apps/web/src/lib/score/loupe-ink.ts` | 375 | 382 |
| `apps/web/src/lib/score/loupe.ts` | 997 | 999, under the unlisted 1,000 |
| `apps/web/src/lib/score/Loupe.svelte` | 2,966 | 2,966 |
| `apps/web/e2e/loupe-mark-on-first-entry.test.ts` | 97 | 122 |
| `apps/web/src/lib/score/loupe-ink-head-end.test.ts` | none | 61, new |

## Tests

**Vitest, `loupe-ink-head-end.test.ts`, five rows, all pass:**
1. Bar 11, a fermata on either rest: the head is 121.02, the fermata is in the band, and the carry opens at or left of it.
2. Bars 26, 58, and 93: the head is the fermata's left (48.47), as on the base, and the fermata is not in the band.
3. A first note on a ledger line with a fermata: the head is the fermata's left, and `carryBand` returns no carry.
4. A rest, then a note with the fermata (V bar 22's figures): the carry runs from the rest (50.2) to the fermata's left (109.7).
5. No marking: `headEnd` returns `headBound(xs)` and the band unchanged.

The figures in rows 3 and 4 are mine, not read from a render, except 109.7 and 113.48, which walk 1 read.

**E2E: two caret cases are added to `loupe-mark-on-first-entry.test.ts`.** Each taps a caret on bar 11 and reads `.loupe-ring rect` against that caret's own box. **On r1 both fail:**

```
Error: the box {"left":873.90,"right":890.79} stands on the caret at 989.02
Error: the box {"left":951.70,"right":977.31} stands on the caret at 1071.19
```

On r2 all four tests in the file pass (44.3 s).

## Re-runs on r2

| | r1 | r2 |
|---|---|---|
| Unmarked survey, 79 bars: `headBound` against the base | none moved | none moved; the body's clip and the carry viewBox match the base on all 79 too |
| Fermata on each bar's first entry, drawn whole in one panel | 79 of 79 | 79 of 79; the carry opens on the fermata on the 19 rest bars, as in r1 |
| `pageMetrics`, base and lane, with and without the two marks | 12.445, 75, 81.513 (all four rows) | 12.445, 75, 81.513 (both lane rows) |
| Gate 3 | `svelte-check found 0 errors and 12 warnings in 5 files` | the same |
| Gate 4 | `Tests  7244 passed \| 5 skipped (7249)` | `Tests  7249 passed \| 5 skipped (7254)`, 386 files: the five new vitest rows |
| `node scripts/ratchets.mjs` | `ratchets: OK.` | `ratchets: OK.` |

Gate 5 and the `loupe` Playwright files were not re-run: r2 changes nothing under `packages/`, and the desk did not ask for them. r1's 24 pictures of bars 11 and 58 were not retaken. On those bars r2 takes the same path as r1, and the survey shows the same carry and the same whole fermata on all of them.

## Corrections to r1

- The e2e file was **97** lines at `d14f37fc`, not 98.
- **The short dash under the staff in r1's picture 7** (`grech.musicxml`, bar 1, lane) is the left end of the eighth note's own ledger line. The carry seam cuts it: the left end stands in the carry panel, and the rest of the line stands in the body, past the caret room. The mechanism is on the base, and repairing it would move unmarked heads, which done-when 4 forbids. The desk files it as its own row (desk ruling, relayed 2026-12-07 04:35 UTC).

## Seen, not in this lane

- **The carets among the opening rests stand in the body, not between the rests** (r1's "Seen" item 2). Picture 11 shows it: the caret after the first rest stands right of the second rest, at the body's left edge. r2 keeps the box on the caret where the caret is drawn. Where the caret should be drawn is the desk's question.

## What could not be established

- A first note on a ledger line, with a fermata, in a real render (walk 1's second half). The vitest row stands in for it.
- Phone and French for walks 1 and 2: desktop English only.
