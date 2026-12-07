# Brief r1: a slur's shape, as Dann ruled it (A8, QUEUE row 145)

2026-12-07, written by the desk (Opus 5.5) for a cloud lane. **Supersedes** `brief-code-row145-slur-height_r1_2026-11-27.md`
in its design. That brief's step 2 moved the numeral; Dann has since ruled that the slur goes over it. It also follows the
measure-only brief and its report, `report-desk-row145-slur-height-measure_r1_2026-12-07.md`, which every figure below
cites. **Fable review owed before a lane runs.**

**Branch:** cut from `Shane` only **after lane 111 (accidentals as printed) is merged**. Both lanes touch
`staff-renderer.ts`. Write the base commit at the head of the report.

## What a singer meets, and why this lane exists

She opens Sunless no. 1 and bar 5's slur rises like a tent pole. It measures 15.60 stave spaces at its outer edge on the
sheet and 16.42 in the Loupe (report, step 3). Dann called it "absurd" (2026-11-27), "ludicrous: much too tall, much too
arched" (2026-10-20 15:49), and reported it twice. The short slurs are "acceptable, not engraver-quality". Every slur Ilya
prints is a quadratic: one control point, a true parabola. To clear something near one end, a parabola must raise its
whole peak, so it climbs steeply.

## Dann's ruling, 2026-12-07 20:52 to 20:59 UTC (`OPEN.md`, row 145)

