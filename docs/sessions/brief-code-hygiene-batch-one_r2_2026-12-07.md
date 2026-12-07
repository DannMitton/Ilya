# Brief: hygiene batch one, five small rows already on the record (r2, 2026-12-07)

**r2, 2026-12-07 02:5x UTC, by the desk (Opus 5.5): Fable's review of r1 applied in full** (`review-fable-brief-hygiene-batch-one_r1_2026-12-07.md`: BLOCK on one finding, eight amendments; 131,614 tokens). That review states an r2 carrying the repair can go to a lane with no second review. r1 (md5 `606ac897`) is superseded. Tree: `Shane` at `a6ae4644` (N.274). Paths under `apps/web/src/lib/` unless given in full. Runs beside the Loupe fermata lane and the A7 lane: **this lane never edits `score/Loupe.svelte`, `score/loupe-ink.ts`, `score/loupe.ts`, `scripts/ratchets.json`, or anything under `packages/score-parser/src/`.** Its whole file list: `library/binder.ts`, `library/binder.test.ts`, `packages/score-parser/package.json`, `score/LoupePrintStrip.svelte`, `apps/web/e2e/loupe-aperture.test.ts`, `components/Drawer/RootPanel.svelte`, `score/loupe-print.svelte.ts`, and its report.

## What this is for

Five faults found by earlier as-built reads and filed in `../memory/QUEUE.md`, each one line or a few, none touching what a singer sees. Bundled so that one lane, one review, and one merge close them. Nothing here is a taste call: each states a fact already settled elsewhere in the tree.

## The five rows, each read by the desk on `a6ae4644`

1. **`library/binder.ts:77` carries literal control bytes** in the regex `/[\x00-\x1f\x7f]/`: a NUL, a U+001F, and a U+007F written raw (`od -c` shows `[ \0 - 037 177` at offset 06640). Git therefore classes the file binary and every diff of it prints `Bin` (QUEUE, the SIXTH ROW of 2026-12-03). **Repair:** write the three as escapes, `/[\u0000-\u001f\u007f]/g`. The regex is the same character class. Leave the comment on `:76` as it is.
2. **`packages/score-parser/package.json` declares no `license` field.** The root, `apps/web`, `packages/blurb`, `packages/dictionary`, and `packages/phonology` each declare `"license": "AGPL-3.0-only"` at line 5 or 6; `LICENSE` and `CITATION.cff` say the same (QUEUE, the SEVENTH ROW). **Repair:** add `"license": "AGPL-3.0-only",` after `description` (`:5`) and before `type`, as its siblings place it.
3. **`score/LoupePrintStrip.svelte:76` makes Svelte print `assignment_value_stale` twice on every Loupe open:** `$effect.pre(() => void (loupePrint.reach = { out: canOut, in: canIn }));` (QUEUE, the EIGHTH ROW). **Repair:** a statement, not an expression: `$effect.pre(() => { loupePrint.reach = { out: canOut, in: canIn }; });`. Keep the comment above it.
4. **`apps/web/e2e/loupe-aperture.test.ts:46` expects "on the page"; the app says "on the print"** (`i18n.ts:757`, `loupe.printUnplaced`, Dann's ruling of 2026-11-30 20:45 that the singer's scan is "the print"). It fails on the base too (Fable, `review-fable-lane99-as-built_r1_2026-12-03.md:67`). **Repair:** the expected string becomes `'Ilya could not place this bar on the print.'`. Change no other line of the file.
5. **Two comments name things that no longer are:**
   - `components/Drawer/RootPanel.svelte:51-55` says `+page.svelte` "is where `handlePrint` always lived"; `handlePrint` was removed by lane 100 (a grep of `apps/web/src` for `handlePrint` returns only this comment). Print today is one inline handler, `+page.svelte:4452`: `onclick={() => window.print()}`. **Repair:** `:53-54` become `sits under the sheet, rendered by `+page.svelte`, whose button calls` / ``window.print()` itself. The guard left with it because the`. Five lines stay five.
   - `score/loupe-print.svelte.ts:199-205`, the comment on `apertureScale`. Of its clauses on `:202`, only "(JOINING item 14: one zoom for the picture and the notes)" is false: since the zoom retired, `loupeZoom` drives the print alone (`Loupe.svelte:860`, `:2493-2494`). "ON THE PHONE the Loupe's plus and minus do too" and "the foot pair never reaches the engraving any more" are true (Fable, review of r1, finding 3). **Repair:** on `:202`, replace `(JOINING item 14: one zoom for the picture and the notes)` with `(the foot pair drives the print alone since the engraving's zoom retired, Dann 2026-12-01 18:54)`. Change nothing else in the comment.

