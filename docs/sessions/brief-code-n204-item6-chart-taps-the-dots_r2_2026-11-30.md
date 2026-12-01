# Brief for Code: the chart's taps target the dots, and a tap clear of them widens the view to all ten

r2, 2026-11-30, by the Opus desk. N.204 item 6. **Tier 4**, a behaviour a singer meets as wrong today, so it waits only on the behaviour baseline, which merged on 2026-11-24.

**r2 applies all twelve amendments and the three small corrections of Fable's review of r1** (`review-fable-brief-item6-chart-taps_r1_2026-11-30.md`, SEND WITH AMENDMENTS; its amendments 1 to 5 were blocking). **r1 would have hit a type error, a test the desk said would pass and does not, and two tests that cannot be written in this harness.** No further Fable review is owed.

**NOT ESTABLISHED beats a complete invented answer.**

## What the singer gets

She taps a vowel on the chart to look at it closely and the view glides in to it. When she wants the ten back, she taps anywhere clear of them and the view glides out. Today there is no way out: a tap clear of every zone does nothing at all, so once she is in she is in.

## What is ruled

**His friction report, 2026-11-26 00:04, copied from `OPEN.md:4103`:** *"The tap behaviour of the vowel space graph is unpredictable. I don't know how to reliably zoom out once I have tapped on a vowel."*

**His ruling, 00:06, copied from the same line:** *"keep it touch-responsive, and change what it targets. The dots become the targets, each with a generous radius, nearest dot wins, and a tap clear of every dot restores the full ten"*.

## The surface is the capture screen, not the vowel-space sheet

**Looked at and measured by the desk this session.** The vowel-space sheet takes no taps at all: `VowelChart` is handed an `onFocus` in exactly one place in the tree, `VowelCapture.svelte:368`, and the sheet draws with `ChartLayers` through `VowelSpaceSheet.svelte`. On the deployed build, a tap on the sheet's clear space and a tap on its cardinal-u dot both changed nothing. **This item changes `VowelCapture`'s chart and nothing on the sheet.**

## What the desk measured in the running app

Build `4ab979da`, in Dann's Chrome at 1316 by 903, a bass-baritone voice type and no recordings, so every dot is a placeholder.

- **The capture screen opens on [i] with the view already glided to it:** the axis runs 2400 to 1400 across and 250 to just past 400 down, against the sheet's 2000 to 700 and 300 to 800.
- **A tap in clear space inside the plot changed nothing.** The view stayed on [i]. That is the complaint, reproduced.
- **A tap on the [e] dot moved the whole screen to close-e:** the sagittal drawing, the heading, the selected chip, the Start button's label, and the view, which glided to 2200 to 1200 across and 400 to 600 down.

## What was read in the tree, at `c94f7947`

Fable confirmed by `cmp` that every file below is identical between the lane clone and a fresh clone of `origin/Shane`.

- **`tap.ts:52`, the gate: `if (!inside(e, x, y)) continue;`.** Only zones containing the tap are considered, the nearest dot among those wins, and `:65` returns null for a tap in no zone.
- **`VowelChart.svelte:42-47`: `if (v) onFocus(v);`.** A null is swallowed, so "found nothing" cannot reach the parent even today.
- **`VowelCapture.svelte:245-254`, `tapVowel(v: Vowel)`, sets `selected = v`**, and `:348` hands the same function to the ten chips. `pressMain` records `selected`.
- **`tap.test.ts:52` pins "outside every zone does nothing"**, which this ruling inverts.
- **None of `VowelCapture.svelte` (814 lines), `tap.ts` (78), or `VowelChart.svelte` (92) is in `scripts/ratchets.json`**, so no ceiling binds this work.

## The change

### 1. `vowelForTap` stops gating on zones and takes a radius

It considers every vowel's dot, the sung reading where there is one and the placeholder otherwise, takes the nearest to the tap, and answers it only if it lies within the radius. Otherwise null.

**A sung reading with no fR2 is drawn as a bar across its zone, not a dot** (`ChartLayers.svelte:96-105`), and `tap.ts:57-59` already treats its point as the zone's centre x at its fR1. **Keep that: the target is the bar's midpoint**, which is today's behaviour and the reason `zoneEllipse` stays in `tap.ts`. DESK DEFAULT on Fable's recommendation, as the smaller change.

**Near ties need no rule and Code should not chase one.** `d < best.d` means the nearer dot wins and an exact tie goes to the earlier vowel in `VOWELS` order. Two pairs sit inside each other's radius in the full view for every voice type Fable tested: [e] and [ɪ] at 19 units, [a] and [ʌ] at 34 to 36. A tap on the centre of [ɪ]'s symbol finds [e]. **The ten chips remain the exact path**, which is what they are for.

### 2. Where the radius is computed, and this is what r1 got wrong

**`vowelForTap` cannot compute it.** It receives `w` and `h` in chart units and no box (`tap.ts:39-48`); `chartPoint` computes the scale at `:73` and discards it; only `VowelChart.svelte:43` holds the rendered box. So:

