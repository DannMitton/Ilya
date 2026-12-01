# Review: brief-code-n204-item6-chart-taps-the-dots r1

By Fable, 2026-11-30. Actual: 172,651 tokens, 15 tool uses, 4.5 min, against a cap of 260k; the quoted range was 150k to 260k and held. Filed by the Opus desk from Fable's hand-back, verbatim.

**Verdict: SEND WITH AMENDMENTS.** Amendments 1 to 5 are blocking: as written, Code hits a type error, a test the brief says will pass and does not, and two tests that cannot be written in this harness.

## Tree check

Fresh clone of `origin/Shane` is at `c94f7947`. `cmp` reports identical for every file this review relies on: `VowelCapture.svelte`, `VowelCapture.test.ts`, `chart/tap.ts`, `tap.test.ts`, `VowelChart.svelte`, `VowelChart.test.ts`, `ChartLayers.svelte`, `VowelSpaceSheet.svelte`, `view-motion.ts`, `screen-logic.ts`, `geometry.ts`, `labels.ts`, `model.ts`, `zones.ts`, `capture-ritual.svelte.ts`, `score/loupe-render.ts`, `e2e/calibrate-new.test.ts`, `playwright.config.ts`, `scripts/ratchets.json`, `docs/memory/OPEN.md`. The brief's line citations and both quotations from `OPEN.md:4103` check out. The lane tree is clean after my work (one temporary probe test, run and deleted).

Numbers below come from that probe: the brief's rule prototyped beside the current `vowelForTap`, sampled every 3 chart units over the 484 by 280 frame, for no type, bass, bass-baritone, and soprano, in the full view and the zoomed views. No browser was run.

## Amendments

**1. The radius cannot be expressed where the brief puts it (brief, "The change" item 2).**
`vowelForTap` (`tap.ts:39-48`) receives `w` and `h` in chart units and no box. `chartPoint` computes `scale` at `tap.ts:73` and discards it. Only `VowelChart.svelte:43` holds the rendered box. Buildable shape:
- `tap.ts` exports `chartScale(box, w, h)`, the `Math.min(box.width / w, box.height / h)` now at `:73`, and `chartPoint` calls it. `chartPoint`'s return shape stays `{x, y} | null`, because `tap.test.ts:75-81` pins it with `toEqual`.
- `vowelForTap` gains a ninth parameter, `radius: number`, in chart units. It stays pure.
- `VowelChart.svelte` `tapped` computes `TAP_RADIUS_PX / chartScale(box, CHART_W, CHART_H)` and passes it. `chartPoint` already answers null when the scale is not positive, so no divide by zero.
- The constant lives in `tap.ts` as its own `TAP_RADIUS_PX = 22`, with a comment naming the floor. Importing `TAP_FLOOR_PX` from `score/loupe-render.ts` would be the first import from `score` anywhere under `lib/voice` (grep: none today), and that module imports `renderSystemSlice` from `@ilya/score-parser` at `:26`. `e2e-phone/loupe-rules.ts:13` already keeps its own copy of 44, so a local constant has precedent.

**2. "The focus clears" has no referent, and there is no all-ten view on this screen (brief, "The change" items 4 and 5).**
In this code the focus is `selected`. The view is derived from it: `subject = ritual.vowel ?? selected` (`VowelCapture.svelte:224`) and the effect at `:176-180` aims the view at `targetFor(subject, …)`. `model.full` is used only as the base for `zoomTarget` (`:169`); the capture chart never rests on it. Items 4 and 5 together ask for "focus clears" and "`selected` does not change", which contradict each other in the code's vocabulary. The brief needs to name a new, view-only state. I call it `wide` (my coinage). Proposed text:
- `let wide = $state(false)`. The effect's target is `wide && ritual.vowel === null ? model.full : targetFor(subject, profile[subject])`.
- A null tap at idle sets `wide = true`. A null tap when already wide does nothing.
- `wide` goes false on: any `tapVowel(v)` with a vowel, from chart or chip, including the vowel already selected; `startTake`; and the queued move at `:200-205`.
- Without the "already selected" clause there is a dead tap: after a clear tap `selected` is still [e], so tapping [e]'s dot or chip assigns the same value, the effect does not rerun, and the view stays out. This also means the brief's "A chip tap is unchanged in every phase" needs the rider "except that it brings the view back in when the view is wide".

