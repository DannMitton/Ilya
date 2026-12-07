# Report: cloud lane 109, hygiene batch one (r1, 2026-12-07)

**Brief:** `docs/sessions/brief-code-hygiene-batch-one_r2_2026-12-07.md` (md5 `d5da27f5`), committed first on this branch as `ed4f78bd`.
**Base:** `Shane` at `a6ae4644` (N.274). **Branch:** `cloud-lane-109`. No pull request.
**Built by:** cloud lane 109 (Opus 5.5), in an Anthropic cloud container: Linux, Node 22.23.5, pnpm 10.28.0, Playwright 1.58.2 driving Chromium 1243.

## Outcome

All five rows are repaired, one commit each, and every "Done when" check passes. Every row read on the base exactly as the brief quotes it, so the lane had no reason to stop. One count differs from the brief's expectation: the console warning appeared **three** times on the base, not twice (row 3). The lane edited only files on the brief's list, and did not touch `scripts/ratchets.json`.

## Commits on `cloud-lane-109`

| Commit | Row |
|---|---|
| `ed4f78bd` | The brief |
| `8a440782` | Row 1: `binder.ts` regex in escapes; new `sanitizeFileName` test |
| `68079be4` | Row 2: `score-parser` licence |
| `0fd788ca` | Row 3: `LoupePrintStrip.svelte` effect as a statement |
| `2d207dbe` | Row 4: `loupe-aperture.test.ts` expects "on the print" |
| `1cad05f7` | Row 5a: `RootPanel.svelte` comment |
| `bab73286` | Row 5b: `loupe-print.svelte.ts` comment |

## Gate lines, before and after

| Gate | Base (`a6ae4644`) | After (`bab73286`) |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | `svelte-check found 0 errors and 12 warnings in 5 files` | `svelte-check found 0 errors and 12 warnings in 5 files` |
| 4, `pnpm --filter @ilya/web test` | `Test Files 385 passed (385)`, `Tests 7244 passed \| 5 skipped (7249)` | `Test Files 385 passed (385)`, `Tests 7245 passed \| 5 skipped (7250)` |
| 5, `pnpm --filter @ilya/score-parser test` | `Test Files 46 passed (46)`, `Tests 916 passed \| 5 skipped (921)` | `Test Files 46 passed (46)`, `Tests 916 passed \| 5 skipped (921)` |
| `node scripts/ratchets.mjs` | `ratchets: 945 source files checked.` ... `ratchets: OK.` | `ratchets: 945 source files checked.` ... `ratchets: OK.` |
| `playwright test --project=chromium loupe-aperture` | `1 failed` (`:42:2`), `5 passed` | `6 passed` |

Gate 4 rose by exactly one: the new `sanitizeFileName` test. The ratchet script printed the same seven "can be lowered" lines before and after (for example `apps/web/src/lib/score/Loupe.svelte: 2992 -> 2987`); no ceiling was raised and none was lowered, because this lane does not edit `ratchets.json`.

Sandbox counts differ from the Mac's, as earlier lanes noted. Read the before and after pair, not the absolute numbers.

## The rows

### Row 1: `library/binder.ts:77`

- **Before:** `.replace(/[<NUL>-<U+001F><U+007F>]/g, ' ')`, the three bytes written raw (`od -c` at offset `0006640`: `[  \0   - 037 177`).
- **After:** `.replace(/[\u0000-\u001f\u007f]/g, ' ')`. The comment on `:76` is unchanged.

| Check | Base | After |
|---|---|---|
| `git grep -Ic '' -- apps/web/src/lib/library/binder.ts` | nothing, exit 1 | `apps/web/src/lib/library/binder.ts:306`, exit 0 |
| `LC_ALL=C tr -d '\11\12\40-\176\200-\377' < ... \| wc -c` | `3` | `0` |
| `git diff --numstat 4b825dc6... HEAD -- ...binder.ts` | `-	-` | `306	0` |

As the brief predicts, `git diff --numstat a6ae4644 HEAD -- apps/web/src/lib/library/binder.ts` still prints `-	-`, because the base blob holds the NUL. The first readable diff of this file is the next one after this merge.

