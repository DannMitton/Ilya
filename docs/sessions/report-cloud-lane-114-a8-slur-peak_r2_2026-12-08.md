# Cloud lane 114, report r2: the slur's peak follows the line (2026-12-08)

Branch `cloud-lane-114`. The head commit is the one that adds this report. The code is in `125d9934`. It builds on `e152ed55`, the no-S-bend test, and on r1 (`report-cloud-lane-114-a8-slur-shape_r1_2026-12-08.md`). `origin/Shane` had no new commits, so there was nothing to merge.

## What Dann ruled

- He chose the v2 picture of song 1 bar 5 (drop) with the left end at 25°.
- The peak goes where the melody under the slur needs it. It does not sit right of centre on every slur.
- Every slur bows one way, with no S bend. Both ends turn in toward their notes.
- The 2.0 sp cap and the clearances stay.

## The rule as built

- **The skew.** The v2 picture, read in the chord's own frame, is the r1 cubic with its two control points moved together along the chord:
  - left control: 0.36 of the span from the left end;
  - right control: 0.24 of the span from the right end;
  - both controls the same height above the chord.

  `slur-curve.ts` names this a skew:
  - insets are `SLUR_CURVE_F + skew` (left) and `SLUR_CURVE_F - skew` (right);
  - both controls stay `h` from the chord, so the control polygon stays convex and the curve cannot take an S bend;
  - the peak sits at `0.5 + 0.75 * skew` of the span;
  - the end the peak moves toward gets steeper.
- **Choosing the skew.** The planner runs the whole clearing order at each skew in `SLUR_SKEWS` (0, then ±0.02, ±0.04, and ±0.06). It keeps the plan that:
  1. meets its constraints at the earliest step;
  2. then needs the least end lift;
  3. then needs a rise lower by more than 0.05 sp (`SLUR_SKEW_GAIN_SP`, JUDGEMENT).

  A tie keeps the smaller skew. A slur with nothing pulling it therefore keeps a centred peak.
- **Slurs that keep a centred peak.** A slur that crosses a whole system stays centred, and so do derived slurs.
- **The page peak.** The highest point on the page also follows the line through the chord's tilt. In bar 5 it lands at 0.74 of the span, while the chord peak is at 0.55.

## Bar 5 against the v2 25° picture

Figures are read off the live page at desktop size.

| | View | Left end | Right end | Rise (sp) | Peak on page (fraction of span) | Skew |
|---|---|---|---|---|---|---|
| v2 25° (scratch) | sheet | 25.0° up | 20.0° down | 1.87 | 0.74 | (searched) |
| As built | sheet | 25.0° up | 19.1° down | 1.86 | 0.74 | +0.06 |
| v2 25° (scratch) | Loupe | 25.0° up | 20.0° down | 1.90 | 0.74 | (searched) |
| As built | Loupe | 21.8° up | 15.7° down | 1.72 | 0.75 | +0.06 |

- **The sheet matches the v2 picture to within a degree.**
- **The Loupe is a little flatter.** Its rise is 1.72 sp against 1.90 sp. The rule takes the least rise that clears, which here is the height law (span 23.4 sp). The v2 search fixed the end angles first, then let the rise follow. If the desk wants the Loupe to match the v2 picture exactly, a minimum end angle would do it. That needs a ruling, because it adds a number.

## Before and after, with peak positions

"Before" is `e152ed55` (r1 as committed). "After" is `125d9934`.

Peak is given two ways:
- on the page: the highest point, as a fraction of the span;
- along the chord: where the curve stands furthest from the chord.

| Slur | View | Before: rise, page peak, chord peak, ends | After: rise, page peak, chord peak, ends | Skew |
|---|---|---|---|---|
| Song 1 bar 5 drop, m1-0-1 | sheet | 1.69, 0.75, 0.50, 26.9° / 11.3° | 1.86, 0.74, 0.55, 25.0° / 19.1° | +0.06 |
| Song 1 bar 5 drop, m1-0-1 | Loupe | 1.71, 0.75, 0.50, 24.9° / 10.6° | 1.72, 0.75, 0.55, 21.8° / 15.7° | +0.06 |
| Song 1 bar 5 truth, m1-1-4 | sheet | 1.92, 0.50, 0.50, 20.0° / 20.0° | unchanged | 0 |
| Row 126 bar 10, m1-1-4 | sheet | 1.70, 0.40, 0.50, 39.5° / 49.0° | 1.83, 0.38, 0.46, 50.1° / 45.5° | −0.06 |
| Row 126 bar 10, m1-1-4 | Loupe | 1.99, 0.45, 0.50, 33.3° / 37.9° | 1.82, 0.40, 0.45, 37.2° / 31.3° | −0.06 |
| Short slur, drop m1-3-4 (2.7 sp) | sheet | 0.78, 0.59, 0.50, 56.2° / 48.1° | unchanged | 0 |
| n188 bar 3, m2-0-1 (past the cap) | sheet | 2.39, 0.56, 0.50, 32.4° / 27.6° | 2.32, 0.59, 0.53, 28.9° / 30.7° | +0.04 |

