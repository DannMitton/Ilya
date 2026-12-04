# Report: CI runner pin, lane `cloud-lane-102`

r1, written by the cloud lane, 2026-12-03 evening (runs read 2026-12-04 00:34 to 02:40 UTC). The brief is `docs/sessions/brief-code-ci-runner-pin_r3_2026-12-03.md` (179 lines, md5 `878ea51d65536dda8a40f0e735078f63`, verified before any change).

## Verdict

**The pin and the Node raise do what the brief predicted. Both prior predictions held. Run 2's build job is green. Run 2's end-to-end job reached and completed the desktop suite, which is red with 5 failures, one of them not on the brief's list of four.**

- Run 1 (step 1 alone, `ubuntu-24.04` with Node 20.20.2): the build job failed with the same 16 tests in `live.test.ts`, so the image was not the cause of cause 2. The end-to-end job's "Install Chromium for Playwright" completed with success.
- Run 2 (steps 1 and 2): the build job is green with `7154 passed | 5 skipped (7159)`, and "Build web app" completed. The end-to-end job completed "Run the desktop suite": `5 failed`, `2 skipped`, `363 passed (1.3h)`, no flaky line.

## Resume here

For a fresh thread. Everything the lane knows that is not in the repository's records is on this page.

- **Branch and commits.** `cloud-lane-102`, cut from `1224088` (N.265). Push 1 `0fa461d` (the pin), push 2 `beabb03` (Node 22), report r1 `fa7188b`, then the commit that carries this revision. Not merged to `Shane`. No pull request, by the cloud-lane exception (`docs/memory/CONTRACT.md` §4). Dann merges.
- **Runs.** Run 1 `47237677997` (head `0fa461d`, cancelled by push 2). Run 2 `47242123936` (head `beabb03`). The runs started by the report pushes were not read: NOT READ.
- **Jobs whose logs were read.** Run 1 build `144720942393`. Run 2 build `144737825322`. Run 2 end-to-end `144737824749`. Run 1 end-to-end `144720942934`: its log was never served. Fetch a log with `gh api repos/DannMitton/Ilya/actions/jobs/<id>/logs`. How long GitHub keeps those logs is NOT ESTABLISHED.
- **Artifact.** `playwright-report`, ID `15803416807`, 27338192 bytes, from run 2's end-to-end job. The workflow's upload step sets `retention-days: 14`, so it lapses about 2026-12-18.
- **The lane's scratch logs are gone with the session.** Every figure from them is quoted in this report.
- **Open, none started:** the fifth desktop failure `loupe-aperture.test.ts:42`; why four unit tests skip on Linux; whether the five desktop failures occur on a clean clone; the `engines.node` row; the Playwright upgrade row; the Node 24 row; the 1h 17m desktop suite.
- **The desk's close is not done.** `docs/memory/README.md`, "Closing a session", items 0a to 4 update `STATE.md`, `QUEUE.md`, `SCHEDULE.md`, and the archives. The brief limited this lane to `ci.yml` and this report, so none of them were touched. `STATE.md` still names the floor `0ab81ec6` and does not name this lane.

## What the lane changed

Only `.github/workflows/ci.yml`, in two commits, and this report.

- Push 1, `0fa461d`: `runs-on: ubuntu-latest` became `runs-on: ubuntu-24.04` at both jobs, with a two-line comment placed ahead of each. The comment reads: "Pinned 2026-12-03: ubuntu-latest rolled to Ubuntu 26.04, which Playwright 1.58.2 does not support. Lift the pin when Playwright is upgraded to a release that does."
- Push 2, `beabb03`: `node-version: 20` became `node-version: 22` at both jobs, the same unquoted major-only form.

**DESK DEFAULT: the comment's date.** I dated the comment 2026-12-03, the desk's day, though my clock read 2026-12-04 UTC when I wrote it. Change it if you want the UTC date.

## Amendments received

1. The branch is cut from `12240884` (N.265), not `0ab81ec6`. I confirmed `git log` shows `1224088` at the head when I began.
2. Done-when 3's target for CI is `7154 passed | 5 skipped (7159)`, with the invariant being the total, 7159. Run 2 prints exactly that line. The total is 7159, so there is no finding on it.
3. NOT ESTABLISHED over an invented answer. Applied throughout.

