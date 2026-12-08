# Report r1: a slur's shape (A8, QUEUE row 145), cloud lane 114

2026-12-08, Code (Opus 5.5), on `brief-code-a8-slur-shape_r3_2026-12-07.md`, with Fable's reviews r1 and r2 beside it.

**Base:** `origin/Shane` at `73a637dc` (lane 111 merged). **First commit** (fixtures only): `657317b7`. **Slur
commit:** `20fe19d4`. **This report** is in the commit after it; the head is named in the desk message. Branches:
`cloud-lane-114` and `claude/project-thread-rylx1o`, both at the same head. No pull request. `Shane` untouched.

## The short answer

Every done-when is met, with two findings for the desk's eye (done-when 6 and the `n188-markings` past-the-cap slur).

- **Song 1 bar 5, drop excerpt (`m1-0-1`):** 18.97 sp of rise on the sheet is now **1.69**, and 16.39 in the Loupe is
  now **1.71**. It clears the numeral by 0.3 sp. It is in the exception list: the **right end lifts 3.75 sp** off its
  default position, and the chord tilts up 8.7 degrees to the right. Fable predicted 3.3 to 3.6 at f 0.20 to 0.33; at
  the chosen f 0.30 it is 3.75. **This picture goes to Dann before the merge**
  (`after/a8-drop-sheet-sys0-desktop.png`, `after/a8-drop-loupe-desktop.png`).
- **Truth excerpt (`m1-1-4`):** 4.76 is now **1.92**, both ends lifted **2.00 sp**, chord level. Exception list.
- **Row 126 bar 10 (`m1-1-4`):** 4.32 is now **1.70**, left end lifted **0.75 sp** (inside the 1.0 default). Loupe 1.99.
- **Short slurs** (2.66 sp): 0.98 is now **0.78**.
- **f is 0.30**, the gentlest ends the brief's range allows (pictures and angles in step 1 below).
- **Gates:** 3 at baseline; 4 at baseline count; 5 up by the 12 new tests; ratchets OK, no ceiling raised.

## How it was measured

- **Live DOM.** A scratch Playwright harness (Chromium, service workers blocked, a fresh context per fixture) uploaded
  each fixture into the running app through `input.hidden-input`, opened MELODY, and read every
  `path[data-slur-printed]` and `path[data-slur]` in `.markup-paper-container`, every `data-tie` path, every
  `data-tuplet` group, and each system's `viewBox`. `lineGap` is the median gap of each system's five staff lines:
  5.5 everywhere. The Loupe was opened with a real click on the bar's first `data-hit` (bar 5 for the excerpts, bar 10
  for row 126). Desktop 1440 by 900 and phone 390 by 844 (touch). Before: a dev server on `657317b7`. After: a dev
  server on the lane tree.
- **Span** is the horizontal distance between the outer edge's terminals. **Rise** is the outer edge's vertical
  distance from the chord at the chord's middle x (for the quadratic, half its control depth; for the cubic,
  `0.75h`). **Slope** is the chord's angle, positive rising to the right. **End angles** are the outer edge's tangent
  at each end, measured from the chord.
- **Binding constraint, before:** a scratch copy of `ties-and-slurs.ts` (in a separate worktree, never committed)
  recorded which term of `solve()` set the depth. **Rule and lifts, after:** the same kind of scratch probe on the lane
  tree, reverted before commit (`git status` clean after).
- **Step 0 and the before column are measured on `657317b7`**, the first commit, as the brief asks.
- Harness: `/home/user/harness/` and `/home/user/zz-lane/` in the container. They do not survive the session; the
  method above rebuilds them.

## Step 0 and the after column: every slur on the set, sheet, desktop

`sun3-2` draws no slur on the voice (four systems, zero slur paths), as the desk's report found. Bar numbers in this
table are the excerpt's measure indices: `m1` is bar 5 of song 1 in the excerpts, and bar 10 in row 126.

