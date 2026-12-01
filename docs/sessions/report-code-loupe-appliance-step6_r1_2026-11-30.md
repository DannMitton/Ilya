# Report: the Loupe appliance, step 6 (cloud lane)

r1, written 2026-12-01 on branch `cloud-lane-92`, on top of `54de90e8`. No new branch, no pull request, nothing on `Shane` or `main`.

## Verdict

1. **The blocker is closed.** `pnpm ratchets` exits 0. `Loupe.svelte` is **2,992** lines (`wc -l`), down from 3,043, and `scripts/ratchets.json:11` is set to **2992**, lowered from 3008 and never raised.
2. Nothing computes differently. Three expressions moved unchanged. No step needed an expression to change, so nothing stopped.
3. Six of the seven test repairs are done. **Repair 6 (`.fill`) is NOT ESTABLISHED and was not built**, for a reason given below.
4. The full unit suite was run: 374 files passed, **7,001 tests passed, 5 skipped**, 345.99 s.

## 6a to 6d: what moved, and where it stands now

| Moved to `loupe-hold.ts` | Line there | Replaced in `Loupe.svelte` by |
|---|---|---|
| `APPLIANCE_WIDTH = 920` with its comment (was `:300-307`) | `loupe-hold.ts:269` | removed |
| `MIN_WIDTH = 280` with the clause 12 block and its superseding header (was `:1890-1926`) | `loupe-hold.ts:306` | removed |
| `cardWidth(isPhone, maxWidth, contentWidth)` | `loupe-hold.ts:309` | `Loupe.svelte:1883`, `const fitted = cardWidth(isPhone, maxWidth, stripWidth + FRAME_SIDES);` |
| `fitRoom(isPhone, maxWidth)` with its one-line comment (was `:1960-1961`) | `loupe-hold.ts:314` | `Loupe.svelte:1919`, `room: fitRoom(isPhone, maxWidth),` |
| `heldWindow({...})` returning `{key, height}` with the step 3 comment (was `:2003-2012`) | `loupe-hold.ts:323` | `Loupe.svelte:1911-1912` (the call) and `:1961` (`windowHeight: derive ? windowHeight : heightHold.hold(held.key, held.height),`) |

- `FRAME_SIDES` stays at `Loupe.svelte:298`, because `:2038` reads it.
- `contentWidth` is passed as `stripWidth + FRAME_SIDES`, as ruled.
- The derive arm and the `heightHold.hold` call stay in the component. `fit` is `songSizes.get(fitKey)` (`:1911`), `drawn` is the local `windowHeight`, and `atFit` is `cropHeight * unitPx * baseMagnification * fit`, computed in the component and passed in.
- **One difference in evaluation, not in value.** `heldWindow` is now called on every pass through `attempt`, including the `derive` passes whose result is then not used (`:1961`). Previously the desktop arm ran only when `derive` was false. `heldWindow` is pure and `songSizes.get(fitKey)` was already read at the top of the effect (`:542`, `sizeFactor`), so no result and no subscription changes. I record it because it is the one place the moved code runs where it did not before.
- **Comment edits.** One word-level reword in the moved clause 12 block: "`stripWidth` below" became "`stripWidth` in the component", because `stripWidth` stayed. The "`MIN_WIDTH` below" at the neighbouring line is left as written: `MIN_WIDTH` moved with the comment and is declared directly below it in `loupe-hold.ts:306`, so "below" is still true. Every other moved comment is unchanged. In the component I added one new line where the width comment stood: "THE CARD'S WIDTH is `cardWidth` in `loupe-hold.ts`, with the clause 12 ruling it carries." I added one doc line over `cardWidth` in `loupe-hold.ts`.
- **6d.** `scripts/ratchets.json:11` reads 2992 in the same commit as the move (`bf88a71a`), equal to the file's count and not a round number.

## 6e: unit tests (`loupe-hold.test.ts`)

`describe('cardWidth')` at `:123`, `describe('fitRoom')` at `:142`, `describe('heldWindow')` at `:151`. Every expected value is the `0e2d6b35` expression written out literally in the test (280, 920, the two key templates), not read back from the module:
- phone width `Math.min(maxWidth, Math.max(280, contentWidth))` over five input pairs;
- desktop width `Math.min(maxWidth, 920)` over five pairs, whatever the content;
- `fitRoom` answers `maxWidth` on the phone and `Math.min(maxWidth, 920)` on the desktop over five rooms;
- phone key `${measure}|${maxWidth.toFixed(1)}|${unitPx.toFixed(3)}|${factor.toFixed(3)}` (checked as `8|299.3|1.235|1.250`), height `drawn`;
- desktop key ending `|fit${fit.toFixed(3)}` (checked as `8|299.3|1.235|fit0.800`), height `atFit`;
- the desktop key moves with the fit and not with the zoom; the phone key moves with the zoom and not with the fit.

The five named unit files pass: `loupe-hold.test.ts`, `loupe-aperture.test.ts`, `loupe-fit.test.ts`, `loupe-print.svelte.test.ts`, `i18n-index.test.ts` (103 tests, run together before the commit, and again inside the full suite).

## 6f: the seven repairs

