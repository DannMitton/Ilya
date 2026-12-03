# Report: the engraving's zoom retires, then row E

r1, written by Code 2026-12-03. Brief: `brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md`. Branch `cloud-lane-99`, cut from `f775c536` (documents only over `c73acdad`). Work commit `c45cb7f`, pushed to `cloud-lane-99` only. No pull request.

Every figure below was printed by a run in this session unless it says NOT MEASURED or NOT ESTABLISHED. Every Playwright figure is a SYNTHETIC-RIG figure (`e2e/loupe-appliance-rig.ts`), not the Jurgenson scan.

## 1. Verdict

All eight steps are done. Both stop conditions held: step 1 reached 2,980 lines (limit 2,983) with gates 3, 4, and 5 reading exactly their step 0 figures before step 2 began. The ratchet was not touched, no statements were joined, and no comment was deleted.

Two things need Dann's eye, both findings and neither a defect:

1. **The ring clause still widens most bars under a fine pointer on this rig** (section 5, done-when 15). The engraving is no longer stretched to the 44 px caret floor, but 11 of 16 bars still draw wider than the page's spacing because a selection ring does not clear there. Dann may want to see this before it ships.
2. **Five Playwright failures exist on the clean base and persist** (section 3). None is a Loupe spec except two that were already failing at baseline.

## 2. Step 0 baselines, taken before the first edit that survived

One mistake, owned: I started the gate runs and then edited `Loupe.svelte` while they were still running. I killed those runs, stashed the edit, and took every baseline again on the clean tree.

| | Baseline | After |
|---|---|---|
| Gate 3 | `found 0 errors and 12 warnings in 5 files` | `found 0 errors and 12 warnings in 5 files` |
| Gate 4 | `7123 passed \| 1 skipped (7124)` (see note) | `7136 passed \| 1 skipped (7137)` |
| Gate 5 | `913 passed \| 5 skipped (918)` | `913 passed \| 5 skipped (918)` |
| `Loupe.svelte` lines | 2992 | 2987 |
| Playwright `chromium` | 357 passed, 6 failed, 2 skipped (365) | 359 passed, 5 failed, 2 skipped (366) |
| Playwright `phone` | 71 passed, 4 failed, 1 skipped (76) | 72 passed, 5 failed, 1 skipped (78) |

**Gate 4 note.** The first read in this sandbox was `7119 passed | 5 skipped (7124)`. The four extra skips are `burg.test.ts`, which needs Python `scipy` (`tools/n200-score/burg-fixtures.ts:18`). I installed `scipy` in the sandbox, outside the tree, and the file then passed 5 of 5, which gives the brief's figure. Gate 4 after the work is 7123 plus the 13 tests this lane adds in `loupe-row-e.test.ts` (7136), and the 3 `songKey` assertions edited in place.

The two Playwright projects ran at the same time for the baseline and for the final run, on one dev server. Counts are therefore not timing-clean, which matters for section 3.

## 3. Playwright, both projects, against step 0

**`chromium`, baseline failures (6):** `insights-key-lines.test.ts:780`, `insights-page.test.ts:224`, `loupe-aperture.test.ts:42`, `loupe-header.test.ts:47`, `repertoire-recedes.test.ts:13`, `time-signature-card.test.ts:78`.

**`chromium`, after (5):** the same five minus `time-signature-card.test.ts:78`, which passed this time. I did not investigate it. Two of the persistent five are Loupe specs (`loupe-aperture.test.ts:42`, `loupe-header.test.ts:47`). They fail identically on the clean base, so this lane did not cause them and did not fix them. NOT ESTABLISHED why they fail.

**Test count, 365 to 366:** four specs removed (section 7), five added.

**`phone`, baseline failures (4):** `input-views.test.ts:134`, `phrase-ends.test.ts:26`, `relining.test.ts:70`, `relining.test.ts:95`. One read: `input-views.test.ts:134` expected "Your score's sung words are in Lyrics" and received "The words as sung, as the score sets them...". That is a copy mismatch in a spec I did not touch.