| fixture | system | kind | slur | under it | before span | before rise | before slope | before binding | after span | after rise | after slope | after end angles | after rule | after lifts (left / right, sp) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a8 drop | 0-2 | printed | `m1-0-1` to `m1-23-48` | bare numeral | 21.21 | **18.97** | -1.4 | bare numeral, right corner, t 0.934 | 21.21 | **1.69** | 8.7 | 18 / 20 | 4, exception | 0 / **3.75** |
| a8 drop | 0-2 | printed | `m1-3-4` | no | 2.66 | 0.98 | 10.6 | law | 2.66 | 0.78 | 10.6 | 46 / 59 | 1, law | 0 / 0 |
| a8 drop | 0-2 | printed | `m1-7-8` | no | 2.66 | 0.98 | -29.4 | law | 2.66 | 0.78 | -29.4 | 66 / 32 | 1, law | 0 / 0 |
| a8 drop | 0-2 | printed | `m2-0-1` (bar 6) | no | 7.99 | 1.11 | -3.6 | law | 7.99 | 1.26 | -3.6 | 36 / 34 | 1, law | 0 / 0 |
| a8 truth | 0-1 | printed | `m1-1-4` to `m1-15-32` | bare numeral | 23.46 | **4.76** | 0.0 | bare numeral, right corner, t 0.563 | 23.46 | **1.92** | 0.0 | 20 / 20 | 4, exception | **2.00 / 2.00** |
| a8 truth | 0-1 | printed | `m1-3-4` | no | 4.01 | 1.01 | 7.1 | law | 4.01 | 0.93 | 7.1 | 42 / 49 | 1, law | 0 / 0 |
| a8 truth | 0-1 | printed | `m1-7-8` | no | 3.84 | 1.01 | -21.3 | law | 3.84 | 0.91 | -21.3 | 55 / 34 | 1, law | 0 / 0 |
| a8 truth | 2-2 | printed | `m2-0-1` (bar 6) | no | 7.64 | 1.10 | -3.7 | law | 7.64 | 1.24 | -3.7 | 37 / 34 | 1, law | 0 / 0 |
| a8 truth | 2-2 | printed | `m2-1-4` (bar 6) | no | 8.37 | 1.12 | -6.8 | law | 8.37 | 1.28 | -6.8 | 36 / 32 | 1, law | 0 / 0 |
| row126 | 0-1 | printed | `m0-1-4` | inside a bare run | 5.09 | 1.04 | -11.1 | law | 5.09 | 1.04 | -11.1 | 46 / 37 | 1, law | 0 / 0 |
| row126 | 0-1 | printed | `m1-0-1` | no | 3.75 | 1.00 | 7.6 | law | 3.75 | 0.90 | 7.6 | 43 / 51 | 1, law | 0 / 0 |
| row126 | 0-1 | printed | `m1-1-4` to `m1-3-8` | bare numeral | 7.64 | **4.32** | -3.7 | bare numeral, left corner, t 0.167 | 7.64 | **1.70** | -9.3 | 49 / 40 | 3, lift | **0.75** / 0 |
| sunless-01-finale-lone-v | 16-17 | derived | `m17-1-2` | no | 2.55 | 0.97 | 0.0 | law (derived) | 2.55 | 0.77 | 0.0 | 53 / 53 | law (derived) | none |
| n188-markings | 0-3 | printed | `m0-0-1` to `m0-1-2` | no | 11.24 | 2.58 | -7.6 | inner `m0-1-4` (stem), t 0.474; old end rule ran 10 steps | 11.24 | 1.89 | 5.1 | 35 / 38 | 4, exception | **2.00 / 2.00** |
| n188-markings | 0-3 | printed | `m1-0-1` | no | 5.92 | 1.06 | 4.8 | law | 5.92 | 1.11 | 4.8 | 38 / 42 | 1, law | 0 / 0 |
| n188-markings | 0-3 | printed | `m2-0-1` to `m2-3-4` | no | 18.34 | 2.42 | 3.1 | inner `m2-1-2` (stem), t 0.645; old end rule ran 10 steps | 18.34 | **2.39** | 3.2 | 29 / 31 | **5, past the cap** | 0 / **2.52** |
| n188-markings | 0-3 | printed | `m2-0-1` to `m2-1-2` | no | 11.83 | 1.20 | -4.8 | law | 11.83 | 1.46 | -4.8 | 30 / 27 | 1, law | 0 / 0 |
| n188-markings | 0-3 | printed | `m3-0-1` (out) | no | 24.45 | 1.52 | 0.0 | law | 24.45 | 1.72 | 0.0 | 17 / 17 | 1, law | 0 / 0 |
| n188-markings | 4-7 | printed | `m3-0-1` (in) | no | 33.42 | 1.74 | -2.6 | law | 33.42 | 1.77 | -2.6 | 13 / 13 | 1, law | 0 / 0 |