All figures below are **RIG** figures (`e2e/loupe-appliance-rig.ts`), not the Jurgenson scan.

1. **Two plus presses asserted.** `expect(plusPresses ...).toBe(2)` after the loop in the step 5 minus-and-plus test. It passes: 2 presses, print back to scale 1, plus quiet.
2. **The aperture's `clientWidth` is read, not derived.** `loupe-appliance-rig.ts:97` adds `clientW` to `Reading.aperture`; it is read from `.print .strip` in `read()`. The hard-coded `- 2` is gone, `fitted` takes the client width, and the "opens fitted" comparison is tightened to three decimals. It passes: bar 5 measured 0.8465 against 0.8465 expected, bars 3 and 9 at 1, aperture client width 590 at 768 × 1024. The far end is 0.24458 against 880 / 3,598 with `clientW` 880. This confirms the earlier 0.8465 against 0.8493 was the outer-against-inner slip, not rounding.
3. **Fresh-load test moved to 800 × 800.** It uses `raiseFresh`, reads at open, and polls up to 10 s for the height to differ. Measured: **220.91 at open, 152.42 after 2,123 ms, 152.42 stable 1.5 s later, 152.42 at the next bar (bar 3), 152.42 after one foot plus.** It asserts the change, the stability, the next bar and the press. This is the case the old 1680 test could not show, because the fit is 1 there. The readings match Fable's.
4. **One card height asserted** in the step 1 sweep. It passes: **878.45** at both viewports.
5. **Step 4 covers the strip's pair.** After the foot presses, three presses of the strip's minus were added to the readings (13 readings in all). It passes: aperture **882 × 440.95** at every reading.
6. **`.fill`: NOT ESTABLISHED. Not built, no rig option added.** `canFill` is true only when `poemJoin.fillable` finds a run in `#plan` (`poem-join.svelte.ts:242-245`, `:231-239`), and `#plan` is set only by `run()` (`:111-142`) from a real read of a scan with unread bars, pairings and a matching poem. The rig loads Sunless, an engraved MusicXML with no poem, and the join runs only for a song read from a scan (`poem-join.svelte.ts:10`). Producing a real plan needs the scan reader, whose OMR models are not in this sandbox (the fetch returned HTTP 404 during the baseline run). Making `canFill` true here would mean stubbing `poemJoin`, which you ruled out. `.fill` stays for Dann's walk. The row's order and `.fill`'s place are therefore still unmeasured on any rig.
7. **Phone test retitled and rewritten** (`e2e-phone/loupe-appliance-phone.test.ts:74-92`). The body is the phone sequence below.

## The phone, proved three ways

1. **The diff is empty:** `git diff 54de90e8 -- apps/web/src/lib/score/LoupePrintStrip.svelte` prints nothing.
2. **The 6e unit tests** (above) hold the phone's width, room and key to the `0e2d6b35` expressions.
3. **390 × 844 on the rig, foot minus, minus, then plus four times** (`e2e-phone`, 3 of 3 pass):

| Reading | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Print drawn width | 3598 | 2878.39 | 2302.72 | 2878.39 | 3598 | 3598 | 3598 |
| Window height | 102.17 | 81.73 | 65.39 | 81.73 | 102.17 | 127.72 | 159.64 |
| Card width | 299.25 | 299.25 | 299.25 | 299.25 | 299.25 | 299.25 | 299.25 |

These are your figures, measured. They are also what the test asserts (to the pixel for width and height, to 0.1 for the card).

## Done-when, each with its figure

| Done-when | Result |
|---|---|
| `pnpm ratchets` exits 0, `ratchets.json:11` at the measured count | exit 0; 2992 = `wc -l` |
| Desktop e2e passes with the repairs, lane figures unchanged | 20 of 20 passed (7.8 min). Card **920** at 1680 × 1152 and 1280 × 900; window **220.91**; aperture **882 × 440.95**; far end **0.24458**; two plus presses back to 1 (**RIG**) |
| Phone e2e | 3 of 3 passed |
| Named unit tests | pass (103 tests across the five files) |
| Type check | 0 errors, 12 warnings in 5 files |
| Build | exit 0 |
| Full unit suite | 374 files passed; **7,001 passed, 5 skipped**; 345.99 s. Baseline for this lane was 6,989 passed, 5 skipped; the difference is the tests the lane added |

## Not established, and found

- `.fill` (repair 6), as above.
- I did not re-run the older desktop e2e files (`loupe-aperture`, `loupe-head-caret`, `loupe-header`, `loupe-rest-bars`) after step 6. `loupe-header.test.ts:47` failed at baseline and is unchanged by this step as far as I know, but I have not re-measured it.
- A dev server must be restarted after editing a module the rig imports by path, or the rig attaches the scan to a stale module instance (found in the lane report).
- Commit `dbc471d2` was pushed before its tests had run, because a stop hook asked for a push; its message says so. The figures above are what verified it.

## Commits on `cloud-lane-92`

1. `bf88a71a` step 6a to 6e: the move, the ceiling to 2992, and the unit tests.
2. `dbc471d2` step 6f: the test repairs (message labelled WIP, verified by the run reported here).
3. This report.
