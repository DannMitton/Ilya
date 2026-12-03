# Code brief: the take line's pulse and its divisions, r2, 2026-12-02

**r1 (md5 `0def8c9e`) is superseded and kept.** r2 applies all eight blocking amendments and
eleven non-blocking ones from Fable's review, `review-fable-brief-take-line-pulse_r1_2026-12-02.md`.
Seven of r1's citations had drifted by one line and four of its five done-whens could be passed by
a defective build. **No further review is owed.**

**Serves:** `SCHEDULE.md` item 1b (`:23`), the walk's repairs. From Dann's walk of 2026-12-02,
recorded in `walk-dann_r1_2026-12-02.md`, where every quotation below is copied from.

**Base:** `Shane` at `8a50a784`. **This brief and the walk record must be committed before the
lane starts**: a cloud lane cannot read an untracked file.

---

## 1. What the take line is for

A singer stands at her phone with the microphone live and sings a vowel into it. She cannot read
instructions while she does that, so the take line is how she knows where she is: which of the
four parts she is in, how far through it she is, and what is coming. It is the only thing on the
screen that moves with her.

**Today it fails her for six of the eight seconds before capture.** Four soft ticks sound on the
four seconds of Sing (`capture-ritual.svelte.ts:20`); Breathe, Shape, and Fry are silent. The one
cue she gets arrives in the middle, says nothing about what follows, and is quiet enough that
Dann raised his phone's volume on 2026-12-02 and still found it faint
(`walk-dann_r1_2026-12-02.md`, HIS WORDS OF 20:32 AND 20:36).

## 2. The ruling

**Dann, 2026-12-02 20:35** (`walk-dann_r1_2026-12-02.md`): *"I think our click or pulse or
whatever can compete with the user's voice for every phase EXCEPT fry where it should be silent
but the progress dots persist as a visual continuity"*. Confirmed by him at 20:36 against the
desk's wording, that the pulse is visual through all four phases and audible only where nothing
is measured.

**Why Fry is silent, and it is a measurement, not a preference.** The tick is a 660 Hz sine
(`capture-ritual.svelte.ts:177-178`). Ilya's first-resonance search band is `F1R = [150, 1200]`
(`engine/extract.ts:11`, `engine/open-extract.ts:42`), so 660 Hz is inside it; it is also inside
`F2R = [500, 3000]` (`extract.ts:11`). The picker takes the candidate nearest the vowel's prior
(`extract.ts:85-86`), and four of the ten priors sit at 711, 617, 616, and 577 Hz
(`extract.ts:7-8`), so a 660 Hz peak is most dangerous for exactly those four vowels. Capture
begins at the fry step (`count-in.ts:7`, `:29`).

## 3. Three desk defaults and one of his rulings

**(a) HIS, not a default: a division lights with its own tick.** Dann, 20:32: *"with each dot
getting a click"*. The dot and the tick are one event, so division k is lit when
`within >= k / n`. The first division lights with the tap. This settles the question Fable raised
as taste; it is not taste, it is his sentence.

**(b) HIS: the divisions are dots on a wire, inside the take line's structure.** He ruled the
dot's grammar at 20:40: *"a dot already carries a meaning and a state: This is one node of a
larger system. That's all it mean."* So the chart's hull and the take line's wire are one rule on
two systems and do not collide. The take line is redrawn with nodes, never replaced: it keeps its
named parts in proportion (`TakeLine.svelte:2`), its labels whole at 390 px in French (`:7-9`),
its single `role="progressbar"` with `aria-valuetext` (`:7`, the element at `:45`, `:50`), and
`holding`'s two forms (`:9-10`).

**(c) DESK DEFAULT: Fry takes four divisions.** Its weight is 4 (`take-line.ts:14`), the hold
sits at `WAIT_QUARTER = 0.25` (`capture-ritual.svelte.ts:38`, `:202-203`), which is one division
of four, and the 3.0 s sweep fills the other three at one a second (`:206`, `:32`). Derived from
the constants, not ruled.

**(d) DESK DEFAULT: `divisions` is optional on `TakePart` and defaults to `weight`.** This is what
makes the wizard constraint achievable: the wizard builds `fryParts` with `id`, `label`, `weight`
only (`CalibrationWizard.svelte:491-495`), so a required field would be a type error there. With
the default, the readiness run draws 1, 2, 3 and the vowel take draws 2, 4, 2, 4, and neither
caller changes.

**(e) DESK DEFAULT, the dot's treatment.** `.track` is 8 px with `overflow: hidden`
(`TakeLine.svelte:70-75`), so a dot taller than the track clips. Dots are 6 px, centred, on a
1 px wire of the same ink at the fill's unlit tone; the wire does not cross the 4 px column gap
(`:64`), so each part's nodes read as one group. Dann's to overrule on sight.

## 4. Scope, and what must not change

- **`TakeLine.svelte` stays presentational.** Its header states it (`:3-4`): it owns no clock and
  reads no session. Divisions arrive as data; no timer enters the component.
