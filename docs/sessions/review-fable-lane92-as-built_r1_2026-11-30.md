# Review: lane 92 as built (the Loupe appliance, steps 1 to 5)

r1, 2026-11-30, by Fable. Read at `cloud-lane-92` `54de90e8`, against base `0e2d6b35`. Report md5 `66462c30`, brief r4 md5 `8ae52c86`, both confirmed.

Filed by the Opus desk from Fable's hand-back, verbatim. Brief: `brief-fable-lane92-as-built_r1_2026-11-30.md` (md5 `0f918426`).

## Verdict

**MERGE WITH FIXES.** One blocker, and it is the gate the desk already named. The source is sound on all five checks. Everything else below is a test repair or a note.

**Blocker 1.** `apps/web/src/lib/score/Loupe.svelte` is 3,043 lines against the ceiling at `scripts/ratchets.json:11` (3,008). I ran `pnpm ratchets` on the lane: 1 breach, exit 1. CI runs the same script at `.github/workflows/ci.yml:89-90`. The lines to move are `Loupe.svelte:300-307`, `:1890-1927`, `:1960-1961`, and `:2003-2012` (detail under "The ratchet disposition").

## What I ran, so the tree speaks and not the report

- Lane's own suites on a server started from the lane's tree (port 5192): `e2e/loupe-appliance.test.ts` 20 of 20 passed, `e2e-phone/loupe-appliance-phone.test.ts` 3 of 3 passed. The figures I spot-checked match the report: card 920 at both viewports, window 220.91, aperture 882 by 440.95, far end 0.24458, two plus presses back to 1.
- Unit files the lane touches (`loupe-aperture`, `loupe-hold`, `loupe-fit`, `loupe-print.svelte`, `i18n-index`): 95 of 95 passed. I did not run the full unit suite, type check, or build.
- Two probes of my own, on the lane and on a control. The control was a `Shane` clone at `c94f7947` already serving port 5173 in this workspace; its `Loupe.svelte` and `LoupePrintStrip.svelte` are byte-identical to `0e2d6b35` (md5 `94d8fb25`, `8b40cbfe`). Probe files are deleted; the lane clone is clean.

## Check 1. The rig, and what is proved on a synthetic page only

**What the rig asserts.** One thing: `stepTo` expects the Loupe's tag to name the bar asked for (`apps/web/e2e/loupe-appliance-rig.ts:139`). Every other assertion is in the two test files.

**What the rig is.** A canvas of 3,598 by 4,910 with five staff lines and one line of text (`rig.ts:52-63`); one page, one system, 200 bars all centred at x = 0.4 and overlapping (`:69-73`); spans 0.19372, 0.0278, 0.12118 on rig bars 5, 9, 3 and a filler cycle on the rest (`:21-22`); `toCheck: () => []` (`:77`); and its own `openAt` that clicks the first hit of measure bar minus 1 (`:79-85`). The song is «Sunless», 17 measures.

**Every r4 done-when is proved against the synthetic page only.** None is proved on the Jurgenson scan. The report's RIG marking is on every figure line and is honest in the main. Five places where it is incomplete or says more than the tests do:

1. **`.fill` is never drawn on this rig.** `toCheck` is empty, so `position()` answers null (`loupe-print.svelte.ts:99-103`) and `canFill` is false (`LoupePrintStrip.svelte:56`). The row order "chevrons, `.fill`, zoom pair", the override at `LoupePrintStrip.svelte:410-416`, and the phone's "`.fill` flush right" are proved nowhere. The report does not say so.
2. **Step 4, the strip's pair.** The report says step 5 "measured the aperture's inner width at 880 before and after". No test asserts it: the range test reads the aperture once, at the end (`loupe-appliance.test.ts:418-423`). By reading, it holds: a press writes only `loupeAperture.scale` and `pinch` (`LoupePrintStrip.svelte:145-146`), and the aperture's height is `loupeAperture.height` (`:76`). Established by reading, not by assertion.
3. **"Agreement to two decimals"** (0.8465 drawn, 0.8493 expected) is not rounding. It is the same outer-width slip `ba80d3bd` corrected elsewhere, left in `fitted(bar, r.aperture.w)` at `loupe-appliance.test.ts:441`: 592 / 697.03 is 0.8493, 590 / 697.03 is 0.8465. The two-place tolerance hides it.
4. **Step 1's card height is recorded and not asserted** (`loupe-appliance.test.ts:40`, `:45-46`). r4 makes a second value a finding; this test would pass with two. My run: one value, 878.45.
5. **The legibility floor (about 0.39) never binds on the rig**: the smallest fit at a 590 px aperture is 0.8465. "Opens no smaller than the floor" rests on `apertureScale`'s unit tests alone, which the lane did not change.