### Bar 5 and bar 10, sheet and Loupe, desktop and phone (span / rise, sp)

| fixture | slur | where | width | before | after | after slope |
|---|---|---|---|---|---|---|
| a8 drop | `m1-0-1` | sheet | desktop | 21.21 / 18.97 | 21.21 / 1.69 | 8.7 |
| a8 drop | `m1-0-1` | Loupe | desktop | 23.41 / 16.39 | 23.41 / 1.71 | 7.9 |
| a8 drop | `m1-0-1` | sheet | phone | 21.21 / 18.97 | 21.21 / 1.69 | 8.7 |
| a8 drop | `m1-0-1` | Loupe | phone | 93.94 / 10.25 | 93.94 / 1.80 | 1.8 |
| a8 truth | `m1-1-4` | sheet | desktop | 23.46 / 4.76 | 23.46 / 1.92 | 0.0 |
| a8 truth | `m1-1-4` | Loupe | desktop | 18.45 / 4.77 | 18.45 / 1.92 | 0.0 |
| a8 truth | `m1-1-4` | sheet | phone | 23.46 / 4.76 | 23.46 / 1.92 | 0.0 |
| a8 truth | `m1-1-4` | Loupe | phone | 69.46 / 4.69 | 69.46 / 1.89 | 0.0 |
| row126 | `m1-1-4` | sheet | desktop | 7.64 / 4.32 | 7.64 / 1.70 | -9.3 |
| row126 | `m1-1-4` | Loupe | desktop | 12.32 / 3.43 | 12.32 / 1.99 | -3.5 |
| row126 | `m1-1-4` | sheet | phone | 7.64 / 4.32 | 7.64 / 1.70 | -9.3 |
| row126 | `m1-1-4` | Loupe | phone | 37.65 / 2.94 | 37.65 / 1.97 | -0.8 |

