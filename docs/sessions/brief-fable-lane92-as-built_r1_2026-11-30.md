# Brief for Fable: read lane 92 as built

r1, 2026-11-30, by the Opus desk. Written while the lane was still running, so the report's own figures are
not in it. Cap 300k.

**NOT ESTABLISHED beats a complete invented answer.**

## What you are reading

`cloud-lane-92`, cut from `Shane` at `0e2d6b35`, Sonnet 5.5, built against
`brief-code-loupe-appliance_r4_2026-11-30.md` (md5 `8ae52c86`, 351 lines), which you cleared at r3
(`review-fable-brief-loupe-appliance_r3-delta_2026-11-30.md`, md5 `e6f19084`, SEND WITH AMENDMENTS, no
blockers, twelve amendments, all applied in r4).

Read, in this order: the lane's report `report-code-loupe-appliance_r1_2026-11-30.md`; then the branch's own
tree; then r4. **The tree beats the report and the report beats this brief.**

Return one of MERGE, MERGE WITH FIXES, or DO NOT MERGE, with every blocker named by `path:line`.

## What this lane was ruled to deliver

Dann's four rulings of 2026-11-30, quoted in r4 from `walk-lane-a_r1_2026-11-30.md`: the Loupe is a stable
appliance, one size per form factor; zoom moves the contents and nothing else; the aperture's height stays
where she put it; and one navigation strip under the aperture, chevrons flush left and zoom flush right.
**On the desktop only.** The phone is a separate row and r4's own section says so.

## Four things to check that the report cannot settle for itself

1. **THE PRINT FIGURES COME FROM A SYNTHETIC RIG, NOT FROM A SCAN.** Dann's Jurgenson scan is not in the
   repository, so the lane built `e2e/loupe-appliance-rig.ts` and `e2e/loupe-appliance.test.ts` and takes its
   print figures from that rig. Every figure in r4 came from his real scan in his running app; every figure in
   the report comes from the rig. **So read the rig itself and say what its page and spans assert**, and say
   which of r4's done-whens are therefore proved against a synthetic page only. Observed by the desk in the
   running session 2026-11-30 20:0x.
2. **A `python3` HEREDOC WAS STOPPED MID-RUN DURING STEP 5.** The interface reported "Stopped while running.
   Some or all of it may have taken effect." The script rewrote the rig import line of
   `e2e/loupe-appliance.test.ts` and appended step 5's tests. **Read that file for a partial write**: a
   duplicated or truncated import, a test block that ends mid-statement, or an appended block that the file
   already carried.
3. **THE PHONE MUST BE UNTOUCHED.** r4 gates step 1 on `isPhone` at `Loupe.svelte:1913`, step 3 in the script
   at `:1988` with a new phone class on `.loupe-window`, and step 5 on the `isPhone` prop passed from `:2294`.
   Check each gate against `d7f174b9`, and check r4's phone done-whens: `.loupe-window` computed `overflow-y`
   `hidden` and `touch-action` `pan-x`, the row holding its two text glyphs and no zoom pair, and the dismiss
   swipe intact (`loupe-swipe.svelte.ts:13-14`, `:60`).
4. **THE HELD SCALE, WHICH IS THE SUBTLEST THING IN THE LANE.** r4 holds the print's SCALE, CSS pixels per
   scan pixel, beside `loupeAperture.height` (`loupe-aperture.svelte.ts:7-14`), not a factor, and a press
   takes the scale on screen, steps it, holds it, **and returns `pinch` to 1**. Check that last clause is
   built: without it a press after a tap is dead. Check the held scale is null until her first press, so every
   bar still opens fitted.

## The sites r4 names, which a change to the card's width must keep in agreement

`Loupe.svelte:2290`, `:1936-1939`, `:2233`, `:2059-2068` with `:1946` and `loupe-fit.ts:133`,
`LoupePrintStrip.svelte:214` and `:54-55`, `Loupe.svelte:1914` and `:1988`, and `:2223` with `:2225-2230`.
Check each reads what the lane now writes.

## The four test files r4 told Code to open before touching code

`loupe-fit.test.ts`; `loupe-print.svelte.test.ts:184-218`; `loupe-print.svelte.test.ts:367-370`;
`loupe-hold.test.ts:65` onward. Check what moved in each, and whether any pin was loosened rather than
re-measured.

## What is out of scope, and a finding about it is a note, not a blocker

Row E (Gould spacing against `TAP_FLOOR_PX`), which is Dann's and unruled. The phone's size, exits, gestures,
and strip. The retirement of `loupe.checkPrev` and `loupe.checkNext`, which is his. The French on
`loupe.printZoomOut` and `loupe.printZoomIn`, which is his.

## What this brief could not establish

- The report's own figures, its gate results, and whether it ran the sweeps r4 names. It did not exist when
  this was written.
- Whether the stopped heredoc left a partial write. Item 2 is the check, not a finding.
- Whether `APPLIANCE_WIDTH = 920` suits a second edition. r4 marks it a reversible desk default, NOT
  ESTABLISHED beyond Dann's one song, one viewport, and one drawer state.

## Added 2026-11-30 21:0x, from watching the lane: a fifth check

5. **THE LANE CORRECTED ITS OWN TEST EXPECTATIONS TWICE, AND THAT IS THE MOVE THAT HIDES A DEFECT.** It
   reported seven of nine step 5 desktop tests passing, called both failures "wrong expectations in my tests,
   not bugs in the app", and edited `e2e/loupe-appliance.test.ts` (+12 -5) and later
   `e2e/loupe-appliance-phone.test.ts` (+4 -3). **Read both diffs and say, for each changed expectation,
   whether the new figure follows from brief r4's own numbers or whether the test was moved to meet what the
   code does.** A test rewritten to agree with the build proves nothing, and r4's done-whens are the standard,
   not the build.

   **The lane did run a control on the phone figure and it holds:** the phone's engraving window height moved
   from 102.2 to 127.7 while the print and the card width held, and the same test on the BASELINE source gave
   identical phone figures, so it is the synthetic rig at its caps and not a regression. Check that control
   yourself; it is the one place the lane reasoned about a moving figure rather than pinning it.
