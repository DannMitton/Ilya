# Where the test suites spend their time (measure r1)

By Sonnet, 2026-11-30, from `brief-sonnet-gate-timing_r1_2026-11-30.md` (md5 `2ffa0c85`). Actual: 135,459 tokens, 40 tool uses, **95.8 minutes** wall clock, against a cap of 350k; the quoted range was 100k to 350k and held near its bottom on tokens. Almost all the wall clock is the two Playwright runs.

**Filed by the Opus desk from Sonnet's hand-back.** Tables 1 and 2 are trimmed to their top 20 rows for readability; **the full 374-file and 50-test lists are in `~/Downloads/_desk-2026-11-30/desk-gate-timing-2026-11-30.tar.gz`** as `g4_files.md` and `g4_tests.md`, with the raw `g4.json`, `pwd.json` and `pwp.json` beside them. The trim is the desk's; everything else is Sonnet's words.

## Provenance

- Measured `origin/Shane` at **`c94f7947283d7ffdabd3436c02c8bb4ed60a7613`**. Plain HTTPS clone worked. `pnpm install --frozen-lockfile` was clean.
- Container: 2 cores, 7 GB, Node 22.23.5, pnpm 10.28.0, vitest 4.1.6 in `apps/web`, vitest 3.2.4 at the root.
- No file in the clone was changed; `git status --short` was empty at the end. Nothing was committed or pushed.
- Everything ran serially, once each, with nothing else running.

## The headline

1. **Gate 4's wall time was 623 s.** Vitest's own split: import/transform 344 s, tests 239 s, transform 11 s, summed across workers. The per-file durations add up to only 167 s. **So roughly half of gate 4 is module import, which no per-file test duration shows.**
2. **The time inside tests is concentrated.** The slowest 10 files hold **78.9%** of the summed per-file duration (131.7 s of 166.9 s). The slowest 6 tests are 11.6 to 19.0 s each.
3. **The desktop Playwright project has 342 tests in 48 files, not 88, and took 3,894 s (64.9 min), not 17.6.** The phone project has 73 tests in 24 files and took 852 s (14.2 min).
4. **`calibrate-new` is not "most of the time" on this commit.** It holds 38 of 342 desktop tests (11%) and 703 s of 3,874 s (18.1%). It is the slowest desktop file; `pages-without-gaps` is second at 31 tests and 588 s (15.2%). Together they are 33%.
5. **Gate 4 is 92.7% of the gates' wall time.** The other seven together are 49.1 s.

## Table 1. Unit suite (gate 4) by file, top 20 of 374

374 files, **6,993 passed, 1 skipped (6,994)**, exit 0, run duration 621.7 s. Sum of per-file durations 166.9 s. Paths relative to `apps/web/src/lib/`.

| # | file | tests | s |
|--|--|--|--|
| 1 | text/poem-arias.test.ts | 9 | 33.85 |
| 2 | voice/engine/burg.test.ts | 5 | 25.44 |
| 3 | text/poem-match.test.ts | 41 | 16.11 |
| 4 | voice/engine/i-extractor.test.ts | 11 | 13.28 |
| 5 | voice/engine/path-extract.test.ts | 40 | 9.71 |
| 6 | voice/engine/open-extract.test.ts | 9 | 9.06 |
| 7 | voice/chart/grid-numbers.test.ts | 8 | 7.97 |
| 8 | text/poem-offer.test.ts | 41 | 5.85 |
| 9 | voice/engine/live.test.ts | 16 | 5.63 |
| 10 | voice/engine/analyze.test.ts | 25 | 4.86 |
| 11 | text/syntactic-break-unit.test.ts | 19 | 3.10 |
| 12 | melody/strophic-byte-baseline.test.ts | 417 | 2.94 |
| 13 | text/poem-source.test.ts | 54 | 2.52 |
| 14 | text/poem-offer-metadata.test.ts | 48 | 2.22 |
| 15 | rhyme-reading.library.test.ts | 2 | 2.12 |
| 16 | melody/markup-pages.test.ts | 205 | 2.07 |
| 17 | score/loupe-render.test.ts | 84 | 1.51 |
| 18 | reader/heic-decode.test.ts | 10 | 1.00 |
| 19 | melody/melody-pages.test.ts | 14 | 0.94 |
| 20 | score/clitic-seat.test.ts | 29 | 0.69 |