- **`tap.ts` exports `chartScale(box, w, h)`**, the `Math.min(box.width / w, box.height / h)` now inline at `:73`, and `chartPoint` calls it. **`chartPoint`'s return shape stays `{x, y} | null`**, because `tap.test.ts:75-81` pins it with `toEqual`.
- **`vowelForTap` gains a ninth parameter, `radius: number`, in chart units.** It stays pure.
- **`VowelChart.svelte`'s `tapped` computes `TAP_RADIUS_PX / chartScale(box, CHART_W, CHART_H)`** and passes it. `chartPoint` already answers null when the scale is not positive, so there is no divide by zero.
- **`TAP_RADIUS_PX` lives in `tap.ts` as its own constant**, with a comment naming the 44 px floor it derives from. **Do not import `TAP_FLOOR_PX` from `score/loupe-render.ts`:** it would be the first import from `score` anywhere under `lib/voice`, and that module imports `renderSystemSlice` from `@ilya/score-parser`. `e2e-phone/loupe-rules.ts:13` already keeps its own copy of 44, so a local constant has precedent.

### 3. The radius is 30 CSS pixels. DESK DEFAULT, Dann's to strike

**r1 said 22, half the 44 px touch floor. Fable measured why that is too small:** each IPA symbol is set beside its dot at an offset of (0.8, 0.55) times 18 units (`labels.ts:37-38`, `VowelChart.svelte:63`), so the symbol's centre is 17 units from the dot and its far corner 28. **At 484 px a 22 px radius reaches the symbol's centre and not its outer half, so a tap on the far side of the letter she is reading would zoom out.** 30 covers the symbol on the desktop and narrows the clear area only slightly. The cheaper alternative is to keep 22 and accept that edge; the costlier one is to measure to the symbol's box too, which would have `tap.ts` rebuilding `ChartLayers`' label anchors and give the two a second place to diverge.

### 4. The view gains its own state, because there is no focus to clear

**r1 asked for two things that contradict each other in this code's vocabulary**, "the focus clears" and "`selected` does not change". In this code the focus IS `selected`: `subject = ritual.vowel ?? selected` (`VowelCapture.svelte:224`) and the effect at `:176-180` aims the view at `targetFor(subject, …)`. `model.full` is only the base for `zoomTarget` (`:169`); the capture chart never rests on it.

So the view takes a state of its own. **`wide` is Fable's coinage, not adopted from the tree.**

- `let wide = $state(false)`. The effect's target becomes `wide && ritual.vowel === null ? model.full : targetFor(subject, profile[subject])`.
- **A null tap at idle sets `wide = true`.** A null tap when already wide does nothing.
- **`wide` goes false on:** any `tapVowel(v)` with a vowel, from the chart or a chip, **including the vowel already selected**; `startTake`; and the queued move at `:200-205`.
- **The "already selected" clause is not optional.** Without it there is a dead tap: after a clear tap `selected` is still [e], so tapping [e]'s dot or chip assigns the same value, the effect does not rerun, and the view stays out.

### 5. The null tap acts only at idle. DESK DEFAULT on Fable's proposal, Dann's to strike

**r1 said a null "takes the same path" through the phases. It cannot.** At idle, `:254` runs `selected = v` and `selected` is `$state<Vowel>` that indexes `GLYPH_NUDGE[selected]` and three other derivations, so a null cannot reach that line. At landing, `focusFromDwell` takes a `Vowel` and returns `selected: tapped` (`screen-logic.ts:109-111`); a null does not type-check, and keeping `pendingSelected` would move the view to the next vowel rather than out, while keeping `returnWhenIdle` would let a stray clear tap end the dwell and send the screen to the summary at once, which is the hazard that function's own comment exists to prevent.

**So: a null tap acts only at idle. In landing and during a take it does nothing, the dwell runs its 1.4 s (`DWELL_MS`, `capture-ritual.svelte.ts:34`), and the queue is untouched.** Put the decision in `screen-logic.ts` as a pure function beside `tapEffect`, for example `clearTapEffect(phase): 'widen' | 'ignore'`, so it is testable.

### 6. `onFocus` carries null

Its type becomes `(vowel: Vowel | null) => void` and `VowelChart.svelte:47` passes the answer through instead of swallowing it.

### 7. `selected` does not change on a clear tap

Fable checked every surface that reads it, and they stay mutually consistent: the glyph circle, name and credit, readout, sagittal drawing, chip highlight, Start label, cue, hint, and first-time line. **One mismatch is by design and is not a defect: the chart shows ten while the row above shows [e], and nothing in the chart marks [e], because `active` is null at idle.**

## What this change actually does to the surface, so Code does not report it as a regression

Measured by Fable's probe, sampling every 3 chart units over the 484 by 280 frame, for four voice types, in the full and zoomed views.

