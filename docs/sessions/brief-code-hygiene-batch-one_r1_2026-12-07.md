# Brief: hygiene batch one, five small rows already on the record (r1, 2026-12-07)

**r1, 2026-12-07 02:3x UTC, by the desk (Opus 5.5).** Fable review owed before it is sent (`CONTRACT.md` §1 item 19). Tree: `Shane` at `a6ae4644` (N.274). Paths under `apps/web/src/lib/` unless given in full. Runs beside the Loupe fermata lane and the A7 lane: **this lane never edits `score/Loupe.svelte`, `score/loupe-ink.ts`, `packages/score-parser/src/staff-renderer.ts`, or anything under `packages/score-parser/src/` except `packages/score-parser/package.json`.**

## What this is for

Five faults found by earlier as-built reads and filed in `../memory/QUEUE.md`, each one line or a few, none touching what a singer sees. Bundled so that one lane, one review, and one merge close them. Nothing here is a taste call: each states a fact already settled elsewhere in the tree.

## The five rows, each read by the desk on `a6ae4644`

1. **`library/binder.ts:77` carries literal control bytes** in the regex `/[\x00-\x1f\x7f]/`: a NUL, a U+001F, and a U+007F written raw (`od -c` shows `[ \0 - 037 177` at offset 06640). Git therefore classes the file binary and every diff of it prints `Bin` (QUEUE, the SIXTH ROW of 2026-12-03). **Repair:** write the three as escapes, `/[\u0000-\u001f\u007f]/g`. The regex is the same character class. Leave the comment on `:76` as it is.
2. **`packages/score-parser/package.json` declares no `license` field.** The root, `apps/web`, `packages/blurb`, `packages/dictionary`, and `packages/phonology` each declare `"license": "AGPL-3.0-only"` at line 5 or 6; `LICENSE` and `CITATION.cff` say the same (QUEUE, the SEVENTH ROW). **Repair:** add `"license": "AGPL-3.0-only",` in the same position its siblings use.
3. **`score/LoupePrintStrip.svelte:76` makes Svelte print `assignment_value_stale` twice on every Loupe open:** `$effect.pre(() => void (loupePrint.reach = { out: canOut, in: canIn }));` (QUEUE, the EIGHTH ROW). **Repair:** a statement, not an expression: `$effect.pre(() => { loupePrint.reach = { out: canOut, in: canIn }; });`. Keep the comment above it.
4. **`apps/web/e2e/loupe-aperture.test.ts:46` expects "on the page"; the app says "on the print"** (`i18n.ts:757`, `loupe.printUnplaced`, Dann's ruling of 2026-11-30 20:45 that the singer's scan is "the print"). It fails on the base too (Fable, `review-fable-lane99-as-built_r1_2026-12-03.md:67`). **Repair:** the expected string becomes `'Ilya could not place this bar on the print.'`. Change no other line of the file.
5. **Two comments name things that no longer are:**
   - `components/Drawer/RootPanel.svelte:51-55` says `+page.svelte` "is where `handlePrint` always lived"; `handlePrint` was removed by lane 100 (a grep of `apps/web/src` for `handlePrint` returns only this comment). **Repair:** say where print is handled now, read from `+page.svelte` and `page-name` code on the tree, keeping the N.65 ruling's sentence.
   - `score/loupe-print.svelte.ts:198-205`, the comment on `apertureScale`, says ON THE PHONE "the Loupe's plus and minus do too (JOINING item 14: one zoom for the picture and the notes)" and that "the foot pair never reaches the engraving any more". Fable named it false after the zoom retirement (`review-fable-lane99-as-built_r1_2026-12-03.md:114`). **Repair:** read the function body and its callers, then make the comment say what the code does. **If the code and the comment disagree in a way that a reading cannot settle, change nothing and report it.**

**Left out on purpose:** the four `Loupe.svelte` comments from the same finding (`:557`, `:1022`, `:1682`, `:2674-2675`), because the Loupe fermata lane runs beside this one; `package.json:22`'s `engines.node` floor, because Vercel reads it to choose its Node and the desk has not read the Vercel project's setting; and `loupe-row-e.test.ts:72-76`, whose intent is a judgement.

## Steps

1. Measure the base first: gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test`, gate 5 `pnpm --filter @ilya/score-parser test`, `node scripts/ratchets.mjs`, and `pnpm exec playwright test e2e/loupe-aperture.test.ts --project=chromium`. Record each line.
2. Make the five repairs, one commit each, in the order above.
3. Measure again.

## Done when

1. `git diff --numstat` of `binder.ts` against the base prints numbers, not `-	-`. The binder's existing tests pass unchanged; if none exercises a control character, add one that passes a name holding U+0000, U+001F, and U+007F and expects each replaced by a space (then collapsed, as `:78` does).
2. `node -e "console.log(require('./packages/score-parser/package.json').license)"` prints `AGPL-3.0-only`.
3. On a dev server, opening the Loupe on a scanned song prints no `assignment_value_stale` line in the console. Say which song and how it was loaded. If no scanned song can be loaded in the sandbox, say so; the desk looks on Dann's Mac.
4. `e2e/loupe-aperture.test.ts` passes on the `:42` test, or the report says why it still fails and what it now fails on.
5. The two comments say what the code does, each quoted before and after in the report.
6. Gate 3 still reads `found 0 errors and 12 warnings in 5 files`. Gate 4 equals the base plus any test this lane adds. Gate 5 unchanged. Ratchets OK; no ceiling raised.

## Constraints

Cloud lane rules, `../memory/CONTRACT.md` §4: commit and push only to this lane's own `cloud-lane-N` branch; never `Shane` or `main`; no pull request. No new file over 1000 lines. Canadian spelling, no em dashes, in comments and the report. **Stop and report, do not improvise,** if any row is already repaired on the base or reads differently from what is quoted here.

## Report

`docs/sessions/report-cloud-lane-N-hygiene-batch-one_r1_2026-12-07.md`: each row's before and after, the gate lines before and after, and what could not be run.

## What could not be established

- Whether any test exercises `binder.ts`'s control-character branch. Not searched by name.
- Whether the strip's console warning reproduces in the sandbox without a scanned song.
- What the true comment for `apertureScale` is. The lane reads the code; the desk did not.