- Files 1 to 60: 1,898 tests, 160.9 s. **Files 61 to 374, which is 314 files: 5,096 tests, 6.0 s together**, each 0.08 s or less.
- **The count is not where the time is:** `strophic-byte-baseline` runs 417 tests in 2.9 s and `markup-pages` 205 in 2.1 s.

## Table 2. Slowest unit tests, top 20 of 50

| # | file | test (cut at 110 chars) | s |
|--|--|--|--|
| 1 | text/poem-arias.test.ts | forward: a Lyrics made from an aria's own text fills that aria / fills its own entry for each of the 89 | 19.01 |
| 2 | voice/engine/burg.test.ts | Test 3: against burg.py, on 13 takes / item 1, equal frame counts, quartiles of F1 and F | 11.62 |
| 3 | voice/engine/burg.test.ts | Test 3: against burg.py, on 13 takes / item 2, the whole pipeline at 5000 Hz | 11.61 |
| 4 | text/poem-arias.test.ts | forward: … fills for a Lyrics with the arias' own wording | 10.17 |
| 5 | text/poem-match.test.ts | when it fills / the floor is measured: windows cut from the three songs with no library poem | 6.33 |
| 6 | voice/engine/path-extract.test.ts | the path picker is agnostic / gives the same reading whichever vowel is asked | 5.46 |
| 7 | voice/engine/open-extract.test.ts | the open picker is agnostic / gives the same reading whichever vowel is asked | 3.61 |
| 8 | voice/engine/open-extract.test.ts | the wider match does not let the source peak claim fR1 (treble [ɑ]) | 3.35 |
| 9 | voice/chart/grid-numbers.test.ts | the grid numbers never run together / sheet on screen | 2.46 |
| 10 | voice/engine/i-extractor.test.ts | fR1 lands within 5% … [i] 330: nine takes | 2.25 |
| 11 | voice/chart/grid-numbers.test.ts | … capture chart (en) | 2.25 |
| 12 | voice/engine/i-extractor.test.ts | … [u] 270: nine takes | 2.23 |
| 13 | voice/engine/i-extractor.test.ts | … [i] 250: nine takes | 2.22 |
| 14 | voice/chart/grid-numbers.test.ts | … capture chart (fr) | 2.11 |
| 15 | rhyme-reading.library.test.ts | the rhyme reading over the poem library matches exactly the pinned list of line ends | 2.10 |
| 16 | voice/engine/i-extractor.test.ts | … [i] 290: nine takes | 2.01 |
| 17 | voice/engine/i-extractor.test.ts | … [ɑ] 750: nine takes | 2.01 |
| 18 | text/syntactic-break-unit.test.ts | property: 20000 random lines, results agree with the oracle and the laws hold | 1.94 |
| 19 | voice/engine/i-extractor.test.ts | … [ɑ] 650: nine takes | 1.83 |
| 20 | text/poem-match.test.ts | when it fills / fills nothing for a five-song concatenation of fixtures | 1.79 |

Test 1 plus test 4 are 29.2 s of one file. The two `burg` "Test 3" cases are 23.2 s together.

## Table 3. Playwright, desktop (`chromium`, `e2e/`)

Wall time **3,894 s (64.9 min)**; sum of test durations 3,874 s; 342 tests in 48 files; **336 passed, 2 skipped, 4 failed**, exit 1.

