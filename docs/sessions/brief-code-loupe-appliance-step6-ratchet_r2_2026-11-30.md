# Brief for Code: lane 92, step 6. Move two decisions out of `Loupe.svelte` and lower its ceiling

r2, 2026-11-30, by the Opus desk. **This is a continuation of `cloud-lane-92`, on the same branch. No new branch, no push from Dann, no pull request.** It closes the one blocker in Fable's as-built review.

**r2 applies all seven amendments of Fable's delta review of r1** (`review-fable-brief-step6-ratchet_r1-delta_2026-11-30.md`, SEND WITH AMENDMENTS, no blockers). No further Fable review is owed. Two of the seven were faults in r1 and are marked where they fall.

Specification: `review-fable-lane92-as-built_r1_2026-11-30.md` (md5 `c195c794`), whose prescription this transcribes, and `brief-code-loupe-appliance_r4_2026-11-30.md` (md5 `8ae52c86`) for the behaviour that must not change.

**NOT ESTABLISHED beats a complete invented answer.**

## Why this exists, and why it is not a follow-up

The lane's own gates pass except one. `apps/web/src/lib/score/Loupe.svelte` is 3,043 lines against the ceiling of 3,008 at `scripts/ratchets.json:11`. Read by the desk this session on the lane: `wc -l` gives 3,043, the ceiling line reads 3008, and `.github/workflows/ci.yml:89-90` runs `node scripts/ratchets.mjs`. **So if this waits until after the merge, `Shane` carries a failing gate and CI runs it.**

**The ceiling is not raised.** `scripts/ratchets.json:2` asks that a shrinking file lower its own ceiling, so the gate is a one-way ratchet by design, and `lib/score/bar-layer.ts:7` is the tree's own precedent that a line of logic in a `.svelte` file has no test. **Lane A met this same ceiling on this same file on 2026-11-29 and moved the bar line out into `LoupeBarLine.svelte`** (`e597c885`, merged `4ab979da` on 2026-11-30). **r1 said "three weeks ago", which was the desk's error: that is `cloud-lane-23`'s age, not lane A's.**

## What the search returned, before anything is added

Run by the desk on the lane this session. `apps/web/src/lib/score/loupe-hold.ts` is 260 lines and already exports `GrowOnlyWidth`, `followScroll`, `HeldHeight`, `followEntry`, and `cleanEdges`, and is already tested by `loupe-hold.test.ts`. A grep of `apps/web/src` and `packages` for `cardWidth`, `fitRoom`, and `heldWindow` returns nothing, so none of the three names is taken. No new import is needed and the file stays well under the 1,000-line rule.

**The three function names are Fable's coinage, not adopted from the tree.** Rename any of them if a better name follows the tree's conventions, and say so in the report.

## This changes no number, so the computation line is omitted

`CONTRACT.md` section 4 asks a brief that changes how a number is computed to name every other site computing it. **Nothing here changes a computation.** Each site is a pure expression of values already in scope and moves unchanged. If any step cannot be done without changing an expression, stop and report it rather than changing it.

## The steps

### Step 6a. Move the card's width

`cardWidth(isPhone, maxWidth, contentWidth)` into `loupe-hold.ts`, replacing the expression at `Loupe.svelte:1927`. `APPLIANCE_WIDTH` (`:300-307`) and `MIN_WIDTH` (`:1926`) move with it.

**`contentWidth` is `stripWidth + FRAME_SIDES`.** `FRAME_SIDES` stays in the component (`:298`), because `:2089` also reads it.

**The clause 12 comment block at `:1890-1924` travels with it**, because it documents `MIN_WIDTH` and the fitted width and belongs beside them. The superseding header at `:1890-1893` goes with it. This is also what makes the arithmetic work: see "The arithmetic" below.

### Step 6b. Move the fit's room

`fitRoom(isPhone, maxWidth)` into `loupe-hold.ts`, replacing the expression at `Loupe.svelte:1961`. **The one-line comment at `:1960` goes with it.**

