# Review r1: lane 100 as built (QUEUE row 137, the name a saved or printed page takes)

**MERGE.** No blocker found. Gate 5 is at baseline on the branch, gate 4 is measured and reconciles exactly, and the built name is the ruled shape.

2026-12-03, Fable. Brief: `brief-fable-lane100-as-built_r1_2026-12-03.md` (md5 `4741b723ac55dcef74e6d8c8ae3983dc`, confirmed). Built against: `brief-code-row137-page-name_r5_2026-12-03.md` (md5 `6c1d44e2817417afd207ed99961be214`, confirmed). Both read in full through the bridge.

## Where this was measured

A shallow clone of `DannMitton/Ilya`, branch `cloud-lane-100`, in my own container: HEAD `6b7197e`, parent `37a1a05`, base `8432496`. The base was checked out beside it as a worktree at `8432496` for the controls. Node v22.23.5, pnpm 10.28.0, `pnpm install --frozen-lockfile` exit 0 on both. Nothing was committed, staged, or pushed on either machine. On the bridge, this report is the only file written.

**One condition of the container bears on every Playwright timing below:** another job shared its two cores and held port 5173 with its own dev server. I ran Playwright through a config kept outside the clone, on ports 5184 (branch) and 5185 (base), with the same chromium project settings as `apps/web/playwright.config.ts:27-39`, one worker, no retries. The dev server's start printed the same three HTTP 404 warnings on the homr model files that the lane reported.

## Blockers

None.

## The gates, each as returned

| gate | command | returned on the branch | baseline in the brief |
|---|---|---|---|
| 5 | `pnpm --filter @ilya/score-parser test` | `Test Files 45 passed (45)`, `Tests 913 passed \| 5 skipped (918)`, exit 0 | `913 passed \| 5 skipped (918)` |
| 4 | `pnpm --filter @ilya/web test` | `Test Files 381 passed (381)`, `Tests 7145 passed \| 1 skipped (7146)`, exit 0, duration 999.43 s | r5's `7123 passed, 1 skipped (7124)` plus the lane's 22 |
| 3 | `pnpm --filter @ilya/web check` | `svelte-check found 0 errors and 12 warnings in 5 files`, exit 0 | 0 errors, 12 warnings, 5 files |
| ratchets | `node scripts/ratchets.mjs` | `ratchets: 938 source files checked.` and `ratchets: OK.`, exit 0 | |

`scripts/ratchets.json` has no diff between `8432496` and `6b7197e`.

## The nine answers

### 1. Gate 5: measured, at baseline

`913 passed | 5 skipped (918)` across 45 files, exit 0. The lane's "gate 5" row is the Playwright chromium project, as the desk read it. The lane changed no file under `packages/score-parser`, by the diff's own file list.

### 2. Gate 4: measured, reconciles, and the lane's figure was not what the tree returns here

`7145 passed | 1 skipped (7146)`. That is 7123 plus 22 passed and 1 skipped unchanged, so I did not need a base run to reconcile. The lane's `7141 passed, 5 skipped` has the same total; its four extra skips (`burg.test.ts`, per the lane's report) did not occur in my container. `apps/web/src/lib/page-name.test.ts` holds 22 `it(` cases, counted.

### 3. `time-signature-card`: measured as passing; the claim stands on structure, with one correction to the lane's wording

**Measured:** all seven tests of `e2e/time-signature-card.test.ts` pass on the branch in my container (8.5 s, 8.3 s, 8.1 s, 7.8 s, 7.3 s, 15.5 s, 9.9 s), and `e2e/repertoire-recedes.test.ts:13` passes (32.9 s). Run: 8 passed, exit 0.

**Read:** the lane's sentence "Neither file touches the title" is true of the spec files and incomplete as a reachability claim. The spec loads `/` (`e2e/time-signature-card.test.ts:15`), so it runs the new effect at `apps/web/src/routes/+page.svelte:2167` on every load, upload, tab change, and language change, and an upload can reach `nameTail` through `proposeName` (`apps/web/src/lib/library/songs.ts:50`). So the lane's code IS reachable from that spec.

What is reachable is narrow. `syncPageTitle` (`apps/web/src/lib/page-name.ts:99-126`) reads seven fields and calls a pure string function; its only side effect is one assignment at `page-name.ts:84`. It writes no reactive state, so it cannot re-trigger itself or any other effect. No `MutationObserver` exists anywhere under `apps/web/src` (grep, zero hits), so nothing reacts to the title changing. The `print-sheet.ts` edit is not on this spec's path. I found no route by which this code could hold a test for 180 s.

**So:** the flake reading stands on structure and on a clean seven-of-seven run. The cause of the lane's one timeout is NOT ESTABLISHED.

### 4. The page's line count and how it got there: read, confirmed, with one inaccuracy in the report

`wc -l apps/web/src/routes/+page.svelte` returns 5532 on the branch and 5533 on the base. The diff is three hunks: one import added at `:62`, `handlePrint`'s three lines replaced by one effect line at `:2167`, and the button's handler changed at `:4452`. **No comment line is deleted and no two statements are joined**, read in the diff.