Also unproved by the rig's nature, and stated by the report: m. 8 to m. 61 (the sweep is 17 bars of another song), m. 83 and m. 89, the share of bars that scroll, 1280 × 900 for the held-scale case (run at 768 × 1024), and the chevrons through the page's real `openAt`.

## Check 2. The two corrected expectations in `ba80d3bd`

**Both new figures follow from r4's own numbers. Neither was moved to meet a fault.** One was loosened on the way.

1. **Plus after two minus presses** (`loupe-appliance.test.ts:363-374`). The old test pressed minus at the widest bar, stepped, pressed minus at the narrowest, then expected one plus to reach 1. r4 holds the scale absolute across bars (brief `:244`, and its own done-when "minus once at m. 10, step to m. 83: the same scale"), with a step of 1.25. So 1, 0.8, 0.64, and one plus gives 0.8. Two are needed. The old expectation contradicted r4; the build was right. **But the repair is an until-quiet loop of up to 12 presses that records the count and does not assert it.** A build needing five presses would pass. Fix: assert `plusPresses` is 2.
2. **Outer against inner width** (`:419-423`). r4 names `boxW`, bound to `clientWidth` (`LoupePrintStrip.svelte:241`, unchanged from base), and gives 880 / 3,598. The old test divided the border box, 882. 882 / 3,598 is 0.24514 against 0.24458, 0.00056 apart, a hair over the three-place tolerance. The new figure is r4's. The repair hard-codes `- 2` for the border (`:420`) where the rig could read `clientWidth` (`rig.ts:112`, `:121`).

**A third changed expectation, in `1d63eeb6`, which the desk did not name.** The phone test swapped plus for minus and deleted the card-width assertion (`e2e-phone/loupe-appliance-phone.test.ts:76-84`). The report is open about it. That one was moved because the rig cannot show it, and the test's title (`:74`) still says "foot plus" and "the card's width". See check 3 for what I measured in its place.

## Check 3. The phone

**Untouched, by reading and by measurement.**

- **Step 1.** `Loupe.svelte:1927`: the `isPhone` arm is the base expression character for character. `:1961`: `room` is `maxWidth` on the phone, as at base.
- **Step 3.** `Loupe.svelte:2008-2012`: the phone arm is the base's key and value unchanged. `:2321` adds `class:phone`; the new rule is `.loupe-window:not(.phone)` (`:2735-2739`), so the base rule (`overflow-y: hidden`, `pan-x`) is all the phone gets.
- **Step 5.** `LoupePrintStrip.svelte:65-66` and `:71`: the phone arms of `openScale` and `scale` are the base's two lines. `:281` `class:desk={!isPhone}`; `:285`, `:288` keep the text glyphs; `:293` gates the pair. The phone never reads `loupeAperture.scale`.
- **The tablet.** 768 × 1024 is the desktop branch, as r4 intends. The dismiss swipe is gated on the phone (`loupe-swipe.svelte.ts:58`), so `pan-y` on the window competes with nothing there.

**The plus gap does not matter, and I closed it anyway.** At 390 × 844 I ran foot minus, minus, then plus four times on the lane and on the control. The seven readings are identical on both, value for value: print 3,598, 2,878.39, 2,302.72, 2,878.39, 3,598, 3,598, 3,598; window 102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64; card width 299.25 throughout; row `‹›`. So plus is the same as at base.

**One clause of r4's phone done-when is unprovable on this fixture:** the card's width never moves, on either source, because every strip (about 615 px) exceeds the phone's cap.

## Check 4. The held print scale

**Built as r4 states, every clause.**