### Step 6c. Move the held window's decision

`heldWindow({ isPhone, measure, maxWidth, unitPx, factor, fit, drawn, atFit })` into `loupe-hold.ts`, returning `{ key, height }`, replacing the two arms at `Loupe.svelte:2010-2012`. **The `derive` arm and the `heightHold.hold` call stay in the component.** **The step 3 comment block at `:2003-2007` travels with the function.**

**What the three new inputs hold, so no expression changes.**

- `fit` is `songSizes.get(fitKey)`.
- `drawn` is the local `windowHeight` (`:1687`), which is the phone's held value.
- `atFit` is `cropHeight * unitPx * baseMagnification * songSizes.get(fitKey)`, computed in the component exactly as at `:2012` and passed in.

**What each branch returns.** The phone returns the `factor` key with `drawn`. The desktop returns the `fit` key, ending `|fit${fit.toFixed(3)}`, with `atFit`.

### Step 6d. Lower the ceiling in the same commit

Set `scripts/ratchets.json:11` to the file's new line count, read with `wc -l` after the moves. **Never to a round number and never above the count.**

### Step 6e. Unit tests for the three functions, in `loupe-hold.test.ts`

Write the `0e2d6b35` expressions out literally and assert the functions equal them.

- **The phone's width** is `Math.min(maxWidth, Math.max(280, contentWidth))`.
- **The phone's key** is `${measure}|${maxWidth.toFixed(1)}|${unitPx.toFixed(3)}|${factor.toFixed(3)}`.
- **The phone's height** is `drawn`; **the desktop's height** is `atFit`.
- **The desktop width** is `Math.min(maxWidth, 920)`.
- **`fitRoom`** answers `maxWidth` on the phone and `Math.min(maxWidth, 920)` on the desktop.
- **The desktop key** moves when `fit` changes and does not move when the zoom changes.
- **The phone's key** moves when the zoom changes. That is the base behaviour being kept, and a test that only asserts the desktop would not catch its loss.

### Step 6f. The seven test repairs Fable listed, none of which blocks

1. `e2e/loupe-appliance.test.ts`: assert `plusPresses` is 2, **after the loop that ends at `:369`**. The present loop presses up to twelve times, records the count, and asserts nothing, so a build needing five presses would pass.
2. `e2e/loupe-appliance-rig.ts:112` and `:121` read the aperture's `clientWidth`; drop the hard-coded `- 2` at `test.ts:420`; use `clientWidth` in `fitted` at `:441` and tighten `:444` to three decimal places. The "agreement to two decimals" at 0.8465 against 0.8493 is this same outer-against-inner-width slip, not rounding.
3. `test.ts:147-158`: move to 800 x 800 and assert three things: the window's height changes once after open, the next bar equals it, and a zoom press does not change it. At 1680 x 1152 the fit is 1, so nothing settles and nothing is tested. **How "changes once" is observed:** `raiseFresh`, read the height at open, then poll until it differs, with a timeout of about 10 s. Fable's readings at 800 x 800, **for reference and not for assertion**: 220.91 at open, 152.42 after about 3 s, 152.42 at the next bar and after one foot plus.
4. `test.ts:45`: assert one card height. r4 makes a second value a finding, and the present test would pass with two.
5. Step 4: assert the aperture across three presses of the strip's pair. Today it is read once, at the end.
6. **`.fill` is never drawn on the rig, and this is not the one-line change r1 called it. r1's wording was the desk's error.** `toCheck` returning an empty list is only half the gate: `.fill` also needs `poemJoin.canFill(bar)` true, which needs a live document that is not read-only and a fillable run at that bar (`apps/web/src/lib/text/poem-join.svelte.ts:242-245`), and the rig loads «Sunless» with no poem. **Do it in a test of its own, with a rig option that defaults to today's empty list, so no shared figure moves.** A listed bar changes the Loupe's tag to "m. N · to check, 1 of 1" (`loupe-print.svelte.ts:118-122`, `i18n.ts:737`), which is why it cannot ride in the shared rig. **If `canFill` cannot be made true on the rig without stubbing `poemJoin`, do not stub it: report NOT ESTABLISHED and leave `.fill` for Dann's walk.**
7. `e2e-phone/loupe-appliance-phone.test.ts:74`: the title still says "foot plus" and "the card's width" after the body changed to the foot minus and the card-width assertion was removed. Replace the body with the phone sequence in the done-when below, which is what Fable measured, and retitle it to match.