**Inaccuracy, not a defect:** the lane's report says the effect carries "a short trailing pointer comment on its own line". It is a trailing comment on the effect's own line (`+page.svelte:2167`), not a line of its own. That is how the count is 2 added and not 3.

Also trivial: the report gives `page-name.ts` as 144 lines; `wc -l` returns 145.

### 5. `handlePrint`: read, one caller, nothing lost

On the base, a grep over `apps` and `packages` finds the definition at `+page.svelte:2166`, one caller at `:4453`, and one mention inside a comment at `lib/components/Drawer/RootPanel.svelte:54`. The base body, `:2166-2168`, is `window.print();` and nothing else: no guard, no await, no focus move, no analytics call. The inline `onclick={() => window.print()}` at `+page.svelte:4452` is behaviour-identical.

**One loose end the lane left:** the comment at `RootPanel.svelte:51-55` still says `+page.svelte` "is where `handlePrint` always lived". The function no longer exists on the branch. The comment is in the past tense and its ruling is intact, so this is not a blocker; it is a stale name a later reader will grep for and not find.

### 6. Where `document.title` is set, and why it survives a language switch: read and measured

**The mechanism:** one Svelte `$effect` at `+page.svelte:2167` calls `syncPageTitle(doc, activeTab, language)`. `activeTab` is `$derived` from `destination` and `studioDocument` (`+page.svelte:358`), `language` is `$state` (`:239`), and `syncPageTitle` reads the document's fields inside the effect's run (`page-name.ts:116-121`), so a change to the tab, the language, the title, the composer, the poem, or the source file re-runs it. Off the studio, `tabIdFor` returns `learn` or `guide` (`lib/destinations.ts:60-62`), `page-name.ts:111` maps those to `null`, and `:84` writes the captured static title back.

**Browser only.** A `$effect` does not run in a server render, `routes/+layout.ts:3` sets `ssr = false`, and each exported writer returns early when `document` is undefined (`page-name.ts:89`, `:134`, `:142`). The prerendered shell therefore carries `app.html:45` untouched.

**Other writers:** `page-name.ts:84` is the only assignment to `document.title` under `apps/web/src`. `routes/notation-font-lab/+page.svelte:49-51` sets a `<title>` through `svelte:head` on its own route. `lib/components/Paper/Paper.svelte:157-159` uses `svelte:head` for a print `<style>` only.

**Measured:** the lane's four tests in `e2e/page-name.test.ts` pass on the branch here (11.7 s, 10.0 s, 8.0 s, 9.5 s), including the switch to French with no reload (`:36-41`) and the static title on LEARN and GUIDE (`:46-49`).

**A narrow point, not a blocker:** the static title is whatever `document.title` holds at the first call (`page-name.ts:79`). If the studio page ever mounted after the font lab's `svelte:head` title in one page lifetime, the lab's title would be captured as "the static one". I found no link from the lab page to `/` (no `href` in `routes/notation-font-lab/+page.svelte`), so whether that path exists is NOT ESTABLISHED.

### 7. The 22 unit tests against r5's done-when 9: read, each present, and gate 4 ran them green

| r5 asks | where | says what r5 asked |
|---|---|---|
| three documents by two languages, all six different | `page-name.test.ts:31-40` | yes: six literals and a set of size 6 |
| 2a | `:44-47` | yes: `Mussorgsky` against `Moussorgski`, as literals |
| 2b | `:49-53` | yes: `Stravinsky` as a LITERAL in each language, after asserting the entry has no `french` field (`:50`) |
| 2c | `:55-59` | yes: `Anna Smith` gives `Smith` in both, written out |
| 2d | `:61-68` | yes: both full literals, with the Cyrillic title unchanged |
| 2e | `:70-78` | yes: one loop over all of `COMPOSERS` by both languages, `extractSurnameCased(formatEntryForDisplay(entry, language))` against `personNameForDisplay(entry, language).split(',')[0].trim()`, as r5 worded it |
| item 4's four cases | `:94-96`, `:98-100`, `:102-109`, `:129-141` | yes; the cap case asserts the page name as the suffix and the song part at or under 180 bytes |
| item 5's literal | `:151-154` | yes: `Rimsky-Korsakov - A B C - MELODY`, on `pageName` |
| the tie test | `:158-163` | yes: "First Last", "Last, First", and parenthesized dates, plus three more |

The 2b input `Stravinsky, Igor` matches the table entry at `composers-poets.ts:49`, so the name passes through `formatEntryForDisplay` and reaches the sibling in prose order with dates; the literal is therefore testing the last-word branch and not the comma branch. That is the stronger of the two readings.

**The built name against the ruled shape:** `pageName` (`page-name.ts:56-68`) returns `<surname> - <title> - <document>`, the composer through `formatNameForPaper(composer, COMPOSERS, language)` at `:58`, the title untranslated at `:59`, and no identifier anywhere. The tests at `:32-37` pin `Mussorgsky - Sunless 1 - MELODY` and `Moussorgski - Sunless 1 - CHANT`, which are the ruling's own two examples. **It is the ruled shape.**

