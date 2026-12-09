# Report: N.204 lane 122, the rolling behaviour baseline (cloud lane `cloud-lane-122`)

Base: `acddaa6e30a3b5afdc45f9b7c5c38fb5f13d5e37` (tip of `origin/Shane`; full history, `git rev-parse --is-shallow-repository` printed `false`, `git rev-list --count b2869772..acddaa6e` printed 285). Written by Code (Sonnet) in a cloud container. Brief: `brief-n204-lane-122-rolling-baseline_r2_2026-12-09.md`. The lane folder is `docs/sessions/n204-baseline_acddaa6e/`; the next lane reads `REFERENCE.md` there.

## 1. The base and the environment

Linux 6.18.44 x86_64, node v22.23.5 (all captures), node v24.22.1 (step 1 and the families 1, 2, 6 re-run), pnpm 10.28.0, Playwright 1.58.2, Chrome for Testing 158.0.8127.88, `numpy` present, `scipy` absent (the 2026-11-23 capture had Chrome 158.0.8127.36). The models host answered 206 before step 1. Commits on `cloud-lane-122`: `825fe5f3` (step 1, the only code), `3a54afe0` (the capture, the harness copy, `REFERENCE.md`), and the commit that carries this report and the attribution files.

**The desk's caution about the Mac.** The INSIGHTS baseline test never calls Python (no `python`, `numpy`, or `scipy` in the test), so `scipy` cannot move it. At the base, the old Mac-written JSON passed 4 of 4 here under node 24, and the new JSON passes 4 of 4 under node 22 and node 24. The rounding is deterministic, so the Mac under node 24 should also pass. I cannot run the Mac: that is NOT ESTABLISHED until Dann's gate 4 runs there. The Mac's gate 4 would go red only if its node produces different 10-figure numbers, which I have no sign of.

## 2. Step 1: the INSIGHTS baseline test across Node versions (N204-t-F01)

- Step 0 of the repair: the unmodified test passed 4 of 4 under node 24.22.1 at the base, as the brief said.
- `hashOf` now hashes `JSON.stringify(blocks, replacer)` with every non-integer number rounded by `Number(v.toPrecision(10))`. The comment names the finding, the reason, and what is given up (a change below about 5e-11 relative in a raw number no longer fails; every printed string is still hashed whole). Nothing else in the test changed.
- Regenerated under node 24.22.1 with `UPDATE_INSIGHTS_BASELINE=1`. **852 of 1,278 hashes moved: 426 `bass`, 426 `sung`, 0 `none`**, as Fable measured. No `none` key moved.
- Check mode: **4 of 4 under node v24.22.1 and 4 of 4 under node v22.23.5.**
- Committed alone, with the JSON: `825fe5f3`.
- **Other committed baselines that hash or compare raw floats.** `melody/strophic-byte-baseline` and `melody/strophic-melody-unchanged` hash drawn pages (SHA-256 of SVG text) and pass under both nodes (the second also passes under node 24, run here). `analysis/adapter-golden.test.ts` compares `JSON.stringify` of full-precision floats against `__golden__/adapter-snapshots.json` as text. It passes under node 22 (gate 4) and node 24 (run here), but it carries the same class of risk, so it is a candidate for the same rounding. Not changed. The two `md5` pins (`welcome-sheet-detail.test.ts`, `welcome-strings.test.ts`) hash strings and are not affected.

## 3. The two builds

Both from fresh clones checked out at the full base hash, `VERCEL_GIT_COMMIT_SHA` set to it, no caches, node 22.23.5. **Build 1:** `TZ=UTC`, started 18:29:01Z. **Build 2:** `TZ=Pacific/Kiritimati`, started 18:30:48Z (107 seconds after build 1 started, 80 seconds after it ended). Both exit 0 and both logs carry "the build carries no model files". **Each wrote 213 files, 266,356,721 bytes, and the two file lists are identical** (path, size, sha256; list sha256 `d104c0312b5c571a08d70fdf214cd5e29d2876bd3bbe28b9b8bdda02e73f3452`). Lists: `builds/`. (A first build 2 started 34 seconds after build 1 started, which was too close; I discarded it, and it was also identical.)

**The stamp.** `apps/web/build-id.js` still returns the first eight characters of `VERCEL_GIT_COMMIT_SHA`, else `git rev-parse --short=8 HEAD`, else `'unknown'`, and `svelte.config.js` still sets `kit.version.name` from `buildId()` (lines 19 to 24). The same way as 2026-11-23, so I took no third build.

## 4. The families, twice