| file | tests | s |
|--|--|--|
| calibrate-new | 38 | 703.0 |
| pages-without-gaps | 31 | 588.1 |
| insights-key-lines | 34 | 337.5 (1 failed) |
| poem-library | 21 | 244.4 |
| voice-pane | 24 | 205.7 |
| text-header | 14 | 199.9 |
| one-frame | 4 | 132.9 |
| octave-line | 7 | 124.3 |
| core-loop | 21 | 121.3 |
| insights-page | 4 | 105.1 (1 failed, 60 s of that) |
| insights-links | 14 | 88.3 |
| loupe-aperture | 6 | 78.2 |
| loupe-header | 5 | 60.2 (1 failed) |
| singer-paths | 7 | 57.5 |
| welcome-sheet | 17 | 53.6 |
| tempo | 5 | 53.0 |
| voice-stations | 8 | 52.1 |
| one-page-frame | 3 | 48.8 |
| time-signature-card | 7 | 48.4 |
| insights-no-score | 8 | 43.2 |
| voice-links | 6 | 40.8 |
| word-marks-saved | 2 | 35.3 |
| barline-verb | 4 | 35.0 |
| grace-corrections | 5 | 30.4 |
| grace-key-saved | 2 | 29.5 |
| loupe-head-caret | 2 | 28.0 |
| strophic-melody | 4 | 27.3 |
| key-signature-card | 4 | 26.5 |
| rhyme-set-aside | 2 | 25.3 |
| gloss-reuse | 3 | 24.7 |
| markup-pages-lose-no-bars | 2 | 20.5 |
| strophic-melody-taps | 3 | 19.4 |
| word-tap-opens-analysis | 3 | 18.3 |
| borrowing-with-score | 2 | 18.2 |
| glue-typed-marks | 3 | 16.0 |
| text-witness-tools | 1 | 15.8 |
| clef-controls | 2 | 15.5 |
| melody-no-score-count | 2 | 15.4 |
| print-pages | 1 | 13.8 |
| heic-reader-path | 3 | 13.6 |
| offline-dictionary | 1 | 13.3 |
| barline-head-caret | 1 | 13.0 |
| typed-hyphens | 1 | 12.3 |
| repertoire-recedes | 1 | 12.2 (failed) |
| key-change-melody | 1 | 6.3 |
| heic-fallback | 1 | 1.4 |
| heic-offline | 1 | 0 (skipped) |
| loupe-rest-bars | 1 | 0 (skipped) |

**Failed:** `insights-key-lines.test.ts:780`; `insights-page.test.ts:224` (timed out at 60 s on `toBeEnabled`); `loupe-header.test.ts:47`; `repertoire-recedes.test.ts:13` (strict-mode violation, "Input" resolved to 2 elements).

Slowest desktop tests: `calibrate-new` "a full tour: ten captures…" **152.4 s**; `insights-page:224` 60.0 s (the failure); `poem-library` "a paste, a keep, and a decline…" 53.3 s; `one-frame` real score fr 49.9 s and en 47.5 s; `calibrate-new` cancel-in-each-phase 46.0 s.

## Table 4. Playwright, phone (`phone`, `e2e-phone/`)

Wall time **852 s (14.2 min)**; sum 841 s; 73 tests in 24 files; **68 passed, 1 skipped, 4 failed**, exit 1.

| file | tests | s |
|--|--|--|
| one-frame | 4 | 128.7 |
| loupe-scan | 3 | 115.8 (1 skipped) |
| text-witness | 11 | 91.3 |
| loupe-header | 5 | 48.4 |
| one-page-frame | 3 | 48.3 |
| poem-arias-time | 1 | 47.4 |
| relining | 3 | 46.7 (2 failed) |
| voice-stations | 6 | 43.4 |
| wizard-begin | 6 | 37.7 |
| insights-label | 4 | 33.8 |
| insights-links | 5 | 31.8 |
| input-views | 4 | 30.8 (1 failed) |
| loupe-aperture | 2 | 20.8 |
| clef-controls | 2 | 19.8 |
| path-picker-time | 1 | 18.9 |
| phrase-ends | 1 | 14.9 (failed) |
| grace-corrections | 2 | 12.4 |
| strophic-melody | 2 | 11.0 |
| gloss-offer | 1 | 7.2 |
| time-signature-card | 1 | 7.0 |
| word-tap-opens-analysis | 1 | 6.5 |
| welcome-sheet | 3 | 6.4 |
| key-signature-card | 1 | 6.0 |
| key-change-melody | 1 | 5.7 |

