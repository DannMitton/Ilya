# Fable review r1: brief A8, a slur's shape (QUEUE row 145)

2026-12-07. Fable 5.2 subagent, read only. Brief reviewed: `brief-code-a8-slur-shape_r1_2026-12-07.md`, untracked,
md5 `d6462b50158e1b6a32e14140c2961a81`.

## Verdict: BLOCK

Two findings block, and both are short to lift. The design carries Dann's five points faithfully. The curve model is
sound. The amendments are wording.

1. **A cloud lane cannot render song 1.** The drop, the scan, and the truth pages are not in the repository, and the
   brief's step 0 and done-whens 1, 2, and 9 rest on them (finding 1).
2. **The ruling's "with less air" is not in the brief, and without it the default branch clears none of the seven
   measured tuplet slurs.** Done-when 1's bound (right end lifted by no more than 1.0 sp) is short by a factor of
   four on the measured geometry. Bar 5 needs about 4.2 to 4.4 sp of lift at the 2.0 sp cap (finding 2).

With findings 1 and 2 settled and amendments 3 to 10 applied, the brief is clear to run.

## What I read, and where

- **Tree:** branch `Shane`, HEAD `b22eb658`. Working tree dirty in `docs/` only: `docs/memory/QUEUE.md` modified, the
  brief untracked. `git diff 8ad5e829 HEAD -- packages apps` is empty, so the brief's reading at `8ad5e829` is the
  code at `b22eb658`. No writing git command was run. This file is the only file written.
- **Read in full:** `AGENTS.md`; the brief; `report-desk-row145-slur-height-measure_r1_2026-12-07.md`;
  `brief-code-row145-slur-height_r1_2026-11-27.md`; `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md`; both
  sources memos; `packages/score-parser/src/ties-and-slurs.ts` (564 lines); `arc-outline.ts` (99);
  `tuplet-bracket.ts` (81); `scripts/ratchets.json`.
- **Read in part:** `grace-draw.ts:150-200`; `staff-renderer.ts`, every `highestInk` and `lowestInk` line and
  `:3168-3232`; `OPEN.md:4529-4530` (the ruling) and `:3253-3255`; `row126-slur-clearance.test.ts:25-150`;
  `row129-bracketless-triplet.test.ts:80-130`; `staff-renderer.test.ts:296-440`; `n188-markings.test.ts:186-247`;
  `strophic-byte-baseline.test.ts:1-70`; `key-change.test.ts:176-210`; `review-fable-brief-row145_r1_2026-11-27.md:28-40`.
  `ARCHITECTURE.md` was searched for the four module names, not read through.
- **Gould extraction:** `~/Downloads/gould-vocal-engraving-rules_v7_2026-08-05.md`. Line 1 reads
  `# gould-vocal-engraving-rules_2026-08-05.md (v7)`. It holds 244 numbered rules. Rules 48, 71, 75, and 151 read as
  the brief words them.
- **Lane 111:** `gh api repos/DannMitton/Ilya/compare/a6ae4644...cloud-lane-111`, head `5e9e833a`, 8 commits ahead,
  none behind.
- **Not run:** no gate, no test, no render. Every figure of mine is arithmetic on the report's measured figures and is
  tagged INFERENCE.

## Findings

### 1. BLOCKING. Song 1's inputs are not in the repository, so a cloud lane cannot do step 0 or done-whens 1, 2, and 9

Brief `:91-92` (step 0), `:162-165`, `:175-177`. The report's renderings come from
`~/Downloads/_colleague-pages/run-2026-10-19/run/drops/song1.musicxml` (md5 `4f153ee6`),
`~/Downloads/_colleague-pages/truth/p02.musicxml` (md5 `d953b8d2`), and `songs/song1.pdf` read by the scan reader
(report `:62-66`). No tracked `.musicxml` or `.xml` has either md5. The scan reader stays on the Mac
(`AGENTS.md`, the cloud lane exception). The only tracked input that carries a slur over a numeral is
`packages/score-parser/src/fixtures/row126-song1-bars-9-10.musicxml`, which holds bars 9 and 10 and not bar 5. The
slur Dann called absurd, `m4-0-1`, exists in no tracked file.

Proposed replacement, for the **Branch** paragraph at `:8-9`, added after its last sentence:

> **Before the cut, the desk places two fixtures** under `packages/score-parser/src/fixtures/`, each with a
> `.provenance.md`: `a8-song1-drop.musicxml` (the drop, md5 `4f153ee6`) and `a8-song1-truth-p1.musicxml`
> (`truth/p02.musicxml`, md5 `d953b8d2`). `strophic-byte-baseline.json` gains their two hashes on the cut commit.
> "Song 1" in this brief means those two files. The scan rendering is the Mac's: the lane does not produce it, and
> the desk measures it after the merge.

Step 0 at `:91` then reads "for `a8-song1-drop`, `a8-song1-truth-p1`, the row 126 fixture, ...". Done-when 1 at
`:162` reads "sheet and Loupe, both song 1 fixtures".

### 2. BLOCKING. "With less air" is dropped, and the default branch cannot clear any measured tuplet slur

**The ruling.** `OPEN.md:4530` heads the ruling: "option 2, the slur goes above the numeral \"with less air\"".
The option as put to Dann was "slur over numeral with less air, or numeral over slur"
(`brief-code-row145-slur-height-measure-only_r2_2026-11-27.md:117`). The brief's point 3 at `:27` keeps "above it"
and loses "less air". Step 3 at `:123` and done-when 1 at `:163` keep the full `SLUR_CLEAR_SP`, 6 px, 1.09 sp. Dann
also read the phrase as a figure for the shallower curve, so the amount is not ruled. It is a JUDGEMENT the desk
owes before the lane runs.