Run 1 = clone A, `TZ=UTC`. Run 2 = clone B, `TZ=Pacific/Kiritimati`. Order in each clone: build, `capture.sh`, then `run-playwright.sh`. No update flag, nothing normalised. Hashes are the run 1 family hashes (`FAMILY-HASHES.md`).

| Family | Files | Bytes | Runs 1 and 2 agree |
|---|---:|---:|---|
| 1 MELODY SVG (223 fixtures, 426 pages, 0 errors) | 224 | 17,211,125 | Yes, byte-identical |
| 2 TEXT IPA | 4 | 798,001 | Yes, and identical to the 2026-11-23 files |
| 3 INSIGHTS | 12 | 347,043 | Yes |
| 4 printed pages | 12 | 2,111,749 | No: the six PDFs differ (dates). The six `sheets.html` files agree |
| 5 binder and saved voice | 8 | 21,025 | Saved voice yes. The two binders and `members.txt` differ (random song id; `manifest.json` also differs) |
| 6 i18n table (1,431 keys) | 2 | 195,453 | Yes |
| 7, 8, 9 build lists | 3 | 25,898 | Yes |
| 10 Playwright (458 tests per run) | 12 | 1,718,754 | 455 of 458 agree; three unstable (below) |
| Total | | 22,429,048 | The lane folder is 24.4 MB; no family is over 20 MB and the total is under 60 MB |

**Known disagreements of 2026-11-23:** the six PDF dates still hold, and the binder's random song id still holds. Nothing new joined them in families 1 to 9.

**Validity.** `live-capture.log` has no `FAILED` line and no line starting with two spaces and `(` in either run. `fixtures.json` has no error row. Each of the three vitest captures reports 1 passed. No family has fewer files than its `b2869772` capture (219, 4, 8, 12, 8, 2, 3 against 224, 4, 12, 12, 8, 2, 3).

**Playwright.** Run 1: 446 passed, 8 failed, 2 timed out, 2 skipped (1.4 h). Run 2: 449 passed, 6 failed, 1 timed out, 2 skipped. **Unstable (result differs between runs):** `[chromium]` `welcome-sheet.test.ts:400` (failed, then passed), `[chromium]` `repertoire-recedes.test.ts:13` (failed, then passed), `[chromium]` `time-signature-card.test.ts:114` (timed out, then passed). The six stable failures are listed in `REFERENCE.md`.

**Node 24.** Families 1, 2, and 6, re-run under node v24.22.1 into a scratch folder: **byte-identical to the node 22 run** (`diff -rq` clean on all three).

**Coverage addition (listed, deliberate).** `live-capture.mjs` gained one score in `SCORES`: `packages/score-parser/src/fixtures/strophic-stacked.musicxml` (three verses, one part; it is in family 1's inputs). Family 3 now has 12 files. **It captures INSIGHTS for the default verse only**: the output does not show whether the by-verse view works for verses 2 and 3. I did not look for that control. No other change to what the harness captures.

## 5. The attribution table

Compared run 1 with `n204-baseline_b2869772/capture/`. Everything not named below is "Unexplained" (section 5.1). Class A is the tree's own record, B is bisection, C is message only (marked for the desk's as-built read).

