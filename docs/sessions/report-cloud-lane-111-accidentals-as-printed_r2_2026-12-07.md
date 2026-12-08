# Report: cloud lane 111, accidentals as printed, r2 (2026-12-07)

**Branch:** `cloud-lane-111`. r1 at `fc1c2e04`, r2 code at `05c2e8f5`, this report on top. Base for every comparison: `Shane` at `a6ae4644`.
**Asked by:** the desk's r2 request (Fable's read of `fc1c2e04`: MERGE WITH FOLLOW-UP), six items plus gates.

## Outcome

Items 2 to 6 are done and pushed. Item 1 is answered from the code, and its answer is a desk decision: **the bound at `loupe-appliance.test.ts:172` is not a rounding bound, so I did not change it.** The Loupe's window height on this path follows the page scale of the system the held bar sits on, and Sunless draws its systems at slightly different scales. This lane raises the song's fit, which multiplies that per-system difference. The test stays as it was. It passes here (spread 0.984 px) and fails in CI (1.031 px, the desk's figure).

## Item 1. The Loupe's window height across bars

### The cause, from the code

1. **The window height is the band times the page scale times the magnification.** `Loupe.svelte:1683`: `windowHeight = cropHeight * unitPx * magnification`. On the desktop path the held value is `atFit = cropHeight * unitPx * baseMagnification * fit` (`Loupe.svelte:1917`, `heldWindow` in `loupe-hold.ts:322-334`).
2. **`unitPx` is per system.** `Loupe.svelte:540`: `unitPx = pageSys.getBoundingClientRect().width / pageSysWidth`, read from the `[data-system]` the held bar sits on. `songKey`'s own comment says the page's scale "differs from one system to the next" (`loupe-fit.ts`, `songKey`).
3. **The held height is keyed per bar and per scale.** `heldWindow`'s key is `measure|maxWidth|unitPx|fit` (`loupe-hold.ts:332-333`), and `HeldHeight.hold` takes a new height for every new key (`loupe-hold.ts:74-85`). Nothing holds one height across bars on different systems.
4. **Where the magnification does not cancel the scale, the height follows it.** On the desk `baseMagnification = min(2.4, max(1.2, 12 / (lineGap * unitPx)))` (`Loupe.svelte:861-866`). Unclamped, `unitPx` cancels and the height is the same on every system. On the phone it is the fixed 2.4 (`MAGNIFICATION`, `:233`), and there the height follows `unitPx`.
5. **The fit multiplies the whole height.** `fitSong` sets the song's factor from the widest ordinary strip at factor 1 (`loupe-fit.ts:126-160`, `target`: `room / width`). This lane removes the two rule courtesies Sunless does not print (bars 3 and 6). Bar 6's strip at 1680 by 1152 goes from 792.625 to 647.063 px (`step2`, both runs below). The widest ordinary bar is narrower, so the fit is higher, and every height grows with it.

**Measured, not inferred:** at 700 and 768 px wide, window height divided by the held bar's system scale is one constant per run, to 0.01. Base 148.22 at 700 and 160.37 at 768. Lane 162.79 at 700 and 170.09 at 768. So the window height is a constant times `unitPx`. Lane over base is 1.098 at 700 and 1.061 at 768, which is the fit's rise. At 768 the systems' scales are 0.88481 (bars 1 to 3), 0.89064 (bars 4 to 6), and 0.88235 (bar 7 on). Bars 2 to 6 therefore spread by `H * (0.89064 / 0.88481 - 1) = H * 0.0066`, which crosses 1 px at a height of about 152 px. Base H is 141.97: spread 0.859. Lane H is 150.50: spread 0.984. CI's lane H is 156.95: spread 1.031.

**At 800 by 1024 the height is 152.422 on every bar, base and lane alike,** and it is not proportional to the scale (ratios 163.86 to 165.39). The window is held there by something else. What holds it is NOT ESTABLISHED; I did not trace it.

**Which clamp applies at 768:** INFERENCE from the proportionality, which needs the magnification fixed. I did not read `lineGap` from the live page.

### Is `<= 1` at `:172` a rounding bound?

No. A rounding bound would come from rounding in the fit's own arithmetic. `settle` rounds the factor to a hundredth (`loupe-fit.ts:84`), and that changes the height of every bar together, not one bar against another. The test's own words, "the window height holds across bars, to a pixel", describe a hold the code does not make: the code holds per bar and per system scale. The spread is the page's system-to-system scale difference (0.66 % here) times the window height, so any one-pixel bound passes or fails with the height. Re-stating it from the figures would loosen it, so **the test is unchanged**.

**For the desk.** If one height across systems is the intent, the fix is in the Loupe: hold the desktop window at one page-wide scale, for example by keying `heldWindow` without `unitPx` and sizing it from one system's scale. That is `Loupe.svelte` and `loupe-hold.ts`, outside this lane's brief, and `Loupe.svelte` is lane 110's. If a per-system height is acceptable, the test should say so and bound the spread by the page's own scale ratio. This lane does not choose between the two.

### Loupe size per bar, base and lane

Read in Chromium on the lane's and the base's own dev servers, Sunless no. 1 with the appliance rig's synthetic scan (`loupe-appliance-rig.ts`, `raise`), stepping with Next bar. Window height is `.loupe-window`'s box. Card width is `.loupe`'s box. Strip scroll width is `.loupe-strip`'s `scrollWidth` at the fitted size. 700 is the phone branch (`isPhone`, the shorter side under 768); 768 and 800 are the desktop branch.

**700 by 1024** (coarse pointer, deviceScaleFactor 2). Page scale per system, base: 0-2 0.80161, 3-5 0.80652, 6-7 0.79902; lane: 0-2 0.80125, 3-5 0.80652, 6-7 0.79902; systems 6-7 onward equal.

| Bar | Window height, base | Window height, lane | Card width, base | Card width, lane | Strip scroll width, base | Strip scroll width, lane |
|---|---|---|---|---|---|---|
| 2 | 118.812 | 130.438 | 570.5 | 570.5 | 614 | 613 |
| 3 | 118.812 | 130.438 | 570.5 | 570.5 | 609 | 704 |
| 4 | 119.547 | 131.297 | 511.0 | 533.9 | 488 | 511 |
| 5 | 119.547 | 131.297 | 570.5 | 570.5 | 600 | 600 |
| 6 | 119.547 | 131.297 | 570.5 | 570.5 | 796 | 721 |
| 7 | 118.438 | 130.078 | 570.5 | 570.5 | 609 | 608 |
| 8 | 118.438 | 130.078 | 570.5 | 570.5 | 687 | 685 |
| 9 | 118.438 | 130.078 | 565.4 | 570.5 | 543 | 564 |
| 10 | 118.438 | 130.078 | 524.4 | 547.0 | 502 | 524 |
| 11 | 118.438 | 130.078 | 570.5 | 570.5 | 593 | 593 |
| 12 | 118.438 | 130.078 | 570.5 | 570.5 | 582 | 580 |
| 13 | 118.438 | 130.078 | 570.5 | 570.5 | 584 | 579 |
| 14 | 118.438 | 130.078 | 509.0 | 531.7 | 486 | 509 |
| 15 | 118.438 | 130.078 | 566.8 | 570.5 | 544 | 568 |
| 16 | 118.438 | 130.078 | 570.5 | 570.5 | 627 | 623 |
| 17 | 118.438 | 130.078 | 381.8 | 400.9 | 359 | 378 |
| 18 | 118.438 | 130.078 | 447.2 | 471.3 | 424 | 449 |

**768 by 1024** (coarse pointer, deviceScaleFactor 2). Page scale per system, base: 0-2 0.88521, 3-5 0.89064, 6-7 0.88235; lane: 0-2 0.88481, 3-5 0.89064, 6-7 0.88235; systems 6-7 onward equal.

| Bar | Window height, base | Window height, lane | Card width, base | Card width, lane | Strip scroll width, base | Strip scroll width, lane |
|---|---|---|---|---|---|---|
| 2 | 141.969 | 150.500 | 630.0 | 630.0 | 613 | 620 |
| 3 | 141.969 | 150.500 | 630.0 | 630.0 | 659 | 703 |
| 4 | 142.828 | 151.484 | 630.0 | 630.0 | 532 | 547 |
| 5 | 142.828 | 151.484 | 630.0 | 630.0 | 596 | 616 |
| 6 | 142.828 | 151.484 | 630.0 | 630.0 | 815 | 719 |
| 7 | 141.500 | 150.078 | 630.0 | 630.0 | 608 | 606 |
| 8 | 141.500 | 150.078 | 630.0 | 630.0 | 683 | 681 |
| 9 | 141.500 | 150.078 | 630.0 | 630.0 | 585 | 601 |
| 10 | 141.500 | 150.078 | 630.0 | 630.0 | 548 | 563 |
| 11 | 141.500 | 150.078 | 630.0 | 630.0 | 610 | 630 |
| 12 | 141.500 | 150.078 | 630.0 | 630.0 | 592 | 609 |
| 13 | 141.500 | 150.078 | 630.0 | 630.0 | 588 | 604 |
| 14 | 141.500 | 150.078 | 630.0 | 630.0 | 533 | 548 |
| 15 | 141.500 | 150.078 | 630.0 | 630.0 | 594 | 610 |
| 16 | 141.500 | 150.078 | 630.0 | 630.0 | 645 | 662 |
| 17 | 141.500 | 150.078 | 630.0 | 630.0 | 403 | 422 |
| 18 | 141.500 | 150.078 | 630.0 | 630.0 | 472 | 489 |

**800 by 1024** (coarse pointer, deviceScaleFactor 2). Page scale per system, base: 0-2 0.92455, 3-5 0.93022, 6-7 0.92157; lane: 0-2 0.92414, 3-5 0.93022, 6-7 0.92157; systems 6-7 onward equal.

| Bar | Window height, base | Window height, lane | Card width, base | Card width, lane | Strip scroll width, base | Strip scroll width, lane |
|---|---|---|---|---|---|---|
| 2 | 152.422 | 152.422 | 658.0 | 658.0 | 624 | 624 |
| 3 | 152.422 | 152.422 | 658.0 | 658.0 | 676 | 702 |
| 4 | 152.422 | 152.422 | 658.0 | 658.0 | 546 | 546 |
| 5 | 152.422 | 152.422 | 658.0 | 658.0 | 618 | 618 |
| 6 | 152.422 | 152.422 | 658.0 | 658.0 | 823 | 721 |
| 7 | 152.422 | 152.422 | 658.0 | 658.0 | 607 | 607 |
| 8 | 152.422 | 152.422 | 658.0 | 658.0 | 687 | 687 |
| 9 | 152.422 | 152.422 | 658.0 | 658.0 | 603 | 603 |
| 10 | 152.422 | 152.422 | 658.0 | 658.0 | 571 | 571 |
| 11 | 152.422 | 152.422 | 658.0 | 658.0 | 634 | 634 |
| 12 | 152.422 | 152.422 | 658.0 | 658.0 | 613 | 613 |
| 13 | 152.422 | 152.422 | 658.0 | 658.0 | 613 | 613 |
| 14 | 152.422 | 152.422 | 658.0 | 658.0 | 552 | 552 |
| 15 | 152.422 | 152.422 | 658.0 | 658.0 | 615 | 615 |
| 16 | 152.422 | 152.422 | 658.0 | 658.0 | 667 | 667 |
| 17 | 152.422 | 152.422 | 658.0 | 658.0 | 427 | 427 |
| 18 | 152.422 | 152.422 | 658.0 | 658.0 | 493 | 493 |

## Item 2. The bracket cell on a transposed page

**Corrections can be reached with the page transposed.** Measured: Sunless, Piece band, ruler to minus 2 (C major, "Key: C major, transposed"), tap bar 3's first note: the Loupe opens and CORRECTIONS is there. Before r2 the cell read the printed line, so it was unlit on `m2-0-1` while the page drew Maestro's bracketed natural (U+F5D6) there.

**The desk default is applied.** `CorrectionVerbsDeps.inKey` (new, optional) returns the score MELODY draws for the line in another key, or null as printed. `+page.svelte` passes `inKey` from `keyRuler.draw`, the same seam MELODY uses (`MarkupPane.svelte:569`). `#drawnHere` walks that line with that score's keys. The record stays on the id, and `engraveInKey` keeps the form (`withoutPrint`), so one press writes what the singer sees. `+page.svelte` stays at 5,533 lines: one comment line was folded into the line above it. `correction-verbs.svelte.ts` is 618 lines.

**Test:** `correction-parens.test.ts`, "in another key the cell reads the drawn line". The cell is lit on bar 3's courtesy, and one press turns it off and the page draws a bare natural (U+E261) in its place. With the `inKey` line taken out, the same test fails at the lit state ("false", expected "true"); with it, it passes.

## Items 3 to 6

3. `scripts/ratchets.json`: `staff-renderer.ts` 3413 to 3332, the file's length. Edited at the desk's request in this r2; the original brief barred it.
4. `staff-renderer.ts:1122`: the list of `_SP` names now reads `HEAD_RUN_IN_SP`, `TURNING_CLEARANCE_SP`, `STEM_LENGTH_SP`. `staff-renderer.test.ts:28`: `REQUIRED_GLYPHS` dropped from the import.
5. `ARCHITECTURE.md`, invariants 14 and 15: a part that prints is drawn as printed; the print is dropped in another key and the bracket record is kept. Each names its test.
6. `printed-accidentals.test.ts`, "Sunless bars 3 and 6 through the Loupe's slice": `renderSystemSlice(m, m, { courtesy: false })` as `loupe-render.ts:94` calls it. Bars 3 and 6 draw no parenthesized glyph. With the print stripped, the same slices draw `accidentalNaturalParens` on `m2-0-1` and `accidentalSharpParens` on `m5-1-4`, so the test sees the difference.

## Gates

| Gate | Base (`a6ae4644`) | r1 (`fc1c2e04`) | r2 (`05c2e8f5`) |
|---|---|---|---|
| 3, `pnpm --filter @ilya/web check` | 0 errors, 12 warnings | 0 errors, 12 warnings | 0 errors, 12 warnings |
| 4, `pnpm --filter @ilya/web test` | 385 files; 7244 passed, 5 skipped | 386 files; 7254 passed, 5 skipped | 386 files; 7254 passed, 5 skipped |
| 5, `pnpm --filter @ilya/score-parser test` | 46 files; 916 passed, 5 skipped | 47 files; 923 passed, 5 skipped | 47 files; 924 passed, 5 skipped |
| `node scripts/ratchets.mjs` | OK | OK | OK, `staff-renderer.ts` ceiling 3332 |

Gate 5, +1: item 6's test.

**Playwright, side by side, fresh dev servers, two workers each:**

| File | Base | Lane r2 | Lane r2 with `origin/cloud-lane-110` (`7e6bbd5b`) merged locally |
|---|---|---|---|
| `loupe-aperture.test.ts` (6) | 5 passed; `:42` failed | 5 passed; `:42` failed | not run |
| `loupe-appliance.test.ts` (21 runs) | 20 passed; `:99` failed | 21 passed | 21 passed |
| `correction-parens.test.ts` (2) | not on the base | 2 passed | 2 passed |

- `loupe-aperture.test.ts:42` fails the same way on the base and the lane (`.print .unplaced` is not found).
- `loupe-appliance.test.ts:99` failed on the base in this run ("the window changed once after open": open 183.344, settled 183.344). It passed on the base in r1's run. I read it as unstable on the base, not as a base defect.
- `loupe-appliance.test.ts:158` passes here on the lane (0.984), and fails in CI (1.031): item 1.

**The rig with lane 110 merged** (local only, not pushed; the merge was clean): every appliance reading equals the lane's own, apart from render timings. Readings that differ from the base, all from the lane's narrower bars 3 and 6:
- `step3.coarse` window heights 150.500, 150.500, 151.484, 151.484, 151.484. Base: 141.969, 141.969, 142.828, 142.828, 142.828.
- `step2`, bar 3 strip 682.125 to 657.063, bar 6 792.625 to 647.063.
- `done11.resize` window 212.063 to 220.906.
- `done12.fine700` window 157.766 to 177.172.
- `step3.fresh800`: at open 220.906, settled 205.438 after 272 ms. Base: at open 183.344, settled 183.344 after 10,178 ms.

## Kept as shipped

The cell's drawing (Maestro's bracketed natural) and its DESK CHOICE PENDING comment, and the French « Parenthèses ». Both are Dann's to rule.

## Files changed in r2

`apps/web/src/lib/score/correction-verbs.svelte.ts`, `apps/web/src/routes/+page.svelte`, `apps/web/e2e/correction-parens.test.ts`, `packages/score-parser/src/printed-accidentals.test.ts`, `packages/score-parser/src/staff-renderer.ts` (comment only), `packages/score-parser/src/staff-renderer.test.ts` (import only), `scripts/ratchets.json`, `ARCHITECTURE.md`. Not touched: every Loupe file either sibling lane holds, and `loupe-appliance.test.ts`.