**`phone`, after (5):** the same four, plus `insights-links.test.ts:32` ("L1 with the Drawer open on VOICE"). It passed on a re-run alone (all 5 of that file passed, twice). I am calling it flaky under the two concurrent runs, which is an inference from one pass and not a measurement of its flake rate.

## 4. Steps 1 to 5, what changed

**Step 1, the seam.** `loupe-render.ts` gained three exports: `spacingKey`, `assemblePairs`, and `warnShort`, with the `PairSource` type. `Loupe.svelte` calls them. The pair assembly freed 3 lines, the key 0, and the warning block 7 (the brief expected 6). Result 2,980, under the 2,983 limit. Gates 3, 4, and 5 read exactly their baselines before step 2 began.

**Step 2, the zoom retires.**
- `Loupe.svelte:542` is now `const sizeFactor = songSizes.get(fitKey);`.
- The foot pair renders only under `{#if isPhone && loupePrint.hasScan()}`.
- Its `disabled` is the union: `!loupeZoom.canOut || !loupePrint.reach.out` and `!loupeZoom.canIn || !loupePrint.reach.in`.
- **Published, not rebuilt:** `LoupePrintStrip.svelte`'s own `canOut` and `canIn` are written into a new `reach` field on `loupePrint` (`loupe-print.svelte.ts`) by an `$effect.pre`, and reset in `closed()`. No test was rebuilt in `Loupe.svelte`.
- Comments corrected: `Loupe.svelte` (magnification note, foot-pair comment), `i18n.ts:756`, `loupe-fit.ts` header, `loupe-hold.ts` (`heldWindow` note), `LoupePrintStrip.svelte` header, `loupe-print.svelte.ts` (`apertureScale` note).
- **The held-window reading (NOT ESTABLISHED in the brief).** With the multiplier gone `factor` equals `fit`, so `heldWindow`'s two branches key on one quantity. The phone's window height is now one figure at every reading: 102.17 px at all five readings of the phone sequence (`phone.sequence`, run 2026-12-03), with the strip at 615 px at all five. I changed nothing in `heldWindow`'s logic. The two branches still hold different heights (`drawn` against `atFit`). I observed no breakage.

**Step 3, row E.** `watchCoarsePointer` is called in script, before the effect's first run, into `let coarsePointer = $state(false)`. Its teardown runs in the existing destroy closure (`onMount(() => () => { unwatchPointer(); ...`). `Loupe.svelte` runs its own watcher, per the brief's DESK DEFAULT. The condition is inside `assemblePairs`: caret pairs only when `coarse`, ring pairs always.

**Step 4, the warning.**
- Under a coarse pointer the line is as it was: `offendingPairs` wording, `'; '` separator, same prefix.
- Under a fine pointer it lists only the pairs that still bind, which are rings, printed as `ring n1 holds 0.50 of its ring's room` (a ratio, never pixels).
- The `console.debug` line is unchanged.
- The phone parser still reads the coarse line (`parseDerivations`, tested). One existing behaviour, unchanged: the parser splits on `'; '` only, so the `(set aside: ...)` tail rides on the last entry.

**Step 5, the keys.** `spacingKey` and `songKey` both take the coarse state, and `Loupe.svelte` passes `coarsePointer` to each call. `songKey` now ends `|c` or `|f`. `isPhone` stays in both.

**Whether the song's fit settles larger or smaller (marked inferred, direction unknown in the brief): NOT MEASURED.** I did not read the fit factor before and after. No spec or gate treats a fit change as a defect.

## 5. Done-when, one by one

