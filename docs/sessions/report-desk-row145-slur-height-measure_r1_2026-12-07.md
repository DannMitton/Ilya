# Report r1: a slur's height, the measure only (QUEUE row 145)

2026-12-07, Code (Opus 5.5) for the desk, on the brief
`brief-code-row145-slur-height-measure-only_r2_2026-11-27.md` (md5 `ea9b3cb7`).

**Read from:** branch `Shane`, HEAD `a6ae4644`, working tree dirty in `docs/` only (three `docs/memory` files
modified, eleven untracked briefs and reviews). No file under `apps/` or `packages/` was changed. No writing git
command was run. This report is the only file written to the repository.

## The short answers

1. **The brief's stop condition is met.** The base law binds on picture 4 (the short slurs): every short slur in
   every rendering of song 1 is a printed slur whose height is the base law alone. It does not bind on pictures 1 and
   2, where a tuplet numeral binds. Picture 3 could not be matched. Steps 2 to 5 ran anyway, because they are
   measurement only and the caller asked for them.
2. **`lineGap` is 5.5 in every render measured**, page and loupe, desktop and 390x844, read from the five staff
   lines of each system in the live DOM. The app never passes another: `MarkupPane.svelte:286` defaults
   `engraving = ENGRAVING_DEFAULTS` and `engraving.ts:35` sets `lineGap: 5.5`.
3. **Why 0.98 is not 0.85 (step 2):** the law's reading and the stave size are right; the desk's pixel figures fit
   the **centre of the stroke**, not its outer edge. The law sets the outer edge; Finale Maestro's slur is 0.25 sp
   thick at its middle and 0.05 sp at its ends, so the centreline's rise is the outer rise less 0.10 sp.
4. **Pictures 1 and 2 are the bare tuplet numeral**, pinned at one of its top corners close to one end of the slur,
   in song 1 bar 5 (first system) and bar 10. Their exact figures are NOT ESTABLISHED: no rendering of song 1 I could
   make reproduces the desk's spans and rises, though every one reproduces the mechanism.
5. **Trimming the clearance alone is not enough** on bar 5: the division by `room` at the numeral's corner, not the
   18.75 px stack, makes most of the height.

## How everything was measured

**Instrumentation without touching the tree.** A headless Chromium (Playwright from `apps/web`'s own
`node_modules`) opened `http://sunless.localhost:5173/` on the running dev server, with service workers blocked, a
fresh browser context per song (so no stored song anywhere was touched), at 1440x900 and, for song 1, at 390x844
with touch. The context intercepted the dev server's transformed `packages/score-parser/src/ties-and-slurs.ts` and
served it with probes added by string replacement (it throws if any anchor is missing). The probes record, for every
printed slur `geometry()` returns: the base lift, every constraint `solve()` evaluated (each inner note's `t`,
`room`, chord, level and which `clearAt` term set it; each of the four bracket points), the first and final depth,
whether the end-moving loop at `:461` ran, how many steps it took, and whether it left at `:463`. Derived slurs record
`sy` and `lift` at `:237`. Nothing else in the module changed, so the drawing is the shipping drawing.

**Every figure below is measured from the live DOM**: each `path[data-slur-printed]` or `path[data-slur]` on the
MELODY sheets (`.markup-paper-container`), parsed from its `d`, in the system SVG's own coordinates; `lineGap` is the
median gap of that system's five staff lines. Each DOM path was matched to its probe record by its first six
coordinates and its id. "Span" is the horizontal distance between the outline's two terminals; "rise" is the
vertical height of the arc above the chord at its middle, which for this quadratic is exactly half the control
depth. Three rises are given where it matters: the **outer** edge (what the law and `solve()` set), the **centre**
of the stroke, and the **inner** edge.

**Harness:** `/private/tmp/claude-502/s/331548199049/scratchpad/row145/` (`patch.mjs`, `harness.cjs`, `loupe.cjs`,
`analyse.cjs`, `stack.cjs`, `above.cjs`, `table.cjs`; raw output in `out/`). The scratchpad does not survive the
session; the method above is enough to rebuild it.

**Line numbers.** Every line the brief cites in `ties-and-slurs.ts`, `staff-renderer.ts` (`:2215`, `:2252`),
`tuplet-bracket.ts` (`:40-42`), `engraving.ts:35`, and `grace-draw.ts:193` was re-read at `a6ae4644` and says what the
brief says. No drift.

## Step 1: the four pictures

### What was rendered (the candidates)

| source | what it is | how loaded |
|---|---|---|
| song 1, drop | `~/Downloads/_colleague-pages/run-2026-10-19/run/drops/song1.musicxml`, the file Dann dropped on 2026-10-20 (QUEUE row 129), no lyrics | MusicXML upload |
| song 1, scan | `songs/song1.pdf` read by today's reader in the app (2 pages, 93 s), 82 syllables seated | PDF upload |
| song 1, truth p. 1 | `~/Downloads/_colleague-pages/truth/p02.musicxml` | MusicXML upload |
| song 1, truth p. 2 | `truth/f1-001.musicxml` | MusicXML upload |
| song 1, loupe | the drop, loupe raised on bars 5, 6, 10, 15, 20, and 23 | real mouse click on the bar's first `data-hit` |
| song 2, drop | `run/drops/song2.musicxml` | MusicXML upload |