**New test** in `binder.test.ts` (`describe('sanitizeFileName')`): `sanitizeFileName('a\u0000b\u001fc\u007fd')` is `'a b c d'`. It passes on the repaired file, and it also passes against the base `binder.ts` (checked by restoring the base file for one run, then putting the repair back), as the brief intends.

### Row 2: `packages/score-parser/package.json`

- **Before:** no `license` field. `node -e "console.log(require('./packages/score-parser/package.json').license)"` printed `undefined`.
- **After:** `"license": "AGPL-3.0-only",` at `:6`, after `description` and before `type`. The same command prints `AGPL-3.0-only`.

### Row 3: `score/LoupePrintStrip.svelte:76`

- **Before:** `$effect.pre(() => void (loupePrint.reach = { out: canOut, in: canIn }));`
- **After:** `$effect.pre(() => { loupePrint.reach = { out: canOut, in: canIn }; });` The comment above is unchanged.

**Console count.** A scratch spec (not committed, deleted after use) copied the `raise` helper of `e2e/loupe-aperture.test.ts` verbatim, called it as the `:42` test does (`raise(page, true, 100)`), and counted console messages containing `assignment_value_stale`.

- **Base: N = 3**, in each of two runs. All three read `Assignment to `reach` property (src/lib/score/LoupePrintStrip.svelte:76:25) will evaluate to the right-hand side, not the value of `reach` following the assignment.`
- **After: 0**, in each of two runs.

The brief, from QUEUE, expected "twice on every Loupe open". The helper opens the Loupe twice (once before the synthetic scan is attached, once after), so three warnings do not map cleanly onto opens. The lane did not trace which effect runs produce each warning: NOT ESTABLISHED. It does not change the result, which is 0 after the repair.

This settles the brief's first open question: the warning **does** reproduce in the sandbox with the synthetic scan.

### Row 4: `apps/web/e2e/loupe-aperture.test.ts:46`

- **Before:** `toHaveText('Ilya could not place this bar on the page.')`. On the base the test failed: `Expected: "Ilya could not place this bar on the page."`, `Received: "Ilya could not place this bar on the print."`
- **After:** `toHaveText('Ilya could not place this bar on the print.')`. No other line of the file changed. The `:42` test passes, with the other five in the file.

This settles the brief's second open question: the spec passes once its string is changed.

### Row 5a: `components/Drawer/RootPanel.svelte:53-54`

- **Before:**
  ```
  sits under the sheet, rendered by `+page.svelte`, which is where
  `handlePrint` always lived. The guard left with it because the
  ```
- **After:**
  ```
  sits under the sheet, rendered by `+page.svelte`, whose button calls
  `window.print()` itself. The guard left with it because the
  ```
- The comment is still five lines. `command grep -rc handlePrint apps/web/src`, totalled: base `1`, after `0`. The handler it now names is at `+page.svelte:4452`: `onclick={() => window.print()}`.

### Row 5b: `score/loupe-print.svelte.ts:202`

- **Before:** `(JOINING item 14: one zoom for the picture and the notes)`
- **After:** `(the foot pair drives the print alone since the engraving's zoom retired, Dann 2026-12-01 18:54)`
- Nothing else in the comment changed. `command grep -c "one zoom for the picture and the notes" apps/web/src/lib/score/loupe-print.svelte.ts`: base `1`, after `0`.

## Found, not touched

- **`apps/web/src/lib/omr/kept-bands.ts:159`** has a doc comment that quotes the old line: `` `'unplaced'` carries the line "Ilya could not place this bar on the page." `` The app says "on the print" (`i18n.ts:757`). This file is outside the brief's list, so the lane left it. It is a candidate for a later hygiene batch.
- The phone project's `e2e-phone/` does not contain the string "place this bar on the page" (grep of `apps/web` for `.ts` and `.svelte`, excluding `node_modules`, found only the comment above).

## What could not be run or established

- Gates were run in the cloud sandbox, not on the Mac. Gate 4 and gate 5 totals on the Mac are NOT ESTABLISHED here; the before and after pair is the evidence.
- The phone project's Playwright suite was not run; the brief does not ask for it.
- Why the base warning count is 3 rather than 2: NOT ESTABLISHED (see row 3).