**The arithmetic (INFERENCE, from the report's step 3 table, `:131-142`).** For a cubic with both control points
h above the chord, the curve stands `3u(1 - u)h` above the chord, and the rise is `0.75h`. At the 2.0 sp cap, h is
14.67 px. At f = 1/3 the model reproduces the report's present rises exactly (15.59, 3.89, 5.81, 4.78, 4.17, 4.32),
which checks it. "Lift" is the lift of the nearer end alone, with the rise held at the cap.

| slur (report row) | h above chord at the binding point | lift needed, clearance 1.09 sp, f 0.20 to 0.33 | lift needed, clearance 0.3 sp | rise if the lift stops at 1.0 sp, clearance 1.09 |
|---|---|---|---|---|
| drop bar 5, right corner, t 0.919 | 25.53 px | **4.19 to 4.40 sp** | 3.33 to 3.54 | 9.4 to 12.5 sp |
| drop bar 10, left corner, t 0.192 | 13.28 px | 1.23 to 1.45 | 0.25 to 0.47 | 2.27 to 2.59 |
| scan bar 5, bracket end, t 0.800 | 20.45 px | 2.83 to 3.05 | 1.85 to 2.06 | 4.0 to 4.6 |
| scan bar 5, numeral, t 0.327 (also binds once the cap holds) | 23.90 px | 3.74 to 3.84 | 2.56 to 2.67 | 4.0 to 4.2 |
| scan bar 10, t 0.216 | 13.34 px | 1.16 to 1.37 | 0.15 to 0.36 | 2.17 to 2.42 |
| truth p. 1 bar 5, t 0.573 | 25.75 px | 4.73 to 4.75 (both ends: 2.71) | 3.35 (both ends: 1.92) | 4.2 |
| truth p. 1 bar 10, t 0.175 | 13.23 px | 1.29 to 1.52 | 0.33 to 0.56 | 2.35 to 2.74 |
| fixture `row126`, t 0.167 | 13.21 px | 1.32 to 1.55 | 0.37 to 0.60 | 2.40 to 2.82 |

These are lower bounds: once an end lifts, the numeral's other corner or an inner note can bind.

**What the table says.**

- **Done-when 1 cannot be met as its first clause states it.** The numeral's demand stands 25.53 px, 4.64 sp, above
  the chord at a point 8 per cent of the span from the right end. A 2.0 sp rise gives 3.3 to 4.4 px there. A 1.0 sp
  lift gives 5.1 px. Together they reach 8.4 to 9.5 px of 25.5. Bar 5 goes to step 3.3 with a lift of about 4.2 to
  4.4 sp, inside the 5.0 maximum. With no clearance at all it still needs 3.0 to 3.2 sp.
- **With `SLUR_CLEAR_SP` kept, every one of the seven tuplet slurs lands in the exception list**, bar 10 included.
  The exception becomes the rule for the very case the lane exists for. The structural reason: the stack is 18.75 px,
  3.41 sp, above the run's highest note (report `:147`), and the default branch's reach is cap plus lift, 3.0 sp, at
  best.
- **At a clearance near 0.3 sp, bar 10 in all three renderings and the fixture clear inside the 1.0 sp default.**
  Bar 5 stays an exception in every rendering. `MARK_SLUR_CLEAR_SP` (`ties-and-slurs.ts:70`) is already 0.3.
- **What bar 5 then looks like:** a 2.0 sp arc whose right end stands about 3.3 to 4.4 sp above its own notehead,
  level with the numeral, with the chord tilted up to the right by about 7 to 9 degrees whatever the melody does.
  Dann called lifts of that size "exceptional" (20:58). It is the first system of song 1. He has not seen it.

Proposed replacement for point 3 at `:27`:

> 3. Over a "3", the slur goes above it, with less air than today: `SLUR_NUMERAL_CLEAR_SP` (new, JUDGEMENT, the
>    desk's default of 0.3 sp, the value `MARK_SLUR_CLEAR_SP` already uses), in place of `SLUR_CLEAR_SP` (1.09 sp)
>    at a bracket's line and a numeral's box. `SLUR_CLEAR_SP` is unchanged everywhere else.

Proposed replacement for done-whens 1 and 2 at `:162-165`:

> 1. **Song 1 bar 5 (`m4-0-1`), sheet and Loupe, both song 1 fixtures: rise at or under 2.0 sp**, against 15.60 and
>    16.42 today, with the slur above the numeral and clear of it by `SLUR_NUMERAL_CLEAR_SP`. **This slur is
>    expected in the exception list:** the desk's arithmetic gives a right-end lift of about 3.3 to 3.6 sp on the
>    drop. The report gives the measured lift, the chord's slope, and the picture, and the desk puts that picture to
>    Dann before the merge.
> 2. **Bar 10 (`m9-1-4`) and the row 126 fixture: at or under 2.0**, against 3.59 to 4.32, above the numeral, clear
>    by `SLUR_NUMERAL_CLEAR_SP`, with no end lifted more than `SLUR_END_LIFT_SP`. The desk's arithmetic gives 0.15
>    to 0.60 sp.

If the desk keeps 1.09 sp, done-when 2 must say that bar 10 is an exception too, at 1.2 to 1.6 sp.

### 3. AMENDMENT. Step 3 does not yet give one algorithm; a lane would guess at six points

Brief `:120-143`. The open points:

- **What a lift is measured from.** An end already stands above its head: at `levelAt` (`:352-359`), at the beam
  (`beamEnd`, `:393-406`), or at a bracket's level where the end is inside its span (`:387-390`). Done-when 1's
  "lifted by no more than 1.0 sp" has no zero.
- **Rise against lift.** After step 3.1 fails, does the rise stay at the cap while the end lifts, or fall back?
- **Which end, and how far, for two obstacles.** Scan bar 5 has one obstacle near each end. "Central" at `:129` has
  no number.
- **The existing end-moving rule.** It triggers on `SLUR_SHALLOW_APEX_SP` (2.18 sp, `:64`, `:460-461`), runs to the
  stem tip, and moves the end's x. "Inside the same one-space default" (`:140`) does not say whether the trigger
  becomes the cap, or whether a stem move counts toward the 1.0. The two `n188-markings` slurs run it ten steps
  today, 2.5 sp (report `:253-255`).
- **Halves and below slurs.** The end-moving rule skips halves (`:452`). A below slur is kept only while its lowest
  point stays within `inkBelow` (`:489`, `:513`). The brief is silent on both.
- **Step 3.4 against point 5.** Point 5 says the peak never climbs for a near-end obstacle. Step 3.4 raises the rise
  "as far as clearing needs", and the division by the shape function near an end is the present fault.

Proposed replacement for `:122-140`, from "Where an inner note" through "still fires anywhere":

> **Definitions.** An end's *default position* is where `geometry()` puts it today before `solve()`: `levelAt`,
> raised to `beamEnd` and to a bracket's level where those apply. An end's *lift* is its distance from that
> position, away from the notehead, at the same x. A constraint is *met* when the curve's outer edge at the
> constraint's x is at or beyond its level. The *rise* is 0.75h. The *cap* is on the rise.
>
> `geometry()` does this, and stops at the first step that meets every constraint:
>
> 1. **The law.** Rise = the law's value for the span; no lift.
> 2. **Flatten.** Raise the rise to the least value that meets every constraint, up to the cap.
> 3. **Lift, default.** Hold the rise at the cap. While a constraint is unmet: take the worst unmet constraint
>    (largest shortfall); lift the end nearer to it in x by `SLUR_END_STEP_SP` (0.25 sp, the existing constant);
>    where the constraint lies within the middle fifth of the span (t 0.4 to 0.6, JUDGEMENT), lift both ends by one
>    step. No end passes `SLUR_END_LIFT_SP = 1.0`.
> 4. **Lift, exception.** The same loop, to `SLUR_END_LIFT_MAX_SP = 5.0`. Listed in the report with bar and lift.
> 5. **Past the cap.** Hold the lifts. Raise the rise to the least value that meets every constraint whose shape
>    value is 0.5 or more (JUDGEMENT). A constraint nearer an end than that is never met by rise: the end goes on
>    lifting past 5.0 instead. Listed in the report.
>
> After the last step, lower the rise to the least value, not under the law's, that still meets every constraint
> with the lifts as they stand.
>
> **Halves.** Only the real end of an `in` or `out` half lifts. The free end stays at `floor`. A `through` slur
> takes the law alone.
>
> **Below slurs.** The same steps, mirrored. The test against `inkBelow` reads both ends as lifted and the curve's
> lowest point from step 4's function.
>
> **The existing end-moving rule** (`:448-481`) is replaced by steps 3 and 4. Its move of the end's x to the stem
> is kept: an end that lifts on a note whose stem points the slur's way takes the stem's x on its first step, and
> its lift is bounded by the smaller of the step's limit and `tip - SLUR_STEM_END_SP`. `SLUR_SHALLOW_APEX_SP` is
> deleted; the cap replaces it. The lane reports the two `n188-markings` slurs before and after.

The 0.4 to 0.6 band and the 0.5 shape value are mine and are JUDGEMENT. The desk may set others. What matters is
that the brief states a number in each place.

### 4. AMENDMENT. The cubic is coherent; four statements need tightening

Brief `:96-105` and `:135-137`.

- **The 0.75h claim holds**, for any f, where each control point is displaced h vertically from the chord at its own
  x. "Stand above the two ends at the same height h" (`:98-99`) can be read as one absolute y, which is wrong for a
  sloped chord.
- **f = 1/3 is today's parabola, exactly.** A cubic with control points inset one third of the chord and raised h is
  the degree-raised quadratic with control depth 1.5h. So the brief's range "0.2 to 0.33" (`:104`) includes no
  change at its upper end, and the third of the lane's three pictures shows the present shape at a lower rise.
- **The shape function is `3u(1 - u)` with u solved from x.** Along the span, `x(u) / S = 3u(1 - u)^2 f +
  3u^2(1 - u)(1 - f) + u^3`. Only at f = 1/3 is u equal to t. A lane that writes `3t(1 - t)` at f 0.2 draws a curve
  that misses its own constraints. At t 0.192 the true value is 0.532 at f 0.20 and 0.465 at f 1/3.
- **A smaller f steepens the ends.** The end slope is `(4/3) * rise / (f * S)`: 1.67 times the parabola's at f 0.20
  for the same rise. Dann's tripwire is the steep incline (20:52), so each f picture must state the end angle.
- **The taper's inner control changes.** `arc-outline.ts:56` and `:93` use `2 * midThick - endThick` because a
  quadratic reaches half way to its control. A cubic with both controls offset reaches three quarters, so the inner
  controls sit `endThick + (midThick - endThick) / 0.75` inside the outer ones. Feeding the quadratic's figure draws
  the stroke too thin, which is the N.125 defect in a new place. `staff-renderer.test.ts:370-372` and `:378-379` pin mid, end, and
  peak ink on the derived slur.
- **The law must be in stave spaces.** `Math.min(24, 10 + (xB - xA) / 20)` (`:237`, `:417`) is in px and does not
  scale. The tests render at `lineGap` 12 and 24 (`row126-slur-clearance.test.ts:121-130`, `staff-renderer.test.ts:426`).

Proposed replacement for `:98-105`, from "The two control points" through "says why":

> Each control point stands inset from its end by a fraction f of the chord, and displaced h vertically from the
> chord at that x. The curve's outer edge then stands `3u(1 - u)h` from the chord, where u is the curve's
> parameter, and its rise is 0.75h. Along the span, `x(u) / S = 3u(1 - u)^2 f + 3u^2(1 - u)(1 - f) + u^3`, so the
> height at a given x needs u solved from x (bisection is enough; x is monotonic for f up to 0.5). At f = 1/3 the
> curve is today's parabola exactly. The inner edge's two controls sit `endThick + (midThick - endThick) / 0.75`
> inside the outer two, so the ink is `midThick` at the middle and `endThick` at each end. One exported constant
> set names f. Ties keep the quadratic and `arcOutline` byte for byte; slurs call a new outline function.
>
> JUDGEMENT, the lane's to set and report: f, within 0.15 to 0.30. The lane reports pictures of song 1 bar 5 and
> one short slur at f 0.15, 0.20, and 0.25, beside f = 1/3 as the parabola at the same rise, with the end angle in
> degrees for each, then picks one and says why.

And for `:135-137`:

> In the cubic model the constraint's divisor is `3u(1 - u)` with u solved from the constraint's x. It is used only
> inside step 3's order, which never divides by it for a constraint near an end.

Add to step 2 at `:118`: "The law takes the span in stave spaces and returns stave spaces. It is converted with
`sp()`, so it draws the same proportion at every `lineGap`."

### 5. AMENDMENT. Step 2's 9.5 sp target rests on a slur nobody found, and raises every mid-length slur by 60 per cent

Brief `:113-116`.

- **Today a 9.5 sp slur with nothing under it rises 1.14 to 1.15** (report `:75`, bars 6 and 20). The target of 1.8
  to 2.0 makes those slurs 57 to 75 per cent taller. Dann's complaint is "much too tall, much too arched".
- **The picture's 1.80 was lifted by an obstacle.** The report says so: "a 1.80 rise is something lifting it"
  (`:88-92`). The brief turns it into a law target with "nothing under it".
- **It is above the three engines at that span:** MuseScore 1.16 at the peak; Finale 1.47 at the control point, less
  at the peak (`memo-slur-sources-finale-sibelius_r1_2026-11-27.md`, section C).
- **It steepens the ends:** 26 degrees today at 9.5 sp, 37 degrees at a 1.8 rise on a parabola, 45 at f 0.25
  (INFERENCE, `atan(4R / S)` and `atan((4/3)R / (fS))`).
- **A smooth exponential cannot meet both targets.** `2.0 * (1 - exp(-S / k))` held at or under 0.85 at 2.7 sp
  gives at most 1.71 at 9.5. Only a law that reaches the cap by about 11 sp and clips there meets both, which puts
  every slur longer than 11 sp at exactly 2.0.
- **The numbers carry no tag.** `AGENTS.md` requires a rule number or JUDGEMENT on every figure. The 0.70 to 0.85,
  the 1.8 to 2.0, and the 2.0 cap are JUDGEMENT. LilyPond's `height-limit` 2.0 is a parameter of a function the
  helper could not read (`memo-slur-engraving-sources_r1_2026-10-20.md`, section D), so "LilyPond's figure" does not
  source a visible rise.

Proposed replacement for `:113-116`:

> - JUDGEMENT. Span 2.6 to 2.7 sp: rise 0.70 to 0.85 (today 0.974 to 0.977; Dann's reading of the stroke's centre,
>   0.83 to 0.88, is 0.93 to 0.98 at the outer edge).
> - JUDGEMENT. Span 9.5 sp, nothing under it: **not pinned.** Today it is 1.15. The law keeps it between 1.15 and
>   1.5, and the lane shows song 1 bar 6 (9.44 sp) at its chosen law beside today's, for Dann's eye. Dann's
>   "beautiful" 1.80 was never found in the set and was lifted by something (report, "Picture 3 needs a
>   constraint").
> - JUDGEMENT. The default cap: 2.0 sp (Dann 2026-10-20 16:06 asked for a maximum and named no number; LilyPond's
>   `height-limit` is 2.0, and how that parameter maps to a visible rise is NOT ESTABLISHED).
> - The law is concave over the whole range of spans and never exceeds the cap.

### 6. AMENDMENT. Readers of the height: two sites are missing from the table, and one must be exempt

Brief `:145-149` and `:185-193`. My grep, on `b22eb658`, for `depth / 2`, `2 * t * (1 - t)`, `quadratic`,
`arcOutline`, `slopedArcOutline`, `SLUR_`, `highestInk`, `lowestInk`, and `data-slur` across `packages/` and
`apps/web/src`:

| site | reads | in the brief? |
|---|---|---|
| `ties-and-slurs.ts:417-446`, `geometry()` and `solve()` | law, `2t(1 - t)` at `:423` and `:440` | yes |
| `ties-and-slurs.ts:489`, `:513` | `(y1 + y2) / 2 + depth / 2` | yes |
| `ties-and-slurs.ts:496-500` | `2t(1 - t) * depth`, the bracket raise | yes |
| `ties-and-slurs.ts:237-240` | derived law; `highestInk` from the control | yes |
| **`ties-and-slurs.ts:558-561`, `drawPrintedSlurs`** | `control = (y1 + y2) / 2 + depth`, into `highestInk` and, for a below slur, `lowestInk` | **no** |
| **`ties-and-slurs.ts:164-167`, `:192-193`, the tie pass** | `apex = ey + depth / 2`; ink from the control | **must be named as exempt** |
| `ties-and-slurs.ts:58-64`, `:460` | `SLUR_SHALLOW_APEX_SP`, "half that at the apex" | named, fate not stated (finding 3) |
| `arc-outline.ts:46-99` | both outlines | yes |
| `grace-draw.ts:193-197` | depth; `:197` reserves `lowest` from the control | `:193` yes, `:197` no |
| `staff-renderer.ts:3364` | `highestInk` from `b.yBr` | yes |
| `staff-renderer.ts:3409` | the system's top from `highestInk` | consequence, not stated |

No reader outside `packages/score-parser` computes a slur's height. `Loupe.svelte:1094` moves `[data-slur-runon]`
elements whole and reads no geometry.

**The consequence the brief should state.** `drawPrintedSlurs` reserves the control point today, which for bar 5 is
171.6 px above the chord. The new reservation is the curve's own top. Every system with a slur gets a new top
(`staff-renderer.ts:3409`), so system heights, and with them page breaks, can move on any score with a slur.

Proposed replacement for step 4's last two sentences at `:148-149`:

> No slur reader keeps `depth / 2` or `2t(1 - t)`. The tie pass (`drawTies`, `:164-167`, `:192-193`) and
> `arcOutline` keep theirs, untouched. Grep for both, and list every site in the report with what it now calls.
> `drawPrintedSlurs` (`:558-561`) and `drawDerivedSlurs` (`:240`) reserve the curve's own outermost point and both
> ends, not a control point. The report gives each test system's viewBox top and height before and after, and says
> whether any page break moved.

Add one row to the table at `:185-193`:

> | `ties-and-slurs.ts` `drawPrintedSlurs` (`:558-561`) | `highestInk` and `lowestInk` from the control point | step 4 |

### 7. AMENDMENT. The tests and baselines this lane moves: done-when 8 names three, and there are more

Brief `:173-174`. Found by reading; none run.

**Tests that parse a slur's `Q` path and stop matching once the path is a cubic:**

- `row126-slur-clearance.test.ts:35-43`: `arcs`, `yAt`, `samples`. Every test in the file but `:113-131` uses them (`:62-74`,
  `:76-87`, `:90-111`, `:134-149`).
- `row126-slur-clearance.test.ts:113-131`, "what does not change": **four literal paths in `BEFORE`**, at `lineGap`
  5.5 and 12. All four change. The describe's name becomes false and needs Dann's eye or the desk's word.
- `row126-slur-clearance.test.ts:134-149`, test e: pins the end-moving rule's move of x to the stem on a below slur.
  Its result depends on finding 3.
- `row129-bracketless-triplet.test.ts:92-97`: `arcs`, `yAt`; used at `:107-114` and `:116-125`.
- `n188-markings.test.ts:242`: reads the last x of a `data-slur-half="out"` path through a `Q` pattern.
- `staff-renderer.test.ts:309-330`, `arcInk`: a two-`Q` pattern, used for the derived slur at `:362-384` (mid, end,
  and peak ink, "one design" with the tie) and for the tie. The tie's use stays. The slur's needs a cubic reader.
  `:428` reads the derived slur's `sy` through `M` alone and survives.

**Byte baselines:**

- `packages/score-parser/src/approval/__approved__/`: all six SVGs (`renderDemo`, `renderDemoDotted`,
  `renderDemoUnmeasured`, each `.primitive` and `.smufl`) carry one `data-slur` path. All six move.
- `apps/web/src/lib/melody/strophic-byte-baseline.json`: 208 hashes at `b22eb658`, 209 after lane 111. Every score
  that draws a slur moves. 127 of the 218 tracked `.musicxml` files carry `<slur`; the scores that draw a derived
  slur are more. The count that moves is NOT ESTABLISHED until the lane runs it. The test's header says the file was
  written "on the base commit and never again", and each later re-take is recorded there by name.
- `packages/score-parser/src/key-change.test.ts:186-193`: md5 per file; `n188-markings` and
  `row126-song1-bars-9-10` move for certain.
- `apps/web/src/lib/approval/__approved__/sunless-01-engraved.primitive.svg`: carries no slur path today, so it
  moves only if a system's top moves. Expected unchanged.

**Count-only tests, expected unchanged:** `grace-draw.test.ts:53`, `slur-seat.test.ts:181-186`,
`n188-markings.test.ts:198-208`, `:221`, `:232-235`, `:399`, `:415-417`, `loupe-render.test.ts:248-267` (ties).

Proposed replacement for done-when 8 at `:173-174`:

> 8. **Tests and baselines.** Read before any change: `row126-slur-clearance.test.ts` (whole file),
>    `row129-bracketless-triplet.test.ts:92-125`, `n188-markings.test.ts:242`, `staff-renderer.test.ts:309-384`.
>    Their path readers move to the cubic through one shared test helper that calls step 4's function; what each
>    test asserts does not change. The four pinned paths at `row126-slur-clearance.test.ts:121-126` are re-taken and
>    the describe renamed; old and new paths go in the report. The six approved SVGs, the two `key-change.test.ts`
>    md5s, and `strophic-byte-baseline.json` are re-taken once, on the finished tree; the report lists every file
>    whose hash moved, and for each says "draws a slur" or stops. The header of `strophic-byte-baseline.test.ts`
>    records the re-take. A new unit test pins the curve function: its height at the middle is 0.75h, it meets a
>    given constraint, and at f = 1/3 it equals the quadratic.

### 8. AMENDMENT. Gould: three labels to correct, nothing invented

Brief `:43-54` and `:142`.

- **The p. 109 to 113 lines are the desk's paraphrase of Dann's scan, not Gould's words and not the extraction.**
  `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md:5` says "paraphrased"; only one phrase in items 1 to 10
  is marked as a quotation. The v7 extraction does not hold those pages (its rule 140 lists pp. 109, 112, and 122
  as not photographed). The brief sets the paraphrase in quotation marks under SOURCED. The content is carried
  faithfully. The label is wrong.
- **Rule 48 does not source the bracket raise.** It concerns two slurs (principal and alternative text, p. 451).
  Applied to a slur and a bracket it is INFERENCE. The code says the same: "Dorico's convention; Gould states no
  rule" (`ties-and-slurs.ts:305`).
- **Rules 48, 71, and 75 as quoted are the extraction's paraphrase**, which the Gould protocol allows when labelled.
- **Gould gives no lift limit and no slur-and-tuplet rule.** The brief says both, correctly.
- **One point where she does speak and the exception strains it:** a long slur is flattened "to stay close to the
  stave" (item 2). A 4 sp end lift takes the end away from the stave. That is Dann's agreed exception; the report
  should say so beside each exception.

Proposed replacement for `:45-50`:

> - The desk's paraphrase of Dann's scan, `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md` (these pages are
>   not in the v7 extraction and carry no rule number). Item 2, p. 109: the slur tilts between the first and last
>   note; aim for a consistent curve; a long slur is flattened, even flat in the middle, to stay close to the stave.
>   Item 5, pp. 110 to 111: the ends may sit as close as half a stave-space from the centre of a notehead. Item 8,
>   p. 113: her example draws a long slur over triplets passing outside the numeral (read from the picture; her
>   text states no slur-and-tuplet rule).

And for `:142`: "**The bracket raise for a slur wholly inside a run stays** (INFERENCE from Gould rule 48 and p. 113,
slurs within slurs: the shorter mark nests closer; Dorico's stated convention). It reads the new curve's apex."

`AGENTS.md` still names v6 and 226 rules. The file in use is v7 with 244. That is the desk's to correct, outside
this brief.

### 9. AMENDMENT. Ratchets: `staff-renderer.ts` is at its ceiling, and the brief allows a change there

`scripts/ratchets.json`: `staff-renderer.ts` ceiling 3413, file 3413 lines. Lane 111 lowers both to 3332. Brief
`:193` says "change only if step 4 needs it" and `:178-179` says no ceiling raised. So any change there is zero net
lines. `ties-and-slurs.ts` (564) and `arc-outline.ts` (99) are unlisted, so each is bound by `newFileMaxLines`,
1000. The law, the curve function with its inversion, and the lift loop fit, but they are pure geometry and want
their own tests.

Proposed addition to step 4, after its first sentence at `:147`:

> The law, the curve function, and the constant set live in a new module, `packages/score-parser/src/slur-curve.ts`,
> with its own test file. `ties-and-slurs.ts`, `arc-outline.ts`, and `grace-draw.ts` import from it.
> `staff-renderer.ts` is at its ratchet ceiling: a change there removes as many lines as it adds.

### 10. AMENDMENT. Done-whens 3 to 6: four small corrections

- **Item 3 (`:166`)** covers spans 2.6 to 2.7 only. The set's two-note slurs run 2.55 to 3.58 sp (report step 4).
  Replace with: "**Every slur of span under 3.6 sp with nothing to clear rises between 0.65 and 1.0**, and those of
  span 2.6 to 2.7 between 0.70 and 0.85."
- **Item 4 (`:167`)** says "step 3.4's list". Under finding 3's order the past-the-cap list is step 5. Name it by
  what it is: "except those listed as past the cap".
- **Item 5 (`:168`)** holds only for a slur with no lifted end. Add: "for slurs with no lift. A lifted slur's tilt
  is reported with its lift."
- **Item 6 (`:170-171`)** does not say how a touch is measured. Add: "A touch is any overlap between the slur's
  filled outline, sampled at 50 points on both edges, and the other element's box in the live DOM. Lane 111 draws a
  courtesy accidental as one glyph; read the accidental's box from the DOM, never from a glyph count."
- **Scaling.** Add an item: "The same score at `lineGap` 12 draws every slur's span, rise, and lift within 0.01 sp
  of its figures at 5.5."

### 11. NOTE. Lane 111 touches nothing this brief depends on; the cut order is right

`cloud-lane-111` (head `5e9e833a`) does not touch `ties-and-slurs.ts`, `arc-outline.ts`, `grace-draw.ts`, or
`tuplet-bracket.ts`. In `staff-renderer.ts` (+48, -129) its hunks are a block of constants after `METER_RUN_IN_SP`, `clampHyphenX`,
`inkMetrics`, `columnInk`, and the accidental draw inside `renderAnalyzedStaff`'s note loop (`:2705-2812` on `a6ae4644`). No `highestInk`, `lowestInk`,
`yBr`, bracket, or slur line is added or removed. It shifts every later line of the file by 81, lowers the ceiling to
3332, re-takes three strophic hashes and adds a fourth, and re-takes two `key-change.test.ts` md5s. So A8 must cut
after the merge, as the brief says, or the two lanes re-take the same baselines against each other. The brief cites
no `staff-renderer.ts` line number, so nothing in it goes stale.

### 12. NOTE. The ruling is carried faithfully

The five points at `:25-30` match the summary Dann agreed at `OPEN.md:4530`, and the 20:52, 20:55, and 20:57
quotations match. Two trims: the 20:59 quotation stops before "This seems like a good start?", and the 20:52
quotation omits his sentence choosing option 2 with "with less air" (finding 2). Dann also said at 20:52 "I lik emy
slurs as shallow parabolae segments" and ended on a question mark: "In favour of a flatter midsection?". The agreed
summary's point 2 settles it, and the f pictures are where he confirms it. Finding 4's parabola control picture
serves that.

### 13. NOTE. Separate rows, not this lane

- **The derived slur never sees a bracket** (report `:327-329`). A melisma over a triplet would cross the numeral.
  The brief lists it under "Not established"; it wants its own row beside the derived slur's tilt.
- **The numeral's top is not reserved in the system's height** (`staff-renderer.ts:3364` reserves `b.yBr`; the top
  is 4.75 px higher). Today the slur's over-reserve hides it. With exact reservations, a raised bare numeral with no
  slur over it relies on the 1 sp of headroom at `:3409`, which covers 4.75 px at `lineGap` 5.5 by 0.75 px.
- **`tuplet-bracket.ts` is in px** (`NUMERAL_PX` 11, half gap 7, drop 3.5, `yBr = minY - 8`). The stack a slur
  clears does not scale with `lineGap`, so finding 10's scaling item will show a difference at 12 on tuplet slurs.
  If it does, the lane reports it and does not repair it.
- **A lifted end is checked against nothing above it.** Bar numbers, markings on neighbouring notes, and the system
  above are not constraints on a lift of up to 5 sp. Not met in the set (report step 5). The lane's collision table
  (done-when 6) is the catch.
- **The grace slur** is a stroked path below, at grace size, anchored at `max(y1, y2)` (`grace-draw.ts:191-197`). It
  is a different object, and the one-line reason the brief allows is the honest outcome.