- **`CalibrationWizard.svelte` takes NO CHANGE.** It is at 1126 of 1126 (`scripts/ratchets.json:14`,
  `wc -l`, both measured 2026-12-02). Not "adds no line": no change at all.
- **The readiness run stays silent.** Its Breathe collects nothing (`engine/readiness.ts:133`), so
  the ruling would permit a tick there. It gets none, so that silence is a decision and not an
  oversight. Only `VowelCapture`'s take ticks.
- **Divisions are decoration.** Every one is `aria-hidden` or inside an `aria-hidden` wrapper, and
  `role="progressbar"` still matches exactly once (`TakeLine.svelte:53`).
- **`grid-template-columns` at `TakeLine.svelte:59` is unchanged**, and no division may raise a
  column's min-content, or the line overflows sideways with every label whole.
- **No division borrows `data-part`**: `e2e/voice-pane.test.ts:212-262` counts it and expects 3.
- **Ticks fire at the START of each second** (`count-in.ts:23`). Shape's last tick starts at
  7000 ms and its oscillator stops at 7100 (`capture-ritual.svelte.ts:184`); the fry step is 8000.
  **That margin is 900 ms, not a full second**, and it also absorbs output latency and timer
  lateness, neither measured. A louder tick must not shorten it.

## 5. Steps

### Step 0, a measure that keeps nothing. Report before changing anything.

Done when the report states, each with `file:line`: every node between the oscillator and the
destination; the peak as linear gain and as dBFS; the remaining headroom in dB; whether the
microphone stream is open while the ticks sound; and, verbatim, the line **"audible over singing
on iPhone: NOT ESTABLISHED, owed to Dann's walk"**.

What the tree already gives, so the lane confirms rather than discovers: the path is oscillator,
one gain node, `audioCtx.destination` (`capture-ritual.svelte.ts:175-182`); no other node sits on
the tick's own context (`:128`, `:154`); the peak is 0.12 linear (`:180`), 18.4 dB below full
scale; the tap keeps posting inside a visit (`engine/live.ts:761`).

**STOP RULE.** If step 0 finds the ceiling is the device, the lane reports and stops before step
2. Do not reach for frequency, waveform, or duration: each is forbidden here and each would
change what Fry's silence protects.

### Step 1, the tick through Breathe and Shape

`COUNT_IN` (`count-in.ts:24-30`) gains tick steps at the start of every second of Breathe and
Shape, keeping Sing's four. The fry step gains none.

**Done when, and these are timings rather than counts:**
1. `capture-ritual.test.ts:487-509` is rewritten to drive a whole take (count-in, hold, sweep,
   delivery, 20 s of fake time) and asserts oscillator start times equal exactly
   `[0, 1000, 2000, 3000, 4000, 5000, 6000, 7000]`.
2. `count-in.test.ts` asserts the same eight `tick` times over 20 s, and that the last tick is
   Shape's start plus 1000 ms and at least 1000 ms before the `fry` step.
3. `count-in.test.ts:62-71` (no session before the fry) passes unedited.
4. Gate 4's figure is reported before and after.

