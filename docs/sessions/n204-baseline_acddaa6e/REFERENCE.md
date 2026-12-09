# Reference for the next fix lane (N.204 lane 122)

Written by cloud lane 122. The next fix lane compares against this file. Detail: `FAMILY-HASHES.md`, `MANIFEST.sha256`, and the lane report `docs/sessions/report-code-n204-lane-122-rolling-baseline_r1_2026-12-09.md`.

## The pinned literals

- Base commit: `acddaa6e30a3b5afdc45f9b7c5c38fb5f13d5e37` (tip of `Shane` at lane start). The lane's only code change is `825fe5f3` (the INSIGHTS baseline test and its JSON), on top of it.
- `VERCEL_GIT_COMMIT_SHA` used for both builds: `acddaa6e30a3b5afdc45f9b7c5c38fb5f13d5e37` (the stamp is its first eight characters, `acddaa6e`).
- Build: 213 files, 266,356,721 bytes, identical in two fresh clones under `TZ=UTC` and `TZ=Pacific/Kiritimati` (list sha256 `d104c0312b5c571a08d70fdf214cd5e29d2876bd3bbe28b9b8bdda02e73f3452`, file `builds/build-1-acddaa6e-TZ-UTC.files.txt`).
- Playwright results file from run 1: `docs/sessions/n204-baseline_acddaa6e/capture/family10-playwright/pw-run1.results.tsv` (458 tests, both projects; run 2 beside it).
- Environment: Linux 6.18.44 x86_64 (cloud container), node v22.23.5, pnpm 10.28.0, Playwright 1.58.2, Chrome for Testing 158.0.8127.88, `numpy` present, `scipy` absent. Families 1, 2, and 6 are byte-identical under node v24.22.1 (checked).

## Family hashes (run 1, `TZ=UTC`)

| Family | Files | Bytes | Hash |
|---|---:|---:|---|
| 1 MELODY SVG | 224 | 17,211,125 | `29b07d2d283253edea3e00b66c32fbe98402451dd91ba93dc7bf32db1bbc4628` |
| 2 TEXT IPA | 4 | 798,001 | `ec3b7cf9f17f10aba6ce213d5af6263c93c7ab6547177a9a759cb2f31f14e226` |
| 3 INSIGHTS | 12 | 347,043 | `c3041b775c5c45bfc528364ad6f6d609000470631893a0e779e6be1cca8e29d0` |
| 4 printed pages | 12 | 2,111,749 | `41f5c91568a8e54d04d15cade0f4323a65ccfad152c573055655c5b8d7a10f5d` |
| 5 binder and saved voice | 8 | 21,025 | `d7924d361767c084f9e2d42e1a55596b843ae2fc7c2bbbd24d43dc1257b7628a` |
| 6 i18n table (1,431 keys) | 2 | 195,453 | `56672e4c5eac7498ed5ab0894b01cddd4be034d6bce1435a312f424b5f5ac5fa` |
| 7, 8, 9 build lists | 3 | 25,898 | `d08501939204581b2261ae1833552f38d05d35a153cf6156fcfeaaedad642dbc` |
| 10 Playwright | 12 | 1,718,754 | `c7111bcad1031e12a35a07caed2046667d0a19a2c9282d793be0f856dc3785a5` |

Family 10's hash includes the run-2 files and so is not a pin; compare Playwright by the rule below.

## Files that are not byte-stable between the two runs, and the rule for each

- The six PDFs (`family4-print/{text,markup,insights}.{en,fr}.pdf`): they differ in `/CreationDate` and `/ModDate`. Compare the six `*.sheets.html` files byte for byte, and the PDF page count (text 1, markup 2, insights 3 in English and 4 in French).
- The two binders (`family5-binder-voice/binder.{en,fr}.ilya`) and their `members.txt`: a random song id sits in the member paths and in `manifest.json` and `song.json`. Compare `members.txt` with the song id masked (member names and sizes), and compare `saved-voice.{en,fr}.json` byte for byte.
- `live-capture.log` and `environment.txt`: timestamps and timings. Check the validity rules only.
- Playwright: compare results **by project and title**, never by file and line. Three tests are unstable (below).