- **Scale, not factor, beside the height.** `loupe-aperture.svelte.ts:16`, `scale = $state<number | null>(null)`.
- **Null until her first press.** The only writer in the tree is `pressZoom` (`LoupePrintStrip.svelte:145`). Before it, the desktop opens at `apertureScale(strip, boxW, { zoom: 1, pinch: 1 })` (`:69`). The 768 × 1024 test discriminates: a scale taken at the first opening (bar 2, fit 1) would draw bar 5 at 1, and it draws at 0.8465.
- **A press takes the scale on screen, steps it, holds it, and returns `pinch` to 1.** `:143-146`: `pressedScale(scale, direction, floor)` where `scale` is `openScale * pinch` (`:71`), then `pinch = 1`. `pressedScale` at `loupe-aperture.ts:87-90`, `scaleFloor` at `:79-81`. The minus, tap, minus test discriminates: without `pinch = 1` the second minus leaves 1.0 on screen; it draws 0.8.
- **`openScale` and `limit` read the held scale** (`:67-68`, `:139`). The clamp is the page's range (`:58`, `:68`).

**One note, not a blocker.** Nothing resets `loupeAperture.scale` when the song or the scan changes. After one press, a second song's bars do not open fitted, and a CSS-pixels-per-scan-pixel figure does not carry between scans of different resolution. r4 says "held for the session", so this is as specified; it belongs on Dann's to-strike list beside the cost r4 already states at `:244-246`.

## Check 5. The fresh-load done-when

**r4's intent is testable on this rig, at a smaller window, and the lane passes it.**

Two things are true of the test as written (`loupe-appliance.test.ts:147-158`):

1. **At 1680 × 1152 the fit is 1.** I sampled the window's height for 9 s from a fresh open: one value, 220.91. Nothing settles, so nothing is tested.
2. **It can never tell lane from base, at any fit.** Base keys the hold on `factor`, which carries the fit, so base re-takes the height too. The done-when guards against r2's mechanism (drop `factor`, add nothing), not against base. "Passes on the unchanged source" is expected and is not the gap.

**What tests it.** A window where the fit is under 1, with three assertions. I measured at 800 × 800 (desktop branch, mouse) on the lane: the window opens at 220.91 and is re-taken to 152.42 when the fit settles at about 2.9 s (fit 0.69); the next bar opens at 152.42; one foot plus leaves it at 152.42 while the drawing grows. At 768 × 1024 coarse: 215.09 to 141.97, next bar 141.97, after plus 141.97. The control re-takes the same way and then grows on plus (152.42 to 190.53), which is the base behaviour the lane removes. So the test to write is: fresh load at 800 × 800, assert the height changes once after open, assert the next bar equals it, assert a zoom press does not change it.

**Better still, a unit test**, once the held-height decision is a function (next section): the desktop key changes when the fit changes and does not change when the zoom changes.

## The ratchet disposition

**Not raising the ceiling is right, and it is not Dann's.** The precedents the desk cites are in the tree as described (`scripts/ratchets.json:2`, `lib/score/bar-layer.ts:7`, `ENVIRONMENT.md:5300`).

**I object to one word: "follow-up".** If that means after the merge, `Shane` carries a failing gate, and CI runs it (`.github/workflows/ci.yml:89-90`). The move belongs on the lane before the merge. It is mechanical and has a checkable done state, so it is farm-out work.

**It can be done without changing behaviour.** Each site is a pure expression of values already in scope. Home: `loupe-hold.ts` (260 lines, already holds `GrowOnlyWidth` and `HeldHeight`, already tested by `loupe-hold.test.ts`). Function names below are coined by Fable.

1. `cardWidth(isPhone, maxWidth, contentWidth)` replaces `Loupe.svelte:1927`. `APPLIANCE_WIDTH` (`:300-307`) and `MIN_WIDTH` (`:1926`) move with it.
2. `fitRoom(isPhone, maxWidth)` replaces `:1961`.
3. `heldWindow({ isPhone, measure, maxWidth, unitPx, factor, fit, drawn, atFit })` returns `{ key, height }` and replaces the two arms at `:2010-2012`. The `derive` arm and the `heightHold.hold` call stay in the component.

Tests: the phone's key string and width equal the base expressions exactly; the desktop width is `min(maxWidth, 920)`; the desktop key moves with `fit` and not with `factor`.

**The arithmetic the desk's wording misses** (counted from the diff by Fable, not run): the lane added 35 lines. Moving the two decisions and their new comments recovers about 26, which leaves the file about 9 over. The CSS rule at `:2735-2739` cannot move. **So the clause 12 comment block (`:1890-1924`) has to travel with `cardWidth`**, which is where it belongs since it documents `MIN_WIDTH` and the fitted width. That lands the file near 2,990, and `ratchets.json:11` is lowered to the new count in the same commit.