## Done when 1: the file

Read from the committed file: `grep -c "runs-on: ubuntu-24.04"` returns 2, `grep -c "runs-on: ubuntu-latest"` returns 0, `grep -c "node-version: 22"` returns 2, and `grep -c "node-version: 20"` returns 0.

## Push 1 and run 1

Run `47237677997`, head `0fa461d`. Both jobs report the label `ubuntu-24.04`, and the build job's log prints `Image: ubuntu-24.04`.

**Build job** (`144720942393`), read from its log. Node: `Acquiring 20.20.2 - x64`. Quoted lines:

- `apps/web test: Test Files 1 failed | 381 passed (382)`
- `apps/web test: Tests 16 failed | 7138 passed | 5 skipped (7159)`
- `apps/web test: TypeError: Object.defineProperty called on non-object`, at `live.test.ts:80`
- 16 `FAIL` lines, all for `live.test.ts`
- svelte-check `COMPLETED 1277 FILES 0 ERRORS 12 WARNINGS 5 FILES_WITH_PROBLEMS`, and `ratchets: OK.`

This is identical to `Shane` at N.264 and is the brief's predicted unchanged result. It removes the image from cause 2 by measurement on the runner itself. The other four packages passed on this first `ubuntu-24.04` run of the unit suite: dictionary 248, blurb 178, score-parser `913 passed | 5 skipped (918)`, phonology 462.

**End-to-end job** (`144720942934`), "Install Chromium for Playwright".

- **ESTABLISHED by the job's step record, read from the API after the job ended:** step 9 `completed/success`, 00:39:26 to 00:40:26 UTC. Step 10, "Run the desktop suite", started 00:40:26 and ended `cancelled` at 01:17:33. Steps 5 to 8 were `success`.
- **NOT ESTABLISHED from a log.** GitHub never served this job's log. `gh api .../jobs/144720942934/logs` returned 404 `BlobNotFound` while the job ran, after cancellation, and at my last try at the end of the session. The reading is therefore the step record's status field, not a quoted log line.
- **A correction of my own, in one sentence.** While the job was still running and again shortly after cancellation, the step list was empty or partial, and one partial read showed step 9 as `in_progress`. I reported that as a conflict with the desk's inference. It was the API lagging, the step record filled in later, and I did not wait for it.
- The desk's inference from the Actions UI (28m 56s running, against 34 to 43 seconds on `Shane`) is consistent with what the step record shows. It is INFERRED evidence, and the step record is the stronger reading.

## Push 2 and the order I kept

I asked before pushing, because the Install Chromium reading was not obtainable while run 1's end-to-end job ran, and waiting for it meant waiting out the desktop suite. The answer was to push 2 and read after cancel. The brief's order is therefore inverted for that one reading: push 2 went out at about 01:09 UTC, before the Install Chromium reading existed. Push 2 caused the cancellation of run 1, as intended at `ci.yml:9-11`. Nothing was pushed while run 2 ran.

Run 2 is `47242123936`, head `beabb03`. Its jobs started at 01:22:23. Run 1's job ended at 01:22:21. I did not establish why run 2 waited about 13 minutes after the push.

## Run 2, build job

Job `144737825322`, `completed/success`. Read from its log (the step API stayed empty for this job).

