# Report: lane 153, the quiet band (view switch overprint)

Ruled by Dann 2026-12-14 16:17 UTC (option 1 of `proposal-view-switch-overprint_r1_2026-12-14.md`). Base: Shane 452f92d9 (N.312). No new wording.

## Change

`DeskHead.svelte` only, plus two specs.
- Fill from `--desk-fill`, not `inherit` (inherit read the transparent `.main-content` since N.108).
- The fill reaches the page area's edges by a box-shadow spread; a clip-path keeps it to the band, with 24 px of headroom so lane 148's 44 px tap boxes are not clipped.
- Hairline (ink 24 percent) only while page content is beneath the band (`covering` class, measured from the next sibling's top). It is a 300 px tile repeated by box-shadows: one wide box widened `.main-content`'s scroll area (2308 px at 1440, 1210 px at 390).
- Phone: band padding 0.6 rem; the rest of the 24 px gutter is margin. Stuck band 42 px (was a 56 px clear strip).

## Measured

- Computed fill is `rgb(...)` (alpha 1) and equals the desk on all 5 destinations, desktop and phone, EN and FR.
- Pixel check, 84 frames (5 destinations x desktop/phone x EN/FR x scroll positions): nothing foreign inside the band in 84 of 84.
- `.main-content` scrollWidth equals clientWidth (920 at 1440, 390 at 390).
- A tap 2 px below the band reaches the page.

## Gates (Node 24.22.1), head and base 452f92d9 identical

ratchets OK; phonology 471; check 0 errors, 3 warnings; web unit 7620 + 5 skipped; score-parser 1004 + 5; dictionary 250; blurb 180; integration 159; build OK.

## Playwright (chromium + phone, 495 tests, run file by file)

- New specs `e2e/desk-head-band.test.ts` (4) and `e2e-phone/desk-head-band.test.ts` (1): 50 of 50 repeats pass; all 5 FAIL on base 452f92d9.
- The full run found two faults of this lane, both fixed in c99f777a: phone-fixes fix 6 (tap boxes clipped) and the sideways scroll above. phone-fixes now passes.
- Remaining failures also fail on base: heic-offline:43; time-signature-card (flaky, different cases fail on base); phone grace-corrections, input-views:134, phrase-ends:26, relining:72/97, strophic-melody:46 (lane 154 fixes these).

Screenshots: project files `view-switch/lane-153/head-c99f777a/`.