1. **Met.** Gate 3 `0 errors and 12 warnings`; gates 4 and 5 at or above baseline (section 2).
2. **Met.** `loupe-row-e.test.ts` "2. coarse, carets crowd, rings clear: above the page's minGap".
3. **Met.** Fixture named as the brief asks: ring 0.7 at the page's spacing (14), clearing at g = 20.
4. **Met.** Fine, item 2's fixture: `minGap` is `14` by `toBe`, `converged` true.
5. **Met.** Fine, item 3's fixture: above the page's.
6. **Met.** `spacingKey` changes with the coarse state alone and with `isPhone` alone.
7. **Met.** `loupe-fit.test.ts`, literal moved to `'Sunless|2|a|150|d|f'`, plus a coarse key `'...|d|c'` and an `isPhone` flip.
8. **Met by source text** (`loupe-row-e.test.ts`, precedent `break-here.test.ts:393`): `songKey(drawnFrom.readingScore, window.innerWidth - dockInset, isPhone, coarsePointer)`. Item 10 also covers it live.
9. **Met both ways.** Source text pins `unwatchPointer()` in the destroy closure. In the browser: three raises and dismisses with a stubbed `matchMedia`, live listeners 5 before and 5 after, `added` +3 and `removed` +3 (`done9.listeners`).
10. **Met.** Mechanism used: **a stubbed `matchMedia` in an init script** (`installPointerStub` in the rig), because `emulateMedia` has no pointer option. On bar 2, with the Loupe open and no reload: coarse 704.42 px, fine 638.14 px, coarse again 704.42 px (`done10.flip`). The strip width changed, not only a redraw. Bars wider under coarse across the sweep: bars 2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 15, 16, and 18 (13 of 17).
11. **Met, both halves.** True half: at 700 x 1000, two presses of the minus changed the print from 3598 to 2302.72 px and left the strip at 455.70 px (`done12.fine700`); on the phone project the strip is 615 px at all five readings. False half: raise at 1440 x 1000, strip 611.97 px; resize to 700 x 1000; two presses; resize back to 1440 x 1000; strip 611.97 px (`done11.resize`). **The brief's route said "under 768 tall". I used under 768 wide**, which gives `isPhone` true by the same `Math.min` test.
12. **Met, with a finding on the window.**
    - Desktop, fine, 1680 x 1152: pair absent (`footPair` count 0, and no "Zoom in" or "Zoom out" button).
    - 768 x 1024 coarse: pair absent, strip's own pair present at 44 x 44 each (`step3.coarse`).
    - `isPhone` true with no scan: absent, count 0, on the phone project (`phone.footPairScanGate`: `without 0, withScan 2`).
    - Fine plus `isPhone` true: present (count 2) and a press changed the print's drawn width.
    - **1440 x 700 (NOT ESTABLISHED in the brief):** the Loupe does raise there and the pair is present, but the card is 888 px tall, so the pair sits at y 861 to 893, below a 700 px viewport, and a mouse click is refused as outside the viewport. Same at 1440 x 760, 1100 x 760, 1400 x 767, 1000 x 760, and 900 x 700. **700 x 1000 works** (card 846 px tall, pair at y 917 to 949) and is the window the spec uses. It is `isPhone` true by width, `isMobile` false, no touch, a fine pointer.
