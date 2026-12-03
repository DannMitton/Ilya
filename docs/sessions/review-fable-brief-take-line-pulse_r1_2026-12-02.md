# Fable review: `brief-code-take-line-pulse-and-divisions_r1_2026-12-02.md`

Returned 2026-12-02 by a Fable subagent in the desk's session; **filed to disk by the desk**,
because a review that arrives as a memo exists only in the thread (`ENVIRONMENT.md`, A FABLE
REVIEW NEVER REACHES THE TREE BY ITSELF). Actual: 166,221 tokens, 21 tool uses, 6.4 min, against
a quote of 0.15M to 0.33M and a cap of 350k.

Brief md5 `0def8c9e1517dd8043a9d98df21ed9e0`, confirmed. Tree: `Shane` at `8a50a784`. Every
`path:line` below was opened by the reviewer through the bridge.

## Verdict: SEND WITH AMENDMENTS

Eight blocking, eleven non-blocking. **All nineteen are applied in r2** (md5 `18cb9322`); no
further review is owed.

The design holds: the reason Fry is silent is true, nothing is captured before the fry step,
`TakeLine.svelte` owns no clock, and the wizard constraint is achievable. What failed was the
brief's instruments: 7 of 32 citations had drifted, and four of five done-whens could be passed
by a defective build.

Citation check: 32 distinct citations, 24 correct, 7 drifted, 1 partial.

## Blocking findings

**B1. Seven citations drifted by one line.** Every fact cited is true on the adjacent line, so no
design claim fell. Corrected in r2: `capture-ritual.svelte.ts:177` to `:177-178` (660 Hz sine);
`:178-181` to `:179-181` (the gain envelope); `count-in.ts:14`, `:16`, `:18` to `:13`, `:15`,
`:17` (the three durations); `TakeLine.svelte:6` to `:7` (the progressbar sentence, element at
`:45`, `:50`); `:6-8` to `:7-9` (the 390 px French rule). `walk-dann_r1_2026-12-02.md` carried the
`:177` citation too and is repaired.

**B2. Step 1's done-when passed a build that ticks at the instant capture opens.** It asked for
eight ticks and zero from the fry step onward, hung on `capture-ritual.test.ts:437`, which counts
oscillators after `advanceTimersByTime(FRY_AT)` (`:438-442`) and does not time them. **A build
ticking at the END of each second makes eight, one at 8000 ms, the fry step, putting a full-gain
660 Hz tone on the first samples of the gate window.** That is the exact fault the ruling exists
to prevent. The brief also named one test where five must change, and "replaced by one" permitted
deleting the stronger: `capture-ritual.test.ts:487-509` (the timing test, unnamed),
`count-in.test.ts:30`, `:35-50`, `:52-59`. r2 replaces the count with explicit start times and
names all five.

**B3. Step 0's done-when was not a measurement a lane can make, and step 2 had no input.** A cloud
lane has no phone and no singer, so "a gain value audible over singing on a phone" would have been
a guess presented as a finding, and step 2 would have raised the peak to it. What the tree gives:
the path is oscillator, one gain node, destination (`capture-ritual.svelte.ts:175-182`), no other
node on the tick's context (`:128`, `:154`), peak 0.12 linear (`:180`), 18.4 dB of headroom. r2
makes step 0 report those with citations plus the verbatim NOT ESTABLISHED line, names the peak as
a desk default (0.45), and adds a stop rule so a lane with nowhere to go does not reach for
frequency, waveform, or duration. Step 2's own done-when was a description: every fake stubs the
gain calls as no-ops (`capture-ritual.test.ts:427`, `:498`), so no test saw the envelope. r2
requires a recording fake asserting the whole envelope per tick.

**B4. Step 3 left three decisions to the lane.** How many divisions Fry has; when a division
lights; what the readiness mount draws. r2 settles all three: Fry takes four (desk default from
`take-line.ts:14`, `WAIT_QUARTER` at `capture-ritual.svelte.ts:38`, the 3.0 s sweep at `:206`,
`:32`); a division lights with its own tick, which is **Dann's own sentence of 20:32**, *"with
each dot getting a click"*, and not taste; and `divisions` is optional on `TakePart` defaulting to
`weight`, which is what makes "no change to the wizard" achievable, since the wizard builds
`fryParts` with `id`, `label`, `weight` only (`CalibrationWizard.svelte:491-495`). r2 replaces the
done-when with server-render tests over a `(current, within)` table.

**B5. "A 390 px French render clips no label" had no instrument.** `take-line.test.ts:47-50` reads
label text out of server-rendered HTML and cannot see layout; the only e2e reference to the take
line is an ordering check (`e2e/calibrate-new.test.ts:556`); Playwright is not among the eight
gates (`ENVIRONMENT.md:6440`). Clipping is half the risk: columns are `minmax(min-content, Nfr)`
(`TakeLine.svelte:38`), so fixed-size divisions can raise a column's min-content and overflow the
line sideways with every label whole. r2 adds a Playwright step at 390 by 844 in French for both
mounts.

**B6. "svelte-check reports no new error" passed a build whose hold had stopped working.** The
hold's two forms are CSS on `.fill` (`TakeLine.svelte:93-95`, `:105-108`, `:113-116`). A redraw
renaming `.fill` leaves those selectors dead, and svelte-check reports a dead selector as a
warning, not an error (`ENVIRONMENT.md:3070`); the only test of the hold checks class names on the
root (`take-line.test.ts:61-65`), which stay. **So a build with no pulse and no reduced-motion
stripes passed every gate.** r2 requires gate 3's errors AND warnings at baseline, plus a browser
check of both forms.