**Failed:** `input-views.test.ts:134`; `phrase-ends.test.ts:26`; `relining.test.ts:70`; `relining.test.ts:95`.

Slowest phone tests: `loupe-scan` "the whole-fixture scan, and the five rules" 71.4 s; `poem-arias-time` 47.4 s; `one-frame` real score fr 47.2 s and en 46.0 s; `loupe-scan` "real clicks resolve note, rest and caret taps" 44.2 s.

## Table 5. The other seven gates

**The ship script lives on the Mac and is not in the repository, so Sonnet could not read the gate commands from it.** The gate list came from `brief-code-lane70-insights-wysiwyg_r2_2026-11-19.md:193-200`; the commands from the `package.json` files and `.github/workflows/ci.yml`. **The commands below are a reconstruction and may differ from the ship script's flags.**

| gate | wall s | result |
|--|--|--|
| 1 phonology | 3.98 | 462 passed (462) |
| 2 dictionary | 1.67 | 248 passed (248) |
| 3 web-check | 25.76 | 0 errors, 12 warnings, 5 files |
| 5 score-parser | 12.60 | 913 passed, 5 skipped (918) |
| 6 blurb | 1.94 | 178 passed (178) |
| 7 integration | 3.09 | 159 passed (159) |
| 8 ratchets | 0.09 | `ratchets: OK.` |

Seven gates together: **49.1 s**, against about 37 s in the record. Gate 4 is 623 s.

## What in these figures a person could act on

1. `text/poem-arias.test.ts` (9 tests, 33.9 s) and `voice/engine/burg.test.ts` (5 tests, 25.4 s) are **35.6% of the summed unit test-body time between them**. Two tests in `poem-arias` are 29.2 s; two in `burg` are 23.2 s.
2. The other seven of the top ten are `poem-match`, `i-extractor`, `path-extract`, `open-extract`, `grid-numbers`, `poem-offer`, and `live`. **Six of the ten are under `voice/engine/` or `voice/chart/`.**
3. 314 of 374 unit files take 6.0 s together. **Gate 4's 623 s is mostly not test bodies**: import/transform is 344 s. The importing files are the question, and per-file import cost was not measured.
4. Desktop Playwright is 64.9 min for 342 tests. `calibrate-new` (703 s) and `pages-without-gaps` (588 s) are 33% of the summed test time, and `calibrate-new`'s one "full tour" test is 152 s.
5. Four desktop and four phone tests fail on this clean clone of `Shane`.
6. **The record's "88 tests" and "17.6 minutes" for the desktop project do not match the current tree** (342 tests, 64.9 min) on this container.

## NOT ESTABLISHED

- **The cause of the eight Playwright failures.** Three of the five homr model files are absent on this clone (the dev server printed `3 of 5 model files are missing`, HTTP 404 on the encoder fp16, encoder and decoder `.onnx` files). Sonnet did not diagnose each failure and claims neither that any is a missing-model fault nor that any is not. `repertoire-recedes` is a locator strict-mode violation, which does not look like a model fault.
- **Per-file import time in gate 4.** Vitest's JSON gives test-body time only; the 344 s is from the summary line.
- **The ship script's exact gate commands and flags.**
- **What the record's "88 tests" and "17.6 minutes" counted.**
- **Run-to-run variance.** Each suite ran once, so small figures are not stable.
- Why the three skipped tests are skipped.