13. **Met, on the phone project** (`phone.grey`). At the clamp (reading 0, print at its own 3598 px): plus disabled, minus enabled. At step -3: minus disabled, plus live. Back at step 0: plus disabled. After two minus presses and one tap on the aperture: plus disabled with the print at 3598. The plus was live at step -2 before the tap, so a grey that ignored her pinch would have failed the last assertion.
14. **Met.** Fine pointer, 1680 x 1152. Narrowest bar (18, strip 611.59 px, window 898 px): air 143.203125 left and right. Widest bar that fits (6, strip 792.625 px): air 52.6875 left and right. Equal to a pixel (in fact exactly). **No bar overflows the window on this rig** (largest strip 792.625 px against 898), so the "starts at its left end" case is unreachable here and was not invented.
15. **Met, with a finding.** Two lines quoted from runs:
    - Fine, `chromium`: `[loupe] m.3 minGap 14.00 (page 14), 1 renders in 5 ms, worst 68.48 px`. `minGap` equals its parentheses. 5 of 16 measures read this way.
    - 768 x 1024 coarse: `[loupe] m.5 minGap 58.13 (page 14), 10 renders in 47 ms, worst 44.23 px`. **The fixture does have crowded bars at 768 x 1024:** all 18 lines read above the page's 14.
    - **The ring clause held `minGap` above the page's on 11 measures under a fine pointer**, as measured in `done15.fine`: m.1, m.4, m.5, m.6, m.7, m.8, m.10, m.11, m.12, m.14, m.15. Nine read 16.34; m.5 reads 29.89; m.7 reads 19.47. Their lines read `worst` between 44.04 and 44.90 px, which is the ring ratio times 44, not a caret distance. Under coarse the same rig reads 29.33 to 58.13.
    - **So the fine-pointer widening is much smaller than the coarse one (16.34 against 29 to 58) but it is not zero, and it touches most bars.** This answers brief section 16 item 1 for this rig only.
16. **Met.** Unit tests: fine, a ring short at every spacing names the ring and no caret pair; coarse, the moved builder's line still matches `WARN_RE` through `parseDerivations`. No browser run produced a warning line in the fine or the 768 coarse runs (`warnings: []` in both).
17. **Met as section 3 reads:** no new `chromium` failure; one new `phone` failure that passes alone.
18. **Met.** `wc -l apps/web/src/lib/score/Loupe.svelte` reads 2987, at or under 2,992. No statements joined, no comment deleted. `node scripts/ratchets.mjs` prints `ratchets: OK` and offers 2987 as the new ceiling. **I did not lower `scripts/ratchets.json`**; lowering it is Dann's call.
19. **No string changed, so no French is owed.** The only `i18n.ts` edit is a code comment at line 756.

## 6. Section 16 of the brief, what I could and could not establish

1. Fine-pointer widening: done-when 15 above.
2. **Which pair bound at 44.00 on m.1 and 44.48 on m.0 in Dann's Chrome: NOT ESTABLISHED.** I did not log pairs at a returned `minGap`, and those figures are from Dann's Chrome and not this rig. By reading `assemblePairs` (`loupe-render.ts`), under a fine pointer the only pairs the search sees are rings, so whichever pair binds there is a ring. That is a reading of the code, not a measurement.
3. Line count after step 1: 2,980 (a run, `wc -l`).
4. Phone window heights after step 2: 102.17 px at every reading.
5. The thirteen `chromium` sites: each body read (section 7).
6. **Whether real scans leave the plus live at +3: NOT ESTABLISHED.** Needs a high-resolution real scan, which this session does not have.
7. Pointer mechanism: the stubbed `matchMedia`.
8. 1440 x 700: item 12 above.
9. A crowded bar at 768 x 1024 coarse: yes, all 18 lines.
10. Whether `.loupe-window` sits symmetrically in the card: **not measured** (not blocking).
11. Whether `(pointer: coarse)` flips within a session on a touchscreen laptop: **not examined** (not blocking).

## 7. Step 6, the thirteen sites, each read

