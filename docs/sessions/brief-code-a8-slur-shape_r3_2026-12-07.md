# Brief r3: a slur's shape, as Dann ruled it (A8, QUEUE row 145)

2026-12-07, written by the desk (Opus 5.5) for a cloud lane. r2 took every finding of Fable's review of r1
(`review-fable-brief-a8-slur-shape_r1_2026-12-07.md`: BLOCK, two blocking, eight amendments), mostly in its own
proposed words. r3 takes the delta review (`review-fable-brief-a8-slur-shape_r2_2026-12-07.md`: CLEAR WITH
AMENDMENTS, A to G) and Dann's ruling on the held-out song. **Supersedes** r1, r2, and, in its design, `brief-code-row145-slur-height_r1_2026-11-27.md`. That brief
moved the numeral; Dann has since ruled that the slur goes over it. Every measured figure below cites
`report-desk-row145-slur-height-measure_r1_2026-12-07.md` ("the report").

**Branch:** cut from `Shane` only **after lane 111 (accidentals as printed) is merged**. Both lanes re-take the same
baselines, and lane 111 lowers `staff-renderer.ts`'s ceiling to 3332. Write the base commit at the head of the report.

**Song 1's inputs, an excerpt by Dann's ruling.** The slur Dann called absurd is in song 1 of the 1967 Mussorgsky
collection («Где ты»), which is in his sealed, held-out set (QUEUE row 114). **Dann, 2026-12-07 21:32 UTC: "Option 1
please"**, the option put to him being "a short excerpt, bars 4 to 6 only", as row 126 already took bars 9 and 10. The
desk cut two excerpts and hands them to the lane through the project's files:

- `a8-song1-drop-bars-4-6.musicxml` (md5 `ee302886`): bars 4 to 6 of the homr drop (run 2026-10-19,
  `~/Downloads/_colleague-pages/run-2026-10-19/run/drops/song1.musicxml`, md5 `4f153ee6`), notes and notations
  unchanged; the score's opening attributes moved into bar 4, and one `<print new-system>` removed. No lyrics.
- `a8-song1-truth-bars-4-6.musicxml` (md5 `7b62191b`): bars 4 to 6 of the proofed truth page
  (`_colleague-pages/truth/p02.musicxml`, md5 `d953b8d2`), notes, notations, and lyrics unchanged.