## Tests that fail in the reference itself (failed in both runs, by name)

All are Playwright specs (the e2e gate, `pnpm --filter @ilya/web exec playwright test`, project in brackets).

1. `[chromium]` `heic-offline.test.ts:43`, "a singer offline who never opened a HEIC can open one". Failed in 2026-11-23 run 1 and 2 too.
2. `[chromium]` `insights-page.test.ts:224`, "the passaggio names clear the bracket whatever the secondo is..." (timed out in both runs). Timed out on 2026-11-23 too.
3. `[phone]` `input-views.test.ts:134`, "a poem typed into Poem moves no seat of «Within Four Walls»". Failed on 2026-11-23 too.
4. `[phone]` `phrase-ends.test.ts:26`, "Tchaikovsky onto an empty song: 172 seats...". Failed on 2026-11-23 too.
5. `[phone]` `relining.test.ts:70`, "y. a poem pasted into Poem lays Lyrics out...". Failed on 2026-11-23 too.
6. `[phone]` `relining.test.ts:95`, "bb. a poem typed key by key lays Lyrics out after the pause...". Failed on 2026-11-23 too.

## Not accepted as reference failures until the desk rules

Step 4 sorts none of the tests as "passed then and fails now". Three are "new since `b2869772` and fail" in at least one run:

- `[chromium]` `insights-key-lines.test.ts:780`, "the Transposition ruler, docked (390 px, touch) > a page scroll leaves the dock open...": failed in both runs. The desk's own notes record it failing at `68900f8e` (lane 107), so it is probably known, but it is not in the 2026-11-23 capture.
- `[chromium]` `welcome-sheet.test.ts:400`, "a short window (1280 x 600) > the arrow keys, Space, and Page Down scroll the dialog...": failed in run 1, passed in run 2 (unstable).
- `[chromium]` `time-signature-card.test.ts:114`, "in French the face, the sentence, the fields, and the scopes are the ratified words": timed out in run 1, passed in run 2 (unstable).

Also unstable, and failing on 2026-11-23: `[chromium]` `repertoire-recedes.test.ts:13` (failed in run 1, passed in run 2). `loupe-header.test.ts:47` failed on 2026-11-23 and passed in both runs now.

## Counts

Playwright: 458 tests per run (2026-11-23: 380). Run 1: 446 passed, 8 failed, 2 timed out, 2 skipped. Run 2: 449 passed, 6 failed, 1 timed out, 2 skipped. `pw-comparison.txt` has the by-title sort.

Unit suites at the base after step 1 (node v22.23.5, `scipy` absent):

| Suite | Passed | Failed | Skipped |
|---|---:|---:|---:|
| `apps/web` (396 files) | 7,481 | 0 | 5 |
| `packages/score-parser` (51 files) | 986 | 0 | 5 |
| `packages/phonology` | 462 | 0 | 0 |
| `packages/dictionary` | 248 | 0 | 0 |
| `packages/blurb` | 178 | 0 | 0 |
| root integration (`vitest.config.ts`, 7 files) | 159 | 0 | 0 |

The INSIGHTS baseline test passes 4 of 4 under node v22.23.5 and v24.22.1 (`825fe5f3`).

## How a later lane uses this

Build at its own commit with `VERCEL_GIT_COMMIT_SHA` set, run `harness/capture.sh` (families 1 to 9) and `harness/run-playwright.sh` (family 10) from a tree that contains the harness (the vitest families must run from the lane tree, see the report's harness repairs), and compare with the rules above. Subtract the stamp footprint (`_app/version.json`, `sw.js`, `index.html`, `notation-font-lab.html`, `_app/env.js`, and hashed chunk names) from family 7.