| Site (brief line) | What it did | Disposition |
|---|---|---|
| `loupe-appliance-rig.ts:157` `press()` | pressed the foot pair | **Kept**, re-documented: it now drives the print on a phone-size window. |
| `:77` | three plus presses to reach a wide strip | **Wide half removed.** No bar overflows without zoom, so it is unreachable on the rig and no route was invented. Narrow half and the centring assertion kept; test rewritten to done-when 14. |
| `:100` | three presses, drawing widens at each | **Removed**, retired by Dann 2026-12-01 18:54. |
| `:119` | plus twice, step and back | **Removed**, same ruling. |
| `:134` | dismiss and reopen at that zoom | **Removed**, same ruling. |
| `:166` | foot plus inside the 800 x 800 fit test | **Press and its assertion removed.** The fit-settles half stays. |
| `:181` | three presses, then a wheel | **Full-zoom half removed.** The zoom-0 "nothing clipped" half kept as its own test. |
| `:210`, `:214` | presses inside "the taken note is in view after each press" | **Test removed** with the ruling named in the comment. |
| `:253` | tablet taps the foot plus three times | **Rewritten** to assert the foot pair absent and the strip's own pair at 44 x 44. The finger-drag half went with the zoom (nothing sits below the window at zoom 0). |
| `:296`, `:300` | step 4 foot presses | **Loops removed**; strip-pair presses kept. |
| `:423` "the foot pair changes the engraving" | tested the retired control | **Replaced** by "the foot pair is absent on the desktop". |

Nothing touches `MINUS`, `PLUS`, or the navigation-strip block from `:320` onward beyond that last replacement.

**Step 6 order.** The brief asked for the `chromium` run after step 5. It ran after step 5, and again in full at the end (section 3).

## 8. Step 7, the phone spec

`e2e-phone/loupe-appliance-phone.test.ts`: header and `describe` renamed; `.loupe-strip` width added to `reading()`. Readings 0 to 4 of the old sequence stay with the print figures `[3598, 2878.39, 2302.72, 2878.39, 3598]`. The old readings 5 and 6 (a plus on a print already at its own pixels) are replaced by the grey assertions. The window-height column is one figure, 102.17 px, **taken from a run and not derived**, with a comment saying so. Added: the scan gate (absent with no scan, two buttons with one) and the grey assertions.

## 9. Step 8, centring

Pinned, not built. No application code changed for it. Done-when 14 passed on the first run.

## 10. Accepted and recorded, not fixed (brief section 15)

`loupeZoom.steps` holds for the session while the print's base scale differs from bar to bar. Not measured by this lane. Carried as a row, as the brief directs.

## 11. Things this lane noticed and did not act on

- `loupe-aperture.test.ts:42` and `loupe-header.test.ts:47` fail on the clean base. Not investigated.
- `LoupePrintStrip.svelte` has two other comments that still say the phone "reads the Loupe's zoom, as at `d7f174b9`". They remain true for the print and were not in the brief's list.
- `IntakeCamera.svelte` holds the other `watchCoarsePointer` consumer. Rehoming the shared state is the brief's "another lane".
- The `.loupe-bar-right` row loses its two buttons where the pair is absent. No CSS was changed, and I did not measure the resulting spacing of the remaining controls on the phone with no scan. The phone specs pass; the look is NOT ESTABLISHED.

## 12. Errors corrected during the lane

1. I edited `Loupe.svelte` while the first gate baselines were running. Corrected by killing the runs, stashing, and taking every baseline again on the clean tree.
2. My first rig spec used 1440 x 700 for the fine plus `isPhone` cell. It failed because the pair is off-screen there. Corrected to 700 x 1000 after probing six windows.
3. My first tablet assertion required one window height across bars to one decimal place and failed on a 0.8 px spread (141.97 and 142.83). Corrected to a one-pixel spread.
4. The `phone` full run after this lane shows one failure that the baseline did not, which I re-ran alone rather than assume. Stated in section 3.

## 13. Files

Application: `Loupe.svelte`, `LoupePrintStrip.svelte`, `loupe-print.svelte.ts`, `loupe-render.ts`, `loupe-fit.ts`, `loupe-hold.ts`, `i18n.ts` (comment only).
Tests: `loupe-row-e.test.ts` (new, 13 tests), `loupe-fit.test.ts`, `e2e/loupe-appliance.test.ts`, `e2e/loupe-appliance-rig.ts`, `e2e-phone/loupe-appliance-phone.test.ts`.
Untouched, as the brief requires: `TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, `deriveMinGap`'s algorithm, `stop-ring.ts`, `scripts/ratchets.json`, the aperture's machinery.