**Five tests change, not one.** `capture-ritual.test.ts:437` (the count), `:487-509` (the
timing), `count-in.test.ts:30` (the tap's synchronous answer, which a tick at 0 breaks), `:35-50`
(the step table), `:52-59` ("sounds no tick outside Sing"). Deleting any of them in place of
rewriting it is a failure of this step.

### Step 2, the gain

**The peak is a DESK DEFAULT this brief names, never the lane's to choose: raise 0.12 to 0.45.**
A sine at peak 1.0 does not clip, so the headroom exists; 0.45 is 11.5 dB above today and 6.9 dB
below full scale, which leaves room for a second rise after Dann's walk.

Done when: the peak is an exported constant, and a test with a **recording fake** asserts per
tick `type === 'sine'`, `frequency.value === 660`, `setValueAtTime(0.0001, t)`,
`exponentialRampToValueAtTime(PEAK, t + 0.01)`, `exponentialRampToValueAtTime(0.0001, t + 0.09)`,
and `stop(t + 0.1)`. Today every fake stubs the gain calls as no-ops
(`capture-ritual.test.ts:427`, `:498`), so no test sees the envelope at all.

### Step 3, the divisions

`take-line.ts` gains an optional `divisions` on `TakePart` defaulting to `weight`;
`TakeLine.svelte` draws them inside each part's track per section 3.

**Done when**, as server-render tests in `take-line.test.ts` beside the existing ones (`:41-65`):
- each division carries `data-division`, never `data-part`, and the count per part is asserted
  for both mounts' part lists;
- a table of `(current, within)` against lit count per part, including `('fry', 0.25, holding)`,
  `('fry', 0.5)`, `('fry', 1)`, `('quiet', 0, holding)`, and `(null, 0)`, under the at-start rule
  of section 3(a);
- every division is `aria-hidden` or wrapped in one, and `role="progressbar"` matches once
  (`:53`);
- the `grid-template-columns` string at `:59` is unchanged;
- `e2e/voice-pane.test.ts:212-262` still finds `[data-part]` count 3.

### Step 4, the layout and the hold, in a browser

**No gate opens a browser** (`ENVIRONMENT.md:6440`), so these are the lane's to run and report.

1. A Playwright test at 390 by 844 **in French**, for both mounts (the vowel take mid-take, the
   readiness run), asserting every `.take-line .name` has `scrollWidth <= clientWidth`, that
   `.take-line` has `scrollWidth <= clientWidth`, and that the line's right edge is inside its
   container's.
2. With `holding` true: under default motion the current part's lit mark has a computed
   `animation-name` other than `none`; under emulated `prefers-reduced-motion: reduce` it is
   `none` and the computed background differs from the non-holding one. **This exists because the
   hold's two forms are CSS on `.fill` (`TakeLine.svelte:93-95`, `:105-108`, `:113-116`), and
   svelte-check reports a dead selector as a warning, not an error** (`ENVIRONMENT.md:3070`), so
   a redraw that renames `.fill` would otherwise ship with no pulse and pass every gate.
3. `e2e/voice-pane.test.ts` and `e2e/calibrate-new.test.ts` run whole, with figures.

### Step 5, the gates

Gates 3, 4, and 5 and the ratchets, each with its figure. **Gate 3 is done when errors AND
warnings both equal the baseline**, both reported: warnings are where a dead selector lands.

### Step 6, the comments that this lane makes false

Rewrite, do not leave: `capture-ritual.svelte.ts:3`, `:20`, `:70`, `:169` ("soft"); `count-in.ts:2`,
`:12`, `:13`, `:15`, `:17`, `:23`; `count-in.test.ts:3`; the describe title at
`capture-ritual.test.ts:487`; the test title at `:548`.

## 6. The same-number clause (`CONTRACT.md` §4, `:155`)

Every site computing the take's fill: `partFills` and `overallPercent` (`take-line.ts`), consumed
at `TakeLine.svelte:35-36`, and derived twice more in its own template at `:54`
(`fills[i] === 1`) and `:55` (`Math.round(fills[i] * 100)`). The ritual's `within` and `holding`
(`capture-ritual.svelte.ts:199-206`), plus five direct assignments of `take` that bypass
`update()` at `:237`, `:255`, `:280`, `:286`, `:299`. The readiness mount computes the same
number independently as `fryWithin` on its own `requestAnimationFrame` clock
(`CalibrationWizard.svelte:592`, reset at `:408`, `:509`, `:585`, `:612`, terminal 1 at `:605`).
The vowel take's parts are built at `VowelCapture.svelte:232` from `TAKE_PART_IDS` and
`TAKE_WEIGHTS`.

**What depended on them agreeing:** both mounts pass the same prop shape, so a change to
`TakePart` reaches both, and this lane proves both.

**A number this lane creates, and it must not become a fourth copy.** After the change, "seconds
in a part" would live in `BREATHE_MS`, `SING_MS`, `SHAPE_MS` (`count-in.ts:13`, `:15`, `:17`), in
`TAKE_WEIGHTS` (`take-line.ts:14`), in `COUNT_IN`'s tick steps, and in the division counts.
**Divisions and ticks take ONE source.** Done when a test asserts, for each of Breathe, Sing, and
Shape, that the count of `tick` steps in `COUNT_IN` inside that part's interval equals that
part's division count and equals `*_MS / TICK_MS`.

## 7. What the lane could not establish

Fill this in, by name, for anything you could not settle by reading or running.

**NOT ESTABLISHED beats a complete invented answer.**

Known open at writing:
- **Whether any gain reaches audibility over singing on an iPhone.** Only Dann's walk settles it.
  The tree gives 18.4 dB of headroom and nothing more.
- **Why the tick is faint on his phone.** The microphone stream is open while the ticks sound;
  whether iOS lowers or reroutes playback in that state is NOT ESTABLISHED. A hypothesis for
  step 0, not a finding.
- **Whether a tick fired synchronously inside the tap sounds on iOS.** New with this lane: today
  the first tick comes 2 s after the tap; here it fires inside `begin()` on a context whose
  `resume()` has not resolved (`capture-ritual.svelte.ts:154-155`, `:228`). No unit test can see
  it. **It goes on Dann's walk list: he hears eight, the first with the tap.**
- **The reduced-motion tolerance.** The line updates every 250 ms under reduced motion and every
  50 ms otherwise (`capture-ritual.svelte.ts:42`, `:211`), so a dot can light up to 250 ms after
  its tick. State the tolerance in the report or drive the dot from the step.
- **Whether this lane belongs to plan item A1.** A1 (`plan-desk-road-to-the-walk_r2_2026-12-02.md:53`)
  names the eight desk defaults and the text batch and does not name the pulse; this lane coins no
  string and no French.

## 8. Owed elsewhere, not this lane

The ticks have no off switch: `ticks?: boolean` exists (`capture-ritual.svelte.ts:71`) and neither
mount passes it. At a raised gain, eight ticks a take and ten takes a visit, in earphones, with no
control. **A row, not this lane's to build.**
