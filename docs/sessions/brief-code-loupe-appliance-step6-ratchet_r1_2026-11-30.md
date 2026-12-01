# Brief for Code: lane 92, step 6. Move two decisions out of `Loupe.svelte` and lower its ceiling

r1, 2026-11-30, by the Opus desk. **This is a continuation of `cloud-lane-92`, on the same branch. No new branch, no push from Dann, no pull request.** It closes the one blocker in Fable's as-built review.

Specification: `review-fable-lane92-as-built_r1_2026-11-30.md` (md5 `c195c794`), whose prescription this transcribes, and `brief-code-loupe-appliance_r4_2026-11-30.md` (md5 `8ae52c86`) for the behaviour that must not change.

**NOT ESTABLISHED beats a complete invented answer.**

## Why this exists, and why it is not a follow-up

The lane's own gates pass except one. `apps/web/src/lib/score/Loupe.svelte` is 3,043 lines against the ceiling of 3,008 at `scripts/ratchets.json:11`. Read by the desk this session on the lane: `wc -l` gives 3,043, the ceiling line reads 3008, and `.github/workflows/ci.yml:89-90` runs `node scripts/ratchets.mjs`. **So if this waits until after the merge, `Shane` carries a failing gate and CI runs it.** Fable named that and it is right.

**The ceiling is not raised.** `scripts/ratchets.json:2` asks that a shrinking file lower its own ceiling, so the gate is a one-way ratchet by design; `lib/score/bar-layer.ts:7` is the tree's own precedent that a line of logic in a `.svelte` file has no test; and lane A met this same ceiling on this same file three weeks ago and moved the bar line out into `LoupeBarLine.svelte`.

## What the search returned, before anything is added

Run by the desk on the lane this session. `apps/web/src/lib/score/loupe-hold.ts` is 260 lines and already exports `GrowOnlyWidth`, `followScroll`, `HeldHeight`, `followEntry`, and `cleanEdges`, and is already tested by `loupe-hold.test.ts`. A grep of `apps/web/src` and `packages` for `cardWidth`, `fitRoom`, and `heldWindow` returns nothing, so none of the three names is taken.

**The three function names are Fable's coinage, not adopted from the tree.** Rename any of them if a better name follows the tree's conventions, and say so in the report.

## This changes no number, so the computation line is omitted

`CONTRACT.md` section 4 asks a brief that changes how a number is computed to name every other site computing it. **Nothing here changes a computation.** Each site is a pure expression of values already in scope and moves unchanged. If any step cannot be done without changing an expression, stop and report it rather than changing it.

## The steps

### Step 6a. Move the card's width

`cardWidth(isPhone, maxWidth, contentWidth)` into `loupe-hold.ts`, replacing the expression at `Loupe.svelte:1927`. `APPLIANCE_WIDTH` (`:300-307`) and `MIN_WIDTH` (`:1926`) move with it.

**The clause 12 comment block at `:1890-1924` travels with it**, because it documents `MIN_WIDTH` and the fitted width and belongs beside them. This is also what makes the arithmetic work: see "The arithmetic" below.

### Step 6b. Move the fit's room

`fitRoom(isPhone, maxWidth)` into `loupe-hold.ts`, replacing the expression at `Loupe.svelte:1961`.

### Step 6c. Move the held window's decision

`heldWindow({ isPhone, measure, maxWidth, unitPx, factor, fit, drawn, atFit })` into `loupe-hold.ts`, returning `{ key, height }`, replacing the two arms at `Loupe.svelte:2010-2012`. **The `derive` arm and the `heightHold.hold` call stay in the component.**

### Step 6d. Lower the ceiling in the same commit

Set `scripts/ratchets.json:11` to the file's new line count, read with `wc -l` after the moves. **Never to a round number and never above the count.**

### Step 6e. Unit tests for the three functions, in `loupe-hold.test.ts`