**3. The null path through the phases is not buildable as "takes the same path" (brief, "What must not break", second bullet).**
- Idle: `tapEffect` answers `focus` and `:254` runs `selected = v`. `selected` is `$state<Vowel>` (`:95`) and indexes `GLYPH_NUDGE[selected]` (`:303`), `spokenName`, `mainButton`, `idleCue`. A null cannot reach that line.
- Landing: `tapEffect` answers `endDwellAndFocus`; `:249-251` calls `ritual.endDwell()` then `focusFromDwell(v)`, whose signature is `(tapped: Vowel)` and which returns `selected: tapped` (`screen-logic.ts:109-111`). A null does not type-check, and each of its three fields needs a ruling the brief does not give. `pendingSelected` kept means the view moves on to the next vowel, not out. `returnWhenIdle` kept means a stray clear tap at the end of a re-take pass ends the dwell and the screen leaves for the summary at once (`:206-211`), which is the hazard `focusFromDwell`'s own comment exists to prevent.
- Take phases: `ignore`, fine as is.
Proposed DESK DEFAULT for the brief: a null tap acts only at idle; in landing and during a take it does nothing, the dwell runs its 1.4 s (`DWELL_MS`, `capture-ritual.svelte.ts:34`) and the queue is untouched. Put the decision in `screen-logic.ts` as a pure function beside `tapEffect` (for example `clearTapEffect(phase): 'widen' | 'ignore'`), so it is testable.

**4. `tap.test.ts:30` does not pass once the gate goes (brief, "The tests", second bullet).**
Replicated with the gate removed, bass, full view: of 526 sampled points inside two or more zones, 192 pass at a 22-unit radius and 334 answer null, because the point is in two zones but more than 22 units from either dot. Passes: 238 at 25, 324 at 30, 489 at 44, all 526 at 60. No failure is a wrong vowel; every failure is a null. The brief's instruction "if it fails, the radius or the metric is wrong and that is a finding, not a test to adjust" would stop Code on a correct implementation. Strike it. The test's premise is the zone rule; it is rewritten, not preserved: where two dots' circles overlap, the nearer dot wins, and a point inside overlapping zones but outside every circle answers null. All `tap.test.ts` calls also gain the radius argument.

**5. Two of the three added tests cannot be written as named (brief, "The tests", last two bullets).**
- `VowelChart.test.ts` renders with `svelte/server` (`:5`, `:21`): no DOM, no click. The unit config has no DOM environment (`vite.config.ts` test block; no jsdom or happy-dom in `apps/web/package.json`). A null pass-through cannot be tested there.
- `tapVowel` is a closure inside the component and `VowelCapture.test.ts:2-3` says "nothing here mounts or clicks".
Replace with: the pure function of amendment 3 tested in `tap.test.ts` or `screen-logic.test.ts`, and the behaviour tested in `e2e/calibrate-new.test.ts`.

**6. An e2e test does tap the chart (brief, "What could not be established", second bullet). Established: yes.**
`e2e/calibrate-new.test.ts:126-143` clicks the zone centres of [i] and [e]; `:145-169` drags on the chart and clicks it during a take, including a clear-space click at `box.x + 20, box.y + 20` (`:164`). With the stub's empty bass profile the dots sit 8.7 to 12.6 units from their zone centres, so `:126-143` still passes at 22 px on the 1440 desktop project, but its title ("a tap on a zone") and its targets are now wrong. Name this file in the brief as the home for: clear tap restores the ten, dot tap brings it back, clear tap during a take changes nothing (assert the view, not only `selected`), Start still reads the same vowel after a clear tap. With sung readings a zone-centre click can miss: for the ten-vowel bass fixture the dot is up to 40 units from its zone centre.

**7. State what the gate's removal changes, in numbers (brief, "The change" item 1).**
- The case the desk asked about, a tap deep in one zone but nearer a neighbour's dot: at a 22-unit radius it does not occur in any view measured (0.0% of in-zone points). At a phone-sized radius (31 units, see NOT ESTABLISHED) it is 0.6 to 1.0% of in-zone points, full view only. "Nearest dot wins" covers it and it is negligible.
- The change that matters is the other one. At 484 px wide, 89% of the full view and 92 to 98% of a zoomed view is clear of every dot. Of taps inside a zone, which all focus a vowel today, 77 to 92% become "restore the ten". In a zoomed view the focused zone is drawn 168 to 242 units wide and its target is a 44-unit disc. That follows from the ruling's words, and it does make the way out very reachable. The brief needs to say it so Code does not report it as a regression, and the desk may want Dann to see the figure before he ratifies "generous".