The phone Loupe draws the bar at a much wider spacing (93.94 sp for the drop's slur), read as drawn. The sheet
on the phone is the same letter page as on the desktop, identical coordinates. Loupe lifts were not recorded (the
probe matched sheet coordinates only); the Loupe's rises are all at or under 2.0.

### Each system's viewBox, before and after (desktop sheet)

| fixture | system | before | after |
|---|---|---|---|
| a8 drop | 0-2 | `0 0 624 175` | `0 63 624 112` |
| a8 truth | 0-1 | `0 34 624 141` | `0 64 624 111` |
| a8 truth | 2-2 | `0 55 247.26 120` | `0 55 247.26 120` |
| row126 | 0-1 | `0 23 365.22 152` | `0 59 365.22 116` |
| sunless-01-finale-lone-v | 16-17 | `0 62 436.27 113` | `0 64 436.27 111` |
| n188-markings | 0-3 | `0 53 624 122` | `0 64 624 111` |
| n188-markings | 4-7 | `0 55 624 120` | `0 55 624 120` |

Every other system of the six fixtures is unchanged. **No system break moved on the six:** each draws the same systems over the same bars
before and after (page breaks were not read separately). Systems got shorter, so a long song with slurs can fit more systems on a page: the 106
strophic hashes that moved (below) were not checked for page breaks, which is NOT MEASURED.

## Step 1: the curve, and the choice of f

`packages/score-parser/src/slur-curve.ts` holds the curve, its inversion (bisection on `x(u)`), the law, and the one
reader. The outline is `slurArcOutline` in `arc-outline.ts`; `slopedArcOutline` is deleted (it had no other caller).
The inner controls stand `endThick + (midThick - endThick) / 0.75` inside the outer ones, so the drawn ink is
`midThick` at the middle and `endThick` at the ends; `slur-curve.test.ts` measures both off a drawn outline.

**Bar 5 and a short slur at each f** (sheet, desktop, the order run in full at each f):

| f | drop bar 5: rise, right lift, end angles | truth bar 5: rise, lifts, end angles | drop short slur `m1-3-4` (2.66 sp, rise 0.78): end angles | row 126 bar 10: rise, lift |
|---|---|---|---|---|
| 0.15 | 1.69, 3.50, 32 / 38 | 1.90, 2.00 / 2.00, 36 / 36 | 60 / 78 | 1.74, 0.50 |
| 0.20 | 1.74, 3.50, 27 / 30 | 1.91, 2.00 / 2.00, 28 / 28 | 54 / 71 | 1.83, 0.50 |
| 0.25 | 1.97, 3.50, 24 / 28 | 1.91, 2.00 / 2.00, 23 / 23 | 50 / 65 | 1.93, 0.50 |
| **0.30** | **1.69, 3.75, 18 / 20** | **1.91, 2.00 / 2.00, 20 / 20** | **46 / 59** | **1.70, 0.75** |
| 1/3 (the parabola) | 1.69, 3.75, 17 / 18 | 1.91, 2.00 / 2.00, 18 / 18 | 43 / 55 | 1.77, 0.75 |

Pictures: `f-study/f-<f>-a8-drop-sheet-sys0-desktop.png`, `-a8-drop-loupe-desktop.png`, and the truth pair, five
values each.

**The choice: f = 0.30.** Dann's tripwire is a steep incline. At equal rise, a smaller f always makes the ends
steeper: the short slur's right end goes from 59 degrees at 0.30 to 78 at 0.15. What a small f buys, a flatter top
that clears a near-end obstacle with less lift, is worth 0.25 sp of lift at most on this set (3.50 against 3.75 on
bar 5), because the clearing order's lift now does that work. JUDGEMENT.

**An honest finding for Dann.** On this set the cubic at 0.30 and the parabola at 1/3 look nearly the same (two to
four degrees apart at the ends). Most of what changed bar 5 is the clearing order (the cap, the lift, and the 0.3 sp
of air), not the curve. If Dann prefers the parabola, f = 1/3 is one constant away and is the old shape exactly.

## Step 2: the law

`slurLawSp(S) = 1.8 - 1.4 * exp(-S / 8.4)`, capped at 2.0, all JUDGEMENT. Concave everywhere (tested at every half
space to 60). In stave spaces, so it scales.

| span (sp) | 2.0 | 2.6 | 2.7 | 3.6 | 9.5 | 20 | 33 |
|---|---|---|---|---|---|---|---|
| rise (sp) | 0.70 | 0.77 | 0.78 | 0.89 | **1.35** | 1.67 | 1.77 |
| old law at 5.5 | 0.96 | 0.97 | 0.98 | 1.00 | 1.15 | 1.41 | 1.73 |

The short slurs Dann called "acceptable, not engraver-quality" drop from 0.98 to 0.78 (outer edge; about 0.68 at the
stroke's centre). Bar 6 of the excerpts (7.99 and 8.37 sp here) rises 1.26 and 1.28, against 1.11 and 1.12 before:
the medium slurs rise a little, the short ones fall. The 9.5 sp slur is at 1.35, in the brief's 1.15 to 1.5. Bar 6,
before and after: `before/a8-drop-sheet-sys0-desktop.png` and `after/...`, right of the barline.

## Step 3: the clearing order, as built

In `ties-and-slurs.ts` `geometry()`, replacing `solve()` and the end-point loop. The constants are exported:
`SLUR_NUMERAL_CLEAR_SP = 0.3`, `SLUR_END_LIFT_SP = 1.0`, `SLUR_END_LIFT_MAX_SP = 5.0`; the middle band is t 0.4 to
0.6, the near-end shape value 0.5. `SLUR_SHALLOW_APEX_SP` is deleted. Steps 1 to 5 run as the brief words them.

**Three readings I made, each the most likely one; the desk may correct them.**

1. **The stem bound applies only to an end that stands on its head with its stem pointing the slur's way.** Such an
   end takes the stem's x on its first lift and stops `SLUR_STEM_END_SP` short of the tip, as the old rule did. An end
   already standing above its beam (`beamEnd`), or on a head whose stem points away, lifts into the air above it with
   no stem bound. Without this reading the drop's bar 5 could not lift at all (its right end is at its beam, already
   above the tip), which is why the old rule took zero steps on every tuplet slur, and Fable's 3.3 to 3.6 sp
   expectation assumes it can.
2. **In steps 3 and 4, when the end nearer the worst constraint cannot lift further, the step ends** (the next step,
   or past the cap). It does not switch to another constraint.
3. **Halves:** steps 1 to 5 run with the free end fixed where it was; `through` takes the law alone.

**Exception list (step 4):**

| slur | lift | chord slope | Gould note |
|---|---|---|---|
| a8 drop, bar 5, `m1-0-1` | right end 3.75 sp | 8.7 degrees up to the right; the melody falls from C sharp 5 into the run | the end leaves the stave Gould wants a long slur close to (p. 109, item 2) |
| a8 truth, bar 5, `m1-1-4` | both ends 2.00 sp | level | as above |
| `n188-markings`, bar 1, `m0-0-1` | both ends 2.00 sp (both on stems pointing up: each end moved to its stem) | 5.1 degrees up; the melody rises G4 to B4 | as above |

**Past the cap (step 5):** `n188-markings` bar 3, `m2-0-1` to `m2-3-4`: the inner up-stem of `m2-1-2` at t 0.645 is
outside the middle band, so only the right end lifts; it lifts along its stem to the stem bound (2.52 sp), and the
rise is then raised to **2.39 sp** to clear the stem's tip. Before: 2.42, with the old rule's ten steps. The constraint's
shape value is above 0.5, so step 5 raises the rise rather than lifting further, as worded. This is the one slur on
the set over 2.0. Pictures: `before/` and `after/n188-markings-sheet-sys0-desktop.png`, third bar.

**The two `n188-markings` slurs the old rule ran ten steps** (brief step 3, last paragraph): `m0-0-1` 2.58 is now
1.89 with both ends lifted 2.0; `m2-0-1` to `m2-3-4` 2.42 is now 2.39, past the cap, above.

## Step 4: every reader of the height

`grep` on the finished tree for `depth / 2`, `2 * t * (1 - t)`, and `2t(1 - t)` in `packages/score-parser/src` finds
only the tie (`ties-and-slurs.ts:176`, the tie's apex nudge, exempt) and a comment in `slur-curve.ts`.

| site | now calls |
|---|---|
| `geometry()` constraints and rise (`ties-and-slurs.ts:443-532`) | `slurLawSp`, `slurShapeAt` |
| `plan()`, the below test (`:541`) | `slurCurve(...).apex` (lowest point) |
| `plan()`, the bracket raise for a slur inside its run (`:546`) | `slurCurve(...).apex` |
| `throughJobs()`, the below test (`:560`) | `slurCurve(...).apex` |
| `drawPrintedSlurs` (`:604-608`) | `slurArcOutline`; reserves `slurCurve(...).apex` and both ends, not a control point |
| `drawDerivedSlurs` (`:248`, `:269`) | `slurLawSp`; reserves `sy - rise`, the curve's own top (its ends are level); `slurArcOutline` |
| `drawTies` (`:164-200`) | unchanged, `arcOutline` |
| `grace-draw.ts:193`, `:197` | **unchanged**, see step 5 |
| `staff-renderer.ts` | **unchanged** (0 lines): it reads `highestInk` from the pass, which now carries the apex |

The test readers move to one helper, `slur-path.test-support.ts`, which recovers `h` from the path and asks
`slurCurve` (row 126, row 129, `n188-markings`, and `staff-renderer.test.ts`'s ink reader for the derived slur).

## Step 5: the derived slur and the grace slur

- **Derived slur:** the new law and the cubic; ends level at `sy`. **Derived slurs on the test set spanning a leap of a
  third or more: 0.** The set has one derived slur (`sunless-01-finale-lone-v`, bar 18, D3 to D3, a unison).
- **Grace slur: left as it is.** It is a different object: a stroked curve below a grace group at grace size, whose
  depth is already in `lineGap` units (`0.6` to `1.2` stave spaces), not a printed slur over sung notes, and it
  reserves its own control point within its group's height. JUDGEMENT.

## Done-whens

1. **Met.** Bar 5: drop 1.69 (sheet) and 1.71 (Loupe); truth 1.92 and 1.92; all above the numeral by at least 0.3 sp
   (`slur-shape-a8.test.ts`). Both in the exception list, with pictures.
2. **Met.** Row 126 bar 10: 1.70 (sheet), 1.99 (Loupe), lift 0.75 sp, clear by 0.3 sp.
3. **Met.** Every slur under 3.6 sp with nothing to clear: 0.77 to 0.93 (the 3.84 and 4.01 sp ones are over 3.6);
   2.66 sp ones at 0.78.
4. **Met.** One slur over 2.0, listed past the cap with its reason.
5. **Met.** Level over one pitch and rising with a rising line, pinned in `slur-shape-a8.test.ts`. Pictures on the
   set: level, `n188-markings` bar 4's halves (`after/n188-markings-sheet-sys0-desktop.png`, right end); tilting with
   the line, the drop's `m1-3-4` (10.6 degrees up) and `m1-7-8` (29.4 degrees down), `after/a8-drop-sheet-sys0-*`.
6. **Measured; two findings.** A box test reads a music glyph's `<text>` box, which is the font's whole line height,
   so every slur end "touches" its own note. I tested ink instead: for each slur, two screenshots of its system at 4x,
   the slur alone and everything else bar the staff lines, ties, and other slurs, and counted pixels dark in both.

   | slur | before | after |
   |---|---|---|
   | every slur on a8 drop, row126, `sunless-01-finale-lone-v` | 0 | 0 |
   | a8 truth bar 5 and its short slurs, bar 6 `m2-0-1` | 0 | 0 |
   | **a8 truth bar 6, `m2-1-4`** | **81** | **122** |
   | `n188-markings` `m0-0-1` | 1 | 1 |
   | `n188-markings` `m1-0-1` | 4 | 6 |
   | `n188-markings` `m2-0-1` to `m2-3-4` | 1 | 0 |

   **The truth's bar 6 slur crosses two grace notes, before and after.** The slur planner does not see grace notes:
   they are not in `placed`, so no constraint stands for them. This predates the lane and is not in the brief's scope;
   it needs a desk row (the planner reads the grace group's ink). `after/a8-truth-sheet-sys1-desktop.png`.
   The `n188-markings` touches are a pixel or two at a slur's own terminal: `m1-0-1`'s left end sits on its head and
   meets its own up-stem (a law slur with no lift, as before); `m0-0-1`'s ends stand on their own stems by the kept
   stem rule.
7. **Met.** Ties byte for byte: every `data-tie` path on the six fixtures is identical before and after (the live
   DOM), and `drawTies` and `arcOutline` are unchanged in the diff.
8. **Met.** The four files were read before any change. Re-taken, each draws a slur:
   - the six approved SVGs: each changes one path, the demo's derived slur `n18`, nothing else;
   - `key-change.test.ts`: `n188-markings` `b7369110` to `1f640f7c`, `row126-song1-bars-9-10` `eed12f3f` to `a4bb06ba`;
   - `strophic-byte-baseline.json`: 106 of 211 keys, listed in the commit's diff. 105 carry `<slur`; the 106th,
     `underlay-gap.musicxml`, draws two derived slurs (measured). The header records the re-take;
   - the four pinned paths, describe renamed "a slur over beamed down-stems, or over unbeamed up-stems, is pinned
     (re-taken by A8)":

   | key | old | new |
   |---|---|---|
   | beamedDown@5.5 | `M49.26 53.25 Q 69.26 39.88 89.26 50.5 L 89.26 50.78 Q 69.26 42.35 49.26 53.53 Z` | `M49.26 53.25 C 61.26 43.54 77.26 42.44 89.26 50.5 L 89.26 50.78 C 77.26 44.19 61.26 45.29 49.26 53.53 Z` |
   | beamedDown@12 | `M107.47 45.27 Q 127.47 30.27 147.47 39.27 L 147.47 39.87 Q 127.47 35.67 107.47 45.87 Z` | `M107.47 45.27 C 119.47 29.74 135.47 27.34 147.47 39.27 L 147.47 39.87 C 135.47 31.14 119.47 33.54 107.47 45.87 Z` |
   | unbeamedUp@5.5 | `M49.26 67 Q 79.26 52.63 109.26 64.25 L 109.26 64.53 Q 79.26 55.1 49.26 67.28 Z` | `M49.26 67 C 67.26 55.78 91.26 54.68 109.26 64.25 L 109.26 64.53 C 91.26 56.42 67.26 57.52 49.26 67.28 Z` |
   | unbeamedUp@12 | `M107.47 75.27 Q 137.47 59.27 167.47 69.27 L 167.47 69.87 Q 137.47 64.67 107.47 75.87 Z` | `M107.47 75.27 C 125.47 57.02 149.47 54.62 167.47 69.27 L 167.47 69.87 C 149.47 58.42 125.47 60.82 107.47 75.87 Z` |

   Test e passes unchanged: its below slur lifts both ends (the deep note is in the middle band), and each takes its
   stem's x, left of the head. New: `slur-curve.test.ts` (6: 0.75h at the middle, a constraint met exactly, f 1/3
   equals the quadratic, the apex, the ink, the law's ranges and concavity) and `slur-shape-a8.test.ts` (6).
9. **Met for every slur with no numeral or bracket under it**, one system each at `lineGap` 5.5 and 12 (horizontal
   spacing scaled with it): span, rise, and end offset agree within 0.002 sp. One exception that is not the slur's:
   `n188-markings`' long half (`m3-0-1`) has a span of 50.09 against 47.33 sp, because that system's horizontal
   spacing does not scale exactly; its rise agrees (1.797 against 1.795). **Differ, as the brief expects (px tuplet
   constants):** truth bar 5 (rise 1.94 against 1.90, left end offset 8.18 against 9.43 sp) and row 126 bar 10 (1.70
   against 1.24, end offset 6.40 against 7.15). Not repaired.
10. **Pictures:** listed below.
11. **Gates and ratchets:** below.

## The first commit, and one thing the brief did not foresee

The md5s matched (`ee302886ef0ef748765a367fb6eb0cf2`, `7b62191be91316ef00d30677fa2fbb47`). With
`UPDATE_STROPHIC_BASELINE=1` the test **writes every tracked score, including the ten fixtures that
`FIXTURES_ADDED_BY_THE_LANE` deliberately leaves out of the committed file**, so the run changed 12 lines: the two
new keys and those ten. **No existing hash changed.** I kept the two keys and dropped the ten, as the committed file
has always done, and did the same on the re-take. I read the brief's "two lines and no other" as guarding existing
hashes, which it does; if the desk reads it as a stop, this is the place. `fixture-rule.test.ts` reads the truth
excerpt with no `ALLOWED` entry and passes ("13 of 26 sung notes"; no vowelless syllable).

## Gates

Base: `657317b7`, a separate worktree with `pnpm install --frozen-lockfile`. Lane: `20fe19d4`, the same commands.

| gate | base | lane |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | 0 errors, 12 warnings in 5 files | 0 errors, 12 warnings in 5 files |
| 4, `pnpm --filter @ilya/web test` | 389 files; 7292 passed, 5 skipped | 389 files; 7292 passed, 5 skipped |
| 5, `pnpm --filter @ilya/score-parser test` | 47 files; 924 passed, 5 skipped | 49 files; 936 passed, 5 skipped |
| `node scripts/ratchets.mjs` | OK | OK; no ceiling raised. `staff-renderer.ts` untouched at 3332. New files: `slur-curve.ts` 128 lines, `slur-path.test-support.ts` 65 |

Gate 4's count holds because the moved figures are re-pinned values, not new tests. Gate 5 +12 is the two new test
files. Playwright was not run in full: no e2e file reads a slur's path (`grep data-slur apps/web/e2e*` finds
nothing), and the live-DOM harness above exercised MELODY and the Loupe on every fixture at both widths.

## Pictures

All in `/mnt/project-files/lane-114/`: `before/` and `after/` (each 42: every system of the six fixtures as a sheet
system shot, plus the Loupe on bar 5 of each excerpt and bar 10 of row 126, desktop and phone, at 2x), and `f-study/`
(20: the drop and truth at f 0.15, 0.20, 0.25, 0.30, and 1/3, sheet and Loupe). The ones for Dann:

- **bar 5, drop:** `after/a8-drop-sheet-sys0-desktop.png`, `after/a8-drop-loupe-desktop.png` (and `-phone`), against `before/`;
- **bar 5, truth:** `after/a8-truth-sheet-sys0-desktop.png`, `after/a8-truth-loupe-desktop.png`;
- **bar 10:** `after/row126-sheet-sys0-desktop.png`, `after/row126-loupe-desktop.png`;
- **bar 6 and the short slurs:** the drop's sheet shot, right of bar 5; the truth's `sys1`;
- **the exceptions and past the cap:** the two above, and `after/n188-markings-sheet-sys0-desktop.png`.

## Not established

- Whether Dann prefers f 0.30 or the parabola; they differ by two to four degrees at the ends on this set.
- Whether 3.75 sp of lift on bar 5 reads as Dann's exception or as too much; his ruling allows it, his eye decides.
- Page breaks on the 106 moved strophic scores (hashes only).
- The scan rendering of song 1 (the Mac's; the desk measures it after the merge).

## For the desk (rows the brief already names, plus one)

- **New:** the slur planner does not see grace notes, so a slur over a grace group crosses it (truth bar 6).
- From the brief: the derived slur never sees a bracket; the numeral's top is not reserved in the system's height;
  `tuplet-bracket.ts` is in px; a lifted end is checked against nothing above it; the derived slur's tilt.