- The phone's key string and the phone's width equal the base expressions exactly. Take the base expressions from `0e2d6b35`, not from the lane.
- The desktop width is `Math.min(maxWidth, 920)`.
- The desktop key moves when `fit` changes and does not move when the zoom changes.

### Step 6f. The seven test repairs Fable listed, none of which blocks

1. `e2e/loupe-appliance.test.ts:369`: assert `plusPresses` is 2. The present loop presses up to twelve times, records the count, and asserts nothing, so a build needing five presses would pass.
2. `e2e/loupe-appliance-rig.ts:112` and `:121` read the aperture's `clientWidth`; drop the hard-coded `- 2` at `test.ts:420`; use `clientWidth` in `fitted` at `:441` and tighten `:444` to three decimal places. The "agreement to two decimals" at 0.8465 against 0.8493 is this same outer-against-inner-width slip, not rounding.
3. `test.ts:147-158`: move to 800 x 800, and assert three things: the window's height changes once after open, the next bar equals it, and a zoom press does not change it. At 1680 x 1152 the fit is 1, so nothing settles and nothing is tested.
4. `test.ts:45`: assert one card height. r4 makes a second value a finding, and the present test would pass with two.
5. Step 4: assert the aperture across three presses of the strip's pair. Today it is read once, at the end.
6. `loupe-appliance-rig.ts:77`: `toCheck` returns an empty list, so `.fill` is never drawn and the row order the brief specifies is proved nowhere. List at least one bar with poem words, so `.fill` draws on the desktop and on the phone, and assert the row order with it present.
7. `e2e-phone/loupe-appliance-phone.test.ts:74`: the title still says "foot plus" and "the card's width" after the body changed to the foot minus and the card-width assertion was removed. Retitle it, or replace the body with the minus, minus, plus sequence Fable ran.

## The arithmetic, which is Fable's and is not a run

The lane added 35 lines. Moving the two decisions and their new comments recovers about 26, which leaves the file about 9 over; the CSS rule at `:2735-2739` cannot move. Taking the clause 12 block with `cardWidth` lands the file near 2,990. **That figure is arithmetic from the diff and not a measurement. Report the real count from `wc -l`.**

## Done when

- `pnpm ratchets` exits 0, and `scripts/ratchets.json:11` holds the file's measured new count.
- `e2e/loupe-appliance.test.ts` and `e2e-phone/loupe-appliance-phone.test.ts` pass, with the repairs of step 6f applied, and the figures r4 names are unchanged: card 920 at both viewports, window height 220.91, aperture 882 by 440.95, the far end 0.24458, two plus presses back to 1.
- `loupe-hold.test.ts`, `loupe-aperture.test.ts`, `loupe-fit.test.ts`, `loupe-print.svelte.test.ts`, and `i18n-index.test.ts` pass.
- Type check: 0 errors and 12 warnings in 5 files, as at baseline.
- Build: exit 0.
- The full unit suite runs, with its figure reported. Fable did not run it and the lane's 6,993 is unverified by anyone but the lane.
- **The phone's three arms are byte-identical to `0e2d6b35`**: `Loupe.svelte`'s `isPhone` arm of the card width, its phone arm of the held height, and `LoupePrintStrip.svelte`'s phone arms of `openScale` and `scale`. Diff them and paste the result.

## What this step does not touch

The behaviour of any surface. The phone. The aperture's height or its handle. `TAP_FLOOR_PX`, which is row E and ruled separately. The two owed French strings at `i18n.ts:757-758`, which stay English in both slots until Dann's French lands. `loupe.checkPrev` and `loupe.checkNext`.

## What could not be established when this was written

- The line count after the move. The 2,990 above is arithmetic.
- Whether the full unit suite, the type check, and the build still pass on the lane. Fable ran five unit files, the ratchets, and the two e2e files only.
- Whether `e2e/loupe-header.test.ts:47` fails on the lane as the lane's report says. Not re-run by anyone since.
- Whether the ship script, as against CI, refuses on a ratchet breach.