**Left out on purpose:** the four `Loupe.svelte` comments from the same finding (`:557`, `:1022`, `:1682`, `:2674-2675`), because the Loupe fermata lane runs beside this one; `package.json:22`'s `engines.node` floor, because Vercel reads it to choose its Node and the desk has not read the Vercel project's setting; and `loupe-row-e.test.ts:72-76`, whose intent is a judgement.

## Steps

1. Measure the base first: gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test`, gate 5 `pnpm --filter @ilya/score-parser test`, `node scripts/ratchets.mjs`, and `pnpm --filter @ilya/web exec playwright test --project=chromium loupe-aperture`. Also count `assignment_value_stale` lines in the console when the `raise` helper of `e2e/loupe-aperture.test.ts` opens the strip on its synthetic scan (a scratch spec, not committed). Record each line.
2. Make the five repairs, one commit each, in the order above.
3. Measure again.

## Done when

1. Three checks on `binder.ts` itself, each failing on the base (a diff against the base still prints `-	-`, because the base blob holds the NUL; the first readable diff is the next one after this merge, and the report says so):
   - `git grep -Ic '' -- apps/web/src/lib/library/binder.ts` prints `...binder.ts:306` (base: nothing, exit 1).
   - `LC_ALL=C tr -d '\11\12\40-\176\200-\377' < apps/web/src/lib/library/binder.ts | wc -c` prints `0` (base: `3`).
   - `git diff --numstat 4b825dc642cb6eb9a060e54bf8d69288fbee4904 HEAD -- apps/web/src/lib/library/binder.ts` prints `306	0`.
   **And a new test, owed:** no test calls `sanitizeFileName` with a control character today. Add one, its input written in `\u` escapes: `'a\u0000b\u001fc\u007fd'` becomes `'a b c d'`. It passes on the base by design; it guards the repair.
2. `node -e "console.log(require('./packages/score-parser/package.json').license)"` prints `AGPL-3.0-only`.
3. Step 1's console count of `assignment_value_stale` was N on the base and is 0 after, measured the same way.
4. `e2e/loupe-aperture.test.ts`'s `:42` test passes. If it fails after the repair, the lane changes nothing further in the spec, quotes the failing line and the received value, and the row stays open.
5. The two comments, each quoted before and after in the report: `command grep -rc handlePrint apps/web/src` totals `0` (base: `1`); `command grep -c "one zoom for the picture and the notes" apps/web/src/lib/score/loupe-print.svelte.ts` prints `0` (base: `1`).
6. Gate 3 still reads `found 0 errors and 12 warnings in 5 files`. Gate 4 equals the base plus any test this lane adds. Gate 5 unchanged. Ratchets OK; no ceiling raised.

## Constraints

Cloud lane rules, `../memory/CONTRACT.md` §4: commit and push only to this lane's own `cloud-lane-N` branch; never `Shane` or `main`; no pull request. No new file over 1000 lines. Canadian spelling, no em dashes, in comments and the report. **Stop and report, do not improvise,** if any row is already repaired on the base or reads differently from what is quoted here.

## Report

`docs/sessions/report-cloud-lane-N-hygiene-batch-one_r1_2026-12-07.md`: each row's before and after, the gate lines before and after, and what could not be run.

## What could not be established

- Whether the strip's console warning reproduces in the sandbox without a scanned song.
- Whether the `:42` spec passes once its string is changed. Not run.