### The matches

| picture (desk's figures) | best candidate | printed or derived | lineGap | binding constraint | measured span / rise (outer, centre) | agrees? |
|---|---|---|---|---|---|---|
| **"absurd"**, 22.60 / 9.88 | song 1 bar 5 (index 4, first system), slur `m4-0-1` over the sixteenth run | printed, above, not an inside job | 5.5 | the **bare numeral's right top corner** (row 129 bare 3), at `t` 0.92, `room` 0.15 | drop: 28.51 / 15.60, 15.50. Loupe: 23.37 / 16.42. Truth p. 1: 19.87 / 4.78. Scan: 28.36 / 5.81 (bracketed run's right end, `t` 0.80) | **NO.** Mechanism matches; figures NOT ESTABLISHED |
| **triplet, "poor"**, 8.10 / 3.21 | song 1 bar 10 (index 9), slur `m9-1-4` to `m9-3-8` | printed, above, **not an inside job: it starts on the run's first note and ends one note past it** (placed 10 to 13, run 10 to 12) | 5.5 | the **bare numeral's left top corner**, `t` 0.17 to 0.23, `room` 0.28 to 0.35 | drop: 9.00 / 3.89, 3.79. Scan: 8.33 / 3.59, 3.49. Truth p. 1: 8.06 / 4.16. Loupe: 11.98 / 3.46. Fixture `row126-song1-bars-9-10`: 7.64 / 4.32 | **Close, not exact.** The scan is nearest (ratio 0.430 against 0.396). Identity probable; figures NOT ESTABLISHED |
| **"beautiful"**, 9.50 / 1.80 | none | | | | every slur near 9.5 sp in song 1 is base law: 9.44 / 1.14 (bar 6), 9.57 / 1.15 (bar 20), 9.55 / 1.15 (truth p. 2, bar 10), loupe 9.19 / 1.14 | **NOT ESTABLISHED** |
| short slurs, **"acceptable"**, 2.60 to 2.70 / 0.83 to 0.88 | song 1's two-note slurs, bars 15 to 19 and 23 to 26 (many, identical) | **printed**, above; three of them are inside jobs under a raised bare 3 | 5.5 | **the base law** (`:417`); nothing in `solve()` asks more | drop: 2.57 / 0.97 outer, 0.87 centre, 0.77 inner; 2.85 / 0.98, 0.88, 0.78. Truth p. 2: 2.56 / 0.97, 0.87. Scan: 2.75 to 2.98 / 0.98, 0.88 | **Yes, on the centreline** (see step 2) |