| Family | Difference | Class | Cause |
|---|---|---|---|
| 1 | 111 of 218 SVG files differ | | |
| 1 | 3 fixtures | A | Hash in `strophic-byte-baseline.json` moved only by `509318d2` (Lane 111 part 2: the bracket cell in Corrections) |
| 1 | 86 fixtures | A | Moved only by `20fe19d4` (Lane 114 A8: a slur's shape, as Dann ruled it) |
| 1 | 18 fixtures | A | Moved by `20fe19d4` and again by `125d9934` (Lane 114 A8: the slur's peak follows the line) |
| 1 | 4 fixtures: `strophic-repeat`, `-grace`, `-key`, `-meter` | B | `git bisect run` (harness melody capture, one file compared with `b2869772`), each: first bad commit `20fe19d4` |
| 1 | 5 new SVG files (`a7-printed-accidentals`, `a8-song1-drop-bars-4-6`, `a8-song1-truth-bars-4-6`, `mark-order`, `pictures-fixture`) | none needed | New fixtures, no earlier record. They are new input, not a changed output |
| 2 | None | | Identical, files and hash |
| 3 | The "Where this piece meets your voice" comments, "Further reading", "Mark these notes in your score", "Two notes meet a vowel's first resonance" | C | `7c84f566` (Lane 120 step 1: INSIGHTS acoustic events); shipped as `8ba45bba` |
| 3 | Short citations "(Bozeman 2010, p. 295)" in place of "(Miller, The Structure of Singing, 1986, p. 158)"; the leap question | C | `585caa0e` (Lane 120 step 2: citations); `308372f8` (French citations) |
| 3 | "Try this key" beside the semitone line | C | `b14d94b3` (N.225: the ribbon is a detented semitone slider) |
| 3 | The note-count line "Three notes" to "Five notes", the removed per-note [u] and [ɛ] comments, "Nothing in this piece is flagged for your voice" removed | none named | No commit message names these. **Unexplained** (5.1) |
| 3 | The page count moves from 2 to 3 sheets | C | follows the added sections above |
| 3 | The `.html` files | | follow the `.txt` changes. Not attributed separately |
| 4 | `text.*.sheets.html` | | Identical to `b2869772` |
| 4 | `text.*.pdf` | | Date bytes only (known) |
| 4 | `markup.{en,fr}.sheets.html` | A | The MELODY page of `sunless-01-engraved`: its hash in the baseline JSON moved by `509318d2`. I did not compare the markup text line by line |
| 4 | `insights.{en,fr}.sheets.html` | C | As family 3 (French: "Deux notes rencontrent la première résonance (fR1)...", `7c84f566`) |
| 5 | Binders and `members.txt` | | Random song id and the `build` field only: member names and sizes agree with the song id masked. Saved voice identical |
| 6 | 1,348 keys to 1,431: 93 added, 10 removed, 38 changed | A | `git log -S` (added, removed) and `-G` (changed) on `apps/web/src/lib/i18n.ts`, per key in `attribution-family6-keys.tsv`. All 141 keys have at least one commit. Largest: `7c84f566` (31 added), `6a2f86fe` (14), `6b30eb79` (12), `b14d94b3` (9), `308372f8` (8). **The 38 changed keys carry the weaker evidence**: `-G` names every commit that touched a line with the key, not necessarily the one that changed its value |
| 7 | 218 to 213 files, 478,881,059 to 266,356,721 bytes | C | Lane 121 (`ce0a9e55`, N.291) moved the models out: 5 `omr/models/...` files are gone. 34 paths gone and 29 new, hashed chunks only apart from the models |
| 7 | Non-hashed paths that differ: `_app/version.json`, `_app/env.js`, `index.html`, `notation-font-lab.html`, `sw.js` | | The stamp (`b2869772` to `acddaa6e`) and chunk references: the known footprint |
| 8 | `CACHE_VERSION` and the six decoder chunk names | | The stamp and hashed names |
| 9 | 165 files to 160 files; 444,049,813 to 231,434,032 bytes | C | Lane 121 moved the models out of `static/` (not itemised here) |
| 10 | 380 tests to 458; see 5.2 | | |

### 5.1 Unexplained

1. **Family 3, the INSIGHTS text of `tchaikovsky-op38-3-voice` and `sunless-01-engraved`:** the per-note comments for m. 48 [u] and m. 51 [ɛ] are gone and replaced by the section-level comments; the line "Nothing in this piece is flagged for your voice." is gone; "Three notes meet a vowel's first resonance" is now "Five notes" (Tchaikovsky). Before: `b2869772` capture. After: this capture. The likely cause is `7c84f566` and `a19fd6fb` (Lane 115, A9: INSIGHTS counts the song as MELODY prints it), but no commit message names these changes, so by the brief's rule it stays unexplained. Narrowest range I established: `b2869772..acddaa6e`, within `apps/web/src/lib/insights/`. **This is a possible regression, or an intended change that the commit messages do not name. The desk's read should decide.** Not repaired.
2. **Family 4, `markup` sheets:** class A rests on the baseline JSON, which covers `sunless-01-engraved` at 624 by 727 points, not the print sheet's page size. The link from the JSON entry to the printed sheet is an inference.

### 5.2 Family 10 sorted (keyed by project and title)

- **Failed then, fails now (stable): 7 of the 8 of 2026-11-23, six of them stable here.** `heic-offline:43`, `insights-page:224`, and the four phone tests (`input-views:134`, `phrase-ends:26`, `relining:70`, `relining:95`). 
- **Failed then, unstable now:** `repertoire-recedes:13`.
- **Failed then, passes now:** `loupe-header:47`.
- **Passed then and fails now: none.**
- **New since `b2869772`, fails:** `insights-key-lines:780` (both runs); `welcome-sheet:400` (run 1 only); `time-signature-card:114` (run 1 only). **Unexplained**, as the brief requires, and listed apart in `REFERENCE.md`. The desk's notes record `insights-key-lines:780` failing at `68900f8e`.
- **New and passes:** 91 (94 new in all, 3 of them failing above). New tests by file: `insights-key-lines` 20, `loupe-appliance` 21, `welcome-sheet` 16 (desktop) and 5 (phone), `loupe-aperture` 6 and 2, `loupe-appliance-phone` 5, `loupe-mark-on-first-entry` 4, `page-name` 4, `calibrate-new` 3, and a few others.
- **Removed or renamed (16 titles):** the welcome-sheet tests (`e8fc2f7d`, Rebuild the welcome sheet), `voice-stations` (`ee61719b`), `voice-pane` (`e67ef119`), `calibrate-new:127` (`66ada33d`), `insights-key-lines:158` (`b14d94b3`). Four have no commit from `git log -S` (`melody-no-score-count`, a first-visit welcome-sheet test, the head-band pill, and the phone `voice-stations` and `welcome-sheet:39`): attribution NOT ESTABLISHED.
- **Unstable:** the three above. The 2026-11-23 unstable test (`time-signature-card:37`) passed in both runs now.

## 6. REFERENCE.md

Written in the lane folder, with every item the brief lists: the base, the pinned stamp value, the run 1 Playwright path, the six reference failures by name, the unaccepted list, the versions, the family hashes, the comparison rule for each unstable file, and the unit counts (`apps/web` 7,481 passed and 5 skipped; `score-parser` 986 and 5; `phonology` 462; `dictionary` 248; `blurb` 178; integration 159; none failed).

## 7. Harness repairs

All are in the copy under `docs/sessions/n204-baseline_acddaa6e/harness/`; the files under `n204-baseline_b2869772/` are untouched.

1. **`capture.sh`: the vitest families (1, 2, 6) now run from the lane tree**, with `ILYA_REPO_ROOT` pointing at the built clone, instead of from the clone's `apps/web`. Reason: run from the clone, `$lib` resolved there and `@ilya/*` resolved through the lane tree's config, so two copies of `@ilya/phonology` loaded and the stress dictionary never reached the one the pipeline used. Family 2 came out different (stress marks lost; "DIFFERS from committed"). Run from the lane tree it is identical to the committed approval file and to the 2026-11-23 capture. This changes how the harness reaches the tree and not what it captures. I re-ran the three vitest families for both runs from the lane tree after Playwright finished, and the lane folder holds only those results; family 1 and 6 had come out the same either way. `environment.txt`'s `finished` time therefore predates the vitest re-run.
2. **`live-capture.mjs`:** the one added score (section 4).
3. Helper scripts added: `attribute-family1.py`, `bisect-step.sh`, `compare-playwright.py`, `rerun-vitest-families.sh`, `list-build-files.py`. The bisect runs in a separate worktree that holds a copy of the harness.

## 8. Surfaces a singer meets that no family reaches

MELODY with a voice (family 1 is English, no voice); MELODY in French; INSIGHTS for any voice type but the typed-range bass (family 3 uses one stored voice), and for a recorded (not typed) voice; INSIGHTS for verses 2 and 3 (section 4); the microphone and calibration flow (only the Playwright stub tests); reading a scan or photo with the models (the models are no longer in the build, and the capture reads fixtures, not scans); the Loupe, the semitone ruler, and the welcome sheet (family 10 only, by pass or fail, no picture); the offline and installed behaviour; and phone layouts in families 1 to 9.

## 9. Token spend

Not measured in the session's own terms. My estimate is under 200,000 for new input, cache creation, and output together, below the 400,000 cap; the cache reads are large because the session ran about 4 hours with 10-minute polls. I did not reach the 100,000 remaining mark, so step 4 was done in full.

## What I could not establish

- Whether the Mac's gate 4 passes with the retaken JSON: not run on the Mac (section 1).
- Whether the eight failing Playwright tests fail on Dann's Mac. Six are stable here and failed on 2026-11-23; load, timeouts, or Linux may be the cause, and two runs cannot separate them.
- What changed in family 3's INSIGHTS comments beyond what the commit messages name (5.1).
- The four removed or renamed Playwright tests with no commit (5.2).
- The class A link between the strophic baseline hash and the printed markup sheet (5.1, item 2).
- Whether a Linux capture equals a Mac capture. No Mac capture exists.
- Why Fable's five commits for family 1 (`657317b7`, `cae6e786` in addition to my three) differ from my count: my script lists the commits that moved each fixture's baseline hash from one version of the file to the next, and found three commits. The 111 and 107 counts agree with his.