He agreed this summary, word for word (20:59, *"Yes, as long as these align with Goulsd (she is our authority), then I
feel comfortable implementing them and making alterations as we notice cases that don't work. We can refine as we
goo."*):

1. A slur's ends sit near its first and last notes, and it tilts with the melody.
2. Long slurs flatten through the middle. Short ones get the same gentler curve.
3. Over a "3", the slur goes above it.
4. To clear an obstacle, an end may lift about one staff space by default. More, up to about five, is allowed only where
   nothing else works, as the exception.
5. The peak never climbs steeply to clear something near one end.

His own words on the shape (20:52): *"The contour of the arc is the tripwire. I lik emy slurs as shallow parabolae
segments. To my eye, they look absurd when the arc of the slur traces a steep incline."* On the ends (20:55):
*"engravers will adjust the termini: if a slur would otherwise impose a steep parabola, the engraver will add \"air\"
between the anchoring notehead(s) and the terminus of the slur, allowing the slur's curve to flatten out and be
visuallt more gentle."* On contour (20:57): *"if the slur is grouping a line of rhythms on one pitch, I would expect the
slur to mirror this flatness? When the slur applies to a melody with wide leaps, I don't see any reason to impose a
flat slur contour?"*

His earlier direction stands with it (`INBOX.md:283-284`). 2026-10-20 16:06: *"adopt a maximum span away from the Stave
measures in staff spaces"*. 16:07: *"Can you make the rule flexible?"* The cap is a default that yields to notation.

## What Gould says (v7 extraction and the desk's page notes; she governs where she speaks)

- SOURCED, `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md` item 2, p. 109: the slur "tilts between the first
  and last note; aim for a consistent curve. A long slur is flattened, even flat in the middle, to stay close to the
  stave."
- SOURCED, item 5, pp. 110 to 111: the ends "may sit as close as half a stave-space from the centre of a notehead".
- SOURCED, item 8, p. 113: her example draws a long slur over triplets passing outside the numeral (read from the
  picture; her text states no slur-and-tuplet rule).
- SOURCED, rule 48: "the shorter of two slurs nests closest to the notes". Rule 71: "short syllabic slurs hug the
  noteheads; long syllabic slurs go above the stave". Rule 75: tuplet signs go "above the stave, well clear of the text".
- **Gould gives no limit on how far an end may lift.** The one and five stave-space figures in point 4 are JUDGEMENT
  defaults, Dann's agreed starting points, refined on cases.

## What the code does today, read at `8ad5e829` (Shane, 2026-12-07)

- **The curve is a quadratic.** `arc-outline.ts:58` and `:96` emit `Q`; the outer edge rises half the control depth.
  The stroke is 0.25 sp thick at its middle and 0.05 at its ends (Maestro's `engravingDefaults`), so the centreline
  rises 0.10 sp less than the outer edge (report, step 2). **Every height in this brief is the OUTER edge** unless it
  says otherwise.
- **The base law is a straight line in span.** `ties-and-slurs.ts` `geometry()`: `lift = Math.min(24, 10 + (xB - xA) / 20)`,
  so the outer rise is `0.909 + S / 40` stave spaces for a span of S (report, step 2). The same line is in
  `drawDerivedSlurs` (`:237` region) and `grace-draw.ts:193` has a third.
- **`solve()` divides by `room`.** Each constraint gives `need / room` with `room = max(2t(1 - t), 0.05)`, the quadratic's
  own shape function. Near an end, `room` is small, so the depth multiplies. On bar 5, `t` 0.919 gives `room` 0.149 and a
  multiplier of 6.7 (report, step 3).
- **The tuplet constraints are four points:** the bracket's ends and the numeral's two upper corners, each at
  `top + SLUR_CLEAR_SP` (6 px, 1.09 sp). For a bare numeral the four are two (report, step 3).
- **The end-moving rule never helps a tuplet slur.** It ran on all seven tuplet slurs and left after zero steps
  (report, step 3), because it moves an end only along its own stem.
- **`SLUR_SHALLOW_APEX_SP` (2.18 sp) is a trigger, not a clamp.**
- **Three readers assume the quadratic:** the below-slur test in `plan()` and `throughJobs()`,
  `(y1 + y2) / 2 + depth / 2`; the bracket raise in `plan()`, which samples `2t(1 - t) * depth`; and `highestInk`
  reservations (`:237` region: "the quadratic peaks at half the lift"). A new curve changes what all three must read.

## Scope

**In:** the printed slur's curve, its height law, how it clears a tuplet numeral or bracket (by flattening and lifting an
end, never by a steep peak), and every reader of its height. The grace slur's law (`grace-draw.ts:193`): bring it under
the same law, or state in one line why a grace slur differs.

**Out:** ties (a tie is flatter by convention, Gould rule 151, and is not changed). The stroke's taper and thickness.
Where the numeral is placed (it does not move: point 3). The derived melisma slur's level ends (see step 5). Rows 126 and
129's placements.

## Steps

### Step 0, a short base table, no code

Re-run the report's step 4 table on the cut commit, for song 1 (drop, scan, truth p. 1), the row 126 fixture,
`sunless-01-finale-lone-v`, and `sun3-2`. Record span, outer rise, chord slope, whether a numeral is under it, and the
binding constraint. This is the before column. The report's harness method (`How everything was measured`) is enough to
rebuild it.

### Step 1, the curve: a cubic with a flatter middle

Replace the quadratic with a cubic Bézier in both outline functions and in `geometry()`'s model. The two control points
stand above the two ends at the same height h, inset from each end by a fraction f of the span. For a symmetric cubic the
apex rises 0.75h, and the top is flatter than a parabola's at the same rise. One exported constant set names f and how
the rise follows from h. The taper (outer and inner edges, `slurMidpointThickness` and `slurEndpointThickness`) keeps
its present meaning. Ties keep the quadratic and `arcOutline` byte for byte.

JUDGEMENT, the lane's to set and report: f, within roughly 0.2 to 0.33. Smaller insets give longer flat tops. The lane
reports three pictures of song 1 bar 5 and one short slur at f 0.2, 0.25, and 0.33, then picks one and says why.

### Step 2, the height law: saturating, never steep

Replace the straight line with a concave law that rises quickly at short spans and flattens toward the cap. The three
published engines all use one; `memo-slur-sources-finale-sibelius_r1_2026-11-27.md` has their forms. Targets, outer
edge, at the shipping stave (5.5 px):

- span 2.6 to 2.7 sp: rise 0.70 to 0.85 (today 0.974 to 0.977; Dann's centreline reading 0.83 to 0.88);
- span 9.5 sp, nothing under it: rise 1.8 to 2.0 (Dann's "beautiful" picture, centre 1.80; that slur was never found in
  the set, report "Not established", so this target is a span, not a pinned slur);
- the default cap: 2.0 sp (Dann 2026-10-20 16:06; LilyPond's figure, from the 2026-10-20 sources memo).

The law is one named exported constant set, not numbers inline.

### Step 3, clearing an obstacle in Dann's order

Where an inner note, a numeral, or a bracket stands above the curve the law gives, `geometry()` tries these in order,
and stops at the first that clears with `SLUR_CLEAR_SP`:

1. **Flatten.** Raise h, so the flat top clears, up to the cap. A cubic raised this way keeps its steep part short; this
   is the remedy for an obstacle in the middle.
2. **Lift the end nearer the obstacle**, by up to `SLUR_END_LIFT_SP = 1.0` (new, JUDGEMENT, Dann-agreed default). The
   end moves straight away from its notehead, and the slur tilts. The far end stays on its note. Lifting on the side
   whose end is closer to the obstacle, in x, comes first; both ends lift only where the obstacle is central.
3. **Lift further, as the exception**, up to `SLUR_END_LIFT_MAX_SP = 5.0` (new, JUDGEMENT), still before the cap is
   passed. Every slur that takes this branch is listed in the report with its bar and its lift.
4. **Past the cap**, only where 1 to 3 cannot clear, and only as far as clearing needs (Dann 16:07: the cap yields to
   notation). Listed in the report.

**The peak never climbs to clear something near an end** (point 5). In the cubic model the division by `room` changes:
replace `2t(1 - t)` with the cubic's own shape function at the chosen f, and do not let it amplify a near-end
constraint. A near-end constraint is met by step 3.2, not by depth.

**The existing end-moving rule** (along the stem toward its tip) stays as one way an end can lift, inside the same
one-space default. The lane reports whether it still fires anywhere.

**The bracket raise for a slur wholly inside a run stays** (Gould rule 48: the shorter slur nests closer). It reads the
new curve's apex.

### Step 4, every reader of the height

The below-slur tests, the bracket raise, and every `highestInk` and `lowestInk` reservation read the new curve. One
exported function gives a curve's apex and its y at any x, and every reader calls it. No reader keeps
`depth / 2` or `2t(1 - t)`. Grep for both, and list every site in the report with what it now calls.

### Step 5, the derived melisma slur and the grace slur

- **Derived slur:** it takes the new law and the new curve. Its ends stay level at `sy` in this lane. Tilting them with
  the melody (point 1) is a follow-up row: the derived slur has no `geometry()`, and that is its own change. Report how
  many derived slurs on the test set span a leap of a third or more, so the row is sized.
- **Grace slur** (`grace-draw.ts:193`): it takes the law, or the report says in one line why it is a different object.

## Done when

All figures are outer-edge rises in stave spaces, read from the live DOM at `lineGap` 5.5, as the report measured them.

1. **Song 1 bar 5 (`m4-0-1`), sheet and Loupe, every rendering in step 0: rise at or under 2.0 sp**, against 15.60 and
   16.42 today, with the slur ABOVE the numeral, clear by `SLUR_CLEAR_SP`, and its right end lifted by no more than
   1.0 sp. If more is needed, the report shows the figure and the picture, and the slur is in the exception list.
2. **Bar 10 (`m9-1-4`) and the row 126 fixture: at or under 2.0**, against 3.59 to 4.32, above the numeral and clear.
3. **Short slurs of span 2.6 to 2.7: 0.70 to 0.85.**
4. **No slur on the set exceeds 2.0 sp** except those in step 3.4's list, each with its reason.
5. **A slur over notes on one pitch is level; a slur over a rising line tilts up with it**, shown by one picture each
   from the set, or from a fixture if the set has none.
6. **No collision.** No slur touches a notehead, stem, beam, accidental, numeral, bracket, or marking, reported per slur
   from the live DOM.
7. **Ties are unchanged**, byte for byte, on every fixture (`data-tie` paths).
8. **Pinned tests:** `row126-slur-clearance.test.ts:76-87` and `row129-bracketless-triplet.test.ts:107-114` and
   `:116-125` are read before any change. Every test whose result changes is named, with its old and new figures.
9. **Pictures**, before and after, desktop 1440 by 900 and phone 390 by 844: song 1 bars 5 and 10, sheet and Loupe;
   one short slur; the level and tilting slurs of item 5; every slur in the exception list. No words change, so English
   only.
10. **Gates 3, 4, and 5** at baseline or with every moved figure named; `node scripts/ratchets.mjs` OK, no ceiling
    raised.

## The numbers this lane changes, and every other site that computes them

`CONTRACT.md` section 4. The number is **a slur's height and curve**:

| site | computes | this lane |
|---|---|---|
| `ties-and-slurs.ts` `geometry()` and `solve()` | printed slur depth | steps 1 to 3 |
| `ties-and-slurs.ts` `plan()`, `throughJobs()` | below-slur test, bracket raise | step 4 |
| `ties-and-slurs.ts` `drawDerivedSlurs` | derived slur lift and `highestInk` | steps 2, 4, and 5 |
| `arc-outline.ts` `slopedArcOutline` | the printed slur's ink | step 1 |
| `arc-outline.ts` `arcOutline` | ties and derived slurs | ties unchanged; derived slur per step 5 |
| `grace-draw.ts:193` | grace slur depth | step 5 |
| `staff-renderer.ts` (the `highestInk` from brackets) | system top | read, change only if step 4 needs it |

## Not established

- Whether the f that looks best on bar 5 also looks best on a two-note slur. The lane's three pictures are the evidence;
  Dann rules on taste.
- Dann's "beautiful" slur was never found in the set.
- Whether a melisma over a triplet occurs in any tracked song. The derived slur never sees a bracket (report, step 5);
  none is met in the set.

## Reporting

One report, `docs/sessions/report-cloud-lane-NNN-a8-slur-shape_r1_<date>.md`, with the step 0 table, the f pictures,
the after table, the exception list, every reader site, and the gates. Push to the lane's own branch only, and open no
pull request.