### 8. Done-whens 7 and 8: I agree on 8 and partly disagree on 7

**Done-when 8, the tab's label in a screenshot:** I agree with the desk. A headless browser draws no tab strip, and the item exists for Dann's look. It belongs to a real browser.

**Done-when 7, the vowel-space sheet's print:** it has two halves, and one of them can be met inside a lane. What the native dialogue proposes belongs to a real browser. What `document.title` reads at the moment `window.print()` is called, and after `cleanUp`, can be read in Playwright by replacing `window.print` with a function that records the title. **This is my inference about feasibility and I did not build or run it.** No spec under `e2e` or `e2e-phone` replaces `window.print` today (grep, zero hits), and whether the sheet's Print control can be reached in a test with a titled song open is NOT ESTABLISHED, which r5 also lists as unestablished. By reading, the hold and release are balanced: `holdStaticTitle()` at `print-sheet.ts:32`, `releaseStaticTitle()` at `:41` inside `cleanUp`, which the `cleaned` flag at `:35-36` lets run once.

### 9. Commit or not: the lane was right to follow the prompt, and the brief is the document to change

A cloud lane's work reaches the desk only by a push, so "commit nothing" cannot be followed by a cloud lane that is also expected to hand anything back. The prompt was the later and more specific instruction, the lane said plainly which it followed and why, and it pushed to its own branch only, with no pull request. **This is a judgement and not a finding from the tree.** For the next brief: the sentence the lane needed is the scope of the commit, namely to the lane's own branch only, never to `Shane`, and no pull request, in the brief itself so the prompt has nothing to contradict.

## The Playwright controls, each as returned

**The four the lane says fail on the base.** Command, on each tree: `playwright test --project=chromium insights-key-lines.test.ts:780 insights-page.test.ts:224 loupe-aperture.test.ts:42 loupe-header.test.ts:47`.

| test | base `8432496` | branch `6b7197e` |
|---|---|---|
| `insights-key-lines.test.ts:780` | FAILED: `toBeGreaterThan`, expected > 0, received 0 | FAILED, same message |
| `insights-page.test.ts:224` | FAILED: `toBeEnabled`, element(s) not found, 1.0 m | FAILED, same message |
| `loupe-aperture.test.ts:42` | FAILED: expected "Ilya could not place this bar on the page.", received "Ilya could not place this bar on the print." | FAILED, same message |
| `loupe-header.test.ts:47` | FAILED: `toBe`, expected -60, received -54 | **PASSED** (15.2 s) |

**So the lane's claim holds for all four on the base: each fails on the untouched tree, measured.** Three fail on both trees with identical assertions. The fourth, `loupe-header.test.ts:47`, failed on the base and passed on the branch in my run; it is a drag measurement, and one run on each tree on a shared machine does not say why it moved. The lane changed nothing under the Loupe.

The `loupe-aperture.test.ts:42` failure is a string disagreement between the spec and the app on the base itself, unrelated to this lane.

## Findings that are not blockers

1. `RootPanel.svelte:54` names `handlePrint`, which no longer exists (answer 5).
2. The lane's report misdescribes the effect's comment as on its own line (`+page.svelte:2167`, answer 4).
3. The lane's gate 4 figure, `7141 passed, 5 skipped`, is not what the branch returns where Python's numeric libraries are present: `7145 passed | 1 skipped` (answer 2).
4. `page-name.ts:79` captures the static title from the live document at first call (answer 6).

## Corrected error, for the working file

During this review I first read a grep's file list as hits for `MutationObserver`; the two files listed (`print-sheet.ts`, `InsightsPane.svelte`) were the hits of the next grep, for `beforeprint` and `afterprint`. Rerun alone, `MutationObserver` has zero hits under `apps/web/src`. Answer 3 uses the corrected reading.

## What I could not establish

- **The full Playwright chromium project on the branch.** I did not run all 369 tests. I ran 16 tests on the branch (the four named, the four of `page-name`, the seven of `time-signature-card`, and `repertoire-recedes`) and four on the base. The lane's `361 passed, 6 failed, 2 skipped (369)` is its own figure and is not confirmed by me.
- **Why the lane's `time-signature-card.test.ts:37` timed out once at 180 s.** Structure and seven clean passes argue for a flake; the cause is not known.
- **Why `loupe-header.test.ts:47` failed on the base and passed on the branch here.** One run each.
- **Why the three common failures fail on the base**, and whether the three unfetched homr model files are involved.
- **Gate 4 and gate 3 on the base.** Not run, because the branch's figures reconcile to r5's baselines exactly.
- **Gates 1, 2, and 6 to 8.** Not named to me and not run.
- **Anything a real browser does with the title:** what a print or save dialogue proposes, what it does to length or characters, and the tab strip's label (done-when 8).
- **Whether the vowel-space sheet's Print can be reached with a titled song open, and pressed twice** (done-when 7's running half).
- **Whether the studio page can mount after the font lab's title within one page lifetime** (finding 4).
- **Whether the merge into `Shane` is clean.** The user's refs predate the lane, and I did not attempt a merge; `Shane`'s tip beyond `8432496` was not read.