**8. The radius default does not cover the symbol (brief, "The change" item 2).**
Each IPA symbol is set beside its dot at an offset of (0.8, 0.55) times 18 units (`labels.ts:37-38`, `VowelChart.svelte:63`): centre 17 units from the dot, far corner 28. At 484 px a 22 px radius reaches the symbol's centre and not its outer half, so a tap on the far side of the letter she is reading zooms out. Recommendation: default 30 CSS px, still his to strike; it covers the symbol on desktop and narrows the clear area only slightly. Cheaper alternative: keep 22 and accept it, stated. Costlier alternative: measure to the symbol's box as well, which means `tap.ts` rebuilding `ChartLayers`' label anchors (`ChartLayers.svelte:84-92`) and a second place for the two to diverge.

**9. A reading with no fR2 is a bar, not a dot (brief, "The change" item 1).**
`ChartLayers.svelte:96-105` draws it as a line across its zone; `tap.ts:57-59` treats its point as the zone's centre x at its fR1. The brief's "the sung reading where there is one" does not say which. State it: the target is the bar's midpoint (today's behaviour, and the reason `zoneEllipse` stays in `tap.ts`), or the nearest point on the bar. I recommend the midpoint, as the smaller change.

**10. Near ties: answerable now (brief, "What could not be established", third bullet).**
With `d < best.d` the nearer dot wins and an exact tie goes to the earlier vowel in `VOWELS` order. Two pairs sit inside each other's radius in the full view for every type tested: [e] and [ɪ] at 19 units, [a] and [ʌ] at 34 to 36. A tap on the centre of [ɪ]'s symbol finds [e] for bass, bass-baritone, and soprano. The chips remain the exact path. Say so in the brief so Code does not chase it.

**11. `selected` on a clear tap: the default holds, with one thing to state (brief, "The change" item 5).**
Everything that reads `selected` stays mutually consistent after a clear tap: the glyph circle (`:303`), name and credit (`:306-307`), readout (`:225`, `:308`), sagittal drawing (`:320`), chip highlight (`:339`), Start label (`:221`), cue (`:219`), hint (`:220`), first-time line (`:334`). Nothing else keys off the view. The one mismatch is by design: the chart shows ten while the row above shows [e], and nothing in the chart marks [e], because `active` is null at idle (`:368`). Also unstated: no string tells her a clear tap restores the ten (`capture.hint.first`, `i18n.ts:2656`), and `capture.chartAlt` (`:2672`) says the chart "moves in on the vowel in focus". Add a line to the brief: no strings change in this item, and any hint wording is queued for Dann, since French is his.

**12. The added tap test needs a built fixture (brief, "The tests", third bullet).**
No dot lies outside its own zone in any model I built (no type, bass, bass-baritone, soprano with nothing sung; bass with ten sung). The test must construct one: a sung reading placed outside its zone through `buildChartModel`, as `tap.test.ts:59` already does for an inside reading.

## Answers to the five checks, in one line each

1. Radius: not expressible inside `vowelForTap` as it stands; it becomes a ninth parameter in chart units, computed in `VowelChart.tapped` from a new exported `chartScale` (amendment 1).
2. Gate: the neighbour-dot case is 0% at 22 units; the real change is 77 to 92% of in-zone taps becoming zoom-out (amendment 7).
3. Null path: hand-waving at idle (type error at `:254`) and at landing (`focusFromDwell` takes a `Vowel`); buildable as "acts only at idle" (amendment 3).
4. `selected`: no surface goes out of step; there is no separate focus to clear, so the view needs its own state (amendments 2 and 11).
5. Tests: `tap.test.ts:30` fails (334 of 526); `VowelChart.test.ts` cannot test a pass-through; `tapVowel(null)` cannot be unit-tested (amendments 4 and 5).

## Small corrections

- Brief, "What the desk read": the gate is at `tap.ts:52`; the null return is `:65`. Correct as described.
- `view-motion.ts` is not touched by any amendment; `motion.to(model.full, ms)` is enough.
- No keyboard path reaches the wide view: the tap layer is `aria-hidden` and out of the tab order (`VowelChart.svelte:67-69`). Worth one sentence in the brief as accepted or queued.

## NOT ESTABLISHED

- The chart's rendered width at 390 by 844, and so the radius in chart units on a phone. The "phone" rows assume a scale of 0.7 (31 units); that figure is an assumption, not a measurement.
- Whether 22 or 30 CSS px feels generous under a thumb. No browser was run in this review.
- The brief's on-device measurements on build `4ab979da` (axis extents, the reproduced dead tap). Not re-run.
- Whether a dot can lie outside its own zone for a real singer without a constructed reading: placeholders moved by sung anchors were not swept.
- Whether the behaviour baseline's families shift; the eight gates and the baseline were not run.
- Whether Dann intends a clear tap during the dwell to do anything. Amendment 3's "nothing" is a proposed DESK DEFAULT, not a ruling.