**B7. The same-number clause was short.** Omitted: `TakeLine.svelte:54` and `:55` (two more
derivations of the fill in the template); five direct assignments of `take` bypassing `update()`
(`capture-ritual.svelte.ts:237`, `:255`, `:280`, `:286`, `:299`); `CalibrationWizard.svelte:592`'s
`fryWithin` on its own clock with resets at `:408`, `:509`, `:585`, `:612` and terminal 1 at
`:605`; `VowelCapture.svelte:232`, where the parts are built. **And a number the lane creates:**
"seconds in a part" would live in four places, so r2 requires divisions and ticks to take one
source, with a test.

**B8. Two quotations of Dann were in no file.** `CONTRACT.md` §0.0a (`:28`): every quotation of him
is copied from the record by a grep. His 20:32 report and his 20:36 confirmation appeared only in
the brief. Neither is invented; both were unverifiable from the tree, which is what the rule
forbids. **Both are now transcribed in `walk-dann_r1_2026-12-02.md`** and r2 cites that file.

## Non-blocking findings, all applied

**N1.** Better evidence for "660 Hz is in the band" than r1's uncited figures: `F1R = [150, 1200]`
(`engine/extract.ts:11`, `engine/open-extract.ts:42`), `F2R = [500, 3000]`, and the picker takes
the candidate nearest the vowel's prior (`extract.ts:85-86`), four of whose fR1 priors are 711,
617, 616, and 577 Hz (`extract.ts:7-8`). The claim holds more strongly than r1 argued it.
**N2.** Thirteen comments this lane makes false, named; r2 adds a step to rewrite them.
**N3.** The margin before capture is 900 ms, not a full second: last tick 7000, oscillator stops
7100 (`capture-ritual.svelte.ts:184`), fry step 8000; and it absorbs output latency and timer
lateness, neither measured.
**N4.** The first tick is new territory: it fires inside `begin()` on a context whose `resume()`
has not resolved (`:154-155`, `:228`). No unit test sees it; it goes to Dann's walk list.
**N5.** The readiness run stays silent, stated as a decision rather than left implicit.
**N6.** A hold at `within = 0` draws nothing today (`CalibrationWizard.svelte:612`, `:823`); the
at-start rule lights the first dot and gives Quiet a visible hold.
**N7.** Reduced motion updates the line every 250 ms (`capture-ritual.svelte.ts:42`, `:211`), so a
dot can light up to 250 ms after its tick.
**N8.** `.track` is 8 px with `overflow: hidden` (`TakeLine.svelte:70-75`); r1 gave no dot size,
wire weight, or gap behaviour. r2 carries a desk default, Dann's to overrule on sight.
**N9.** The ticks have no off switch; `ticks?: boolean` exists (`:71`) and neither mount passes
it. r2 names it as a row, not this lane's.
**N10.** "Adds no line" to the wizard becomes "no change", the stricter and achievable form.
**N11.** The brief and the walk record are untracked; a cloud lane cannot read them. r2 says they
are committed before the lane starts.

## The facts the design rests on, each checked

| Fact | Finding |
|---|---|
| The tick is a 660 Hz sine | TRUE, `capture-ritual.svelte.ts:177-178` |
| 660 Hz is inside the band Ilya reads | TRUE, `engine/extract.ts:11`, `engine/open-extract.ts:42`. Fry's silence stands |
| Nothing is captured before the fry step | TRUE. The only `session.start` is in `startListening` (`capture-ritual.svelte.ts:258`), reached only from the `fry` step (`:243`); `start()` clears every buffer then sets `active` (`engine/live.ts:247-248`); `onChunk` drops audio while no run is active (`:535-536`), which matters because the tap keeps posting inside a visit (`:761`); pre-roll and gate window are cut from audio after `start()` (`:570`, `:605`); pinned by `count-in.test.ts:62-71` |
| `TakeLine.svelte` is presentational | TRUE. One import (`:13`), six props (`:15-33`), four `$derived` (`:35-38`), no timer, no effect, no store |
| The wizard is at its ceiling with zero spare | TRUE. 1126 by `wc -l`; ceiling 1126 at `scripts/ratchets.json:14` |
| Is "no change to the wizard" achievable? | YES, on one condition r1 did not state: `divisions` must be optional with its default in `take-line.ts` |

## What the reviewer could not establish

- Whether any gain reaches audibility over singing on an iPhone. Only a walk settles it.
- Why the tick is faint on his phone. The microphone stream is open while the ticks sound;
  whether iOS lowers or reroutes playback in that state is NOT ESTABLISHED.
- Whether a tick fired synchronously in the tap sounds on iOS.
- Dann's measured [i] at 265 Hz and [e] at 318 Hz, and the chart's fR1 axis ending at 800: not
  found in source. The band claim does not need them (N1).
- "No ruled grammar for the dot existed before this": the reviewer did not repeat the desk's grep.
- Whether this lane belongs to plan item A1.
- The gate baselines: the ship script is outside the connected folder.
- **The reviewer ran no test and no gate. Every finding is from reading.**

## Terms

Coined by the reviewer: "at-start" and "at-end" for the two lighting rules. Adopted: take line,
part, division, hold, visit, ratchet, desk default.
