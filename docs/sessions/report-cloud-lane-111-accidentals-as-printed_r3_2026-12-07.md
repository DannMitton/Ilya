# Report: cloud lane 111, accidentals as printed, r3 (2026-12-07)

**Branch:** `cloud-lane-111`. r2 at `89f87cfb`; r3 is one test change and this report. Base: `Shane` at `a6ae4644`.
**Asked by:** the desk's r3 request. Items 2 to 6 of r2 accepted. Item 1, DESK DEFAULT: a per-system window height is acceptable, and the test states the invariant the code keeps.

## Outcome

`apps/web/e2e/loupe-appliance.test.ts`, step 3 under a coarse pointer at 768 by 1024, now asserts that **window height divided by the bar's system scale holds to within 0.5** across the swept bars (bars 2 to 6). It fails on a window that does not follow the scale, and passes on the base and the lane. No Loupe source file is touched.

## The change

- The test records each swept bar's system scale: the page's `.score-page [data-system]` whose measure range holds the bar, its box width over its SVG `width`. This is the `unitPx` that `Loupe.svelte:540` reads. `data-system` is the 0-based measure range, and the tag's bar is 1-based.
- `record('step3.coarse', ...)` now carries `windowHeights`, `systemScales`, and `heightOverScale`.
- The raw spread assertion (`<= 1` px) is replaced by two: every bar has a scale, and `max - min` of height over scale `<= 0.5`, with the message "the window height holds per system scale across bars (height over unitPx, loupe-hold.ts:332)".
- The describe comment says why. The held height is `cropHeight * unitPx * baseMagnification * fit`, and its key includes `unitPx` (`loupe-hold.ts:332`). The scale differs a little from system to system, so the height over the scale is what holds. The earlier 1 px bound passed by margin only.
- The test's title ends "the window height holds per system scale across bars".

The file is 518 lines and has no ceiling of its own.

## It fails, then passes

| Run | Window heights | System scales | Height over scale | Spread | Result |
|---|---|---|---|---|---|
| Throwaway: lane with `.loupe-window { height: 150px !important }` injected after `raise` (a copy of the file, deleted, not committed) | 150 ×5 | 0.88481 ×2, 0.89064 ×3 | 169.527 ×2, 168.418 ×3 | **1.109** | failed, as it should |
| Base (`a6ae4644`, the new test run against it) | 141.969 ×2, 142.828 ×3 | 0.88521 ×2, 0.89064 ×3 | 160.379 ×2, 160.366 ×3 | 0.013 | passed |
| Lane (`cloud-lane-111`) | 150.500 ×2, 151.484 ×3 | 0.88481 ×2, 0.89064 ×3 | 170.092 ×2, 170.085 ×3 | 0.007 | passed |

The bound of 0.5 sits between the two measured cases. It is about 40 times the base's real spread, and less than half the spread of a window fixed across these systems. It is a JUDGEMENT, not a rounding bound. The ratio is not exactly constant (0.013 on the base) because the held heights are laid out to the device pixel; that cause is INFERENCE, not traced.

**CI.** The desk's CI heights for the lane (156.953 ×2, 157.984 ×3) divided by this page's scales give 177.38 and 177.38. That holds only if CI draws the same system scales, which is NOT ESTABLISHED until CI runs it.

## Gates

| Gate | r2 (`89f87cfb`) | r3 |
|---|---|---|
| `loupe-appliance.test.ts`, chromium, two workers, fresh lane server | 21 passed | 21 passed |
| 4, `pnpm --filter @ilya/web test` | 386 files; 7254 passed, 5 skipped | 386 files; 7254 passed, 5 skipped |

Gate 4 does not run the e2e file, so its count does not move. Gates 3 and 5 and the ratchets were not re-run: r3 changes one e2e file only.

## Not this lane's

The 800 by 1024 hold (152.422 px on every bar, base and lane) stays NOT ESTABLISHED, as the desk ruled.
