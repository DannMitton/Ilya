# Brief for Code: the chart's taps target the dots, and a tap clear of them restores the ten

r1, 2026-11-30, by the Opus desk. N.204 item 6. **Tier 4**, a behaviour a singer meets as wrong today, so it waits only on the behaviour baseline, which merged on 2026-11-24.

**NOT ESTABLISHED beats a complete invented answer.**

## What the singer gets

She taps a vowel on the chart to look at it closely and the view glides in to it. When she wants the ten back, she taps anywhere clear of them and the view glides out. Today there is no way out: a tap clear of every zone does nothing at all, so once she is in she is in.

## What is ruled

**His friction report, 2026-11-26 00:04, copied from `OPEN.md:4103`:** *"The tap behaviour of the vowel space graph is unpredictable. I don't know how to reliably zoom out once I have tapped on a vowel."*

**His ruling, 00:06, copied from the same line:** *"keep it touch-responsive, and change what it targets. The dots become the targets, each with a generous radius, nearest dot wins, and a tap clear of every dot restores the full ten"*.

## The surface is the capture screen, not the vowel-space sheet

**Looked at and measured this session, and it is the first thing a reader of this item needs.** The vowel-space sheet takes no taps at all: `VowelChart` is handed an `onFocus` in exactly one place in the tree, `VowelCapture.svelte:368`, and the sheet draws with `ChartLayers` through `VowelSpaceSheet.svelte`. On the deployed build, a tap on the sheet's clear space and a tap on its cardinal-u dot both changed nothing. **Item 6 changes `VowelCapture`'s chart and nothing on the sheet.**

## What the desk measured, this session

Build `4ab979da` at `ilya-kuzi4yb25-dannmittons-projects.vercel.app`, in Dann's Chrome at 1316 by 903, a bass-baritone voice type and no recordings, so every dot is a placeholder.

- **The capture screen opens on [i] with the view already glided to it:** the axis runs 2400 to 1400 across and 250 to just past 400 down, against the sheet's 2000 to 700 and 300 to 800.
- **A tap in clear space inside the plot, at the upper left, changed nothing.** The view stayed on [i]. **That is the complaint, reproduced on the current build.**
- **A tap on the [e] dot moved the whole screen to close-e:** the sagittal drawing, the heading "Ready for [e].", the selected chip, the Start button's label, and the view, which glided to a frame of 2200 to 1200 across and 400 to 600 down.
- The caption under the chart already promises the behaviour: "Tap a vowel to focus on it. Tap Start to record it."

## What the desk read, this session, on `cloud-lane-92` at `54de90e8`

- **`tap.ts` `vowelForTap`: the gate is `if (!inside(e, x, y)) continue;`.** Only zones that contain the tap are considered, and the nearest dot among those wins. A tap in no zone answers null.
- **`VowelChart.svelte:42-47`: `if (!onFocus) return; … if (v) onFocus(v);`.** A null is swallowed, so "found nothing" cannot reach the parent even today.
- **`VowelCapture.svelte:245-254`, `tapVowel(v: Vowel)`, sets `selected = v`**, and `:348` hands the same function to the ten chips. `pressMain` records `selected` (`:257`). **So a tap on the chart changes which vowel Start will record**, which is more than a focus and is why the clear tap needs a decision of its own, below.
- **`tap.test.ts:52` pins "outside every zone does nothing"**, which this ruling inverts.
- **None of `VowelCapture.svelte` (814 lines), `tap.ts` (78), or `VowelChart.svelte` (92) is in `scripts/ratchets.json`**, so no ceiling binds this work.

## The change

1. **`vowelForTap` stops gating on zones.** It considers every vowel's dot, the sung reading where there is one and the placeholder otherwise, takes the nearest to the tap, and answers it only if it lies within a radius. Otherwise null.
2. **The radius needs a number and his word for it is "generous". DESK DEFAULT, his to strike:** the project's own touch floor, `TAP_FLOOR_PX = 44` (`score/loupe-render.ts:72`), read as a diameter, so a radius of 22 CSS pixels converted into the chart's own units by the same scale `chartPoint` already computes (`tap.ts:72-78`). That keeps the target the same real size on a phone and on a desktop, and it ties the figure to a standard the project already holds rather than to one invented here.
3. **`onFocus` carries null.** Its type becomes `(vowel: Vowel | null) => void` and `VowelChart.svelte:47` passes the answer through instead of swallowing it.
4. **`tapVowel` takes `Vowel | null`.** On null the focus clears and the view returns to all ten.
5. **What a clear tap does to the armed vowel. DESK DEFAULT, his to strike: `selected` does not change.** She has not said she is finished with [e], so Start keeps pointing at it and only the view comes back. The chips at `:348` always pass a vowel and never null.
6. **Keep `zoneEllipse`.** It stops being the gate and stays the shape `ChartLayers` draws; the two must not diverge, which is the reason `tap.ts`'s own header gives for sharing it.

## What must not break

- **The ten chips.** A chip tap is unchanged in every phase.
- **The phases.** `tapEffect(ritual.phase)` answers `ignore` or `endDwellAndFocus` before anything else (`VowelCapture.svelte:246-253`). **A null tap takes the same path and never jumps that queue**: during a take it does nothing, and during the dwell it ends the dwell exactly as a vowel tap does.
- **`active` still deepens the active zone** (`VowelChart.svelte` prop at `:23`, `:31`).
- **The chart still takes a `click` and never `pointerdown` or `touchstart`**, because it sits where a thumb scrolls and a scroll that starts on it must not change the focus (`VowelChart.svelte:40`).

## The tests

- **`tap.test.ts:52` inverts rather than disappears.** It becomes: a tap clear of every dot, outside the radius, answers null. Rewrite it, do not delete it.
- **`tap.test.ts:30`, nearest dot among overlapping zones, should still pass once the gate goes**, because nearest-dot was already the rule inside a zone. Confirm it does and say so; if it fails, the radius or the distance metric is wrong and that is a finding, not a test to adjust.
- **Add: a tap nearest a dot that lies outside that dot's own zone now finds it.** This is the case his report names, where pointing at a dot does nothing today.
- **Add: `VowelChart` passes a null through to `onFocus`** rather than swallowing it.
- **Add: `tapVowel(null)` clears the focus and leaves `selected` where it was.**

## Done when

- On the capture screen at 1316 by 903, opened on [i], a tap in clear space returns the view to all ten. **Report the axis extents before and after**, as the desk did: 2400 to 1400 and 250 to 400 before.
- A tap nearest a dot that sits outside its own zone focuses that vowel.
- During a take a clear tap does nothing, as a vowel tap does nothing today.
- Start still records the vowel it pointed at before the clear tap.
- **Under a coarse pointer at 390 by 844, a clear tap and a dot tap both work**, and the radius is still comfortable. Report what you measured.
- The eight gates at baseline with every count change named.
- The behaviour baseline re-captured and compared, with each difference named in a singer's words. **Its ten families hold no capture of the capture screen**, so expect the differences in the build families and in the Playwright family if you add a test there; say which.

## What this does not touch

The vowel-space sheet, which takes no taps. Item 7's button order, which is a separate lane. The ten chips. The glide itself (`view-motion.ts`). The zones' geometry or their sources.

## What could not be established

- Whether 22 CSS pixels is generous enough on a phone. The desk looked at 1316 by 903 only.
- Whether any e2e test taps the chart. Not searched.
- What the chart does when two dots fall within the radius at nearly the same distance. Nearest wins, but the tie is not specified and probably needs no rule; say if you find one that does.