- **At 484 px wide, 89% of the full view and 92 to 98% of a zoomed view is clear of every dot.** Of taps inside a zone, which all focus a vowel today, **77 to 92% become "widen" instead.** In a zoomed view the focused zone is drawn 168 to 242 units wide and its target is a disc of about 60 units across.
- **That follows from the ruling's words and it makes the way out very reachable**, which is what the friction report asked for. It is reported to Dann with this brief.
- **The case the desk worried about is negligible:** a tap deep inside one zone but nearer a neighbouring vowel's dot does not occur at all at this radius (0.0% of in-zone points measured).

## What must not break

- **The ten chips**, except that a chip tap now also brings the view back in when the view is wide.
- **`active` still deepens the active zone.**
- **The chart still takes a `click` and never `pointerdown` or `touchstart`** (`VowelChart.svelte:40`), because it sits where a thumb scrolls.
- **`view-motion.ts` is not touched.** `motion.to(model.full, ms)` is enough.
- **No strings change in this item.** No line tells her a clear tap restores the ten (`capture.hint.first`, `i18n.ts:2656`), and `capture.chartAlt` (`:2672`) says the chart "moves in on the vowel in focus". **Any hint wording is queued for Dann, because the French is his.**
- **No keyboard path reaches the wide view:** the tap layer is `aria-hidden` and out of the tab order (`VowelChart.svelte:67-69`). **Accepted for this item and queued**, not repaired here.

## The tests

- **`tap.test.ts:30` does not survive the gate's removal and r1 was wrong to say it would.** Fable replicated it: of 526 sampled points inside two or more zones, 192 pass at a 22-unit radius and **334 answer null**, because the point is in two zones but further than the radius from either dot. No failure is a wrong vowel; every failure is a null. **r1 told Code to treat that as a finding and stop. Strike that instruction.** The test's premise was the zone rule, so it is rewritten: where two dots' circles overlap the nearer dot wins, and a point inside overlapping zones but outside every circle answers null.
- **Every call in `tap.test.ts` gains the radius argument.**
- **`tap.test.ts:52` inverts rather than disappears:** a tap clear of every dot, outside the radius, answers null.
- **The new "dot outside its own zone" test needs a constructed fixture.** No dot lies outside its own zone in any model Fable built. Place a sung reading outside its zone through `buildChartModel`, as `tap.test.ts:59` already does for an inside reading.
- **`clearTapEffect` is unit-tested** in `screen-logic.test.ts`.
- **Two of r1's three added tests cannot be written and are replaced.** `VowelChart.test.ts` renders with `svelte/server` and the unit config has no DOM environment, so a click cannot happen there; and `tapVowel` is a closure whose own test file says it mounts and clicks nothing. **The behaviour is tested in `e2e/calibrate-new.test.ts` instead.**
- **That file already taps this chart**, which r1 listed as unknown: `:126-143` clicks the zone centres of [i] and [e], and `:145-169` drags on it and clicks it during a take, including a clear-space click at `box.x + 20, box.y + 20` (`:164`). **Its title says "a tap on a zone" and its targets are zone centres, both of which are now wrong**, even though it still passes with the stub's empty profile, where dots sit 8.7 to 12.6 units from their zone centres. Retarget it at the dots and retitle it. With sung readings a zone-centre click can miss by up to 40 units.
- **Add to that same file:** a clear tap widens to all ten; a dot tap brings it back; a clear tap during a take changes nothing, **asserted on the view and not only on `selected`**; and Start still reads the same vowel after a clear tap.

## Done when

- On the capture screen at 1316 by 903, opened on [i], a tap in clear space widens the view to all ten. **Report the axis extents before and after.** The desk measured 2400 to 1400 and 250 to 400 before.
- A tap on [e]'s dot while wide brings the view back in, **and so does a tap on [i]'s dot or chip while [i] is still `selected`**, which is the dead-tap case.
- During a take and during the dwell, a clear tap does nothing and the queue is untouched.
- Start still records the vowel it pointed at before the clear tap.
- **Under a coarse pointer at 390 by 844, a clear tap and a dot tap both work.** Report the chart's rendered width there, which nobody has measured.
- The eight gates at baseline with every count change named.
- The behaviour baseline re-captured and compared, each difference named in a singer's words. Its ten families hold no capture of the capture screen, so expect the differences in the build families and in the Playwright family.

## What this does not touch

The vowel-space sheet. Item 7's button order. The glide itself. The zones' geometry or sources. Any string.

## What could not be established

- **The chart's rendered width at 390 by 844**, and so the radius in chart units on a phone. Fable's phone rows assume a scale of 0.7, which is an assumption and not a measurement.
- Whether 30 CSS pixels feels generous under a thumb. No browser was run in the review.
- Whether a dot can lie outside its own zone for a real singer without a constructed reading.
- Whether the behaviour baseline's families shift.
- Whether Dann wants a clear tap during the dwell to do anything. The "nothing" above is a DESK DEFAULT.
