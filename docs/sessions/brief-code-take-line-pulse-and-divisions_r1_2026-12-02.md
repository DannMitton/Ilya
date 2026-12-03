# Code brief: the take line's pulse and its divisions, r1, 2026-12-02

**Serves:** `SCHEDULE.md` item 1b, the walk's repairs; group A item 1 of
`plan-desk-road-to-the-walk_r2_2026-12-02.md`. From Dann's walk of 2026-12-02, recorded in
`walk-dann_r1_2026-12-02.md`.

**Base:** `Shane` at `8a50a784`. No strings and no French in this lane.

---

## 1. What the take line is for

A singer stands at her phone with the microphone live and sings a vowel into it. She cannot
read instructions while she does that, so the take line is how she knows where she is: which of
the four parts she is in, how far through it she is, and what is coming. It is the only thing on
the screen that moves with her.

**Today it fails her for six of the eight seconds before capture.** Four soft ticks sound on the
four seconds of Sing (`capture-ritual.svelte.ts:20`), and Breathe, Shape, and Fry are silent. So
the one cue she gets arrives in the middle, tells her nothing about what follows, and is quiet
enough that she raised her phone's volume and still found it faint.

**Dann, 2026-12-02 20:32:** *"There is an audible click but it is not loud. I turned my volume on
my phone way up and it's not very lous... Of the four intake phases (Breath/Sing/Shape?Fry), only
Sing features the CLick. All other phases are silent. I wonder if that's wise?"*

## 2. The ruling

**Dann, 2026-12-02 20:35, transcribed as written:** *"I think our click or pulse or whatever can
compete with the user's voice for every phase EXCEPT fry where it should be silent but the
progress dots persist as a visual continuity"*

**Confirmed by him at 20:36** against the desk's wording: *the pulse is visual through all four
phases and audible only where nothing is measured.*

So: the pulse sounds through Breathe, Sing, and Shape, loudly enough to carry over her own
singing. Fry is silent. The visual runs through all four parts without a break.

**Why Fry is silent, and this is not taste.** The tick is a 660 Hz sine
(`capture-ritual.svelte.ts:177`). That is inside the first-resonance band Ilya reads: Dann's own
[i] measures 265 Hz and his [e] 318 Hz, and the chart's fR1 axis runs to 800. Capture begins at
the fry step (`count-in.ts:7`, `:29`). A tone in that window reaches the microphone and can land
as a candidate peak in the band being measured.

## 3. Two desk defaults, Dann's to overrule, both recorded in the walk file

**(a) The divisions are DOTS ON A WIRE, inside the take line's structure.** Dann asked for dots
joined by wire segments (20:37). The desk objected that the chart already uses a dot joined by a
hull (`chart/ChartLayers.svelte:123`, `:130`, `:137`) and that the two would collide on one
screen. **He ruled the dot's grammar at 20:40 and the objection falls**, transcribed as written:
*"a dot already carries a meaning and a state: This is one node of a larger system. That's all it
mean."* Under that grammar the hull joins nodes into a system on the chart and a wire joins nodes
into a system on the take; one rule, two systems. **No ruled grammar for the dot existed before
this**, measured 2026-12-02 by grep over `OPEN.md`, `PRODUCT.md`, and `CONTRACT.md`.

**So the take line is redrawn with nodes, not replaced.** It keeps everything it already carries:
its named parts in proportion (`TakeLine.svelte:2`), its labels whole at 390 px in French
(`:6-8`), its single `role="progressbar"` with `aria-valuetext` (`:6`), and `holding`'s two forms
including the reduced-motion static fill (`:9-10`). The dots and their wire sit inside that
structure and inherit all of it.

**(b) A division is a share of its part, never a second.** Breathe, Sing, and Shape are fixed at
2000, 4000, and 2000 ms (`count-in.ts:14`, `:16`, `:18`), so there a share is a second. Fry has
no fixed length: it runs until steady fry, up to 10 s (`capture-ritual.svelte.ts:3`). Its
divisions consume the progress the ritual already computes (`:203`, `:206`, `within` and
`holding`). One meaning for a division across the whole line, and Fry promises no duration it
cannot keep.

## 4. What must not change

- **`TakeLine.svelte` stays presentational.** Its own header states it: *it owns no clock and
  reads no session* (`:3-4`). The divisions arrive as data on `parts`; no timer enters the
  component.