### A note on the comments that travel

A moved comment may be reworded **only** where it says "below" or points at a neighbour that stayed (`:1900`, `:1904`). Nowhere else. Without this, "moves unchanged" would forbid the repair that makes a moved comment true.

## The arithmetic, which is Fable's and is not a run

The lane added 35 lines. Moving the two decisions and their new comments recovers about 26, which leaves the file about 9 over; the CSS rule at `:2735-2739` cannot move. Taking the clause 12 block with `cardWidth` lands the file near 2,990. **That figure is arithmetic from the diff and not a measurement. Report the real count from `wc -l`.**

## Done when

- `pnpm ratchets` exits 0, and `scripts/ratchets.json:11` holds the file's measured new count.
- `e2e/loupe-appliance.test.ts` and `e2e-phone/loupe-appliance-phone.test.ts` pass, with the repairs of step 6f applied, and **the figures the lane's report names** are unchanged: card 920 at both viewports, window height 220.91, aperture 882 by 440.95, the far end 0.24458, two plus presses back to 1. **Those are the rig's figures, not r4's**; r4's come from the Jurgenson scan and are not reproducible here.
- `loupe-hold.test.ts`, `loupe-aperture.test.ts`, `loupe-fit.test.ts`, `loupe-print.svelte.test.ts`, and `i18n-index.test.ts` pass.
- Type check: 0 errors and 12 warnings in 5 files, as at baseline.
- Build: exit 0.
- The full unit suite runs, with its figure reported. Fable did not run it and the lane's 6,993 is unverified by anyone but the lane.

**The phone is unchanged, proved in three ways. r1 asked for a byte-identical diff of lines this very step moves, which cannot be met and was the desk's error.**

1. `git diff 54de90e8 -- apps/web/src/lib/score/LoupePrintStrip.svelte` is empty. This step does not touch that file, and its phone arms were read against `0e2d6b35` in the as-built review.
2. The unit tests of step 6e, which write the `0e2d6b35` expressions out literally.
3. At 390 x 844 on the rig, foot minus, minus, then plus four times gives these seven readings, which Fable measured on the lane and on a control: print 3,598, 2,878.39, 2,302.72, 2,878.39, 3,598, 3,598, 3,598; window 102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64; card width 299.25 throughout. This is also the body for repair 7.

## What this step does not touch

The behaviour of any surface. The phone. The aperture's height or its handle. `TAP_FLOOR_PX`, which is row E and ruled separately. The two owed French strings at `i18n.ts:757-758`, which stay English in both slots until Dann's French lands. `loupe.checkPrev` and `loupe.checkNext`.

## What could not be established when this was written

- Whether `poemJoin.canFill` can be made true on the rig without a stub. Fable read the gate, not the join's fixture needs.
- The line count after the move. The 2,990 above is arithmetic.
- Whether a listed bar changes the row's or the card's height. `.fill` shares `.step`'s 32 px minimum (`LoupePrintStrip.svelte:386-397`), so Fable expects not; not run.
- Whether 800 x 800 behaves in the lane's own sandbox as it did in Fable's. One run each, lane and control.
- Whether the full unit suite, the type check, and the build still pass on the lane.
- Whether `e2e/loupe-header.test.ts:47` fails on the lane as the lane's report says. Not re-run by anyone since.
- Whether the ship script, as against CI, refuses on a ratchet breach.