**What was tried for the unmatched figures.** All six renderings above, at desktop width; song 1 also at 390x844,
which drew the same seven systems with identical coordinates (the sheet is a fixed letter page). Code that sets
layout has not changed since Dann's pictures of 2026-11-27 (`git log --since=2026-11-26` on `packages/score-parser/src`
and `apps/web/src/lib/melody` shows only `5700f2db`, the loupe's lead hyphen, and `6b30eb79`, Corrections' Length
marks). So the gap is in the input, not the code: Dann's song 1 on 2026-11-27 was a reading or a seating I do not
have (his stored song lives in his own browser's IndexedDB, which a fresh context cannot read). **A lead the desk can
take:** if the Browser pane's default origin still holds the song the desk looked at on 2026-11-27 01:0x, reading
its first system's `data-slur-printed` paths there, without uploading anything, would settle pictures 1 and 2. I did
not do it, under this lane's rule to use only a scratch Playwright context.

**Picture 3 needs a constraint.** At 9.5 sp the base law gives 1.15 outer and 1.05 centre, so a 1.80 rise is
something lifting it (an inner note's stem or beam, a mark, a ledger note, or a bracket). The only obstacle-lifted
slurs near that ratio in the whole set are in the fixture `n188-markings` (11.24 / 2.58 and 18.34 / 2.42, both bound
by an inner beamed stem with the end-moving rule run out), which are not song 1 or 2. Which slur Dann called
beautiful is NOT ESTABLISHED.

**Picture 2 inside or past its run:** past it, in every rendering. The bar 10 slur covers the three notes of the bare
triplet and the note after it, so `:532` sends it to the ordinary jobs and it passes over the numeral. The other
triplet slurs in song 1 (bar 9, bar 15, bar 26 in the drop) are wholly inside their runs, are planned first, sit under
the numeral at the base law, and raise the numeral by up to 18 px (bar 15: `yBr` 77.00 raised to 58.65).

## Step 2: why 0.98 is not 0.85

The arithmetic, at `lineGap` 5.5:

- `:417` and `:237`: control depth `lift = 10 + span_px / 20` px. The quadratic's apex is half its control depth, so
  the outer edge rises `5 + span_px / 40` px, which is `0.909 + S / 40` staff spaces for a span of S spaces. At S
  2.60, 2.65, and 2.70: **0.974, 0.975, 0.977.**
- Finale Maestro's `engravingDefaults` (`apps/web/static/fonts/finale-maestro/FinaleMaestro.json`):
  `slurMidpointThickness` 0.25, `slurEndpointThickness` 0.05. `arcOutline` and `slopedArcOutline`
  (`arc-outline.ts:46-60`, `:81-96`) draw the outer edge on the nominal arc and the inner edge 0.05 sp inside at the
  terminals and 0.25 sp inside at the middle. So the **inner edge rises 0.20 sp less** than the outer, and the
  **centre of the stroke 0.10 sp less**.
- Centreline at 2.60 to 2.70: **0.874 to 0.877.** Inner edge: 0.774 to 0.777.
- Measured in the live DOM, song 1 drop, span 2.57: outer **0.97**, centre **0.87**, inner **0.77**; span 2.85:
  0.98, 0.88, 0.78. The figures agree with the arithmetic to the second decimal.

**Answer:** the stave size (5.5) and the law's reading are both right. The desk's pixel measurement is the term that
differs: its 0.83 to 0.88 fits the rise of the stroke's centre (0.87 to 0.88), and its low end lies between the
centre and the inner edge, which a pixel or two of reading error explains at screenshot resolution (INFERENCE: I do
not have the pictures). **A build brief that sets a target rise must say which edge it means**; the code's `depth` is
the outer edge's.

The same offset applies to all four of the desk's figures: each desk rise is most likely about 0.10 sp below the
outer-edge rise the code computes (INFERENCE, from picture 4 alone).

## Step 3: the clearance stack, per tuplet slur

Every slur that passes over a tuplet in the test set (inside jobs are listed in step 4; they meet no bracket
constraint). Pixels are renderer coordinates at `lineGap` 5.5; `clear` is `sp(SLUR_CLEAR_SP)`, 6 px. `h` is how far
the demanded level stands above the chord at the binding point; the control depth is `h / room` and the outer rise
half of it.

| render | slur | run | minY | yBr | numeral top | demand (top less clear) | stack above minY | binding point | t | room | chord y | h | depth | outer rise |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| song 1 drop | bar 5 `m4-0-1` | bare 3, placed 8 to 10 | 85.00 | 77.00 | 72.25 | 66.25 | 18.75 px, 3.41 sp | right corner x 473.5 | 0.919 | 0.149 | 91.78 | 25.53 px, 4.64 sp | 171.6 px | **15.60 sp** |
| song 1 drop | bar 10 `m9-1-4` | bare 3, 10 to 12 | 81.33 | 73.33 | 68.58 | 62.58 | 18.75 px | left corner x 287.8 | 0.192 | 0.310 | 75.86 | 13.28 px, 2.41 sp | 42.8 px | **3.89 sp** |
| song 1 scan | bar 5 `m4-0-1` | bracketed 3, 7 to 8 | 85.00 | 77.00 | 72.25 | 66.25 | 18.75 px | bracket right end x 452.9 | 0.800 | 0.320 | 91.45 | 20.45 px, 3.72 sp | 63.9 px | **5.81 sp** |
| song 1 scan | (same slur) | bare 3, 4 to 6 | 85.00 | 77.00 | 72.25 | 66.25 | 18.75 px | left corner x 379.1 | 0.327 | 0.440 | 90.15 | 23.90 px | 54.3 px | 4.93 sp, not binding |
| song 1 scan | bar 10 `m9-1-4` | bare 3, 10 to 12 | 81.24 | 73.24 | 68.49 | 62.49 | 18.75 px | left corner x 271.9 | 0.216 | 0.338 | 75.83 | 13.34 px | 39.5 px | **3.59 sp** |
| truth p. 1 | bar 5 `m4-1-4` | bare 3, 3 to 5 | 85.00 | 77.00 | 72.25 | 66.25 | 18.75 px | right corner x 163.0 | 0.573 | 0.489 | 92.00 | 25.75 px | 52.6 px | **4.78 sp** |
| truth p. 1 | bar 10 `m9-1-4` | bare 3, 2 to 4 | 81.33 | 73.33 | 68.58 | 62.58 | 18.75 px | left corner x 109.6 | 0.175 | 0.289 | 75.82 | 13.23 px | 45.7 px | **4.16 sp** |
| fixture `row126-song1-bars-9-10` | `m1-1-4` | bare 3, 10 to 12 | 81.33 | 73.33 | 68.58 | 62.58 | 18.75 px | left corner x 264.5 | 0.167 | 0.278 | 75.79 | 13.21 px | 47.5 px | **4.32 sp** |
| song 1 drop, loupe | bar 5 | bare 3 | | | | | 18.75 px | right corner | 0.923 | 0.141 | | | | **16.42 sp** (span 23.37) |
| song 1 drop, loupe | bar 10 | bare 3 | | | | | 18.75 px | left corner | 0.227 | 0.351 | | | | **3.46 sp** (span 11.98) |

**Two facts about the points.** For a bare numeral, `bracketSpan` sets `xa`, `xb` to `midX ± 7`
(`tuplet-bracket.ts:62-63`), so the bracket's two "end" points and the numeral's two "corner" points in `solve()`
(`:432-435`) are the same two points at the same level; the probe names the first, but they are one constraint. And
in every case the stack is exactly 8 + 4.75 + 6 = **18.75 px, 3.41 sp**, above `minY`; none of these runs had been
raised by an inside slur.

**Is trimming the clearance enough on its own?** Arithmetic on the measured `h` and `room` (INFERENCE, not run):

| slur | outer rise now | with `clear` 0 at the bracket | with the whole 18.75 px stack gone |
|---|---|---|---|
| drop bar 5 | 15.60 | 11.92 | 4.14 |
| drop bar 10 | 3.89 | 2.13 | base law (1.13) |
| scan bar 5 | 5.81 | 4.11 | 0.48, so base law (1.62) |
| scan bar 10 | 3.59 | 1.97 | base law |
| truth p. 1 bar 5 | 4.79 | 3.67 | 1.30, so base law (1.41) |
| truth p. 1 bar 10 | 4.16 | 2.27 | base law |

**No.** Where the numeral stands near the middle of the slur (truth p. 1, bar 5) the stack is most of the height,
but where it stands near an end (drop bar 5 at `t` 0.92) the division by `room` 0.149 multiplies whatever remains by
6.7: with no clearance at all the arc still rises 11.9 sp, and with the numeral removed entirely 4.1 sp, because the
slur's right end sits 6.8 px below `minY` that close to the run. **The end amplification is the larger term on the
"absurd" slur, and on bar 10 the clearance and the amplification are about equal.**

**The end-moving rule never helps a tuplet slur.** On all seven, the loop at `:461` ran and left at `:463` after
**zero** steps. The slur's beamed up-stem end already stands at its beam (`beamEnd`, `:393-406`), above its own
stem's tip, so the filter at `:462` finds it no room to move toward the tip, and the other end's stem points down.

## Step 4: the whole test set

**The set, exactly:** song 1 drop; song 1 scan (today's reader); song 1 truth p. 1 (`p02.musicxml`) and p. 2
(`f1-001.musicxml`); song 2 drop; and every tracked MusicXML under `apps/` and `packages/` that carries a `<slur>`:
`n188-markings`, `row126-song1-bars-9-10`, `sunless-01-finale-lone-v`, `grace-notes`, `strophic-repeat`,
`strophic-repeat-grace`, `strophic-repeat-key`, `strophic-repeat-meter`, `second-ending-verse-2.xml`. Five other
tracked files carry `<slur>` but **draw no slur on the voice** (verified, zero slur paths and zero planner calls):
`omr/fixtures/sun3-2`, `tch-1`, `tch-2`, `tch-3`, and `ingestion/fixtures/sunless-01-engraved`; their slurs are on
other staves or never reach the vocal line. `tchaikovsky-op38-3-voice.musicxml` has no slur. All at desktop width,
`lineGap` 5.5 measured in every system; song 1 drop also at 390x844, identical.

**113 slurs drawn. 104 are bound by the base law. Nine are not:** six by a bare numeral's corner (song 1 bar 5 or
bar 10, in three renderings, and the row 126 fixture), one by a bracketed triplet's end (song 1 scan, bar 5), and two
by an inner beamed up-stem (`n188-markings`, where the end-moving rule ran ten steps and gave up). **Only one derived slur
appears in the whole set** (`sunless-01-finale-lone-v`, 2.55 / 0.97), and a derived slur's height is always the base
law: `drawDerivedSlurs` has no `solve()`, only `sy` moves.

Columns: span and rise in staff spaces, outer edge; "base" is the law's rise at that span; ratio is rise over span.

| render | system | slur (first note to last) | kind | span | rise | ratio | base | binding | end-moving rule | tuplet under |
|---|---|---|---|---|---|---|---|---|---|---|
| song 1 drop | 0-4 | m4-0-1 to m4-23-48 | printed | 28.51 | 15.60 | 0.547 | 1.62 | bare numeral right corner, t 0.92, room 0.15 | fired, gave up after 0 steps | passes over a run |
| song 1 drop | 0-4 | m4-3-4 to m4-13-16 | printed | 3.58 | 1.00 | 0.279 | 1.00 | base law | did not fire | no |
| song 1 drop | 0-4 | m4-7-8 to m4-15-16 | printed | 3.58 | 1.00 | 0.279 | 1.00 | base law | did not fire | no |
| song 1 drop | 5-7 | m5-0-1 to m5-7-32 | printed | 9.44 | 1.14 | 0.121 | 1.14 | base law | did not fire | no |
| song 1 drop | 5-7 | m6-1-4 to m6-3-8 | printed | 3.15 | 0.99 | 0.314 | 0.99 | base law | did not fire | no |
| song 1 drop | 5-7 | m7-0-1 to m7-3-16 | printed | 4.63 | 1.03 | 0.221 | 1.02 | base law | did not fire | no |
| song 1 drop | 5-7 | m7-1-4 to m7-3-8 | printed | 3.15 | 0.99 | 0.314 | 0.99 | base law | did not fire | no |
| song 1 drop | 8-12 | m8-1-4 to m8-5-12 | printed | 6.00 | 1.06 | 0.176 | 1.06 | base law | did not fire | inside a run |
| song 1 drop | 8-12 | m9-0-1 to m9-3-16 | printed | 4.42 | 1.02 | 0.231 | 1.02 | base law | did not fire | no |
| song 1 drop | 8-12 | m9-1-4 to m9-3-8 | printed | 9.00 | 3.89 | 0.432 | 1.13 | bare numeral left corner, t 0.19, room 0.31 | fired, gave up after 0 steps | passes over a run |
| song 1 drop | 13-16 | m14-3-4 to m14-5-6 | printed | 2.85 | 0.98 | 0.344 | 0.98 | base law | did not fire | inside a run |
| song 1 drop | 13-16 | m14-1-4 to m14-3-8 | printed | 2.85 | 0.98 | 0.344 | 0.98 | base law | did not fire | no |
| song 1 drop | 13-16 | m15-0-1 to m15-1-8 | printed | 2.85 | 0.98 | 0.344 | 0.98 | base law | did not fire | no |
| song 1 drop | 13-16 | m15-1-4 to m15-3-8 | printed | 2.85 | 0.98 | 0.344 | 0.98 | base law | did not fire | no |
| song 1 drop | 13-16 | m16-0-1 to m16-1-8 | printed | 2.85 | 0.98 | 0.344 | 0.98 | base law | did not fire | no |
| song 1 drop | 13-16 | m16-1-4 to m16-3-8 | printed | 2.85 | 0.98 | 0.344 | 0.98 | base law | did not fire | no |
| song 1 drop | 17-21 | m17-0-1 to m17-1-8 | printed | 3.19 | 0.99 | 0.310 | 0.99 | base law | did not fire | no |
| song 1 drop | 17-21 | m17-1-4 to m17-3-8 | printed | 3.19 | 0.99 | 0.310 | 0.99 | base law | did not fire | no |
| song 1 drop | 17-21 | m18-0-1 to m18-1-8 | printed | 3.19 | 0.99 | 0.310 | 0.99 | base law | did not fire | no |
| song 1 drop | 17-21 | m18-1-4 to m18-3-8 | printed | 3.19 | 0.99 | 0.310 | 0.99 | base law | did not fire | no |
| song 1 drop | 17-21 | m19-1-4 to m19-15-32 | printed | 9.57 | 1.15 | 0.120 | 1.15 | base law | did not fire | no |
| song 1 drop | 22-25 | m25-3-4 to m25-5-6 | printed | 2.57 | 0.97 | 0.379 | 0.97 | base law | did not fire | inside a run |
| song 1 drop | 22-25 | m22-1-2 to m22-5-8 | printed | 2.57 | 0.97 | 0.379 | 0.97 | base law | did not fire | no |
| song 1 drop | 22-25 | m22-3-4 to m22-7-8 | printed | 2.57 | 0.97 | 0.379 | 0.97 | base law | did not fire | no |
| song 1 drop | 22-25 | m23-1-4 to m23-3-8 | printed | 5.14 | 1.04 | 0.202 | 1.04 | base law | did not fire | no |
| song 1 drop | 22-25 | m24-0-1 to m24-7-32 | printed | 7.71 | 1.10 | 0.143 | 1.10 | base law | did not fire | no |
| song 1 drop | 22-25 | m24-1-4 to m24-3-8 | printed | 5.14 | 1.04 | 0.202 | 1.04 | base law | did not fire | no |
| song 2 drop | 0-10 | m7-0-1 to m7-1-4 | printed | 5.23 | 1.04 | 0.199 | 1.04 | base law | did not fire | no |
| song 2 drop | 46-50 | m50-0-1 to m50-1-4 | printed | 5.79 | 1.05 | 0.182 | 1.05 | base law | did not fire | no |
| song 2 drop | 74-79 | m77-0-1 to m77-1-4 | printed | 5.23 | 1.04 | 0.199 | 1.04 | base law | did not fire | no |
| song 2 drop | 80-84 | m81-0-1 to m81-1-4 | printed | 6.00 | 1.06 | 0.176 | 1.06 | base law | did not fire | no |
| song 2 drop | 85-89 | m85-0-1 to m85-1-4 | printed | 6.00 | 1.06 | 0.177 | 1.06 | base law | did not fire | no |
| song 2 drop | 95-98 | m97-0-1 to m97-1-4 | printed | 6.18 | 1.06 | 0.172 | 1.06 | base law | did not fire | no |
| truth p. 1 | 4-5 | m4-1-4 to m4-15-32 | printed | 19.87 | 4.78 | 0.241 | 1.41 | bare numeral right corner, t 0.57, room 0.49 | fired, gave up after 0 steps | passes over a run |
| truth p. 1 | 4-5 | m4-3-4 to m4-13-16 | printed | 3.40 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| truth p. 1 | 4-5 | m4-7-8 to m4-15-16 | printed | 3.25 | 0.99 | 0.304 | 0.99 | base law | did not fire | no |
| truth p. 1 | 4-5 | m5-0-1 to m5-7-32 | printed | 9.77 | 1.15 | 0.118 | 1.15 | base law | did not fire | no |
| truth p. 1 | 4-5 | m5-1-4 to m5-7-16 | printed | 10.71 | 1.18 | 0.110 | 1.18 | base law | did not fire | no |
| truth p. 1 | 6-8 | m8-1-4 to m8-5-12 | printed | 6.37 | 1.07 | 0.168 | 1.07 | base law | did not fire | inside a run |
| truth p. 1 | 6-8 | m6-1-4 to m6-3-8 | printed | 3.19 | 0.99 | 0.310 | 0.99 | base law | did not fire | no |
| truth p. 1 | 6-8 | m7-0-1 to m7-3-16 | printed | 4.69 | 1.03 | 0.219 | 1.03 | base law | did not fire | no |
| truth p. 1 | 6-8 | m7-1-4 to m7-3-8 | printed | 3.18 | 0.99 | 0.311 | 0.99 | base law | did not fire | no |
| truth p. 1 | 9-12 | m9-0-1 to m9-3-16 | printed | 3.96 | 1.01 | 0.254 | 1.01 | base law | did not fire | no |
| truth p. 1 | 9-12 | m9-1-4 to m9-3-8 | printed | 8.06 | 4.16 | 0.516 | 1.11 | bare numeral left corner, t 0.18, room 0.29 | fired, gave up after 0 steps | passes over a run |
| truth p. 1 | 13-13 | m13-3-4 to m13-5-6 | printed | 2.66 | 0.98 | 0.367 | 0.98 | base law | did not fire | inside a run |
| truth p. 1 | 13-13 | m13-1-4 to m13-3-8 | printed | 2.55 | 0.97 | 0.382 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m0-0-1 to m0-1-8 | printed | 3.14 | 0.99 | 0.315 | 0.99 | base law | did not fire | no |
| truth p. 2 | 0-3 | m0-1-4 to m0-3-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m1-0-1 to m1-1-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m1-1-4 to m1-3-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m2-0-1 to m2-1-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m2-1-4 to m2-3-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m3-0-1 to m3-1-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 0-3 | m3-1-4 to m3-3-8 | printed | 2.56 | 0.97 | 0.380 | 0.97 | base law | did not fire | no |
| truth p. 2 | 4-7 | m4-1-4 to m4-15-32 | printed | 8.35 | 1.12 | 0.134 | 1.12 | base law | did not fire | no |
| truth p. 2 | 4-7 | m7-1-2 to m7-5-8 | printed | 2.79 | 0.98 | 0.351 | 0.98 | base law | did not fire | no |
| truth p. 2 | 4-7 | m7-3-4 to m7-7-8 | printed | 2.78 | 0.98 | 0.352 | 0.98 | base law | did not fire | no |
| truth p. 2 | 8-10 | m10-3-4 to m10-5-6 | printed | 3.02 | 0.98 | 0.326 | 0.98 | base law | did not fire | inside a run |
| truth p. 2 | 8-10 | m8-1-4 to m8-3-8 | printed | 5.90 | 1.06 | 0.179 | 1.06 | base law | did not fire | no |
| truth p. 2 | 8-10 | m9-0-1 to m9-7-32 | printed | 9.55 | 1.15 | 0.120 | 1.15 | base law | did not fire | no |
| truth p. 2 | 8-10 | m9-1-4 to m9-3-8 | printed | 6.20 | 1.06 | 0.172 | 1.06 | base law | did not fire | no |
| n188-markings | 0-3 | m0-0-1 to m0-1-2 | printed | 11.24 | 2.58 | 0.230 | 1.20 | inner m0-1-4 (stem/beam), t 0.47, room 0.50 | fired, gave up after 10 steps | no |
| n188-markings | 0-3 | m1-0-1 to m1-1-4 | printed | 5.92 | 1.06 | 0.179 | 1.06 | base law | did not fire | no |
| n188-markings | 0-3 | m2-0-1 to m2-3-4 | printed | 18.34 | 2.42 | 0.132 | 1.35 | inner m2-1-2 (stem/beam), t 0.65, room 0.46 | fired, gave up after 10 steps | no |
| n188-markings | 0-3 | m2-0-1 to m2-1-2 | printed | 11.83 | 1.20 | 0.102 | 1.20 | base law | did not fire | no |
| n188-markings | 0-3 | m3-0-1 to m3-3-4 (out) | printed | 24.45 | 1.52 | 0.062 | 1.52 | base law | did not fire | no |
| n188-markings | 4-7 | m3-0-1 to m5-1-4 (in) | printed | 33.42 | 1.74 | 0.052 | 1.74 | base law | did not fire | no |
| row126-song1-bars-9-10 | 0-1 | m0-1-4 to m0-5-12 | printed | 5.09 | 1.04 | 0.204 | 1.04 | base law | did not fire | inside a run |
| row126-song1-bars-9-10 | 0-1 | m1-0-1 to m1-3-16 | printed | 3.75 | 1.00 | 0.267 | 1.00 | base law | did not fire | no |
| row126-song1-bars-9-10 | 0-1 | m1-1-4 to m1-3-8 | printed | 7.64 | 4.32 | 0.566 | 1.10 | bare numeral left corner, t 0.17, room 0.28 | fired, gave up after 0 steps | passes over a run |
| sunless-01-finale-lone-v | 16-17 | m17-1-2 | derived | 2.55 | 0.97 | 0.382 | 0.97 | base law (derived) | n/a | no |
| grace-notes | 4-7 | m5-0-1 to m5-1-4 | printed | 5.47 | 1.05 | 0.191 | 1.05 | base law | did not fire | no |
| strophic-repeat | 4-7 | m6-0-1 to m6-1-4 | printed | 6.01 | 1.06 | 0.176 | 1.06 | base law | did not fire | no |
| strophic-repeat | null | m6-0-1~v2 to m6-1-4~v2 | printed | 5.97 | 1.06 | 0.177 | 1.06 | base law | did not fire | no |
| strophic-repeat | null | m6-0-1~v3 to m6-1-4~v3 | printed | 6.04 | 1.06 | 0.175 | 1.06 | base law | did not fire | no |
| strophic-repeat-grace | 4-7 | m6-0-1 to m6-1-4 | printed | 5.90 | 1.06 | 0.179 | 1.06 | base law | did not fire | no |
| strophic-repeat-grace | null | m6-0-1~v2 to m6-1-4~v2 | printed | 5.97 | 1.06 | 0.177 | 1.06 | base law | did not fire | no |
| strophic-repeat-grace | null | m6-0-1~v3 to m6-1-4~v3 | printed | 5.94 | 1.06 | 0.178 | 1.06 | base law | did not fire | no |
| strophic-repeat-key | 4-7 | m6-0-1 to m6-1-4 | printed | 5.88 | 1.06 | 0.180 | 1.06 | base law | did not fire | no |
| strophic-repeat-key | null | m6-0-1~v2 to m6-1-4~v2 | printed | 5.75 | 1.05 | 0.183 | 1.05 | base law | did not fire | no |
| strophic-repeat-key | null | m6-0-1~v3 to m6-1-4~v3 | printed | 5.92 | 1.06 | 0.179 | 1.06 | base law | did not fire | no |
| strophic-repeat-meter | 4-7 | m6-0-1 to m6-1-4 | printed | 5.88 | 1.06 | 0.180 | 1.06 | base law | did not fire | no |
| strophic-repeat-meter | null | m6-0-1~v2 to m6-1-4~v2 | printed | 5.73 | 1.05 | 0.184 | 1.05 | base law | did not fire | no |
| strophic-repeat-meter | null | m6-0-1~v3 to m6-1-4~v3 | printed | 5.91 | 1.06 | 0.179 | 1.06 | base law | did not fire | no |
| second-ending-verse-2 | 0-3 | m3-0-1 to m3-1-4 | printed | 5.77 | 1.05 | 0.183 | 1.05 | base law | did not fire | no |
| second-ending-verse-2 | null | m3-0-1~v2 to m3-1-4~v2 | printed | 5.00 | 1.03 | 0.207 | 1.03 | base law | did not fire | no |
| song 1 scan | 0-4 | m4-0-1 to m4-47-96 | printed | 28.36 | 5.81 | 0.205 | 1.62 | bracket right corner, t 0.80, room 0.32 | fired, gave up after 0 steps | passes over a run |
| song 1 scan | 0-4 | m4-37-48 to m4-5-6 | printed | 3.56 | 1.00 | 0.280 | 1.00 | base law | did not fire | no |
| song 1 scan | 0-4 | m4-43-48 to m4-23-24 | printed | 3.56 | 1.00 | 0.280 | 1.00 | base law | did not fire | no |
| song 1 scan | 5-7 | m5-0-1 to m5-7-32 | printed | 8.26 | 1.12 | 0.135 | 1.12 | base law | did not fire | no |
| song 1 scan | 5-7 | m6-1-4 to m6-3-8 | printed | 2.75 | 0.98 | 0.355 | 0.98 | base law | did not fire | no |
| song 1 scan | 5-7 | m7-0-1 to m7-3-16 | printed | 4.06 | 1.01 | 0.249 | 1.01 | base law | did not fire | no |
| song 1 scan | 5-7 | m7-1-4 to m7-3-8 | printed | 4.36 | 1.02 | 0.233 | 1.02 | base law | did not fire | no |
| song 1 scan | 8-12 | m8-1-4 to m8-5-12 | printed | 5.26 | 1.04 | 0.198 | 1.04 | base law | did not fire | inside a run |
| song 1 scan | 8-12 | m9-0-1 to m9-3-16 | printed | 3.88 | 1.01 | 0.259 | 1.01 | base law | did not fire | no |
| song 1 scan | 8-12 | m9-1-4 to m9-3-8 | printed | 8.33 | 3.59 | 0.430 | 1.12 | bare numeral left corner, t 0.22, room 0.34 | fired, gave up after 0 steps | passes over a run |
| song 1 scan | 13-15 | m14-3-4 to m14-5-6 | printed | 3.52 | 1.00 | 0.283 | 1.00 | base law | did not fire | inside a run |
| song 1 scan | 13-15 | m14-1-4 to m14-3-8 | printed | 3.38 | 0.99 | 0.294 | 0.99 | base law | did not fire | no |
| song 1 scan | 13-15 | m15-0-1 to m15-1-8 | printed | 4.14 | 1.01 | 0.245 | 1.01 | base law | did not fire | no |
| song 1 scan | 13-15 | m15-1-4 to m15-3-8 | printed | 3.38 | 0.99 | 0.294 | 0.99 | base law | did not fire | no |
| song 1 scan | 16-18 | m16-0-1 to m16-1-8 | printed | 3.39 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| song 1 scan | 16-18 | m16-1-4 to m16-3-8 | printed | 3.39 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| song 1 scan | 16-18 | m17-0-1 to m17-1-8 | printed | 3.39 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| song 1 scan | 16-18 | m17-1-4 to m17-3-8 | printed | 3.39 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| song 1 scan | 16-18 | m18-0-1 to m18-1-8 | printed | 3.39 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| song 1 scan | 16-18 | m18-1-4 to m18-3-8 | printed | 3.39 | 0.99 | 0.293 | 0.99 | base law | did not fire | no |
| song 1 scan | 19-23 | m19-1-4 to m19-15-32 | printed | 8.95 | 1.13 | 0.127 | 1.13 | base law | did not fire | no |
| song 1 scan | 19-23 | m22-1-2 to m22-5-8 | printed | 2.98 | 0.98 | 0.330 | 0.98 | base law | did not fire | no |
| song 1 scan | 19-23 | m22-3-4 to m22-7-8 | printed | 2.98 | 0.98 | 0.330 | 0.98 | base law | did not fire | no |
| song 1 scan | 19-23 | m23-1-4 to m23-3-8 | printed | 5.97 | 1.06 | 0.177 | 1.06 | base law | did not fire | no |
| song 1 scan | 24-26 | m25-3-4 to m25-5-6 | printed | 3.50 | 1.00 | 0.285 | 1.00 | base law | did not fire | inside a run |
| song 1 scan | 24-26 | m24-0-1 to m24-7-32 | printed | 10.63 | 1.17 | 0.111 | 1.17 | base law | did not fire | no |
| song 1 scan | 24-26 | m24-1-4 to m24-3-8 | printed | 6.47 | 1.07 | 0.166 | 1.07 | base law | did not fire | no |

The system column is the sheet's `data-system` (zero-based measure indices); an empty system is a strophic verse
drawn outside `data-system`. Slur ids are the first note's event id; `m4` is measure index 4, bar 5 in the file's
numbering.

## Step 5: what stands above a tuplet run

**Measured, live DOM.** For each of the 19 tuplet runs drawn in the set (song 1 in its four renderings, the row 126
fixture, `sunless-01-finale-lone-v`, `sun3-2`), I listed every element of the system whose box lies above the top
staff line and overlaps the run in x. **Over every run there is only the numeral itself, and, where a slur passes
over or sits inside the run, that slur.** No bar number stands over any run in the set: bar numbers sit over the
clef at the system's start (x 12 to 13) or, after a rest, at x 137 (song 1 bar 4) and x 291 (song 1 scan, bar 23),
and no run reaches either. No marking, grace note, or tacet numeral stands over a run in this set.

**What the code checks against a bracket (read at `a6ae4644`):**

- **The bracket's own height** (`staff-renderer.ts:2234-2252`) clears noteheads (`y - 6`), the turning layer and its
  accidentals, and up-stem or beam tips. It does **not** read markings (`drawMarkings`, `:3184-3207`, runs later),
  grace notes (`:2591`), or bar numbers (`:2213-2215`, `:2557-2559`). So an accent or fermata over a note in a run
  is not cleared by the bracket. Not met in this set.
- **A printed slur** is the only thing that reads the bracket: `planPrintedSlurs` gets `brackets` (`:3212`),
  plans inside jobs first, and raises the bracket under them (`ties-and-slurs.ts:494-500`).
- **A derived melisma slur never sees a bracket.** `drawDerivedSlurs` (`:199-264`) has no `brackets` in its
  context; its `sy` clears the staff, heads, turning layer, and up-stems only. A melisma over a triplet would cross
  the numeral. Not met in this set (its one derived slur stands over no run).
- **The raise checks nothing.** `run.yBr = Math.min(run.yBr, apex - 8)` at `:500` is not compared with a bar
  number, a marking, or a derived slur.
- **The numeral's top is not reserved in the system's height.** `:3364` sets `highestInk` from `b.yBr`, the
  bracket line; the numeral's top is 4.75 px higher (`numeralBox`, `tuplet-bracket.ts:40-42`). The printed slur
  that passes over it is reserved (`:559-560`, the control point), so on this set the system's top was set by the slur, not the
  numeral. A raised bare numeral with no slur over it would stand 4.75 px above the reserved band (INFERENCE; not
  met in this set).

## What a build brief can take from this

- **Pictures 1 and 2 are one mechanism**: a bare numeral's top corner near one end of a slur that extends past the
  run, multiplied by `1 / room`. On bar 10 the numeral sits at `t` 0.17 to 0.23 because the slur starts on the run's
  first note; on bar 5 at `t` 0.57 to 0.92, depending on where the reading puts the run in the bar.
- **The base law is what draws the short slurs** Dann called acceptable but not engraver-quality, so a change to the
  base law changes them; the brief's assumption that the repair is in obstacle clearance alone does not hold for
  picture 4.
- **Rise targets must name an edge.** Outer, centre, and inner differ by 0.10 and 0.20 sp at this font.
- **The pinned tests** the brief names (`row126-slur-clearance.test.ts:76-87`,
  `row129-bracketless-triplet.test.ts:107-114`, `:116-125`) were not run or read in this lane.

## Not established

- The exact source, and so the measured figures, of pictures 1, 2, and 3. Picture 3's binding constraint.
- Whether Dann's pictures came from the sheet or the loupe. The loupe draws the same `lineGap` and the same planner;
  its spans differ from the sheet's (bar 5: 23.37 against 28.51; bar 10: 11.98 against 9.00).
- LilyPond's function joining `height-limit` and `ratio` (not in this lane's reach; no source was read).