**MEASURED by the desk** (a scratch vitest probe through `paginateScore`, Finale Maestro, `lineGap` 5.5, the default
page; removed after): each excerpt draws its bar 5 slur exactly as the whole file does. Drop: span 57.37 sp, rise
11.71 (bar 5 is the excerpt's first measure index after bar 4, so its id is **`m1-0-1`**; `m4-0-1` in the whole song).
Truth: span 45.89, rise 4.70 (**`m1-1-4`**; `m4-1-4` in the whole song). The report's 15.60 and 16.42 are the live
app's sheet and Loupe at their own widths; the lane measures its own before column in step 0.

**The lane's first commit places both** under `packages/score-parser/src/fixtures/`, after checking each md5 against
the prefix above (a mismatch stops the lane). Each gets a `<name>.musicxml.provenance.md` saying the above, including
that the song stays held out and only these bars are in the repository. The same commit adds their two keys to
`strophic-byte-baseline.json`, with the slur code untouched: `UPDATE_STROPHIC_BASELINE=1` on that tree must change two
lines and no other, or the lane stops and reports. `fixture-rule.test.ts` reads the truth excerpt (it has Cyrillic
lyrics) and must pass with no new `ALLOWED` entry; it does not read the drop. Step 0 is measured on this commit.
"Song 1" in this brief means those two excerpts. The scan rendering is the Mac's, and the desk measures it after the
merge.

## What a singer meets, and why this lane exists

She opens song 1 of the Mussorgsky collection and bar 5's slur rises like a tent pole: 15.60 stave spaces at its outer edge on the sheet,
16.42 in the Loupe (report, step 3). Dann called it "absurd" (2026-11-27), "ludicrous: much too tall, much too
arched" (2026-10-20 15:49), and reported it twice. The short slurs are "acceptable, not engraver-quality". Every slur
Ilya prints is a quadratic: one control point, a true parabola. To clear something near one end, a parabola must
raise its whole peak, so it climbs steeply.

## Dann's ruling, 2026-12-07 20:52 to 20:59 UTC (`OPEN.md`, row 145)

He agreed this summary (20:59: *"Yes, as long as these align with Goulsd (she is our authority), then I feel
comfortable implementing them and making alterations as we notice cases that don't work. We can refine as we goo."*):

1. A slur's ends sit near its first and last notes, and it tilts with the melody.
2. Long slurs flatten through the middle. Short ones get the same gentler curve.
3. Over a "3", the slur goes above it, **with less air than today** (option 2 as put to him: "slur over numeral with
   less air"). The amount is not ruled; see `SLUR_NUMERAL_CLEAR_SP` below.
4. To clear an obstacle, an end may lift about one staff space by default. More, up to about five, is allowed only
   where nothing else works, as the exception.
5. The peak never climbs steeply to clear something near one end.

His words on the shape (20:52): *"The contour of the arc is the tripwire. I lik emy slurs as shallow parabolae
segments. To my eye, they look absurd when the arc of the slur traces a steep incline."* On the ends (20:55):
*"engravers will adjust the termini: if a slur would otherwise impose a steep parabola, the engraver will add \"air\"
between the anchoring notehead(s) and the terminus of the slur, allowing the slur's curve to flatten out and be
visuallt more gentle."* On contour (20:57): *"if the slur is grouping a line of rhythms on one pitch, I would expect
the slur to mirror this flatness? When the slur applies to a melody with wide leaps, I don't see any reason to impose
a flat slur contour?"* On the lift (20:58): *"I believe I have seen Wagner scores where the spacing necessitated
several staff spaces, say up to five? We do see these in printed music, but they do stand out as exceptional."*

His earlier direction stands with it (`INBOX.md:283-284`). 2026-10-20 16:06: *"adopt a maximum span away from the
Stave measures in staff spaces"*. 16:07: *"Can you make the rule flexible?"* The cap is a default that yields to
notation.

## What Gould says (she governs where she speaks)

- The desk's paraphrase of Dann's scan, `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md`. These pages are
  not in the v7 extraction and carry no rule number. Item 2, p. 109: the slur tilts between the first and last note;
  aim for a consistent curve; a long slur is flattened, even flat in the middle, to stay close to the stave. Item 5,
  pp. 110 to 111: the ends may sit as close as half a stave-space from the centre of a notehead. Item 8, p. 113: her
  example draws a long slur over triplets passing outside the numeral (read from the picture; her text states no
  slur-and-tuplet rule).
- SOURCED, v7 extraction (paraphrase-then-*Fit* form): rule 48, the shorter of two slurs nests closest to the notes;
  rule 71, short syllabic slurs hug the noteheads, long ones go above the stave; rule 75, tuplet signs go above the
  stave, well clear of the text.
- **Gould gives no limit on how far an end may lift, and no slur-and-tuplet rule.** Every figure below is JUDGEMENT.
- **Where the exception strains her:** a long slur is flattened "to stay close to the stave" (item 2), and a large
  end lift takes the end away from it. That is Dann's agreed exception; the report says so beside each one.

## What the code does today, read at `b22eb658` (identical in `packages/` and `apps/` to `8ad5e829`)

- **The curve is a quadratic.** `arc-outline.ts:58` and `:96` emit `Q`; the outer edge rises half the control
  depth. The stroke is 0.25 sp thick at its middle and 0.05 at its ends (Maestro's `engravingDefaults`), so the
  centreline rises 0.10 sp less than the outer edge (report, step 2). **Every height in this brief is the OUTER
  edge.**
- **The base law is a straight line in span, in px.** `ties-and-slurs.ts:417` and `:237`:
  `Math.min(24, 10 + (xB - xA) / 20)`. At 5.5 px the outer rise is `0.909 + S / 40` sp for a span of S sp. It does
  not scale with `lineGap`. `grace-draw.ts:193` has a third law.
- **`solve()` divides by `room`,** `max(2t(1 - t), 0.05)` (`:423`, `:440`). Near an end, `room` is small: on bar 5,
  `t` 0.919 gives `room` 0.149, a multiplier of 6.7 (report, step 3).
- **The tuplet constraints** are the bracket's ends and the numeral's two upper corners, each at
  `top + SLUR_CLEAR_SP` (6 px, 1.09 sp); for a bare numeral, two points (report, step 3).
- **The end-moving rule** (`:448-481`) never helped a tuplet slur: zero steps on all seven (report, step 3). It
  triggers on `SLUR_SHALLOW_APEX_SP`, 2.18 sp (`:64`).

## Scope

**In:** the printed slur's curve, its height law, how it clears a tuplet numeral or bracket, and every reader of its
height. The derived slur's law and curve (its ends stay level; step 5). The grace slur's law, or one line on why it
differs.

**Out:** ties (flatter by convention, Gould rule 151; unchanged byte for byte). The stroke's taper values. Where the
numeral is placed (it does not move). The derived slur's tilt. Rows 126 and 129's placements. The separate rows in
"Not this lane" at the end.

## Steps

### Step 0, the base table, no code

On the first commit: every slur on `a8-song1-drop-bars-4-6`, `a8-song1-truth-bars-4-6`, `row126-song1-bars-9-10`,
`sunless-01-finale-lone-v`, `n188-markings`, and `sun3-2`. Record span, outer rise, chord slope, whether a numeral
or bracket is under it, the binding constraint, and each system's viewBox top and height. This is the before column.
The report's "How everything was measured" is enough to rebuild the harness.

### Step 1, the curve: a cubic with a flatter middle

The law, the curve function with its inversion, and the constant set live in a new module,
`packages/score-parser/src/slur-curve.ts`, with its own test file. `ties-and-slurs.ts`, `arc-outline.ts`, and
`grace-draw.ts` import from it.

Each control point stands inset from its end by a fraction f of the chord, and displaced h vertically from the chord
at that x. The curve's outer edge then stands `3u(1 - u)h` from the chord, where u is the curve's parameter, and its
rise is 0.75h. Along the span, `x(u) / S = 3u(1 - u)^2 f + 3u^2(1 - u)(1 - f) + u^3`, so the height at a given x
needs u solved from x (bisection is enough; x is monotonic for f up to 0.5). **At f = 1/3 the curve is today's
parabola exactly.** The inner edge's two controls sit `endThick + (midThick - endThick) / 0.75` inside the outer
two, so the ink is `midThick` at the middle and `endThick` at each end (the quadratic's `2 * midThick - endThick`
would thin the stroke, the N.125 defect again). One exported constant set names f. Ties keep the quadratic and
`arcOutline` byte for byte; slurs call a new outline function.

JUDGEMENT, the lane's to set and report: f, within 0.15 to 0.30. A smaller f gives a longer flat top but steeper
ends: the end slope is `(4/3) * rise / (f * S)`. The lane reports pictures of song 1 bar 5 and one short slur at
f 0.15, 0.20, and 0.25, beside f = 1/3 (the parabola) at the same rise, **with the end angle in degrees for each**,
then picks one and says why. Dann's tripwire is a steep incline.

### Step 2, the height law: concave, in stave spaces

The law takes the span in stave spaces and returns stave spaces, converted with `sp()`, so it draws the same
proportion at every `lineGap`. It is concave over the whole range of spans and never exceeds the cap. The three
published engines' forms are in `memo-slur-sources-finale-sibelius_r1_2026-11-27.md`.

- JUDGEMENT. Span 2.6 to 2.7 sp: rise 0.70 to 0.85 (today 0.974 to 0.977; Dann's reading of the stroke's centre,
  0.83 to 0.88, is 0.93 to 0.98 at the outer edge).
- JUDGEMENT. Span 9.5 sp, nothing under it: **not pinned.** Today it is 1.15. The law keeps it between 1.15 and 1.5,
  and the lane shows bar 6 of the excerpts (9.44 sp in the report) at its chosen law beside today's, for Dann's eye. His "beautiful" 1.80
  was never found in the set and was lifted by something (report, "Picture 3").
- JUDGEMENT. The default cap: 2.0 sp. Dann (2026-10-20 16:06) asked for a maximum and named no number; LilyPond's
  `height-limit` is 2.0, and how that parameter maps to a visible rise is NOT ESTABLISHED.

### Step 3, clearing an obstacle in Dann's order

**New constants, all JUDGEMENT:** `SLUR_NUMERAL_CLEAR_SP = 0.3` (the value `MARK_SLUR_CLEAR_SP` already has), used
in place of `SLUR_CLEAR_SP` at a bracket's line and a numeral's box only; `SLUR_CLEAR_SP` is unchanged everywhere
else. `SLUR_END_LIFT_SP = 1.0` (Dann's agreed default). `SLUR_END_LIFT_MAX_SP = 5.0` (Dann's "up to five").

**Definitions.** An end's *default position* is where `geometry()` puts it today before `solve()`: `levelAt`,
raised to `beamEnd` and to a bracket's level where those apply. An end's *lift* is its distance from that position,
away from the notehead, at the same x. A constraint is *met* when the curve's outer edge at the constraint's x is at
or beyond its level. The *rise* is 0.75h. The *cap* is on the rise.

`geometry()` does this, and stops at the first step that meets every constraint:

1. **The law.** Rise = the law's value for the span; no lift.
2. **Flatten.** Raise the rise to the least value that meets every constraint, up to the cap.
3. **Lift, default.** Hold the rise at the cap. While a constraint is unmet: take the worst unmet constraint
   (largest shortfall); lift the end nearer to it in x by `SLUR_END_STEP_SP` (0.25 sp, the existing constant); where
   the constraint lies within the middle fifth of the span (t 0.4 to 0.6, JUDGEMENT), lift both ends by one step. No
   end passes `SLUR_END_LIFT_SP`.
4. **Lift, exception.** The same loop, to `SLUR_END_LIFT_MAX_SP`. Listed in the report with bar and lift.
5. **Past the cap.** First, for each unmet constraint whose shape value `3u(1 - u)` is under 0.5 (JUDGEMENT): its
   nearer end goes on lifting in the same steps, past `SLUR_END_LIFT_MAX_SP`, until the constraint is met or the stem
   bound stops it. Then hold the lifts, and raise the rise to the least value that meets every constraint left.
   Listed in the report.

After the last step, lower the rise to the least value, not under the law's, that still meets every constraint with
the lifts as they stand.

In the cubic model a constraint's divisor is `3u(1 - u)` with u solved from the constraint's x. It is used only
inside this order, which never divides by it for a constraint near an end (point 5).

**Halves.** Only the real end of an `in` or `out` half lifts. The free end stays at `floor`. A `through` slur takes
the law alone.

**Below slurs.** The same steps, mirrored. The test against `inkBelow` (`:489`, `:513`) reads both ends as lifted and
the curve's lowest point from step 4's function.

**The existing end-moving rule** (`:448-481`) is replaced by steps 3 and 4. Its move of the end's x to the stem is
kept: an end that lifts on a note whose stem points the slur's way takes the stem's x on its first step, and its lift
is bounded by the smaller of the step's limit and `tip - SLUR_STEM_END_SP`. `SLUR_SHALLOW_APEX_SP` is deleted; the
cap replaces it. The lane reports the two `n188-markings` slurs that run that rule ten steps today (report, step 4),
before and after.

**The bracket raise for a slur wholly inside a run stays** (INFERENCE from Gould rule 48 and p. 113: the shorter mark
nests closer; Dorico's stated convention, `ties-and-slurs.ts:305`). It reads the new curve's apex.

### Step 4, every reader of the height

One exported function in `slur-curve.ts` gives a curve's apex and its offset at any x, and every slur reader calls
it. No slur reader keeps `depth / 2` or `2t(1 - t)`. The tie pass (`drawTies`, `:164-167`, `:192-193`) and
`arcOutline` keep theirs, untouched. Grep for both, and list every site in the report with what it now calls.
`drawPrintedSlurs` (`:558-561`) and `drawDerivedSlurs` (`:240`) reserve the curve's own outermost point and both
ends, not a control point. **Every system with a slur gets a new top** (`staff-renderer.ts:3409`, `:3328` after lane 111), so the report
gives each test system's viewBox top and height before and after, and says whether any page break moved.
`staff-renderer.ts` is at its ratchet ceiling: a change there removes as many lines as it adds.

### Step 5, the derived melisma slur and the grace slur

- **Derived slur:** it takes the new law and the new curve. Its ends stay level at `sy` in this lane. Tilting them
  with the melody (point 1) is a follow-up row: the derived slur has no `geometry()`. Report how many derived slurs on
  the test set span a leap of a third or more, so the row is sized.
- **Grace slur** (`grace-draw.ts:193`, and its reservation at `:197`): it takes the law, or the report says in one
  line why it is a different object.

## Done when

All figures are outer-edge rises in stave spaces, read from the live DOM at `lineGap` 5.5, as the report measured
them.

1. **Song 1 bar 5, sheet and Loupe: rise at or under 2.0 sp** on both excerpts, above the numeral and clear of it by
   `SLUR_NUMERAL_CLEAR_SP`.
   - **Drop excerpt, `m1-0-1`** (11.71 today in the desk's probe): **expected in the exception list.** Fable's
     arithmetic on the live sheet's geometry gives a right-end lift of about 3.3 to 3.6 sp (review r1, finding 2,
     INFERENCE). The report gives the measured lift, the chord's slope, and the picture, and **the desk puts that
     picture to Dann before the merge.**
   - **Truth excerpt, `m1-1-4`** (4.70 today): bound near its middle (`t` 0.573 in the report), so both ends lift,
     about 1.9 sp each by Fable's arithmetic (INFERENCE): also in the exception list, with its picture.
2. **Bar 10 of the row 126 fixture (`row126-song1-bars-9-10`): at or under 2.0**, against 4.32 today (report, step 3),
   above the numeral, clear by `SLUR_NUMERAL_CLEAR_SP`, with no end lifted more than `SLUR_END_LIFT_SP`. Fable's
   arithmetic gives 0.37 to 0.60 sp. The scan's bar 10 (3.59) is the Mac's, measured by the desk after the merge.
3. **Every slur of span under 3.6 sp with nothing to clear rises between 0.65 and 1.0**, and those of span 2.6 to
   2.7 between 0.70 and 0.85.
4. **No slur on the set exceeds 2.0 sp** except those listed as past the cap, each with its reason.
5. **For slurs with no lift: a slur over notes on one pitch is level; a slur over a rising line tilts up with it**,
   one picture each, from the set or a fixture. A lifted slur's tilt is reported with its lift.
6. **No collision.** A touch is any overlap between the slur's filled outline, sampled at 50 points on both edges,
   and another element's box in the live DOM: notehead, stem, beam, accidental, numeral, bracket, or marking. Lane 111
   draws a courtesy accidental as one glyph; read the accidental's box from the DOM, never from a glyph count.
   Reported per slur.
7. **Ties are unchanged**, byte for byte, on every fixture (`data-tie` paths).
8. **Tests and baselines.** Read before any change: `row126-slur-clearance.test.ts` (whole file),
   `row129-bracketless-triplet.test.ts:92-125`, `n188-markings.test.ts:242`, `staff-renderer.test.ts:309-384`.
   Their path readers move to the cubic through one shared test helper that calls step 4's function; what each test
   asserts does not change. The four pinned paths at `row126-slur-clearance.test.ts:121-126` are re-taken and the
   describe renamed; old and new paths go in the report. Test e at `:134-149` follows step 3's kept stem move. The six
   approved SVGs in `packages/score-parser/src/approval/__approved__/`, the md5s in `key-change.test.ts`'s `BASELINE` block (from `:186`), and
   `strophic-byte-baseline.json` are re-taken once more, on the finished tree (the two new keys move with the rest); the report lists every file whose hash
   moved, and for each says "draws a slur" or stops. The header of `strophic-byte-baseline.test.ts` records the
   re-take. A new unit test pins the curve function: its height at the middle is 0.75h, it meets a given constraint,
   and at f = 1/3 it equals the quadratic.
9. **Scaling.** The same score at `lineGap` 12 draws the span, rise, and lift of every slur with no numeral or
   bracket under it within 0.01 sp (JUDGEMENT) of its figures at 5.5. A slur over a numeral or bracket differs,
   because `tuplet-bracket.ts` is in px; the lane reports each difference and does not repair it.
10. **Pictures**, before and after, desktop 1440 by 900 and phone 390 by 844: song 1 bars 5 and 10, sheet and Loupe;
    bar 6 of the excerpts (the 9.44 sp slur in the report); one short slur; the level and tilting slurs of item 5; every slur in the
    exception and past-the-cap lists; the f pictures of step 1. No words change, so English only.
11. **Gates 3, 4, and 5** at baseline or with every moved figure named; `node scripts/ratchets.mjs` OK, no ceiling
    raised.

## The numbers this lane changes, and every other site that computes them

`CONTRACT.md` section 4. The number is **a slur's height and curve**:

| site | computes | this lane |
|---|---|---|
| `slur-curve.ts` (new) | the law, the curve, its inversion, apex and offset | steps 1, 2, 4 |
| `ties-and-slurs.ts` `geometry()`, `solve()` (`:417-481`) | printed slur depth and lifts | steps 1 to 3 |
| `ties-and-slurs.ts` `plan()`, `throughJobs()` (`:489`, `:496-500`, `:513`) | below-slur test, bracket raise | step 4 |
| `ties-and-slurs.ts` `drawPrintedSlurs` (`:558-561`) | `highestInk` and `lowestInk` from the control point | step 4 |
| `ties-and-slurs.ts` `drawDerivedSlurs` (`:237-240`) | derived slur lift and `highestInk` | steps 2, 4, 5 |
| `ties-and-slurs.ts` `drawTies` (`:164-167`, `:192-193`) | tie depth and ink | **exempt, unchanged** |
| `arc-outline.ts` `slopedArcOutline` | the printed slur's ink | step 1 (a new slur outline) |
| `arc-outline.ts` `arcOutline` | ties | unchanged |
| `grace-draw.ts:193`, `:197` | grace slur depth and reservation | step 5 |
| `staff-renderer.ts:3364`, `:3409` (`:3283` and `:3328` after lane 111) | system top from brackets and `highestInk` | read; net zero lines if changed |

## Not established

- Whether the f that looks best on bar 5 also looks best on a two-note slur. The lane's pictures are the evidence;
  Dann rules on taste.
- Dann's "beautiful" slur was never found in the set.
- How LilyPond's `height-limit` maps to a visible rise.
- How many baselines move: 127 of 218 tracked `.musicxml` files carry `<slur`; derived slurs add more.

## Not this lane (desk rows)

The derived slur never sees a bracket (report, step 5). The numeral's top is not reserved in the system's height
(`staff-renderer.ts:3364`, `:3283` after lane 111). `tuplet-bracket.ts`'s constants are px and do not scale. A lifted end is checked against
nothing above it (a bar number, a marking). The derived slur's tilt with the melody.

## Reporting

One report, `docs/sessions/report-cloud-lane-NNN-a8-slur-shape_r1_<date>.md`, with the step 0 table, the f pictures
and end angles, the after table, the exception and past-the-cap lists, every reader site, every moved baseline, and
the gates. Push to the lane's own branch only, and open no pull request.