## The defect in r4 at lines 257 to 258

**The design wants the stated range (lines 248 to 251), which is what the lane built.** The sentence is a leftover: it was true under r2's range (legibility floor up to 1), r3 moved the lower end to the page's whole width and kept the sentence (r3 `:229-230`), and Fable cleared r3 without catching it. That miss is Fable's.

Under the stated range, a scan whose legibility floor reaches 1 opens at 1 with plus quiet and **minus live**. Both ends are quiet at open only where the page's whole width already fits the aperture at the scan's own pixels (`scaleFloor` answers 1, `loupe-aperture.ts:80`; pinned by `loupe-aperture.test.ts:73`). Replacement wording for the brief's record: "On a scan whose page is no wider than the aperture, both ends are quiet at open."

## Test repairs to ride with the fix (none blocks)

1. `loupe-appliance.test.ts:369`: assert `plusPresses` is 2.
2. `rig.ts:112`, `:121` read the aperture's `clientWidth`; drop `- 2` at `test.ts:420`; use it in `fitted` at `:441` and tighten `:444` to three places.
3. `test.ts:147-158`: move to 800 × 800 with the three assertions above.
4. `test.ts:45`: assert one card height.
5. Step 4: assert the aperture across three presses of the strip's pair.
6. `rig.ts:77`: list at least one bar with poem words, so `.fill` draws on the desktop and on the phone.
7. `e2e-phone/loupe-appliance-phone.test.ts:74`: retitle, or replace with the minus, minus, plus sequence.

## Notes, out of scope or for the walk

- **French.** `i18n.ts:757-758` carries English in both slots, so the French interface reads two English `aria-label`s until Dann's French lands. As r4 instructs.
- **Zoomed out on the desktop**, the drawing is smaller than the held window and sits centred in air (`Loupe.svelte:2714`, `align-items: safe center`). Taste, for the walk.
- **At 1280 × 900 on the rig** the card is 878.45 tall at top 27.19, so its foot is about 5.6 px past the viewport. The rig's aperture is 441 px against Dann's 300.6, so this is likely a rig artefact. Whether base does the same: NOT ESTABLISHED.
- **Commit messages** `4e3ab6ba` and `5b9d94a0` say "WIP, not yet verified" and "not yet run". The later commits verified them; the messages stay in history.
- **For `ENVIRONMENT.md`.** `playwright.config.ts:61` reuses any server on port 5173. In this workspace a `Shane` clone at `/home/claude/meas/Ilya` was serving it, so Fable's first probe read base while it believed it read the lane (card widths 727 and 812 gave it away). A lane's e2e here needs its own port and a storage-state file for that origin. That server was left running and is not Fable's.

## NOT ESTABLISHED

- **Anything on the Jurgenson scan.** It is not in the repository. Every figure here and in the report is the rig's.
- **The full unit suite, the type check, and the build on the lane.** Fable ran 5 unit files (95 tests), the ratchets, and the two e2e files. The report's 6,993, 0 errors, and exit 0 are unverified by Fable.
- **`.fill` in the row**, on the desktop or the phone: never drawn on the rig.
- **The phone's card width changing under the foot pair**: it does not move on this fixture on either source.
- **The lane's phone result against `0e2d6b35` itself.** The control was `c94f7947`; its two Loupe components are byte-identical to `0e2d6b35`, and `git diff --stat 0e2d6b35 c94f7947 -- apps packages` printed nothing, but `0e2d6b35` was not checked out.
- **WebKit and a real finger.** All touch results are Chromium emulation.
- **The song's fit value read directly.** Inferred as 1 at 1680 × 1152 and 0.69 at 800 × 800 from the window's height before and after the fit settled; `songSizes` was not read.
- **The line count after the move** (about 2,990): arithmetic from the diff, not a run.
- **Whether `loupe-header.test.ts:47` fails on the lane as the report says**: not re-run.
- **Whether the merge script or ship script refuses on a ratchet breach**: CI was confirmed to run it; those scripts were not read.
- **The 16 px between the two card heights, the 0.6 px of furniture, and centring while the drawer animates**: not investigated, as in r4.