- **It has two mounts and both must keep working.** `VowelCapture.svelte:333` (the vowel take,
  four parts) and `CalibrationWizard.svelte:823` (the readiness fry, three parts Quiet, Breathe,
  Fry at weights 1, 2, 3). The second is lane 60's test fry and drives the line from its own
  clock.
- **`CalibrationWizard.svelte` IS AT ITS RATCHET CEILING, 1126 of 1126** (`scripts/ratchets.json:14`,
  measured 2026-12-02). **The lane adds no line to it.** If the readiness mount needs a prop it
  does not have, the default lives in `TakeLine.svelte` or in `take-line.ts`, never in the
  wizard. Raising the ceiling is forbidden.
- **The French labels stay whole at 390 px.** Each part is a grid column at least as wide as its
  own label, so a narrow part grows past its share rather than clipping its word
  (`TakeLine.svelte:6-8`). Divisions must not reintroduce clipping.
- **One `role="progressbar"` for the whole take, `aria-valuetext` the current part's label**
  (`TakeLine.svelte:6`). Divisions are decoration and take no place in the accessibility tree.
- **`holding` keeps its two forms**: the slow pulse, and a distinct static fill under reduced
  motion, so a hold of up to 10 s does not read as a frozen screen (`TakeLine.svelte:9-10`).
- **Ticks fire at the START of each second** (`count-in.ts:23`). With Shape's seconds ticking,
  its last tick lands a full second before capture opens, so the room is quiet when the
  microphone starts reading. A louder tick must not move that timing.

## 5. Steps

**Step 0, a measure that keeps nothing.** Report the current tick's loudness path end to end:
the gain envelope at `capture-ritual.svelte.ts:178-181`, whether `audioCtx.destination` is
subject to any other gain, and whether iOS applies its own attenuation to a Web Audio context
created inside a user gesture. **Report before changing anything.** Done when: the report names a
gain value that is audible over singing on a phone, or says the ceiling is the device and names
what it is.

**Step 1, the tick through Breathe and Shape.** `COUNT_IN` (`count-in.ts:24-29`) gains tick steps
at the start of every second of Breathe and Shape, keeping the four it has in Sing. Fry gains
none. Done when: `capture-ritual.test.ts`'s tick test (`:437`) is replaced by one asserting eight
ticks across Breathe, Sing, and Shape and zero from the fry step onward, and gate 4 passes.

**Step 2, the gain.** Raise the tick's peak from 0.12 to the value step 0 named. Done when: the
envelope's shape is unchanged (exponential in over 10 ms, out over 80 ms, total 100 ms) and only
the peak moves.

**Step 3, the divisions.** `take-line.ts` gains a divisions count per part on `TakePart`, and
`TakeLine.svelte` draws them inside each part's track, darkening left to right with the fill.
Fixed parts take one division per second; a part with no fixed length takes divisions over its
`within` progress. Done when: the vowel take draws 2, 4, 2 divisions and Fry's divisions track
`within`; the readiness mount draws its three parts with no change to
`CalibrationWizard.svelte`; `svelte-check` reports no new error; and a 390 px French render
clips no label.

**Step 4, the gates.** Gate 3 (`svelte-check`), gate 4, and gate 5, with the ratchets gate, each
reported with its figure. **Gate 3 is required**: it covers test files and gate 4 cannot see a
type error (`ENVIRONMENT.md`, GATE 3 COVERS TEST FILES).

## 6. The same-number clause (`CONTRACT.md` §4)

This lane changes how a fill is computed. Every site that computes it: `partFills` and
`overallPercent` (`take-line.ts`), consumed at `TakeLine.svelte:35-36`. The ritual's own
`within` and `holding` (`capture-ritual.svelte.ts:199-206`) feed them and are not changed by
this lane. What depended on them agreeing: the readiness mount and the vowel mount pass the same
prop shape, so a change to `TakePart` reaches both, and the lane proves both.

## 7. What the lane could not establish

Fill this in, by name, for anything you could not settle by reading or running.

**NOT ESTABLISHED beats a complete invented answer.**

Known open at writing:
- Whether iOS attenuates a Web Audio context made inside a user gesture, which is step 0's
  question and bears on whether a gain change is enough.
- Whether the ticks sound while capture is live on an iPhone. One of lane 59's four iOS
  questions, still open after Dann's walk of 2026-12-02.