- **Row 126 bar 10.** The left end no longer lifts: its lift goes from 0.75 sp to 0. The peak moves left, toward the beamed notes and the numeral it clears.
- **n188 bar 3.** It is still past the cap, but 0.07 sp lower.

## Across all 224 tracked scores (883 slurs)

- **Changed:** 42 slurs in 29 files. All are printed slurs above the notes. Derived slurs and through-slurs do not change.
- **Skews chosen:** +0.06 on 20 slurs, +0.04 on 3, +0.02 on 4, −0.02 on 6, and −0.06 on 9.
- **Largest change:** 1.09 sp, in `sunless3-diagnosis_r1_2026-10-06/reads/join-repro-raw-page2.musicxml` m5-0-1. The ends are unchanged, and skew +0.06 lowers the rise.
- **Next-largest changes:** 0.58 to 0.63 sp, all the same kind: a lower rise once the peak moves toward the obstacle.
- **Ends:** 23 slurs keep both ends where they were. The other 19 move by one lift step (0.25 sp):
  - 8 lower the left end;
  - 5 lower the right end;
  - 5 lower both ends;
  - 1 (join-repro-raw-page2 m6-0-1) lowers its left end and lifts its right end.

## Collisions

- **Method:** an ink-overlap check on the live app, at 4x, for every changed slur. It counts the dark pixels the slur shares with every note, stem, beam, mark, and numeral, before and after.
- **New collisions:** none.
- **Pre-existing collisions:** every slur that touches ink after the change also touched it before. All of these are in OMR test reads (sun6, varl, join-repro-raw pages 1 to 4). These test reads are not clean scores.
- **One that grew:** join-repro-raw-page2 m7-0-1 goes from 13 to 20 pixels at 4x, at its left end, against the glyph of the next event (m7-1-4).
- **One that cleared:** join-repro-raw-page3 m14-31-30 goes from 1 pixel to 0.
- **Bar 5, row 126, and n188:** 0 overlapping pixels after the change.

## No S bends

- `slur-no-s-bend.test.ts` passes.
- Across all 883 slurs, the curvature sign never changes. The skew keeps both controls level with the chord, so this holds by construction.

## Gates (at `125d9934`)

| Check | Result |
|---|---|
| Gate 3: `pnpm --filter @ilya/web check` | 0 errors, 12 warnings (same as base) |
| Gate 4: `pnpm --filter @ilya/web test` | 7292 passed, 5 skipped (same as r1) |
| Gate 5: `pnpm --filter @ilya/score-parser test` | 973 passed, 5 skipped. That is 37 more than r1's 936: 23 in the no-S-bend test, 10 in `slur-curve.test.ts`, and 4 in `slur-shape-a8.test.ts` done-when 6. |
| `node scripts/ratchets.mjs` | OK |

## Baselines re-taken

- **The strophic baseline needed re-taking.** I re-took 19 keys, one for each one-verse score whose printed slur now skews. No other hash moved. The header of `strophic-byte-baseline.test.ts` says so.
- **The overlap with lane 115 still stands.** Whichever lane merges second takes `origin/Shane` first and re-runs the test.
- **`key-change.test.ts`:** I re-took n188-markings, which is now `1a0b909e`. Row 126's three-bar slices did not change.

## New tests

- **`slur-curve.test.ts`, at every skew:**
  - the peak sits at `0.5 + 0.75 * skew`;
  - both controls stay `h` from the chord;
  - the end the peak moves toward gets steeper;
  - the ink is `midThick` at the peak.
- **`slur-shape-a8.test.ts`, done-when 6:**
  - drop bar 5 skews right, with its right end more than 15° down;
  - truth bar 5 stays centred;
  - an even line stays centred;
  - a line whose highest notes come early peaks early, and one whose highest come late peaks late.

## Pictures

All are in `/mnt/project-files/lane-114/general/`, at desktop size, before above after:

- `bar5-drop-sheet-before-after.png`
- `bar5-drop-loupe-before-after.png`
- `bar5-truth-sheet-before-after.png`
- `row126-bar10-sheet-before-after.png`
- `row126-bar10-loupe-before-after.png`
- `n188-markings-sheet-before-after.png`

The short slurs appear unchanged in the bar 5 pictures.

## Open

- **Grace notes.** The planner still ignores grace notes. The r1 finding, that truth bar 6 crosses its grace notes, still stands.
- **The Loupe angle.** The Loupe's bar 5 is a little flatter than the v2 picture. The bar 5 section above has the fix, which needs a ruling.