- Image `ubuntu-24.04`. Node: `Found in cache @ /opt/hostedtoolcache/node/22.23.5/x64`, then `node: v22.23.5`.
- **Done when 3.** `apps/web test: Test Files 382 passed (382)` and `apps/web test: Tests 7154 passed | 5 skipped (7159)`. `live.test.ts` now passes. Run 1 and run 2 differ only in `node-version` on the same image, so Node 22 alone fixes cause 2. One run each.
- Other packages: dictionary 248, blurb 178, score-parser `913 passed | 5 skipped (918)`, phonology 462. svelte-check `0 ERRORS 12 WARNINGS 5 FILES_WITH_PROBLEMS`, `ratchets: OK.`
- **Done when 4.** "Build web app" completed. The models cache missed (`Cache not found for input keys: omr-models-Linux-e61fabfe193c6f3a014fc2a9def9217559c6942227b130a8cd18b0eb8caaf0d7`), so the strict fetch downloaded all five files itself. The script printed five `fetch-omr-models: downloading ...` lines, 01:28:47 to 01:28:50, with no failure line. The build ended `> Using @sveltejs/adapter-static` and `Wrote site to "build"`. No network finding.
- **Done when 6.** The "Post Cache the score reader's models" step saved: `Cache saved with key: omr-models-Linux-e61fabfe193c6f3a014fc2a9def9217559c6942227b130a8cd18b0eb8caaf0d7`. That proves the save works on this branch. As the brief says, it does not make an entry readable from `Shane`.
- A second block prints inside "Run all tests": a root-level `Test Files 7 passed (7)` and `Tests 159 passed (159)`. The brief does not mention it and I did not trace what runs it.

## Run 2, end-to-end job

Job `144737824749`, `completed/failure`, 01:22:23 to 02:39:44 (1h 17m 21s).

**Done when 2: reached and completed.**

- Install Chromium ran from 01:22:57 to 01:23:36 and downloaded Chrome for Testing 145.0.7632.6 (playwright chromium v1208) and the headless shell. The Playwright browsers cache missed (`Cache not found for input keys: playwright-Linux-e7ba2b91...`).
- `Running 370 tests using 1 worker`. The first test passed at 01:24:01. The brief puts the web server's 30-second limit at `apps/web/playwright.config.ts:62`, and I did not read that line, so that the server started inside the limit is INFERRED from a passing first test and is not established. The 342-test figure on record is from `c94f7947` and is out of date: this tree has 370.
- Playwright's own summary, quoted: `5 failed`, `2 skipped`, `363 passed (1.3h)`. 5 + 2 + 363 = 370. **No flaky line printed.** I read that as zero flaky tests. Playwright does not name the 2 skipped tests in this output, and I did not trace them.

**The five failing tests, each by file and line, each failing on all three attempts** (`retries: 2`):

1. `e2e/insights-key-lines.test.ts:780`. `expect(received).toBeGreaterThan(expected)`, expected `> 0`, received `0`, at line 789.
2. `e2e/insights-page.test.ts:224`. `Test timeout of 60000ms exceeded` on all three attempts, ending in `page.waitForTimeout: Test ended` or `locator.click: Test ended`, at line 243.
3. `e2e/loupe-aperture.test.ts:42`. **Not on the brief's list of four.** `Expected: "Ilya could not place this bar on the page."` and `Received: "Ilya could not place this bar on the print."`, at line 46. INFERRED, not read: this looks like a copy change in the app that the test has not followed. I did not check which side changed, and I touched neither.
4. `e2e/loupe-header.test.ts:47`. Attempts one and two: expected `-60`, received `-55`, at line 60. Attempt three: `expect(received).toBeLessThan(expected)`, expected `< 2`, received `4.5`, at line 65.
5. `e2e/repertoire-recedes.test.ts:13`. `expect(locator).toHaveAttribute(expected) failed`, expected `"true"`, with `strict mode violation: getByRole('button', { name: /^Input$/i }) resolved to 2 elements`, at line 27.

The other four match the brief's known list by file and line. Whether any of these five fail on a clean clone today is NOT ESTABLISHED; `playwright test --project=chromium` in a clone would settle it.

**Caches in this job.** The models cache and the Playwright browsers cache both missed, and neither was saved. No `Cache saved` line appears in this job's log. The brief says `actions/cache@v4` saves only on a green job (`post-if: "success()"`); I did not read that setting, so I report the absence of the line and the brief's explanation as separate things. The failure report artifact uploaded (`playwright-report`, 27338192 bytes).

## Done when 5: gates in the lane's own clone

Clean `pnpm install --frozen-lockfile` (exit 0), `git status` clean afterward, Node `v22.23.5`, pnpm `10.28.0`. The Node versions the "Set up Node.js" step printed: run 1 build job `20.20.2`; run 2 both jobs `v22.23.5`.

- Gate 3: `COMPLETED 1277 FILES 0 ERRORS 12 WARNINGS 5 FILES_WITH_PROBLEMS`. Matches the base (`0 errors and 12 warnings in 5 files`).
- Ratchets: exit 0.
- Gate 4: `apps/web test: Tests 7154 passed | 5 skipped (7159)`. **The brief's base figure is `7158 passed | 1 skipped (7159)`, and this clone does not match it.** The total matches. This clone prints `7154 passed | 5 skipped (7159)`, the same figure the runner printed. **NOT ESTABLISHED:** that the four extra skips are the same four tests in both places. I measured the two totals only. Why any of them skip on Linux is also NOT ESTABLISHED, and I did not trace them.
- Gate 5: `913 passed | 5 skipped (918)`. Matches. The whole `pnpm test` exited 0.

## Findings for the desk

1. **`loupe-aperture.test.ts:42` is a fifth desktop failure**, with a copy mismatch ("page" against "print").
2. **Gate 4's skip count differs between the Mac and Linux.** The Mac figure, `7158 passed | 1 skipped`, is the brief's, not my measurement. CI and the lane's clone both print `7154 passed | 5 skipped`. The total, 7159, held in all three, as amendment 2 said.
3. **Run 1's end-to-end log was never served**, so its Install Chromium result rests on the step record.
4. **The step API lags.** Steps were empty while jobs ran and for a time after. For any future lane that reads steps, wait for the job to end and re-read.
5. **The desktop suite takes 1h 17m on a runner** (1.3h by Playwright's count). The files Playwright flagged as slow: `calibrate-new.test.ts` (11.9m), `pages-without-gaps.test.ts` (9.3m), `loupe-appliance.test.ts` (9.1m).

## What is NOT ESTABLISHED

- Why the four extra tests skip on Linux.
- Whether the five failing desktop tests fail on a clean clone or on the Mac.
- Why run 2 started about 13 minutes after push 2.
- The two skipped desktop tests, by name.
- What runs the root-level 159 tests inside `pnpm test`.
- Everything the brief already lists as NOT ESTABLISHED and that run 2 did not answer: the day the runs moved to 26.04, the cause of the 2026-10-15 to 2026-10-18 failures, how far back the red runs go, which Playwright release first supports Ubuntu 26.04, and how long `ubuntu-24.04` stays available.

## How the Alpha Law was met

Read from `docs/memory/CONTRACT.md` lines 5 to 20, after the work, at Dann's prompting.

- **looked:** NOT DONE. I did not open the Actions run pages. I read the runs through `gh api` and the downloaded logs, which is reading. The contract's `looked:` line accepts two values, what was opened and seen or COULD NOT OPEN with a reason, and neither is true here, so the block is invalid on that line.
- **read:** the brief in full (179 lines); `.github/workflows/ci.yml` (the diff, the `runs-on` and `node-version` lines, and lines 1 to 35, 56 to 75, and 100 to 130); the log lines quoted in this report; `docs/memory/README.md` lines 36 to 103 and `docs/memory/CONTRACT.md` lines 1 to 34, both after the work. Not read: `ARCHITECTURE.md`, `apps/web/playwright.config.ts`, the settings of `actions/cache`, and the failing test files.
- **measured:** the brief's md5 and line count; the grep counts on `ci.yml`; the run and job figures; the three gates and the ratchets in the lane's clone; `git diff --stat` between the commits.

## Corrections

1. In this revision, four sentences that stated an inference as a reading were rewritten: the four extra skips being the same four tests, the web server starting inside 30 seconds, the cache post-step explanation, and the loupe copy change.
2. Mid-session I reported "Install Chromium never completed" from a partial step list. The record filled in later and showed success. Kept in the Push 1 section.
3. I began the session without the read order. I did not read `AGENTS.md`'s first instruction (`ARCHITECTURE.md`), did not open `docs/memory/README.md` or `CONTRACT.md`, emitted no sequence-position block, and told Dann it was a good time to close before reading the close ritual. Dann walked me through it afterward.

## Left alone, by the brief's own list

No Playwright upgrade, no Node 24, no change to `engines.node`, no retry in `fetch-omr-models.mjs`, no action pinned by sha, and none of the failing desktop tests touched.
