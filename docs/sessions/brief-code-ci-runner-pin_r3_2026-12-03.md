# Brief: CI runs on a runner Playwright supports, and on a Node that has `navigator`

r3, written by the desk 2026-12-03 15:3x. **r1 (md5 `a36b0879`) and r2 (md5 `59f8771a`) are
superseded.** Fable's review of r2 (`review-fable-brief-ci-runner-pin_r1_2026-12-03.md`, md5
`c3119b4d`) returned SEND WITH AMENDMENTS, two blockers and eleven amendments; **all thirteen are
applied here, and that review states the brief may go without a delta review once they are.**
**Needs a branch, cut from `Shane` at `0ab81ec6`.**

## What this is for

Every CI run on `Shane` is failing, and has been for at least 25 consecutive commits. **Nothing a
singer touches is affected and nothing shipped on a red gate**: the eight gates on Dann's Mac have
been green on every ship, and a clean clone passes `pnpm test`. What has been failing is the one check
that runs outside his Mac, and it has been failing unread. **Two independent causes, both measured.
Cause 1 is the runner image. Cause 2 is a test that needs a global `navigator`, run on a Node that has
none. No code a singer runs is involved in either.**

## Cause 1, the end-to-end job: the runner image moved

**The job dies at "Install Chromium for Playwright" in 43 seconds**, before any test runs. From the
log of run `47168463665`, quoted: "Cannot install dependencies for ubuntu26.04-x64 with Playwright
1.58.2!" and "ERROR: Playwright does not support chromium on ubuntu26.04-x64". **`runs-on:
ubuntu-latest` has rolled forward to Ubuntu 26.04.** Both jobs carry it, at `ci.yml:16` and `:114`.

**Fable confirmed the version's own support table:** Playwright 1.58.2 is what the lockfile holds, its
native-dependency keys stop at `ubuntu24.04-x64`, and `hostPlatform.js:80-82` maps any later Ubuntu to
an unsupported platform. GitHub's changelog of 2026-09-17 gives the `ubuntu-latest` move as a rollout
from 19 October to 19 November 2026 and names pinning to `ubuntu-24.04` as the way to stay on the
earlier image.

## Cause 2, the build job: Node 20 has no global `navigator`

**16 tests fail in one file of 382, `apps/web/src/lib/voice/engine/live.test.ts`**, with `TypeError:
Object.defineProperty called on non-object`. The line, read by the desk at `live.test.ts:80`:

```
Object.defineProperty(globalThis.navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
```

**MEASURED, not inferred, by Fable in a container**
(`review-fable-lane101-as-built_r1_2026-12-03.md:35-36`): under Node 20.20.2 `typeof
globalThis.navigator` prints `undefined` and that file gives 16 failed (16); under 22.23.5 it prints
`object` and the same file gives 16 passed (16). `ci.yml` sets `node-version: 20` in both jobs, at
`:29` and `:127`.

## What is true of the code, measured by the desk 2026-12-03 13:4x to 14:3x

**A clean clone of `Shane` in a two-core Linux container, Node 22.23.5, pnpm 10.28.0, `pnpm install
--frozen-lockfile`, then `pnpm test`: exit 0.** apps/web 382 files, 7158 passed and 1 skipped;
dictionary 248; blurb 178; score-parser 913 passed and 5 skipped; phonology 462. **Rerun under
`TZ=UTC`: identical, exit 0.** Three desk hypotheses died on measurement today: timezone, newer ICU
data, and one image drift explaining both jobs.

## The repair: two values, each in two places

**Step 1. Pin the runner.** `.github/workflows/ci.yml:16` and `:114`: `runs-on: ubuntu-latest` becomes
`runs-on: ubuntu-24.04`. **Put one comment line above each**, in the file's own voice, giving the date
and the reason and naming the Playwright upgrade as the condition for lifting the pin. The file
already dates and explains its own changes at `:7-8`, `:57-59`, and `:111-112`.

**Step 2. Raise Node to 22.** `.github/workflows/ci.yml:29` and `:127`: `node-version: 20` becomes
`node-version: 22`, the same unquoted major-only form as the `20` it replaces.

**Change nothing else in the file**, and change no file but this one and the lane's own report.

**Why 22 and not 24. DESK DEFAULT, Dann's to overrule.** 22.23.5 is the version two independent runs
measured the suite passing on. **And `homr-web`, a runtime dependency, declares `node: '>=22'`**
(`third_party/homr-web/package.json:60`), so Node 20 was already under a dependency's stated floor. 24
is NOT MEASURED against this suite; `brief-code-n197-black-october-hygiene_r1_2026-10-25.md:22`
proposed it in October and never shipped. Moving to it is its own row, taken against a green build.

**Why the pin and not a Playwright upgrade. DESK DEFAULT, Dann's to overrule.** Upgrading past 1.58.2
would move the behaviour of the whole desktop suite and become its own lane with its own baseline.
**Pinning the image returns the job to a platform Playwright 1.58.2 lists as supported.** The pin is a
floor, not a destination: the image leaves support eventually, and the upgrade is then its own row.

## How the lane proves it: two commits, two pushes, in this order

**One run cannot say which change fixed what**, because both jobs receive both changes. So:

**Push 1 is step 1 alone.** Wait for the build job to finish and for the end-to-end job's "Install
Chromium for Playwright" step to finish, then record: the install step's result, and the build job's
"Run all tests" figures, **predicted unchanged at 16 failed in `live.test.ts`**. **Do not wait for the
desktop suite on this run.** Run 1 is also the first reading of those 16 on a 24.04 runner with Node
20, which removes the image from cause 2 by measurement on the runner itself, and the first run of the
unit suite on an `ubuntu-24.04` image at all.

**Push 2 is step 2.** It cancels what remains of run 1, which is intended (`ci.yml:9-11`). **Wait for
both jobs of run 2 to finish, however long the suite takes**, and read done-whens 2, 3, 4, and 6 off
run 2.

**If either prediction fails, that is a finding and the report names it rather than smoothing it.**

## Done when

1. `grep -c "runs-on: ubuntu-24.04" .github/workflows/ci.yml` returns 2 and
   `grep -c "runs-on: ubuntu-latest"` returns 0. `grep -c "node-version: 22"` returns 2 and
   `grep -c "node-version: 20"` returns 0.
2. **The end-to-end job reaches AND completes "Run the desktop suite" in run 2.**
   - **Completing means Playwright's own summary lines print: passed, failed, flaky, skipped.** A run
     that ends before any test, for example on the web server's 30 seconds
     (`apps/web/playwright.config.ts:62`), is a separate finding and is reported as that.
   - **Four desktop tests are known to fail on a clean clone:** `insights-key-lines:780`,
     `insights-page:224`, `loupe-header:47`, `repertoire-recedes:13`. Measured at `c94f7947` with
     three of five model files absent; the tree and the models have both moved since, so the count
     today is not established. **Report each failing test by file and line.**
   - **CI sets `retries: 2`** (`playwright.config.ts:16`), so a failing test runs three times and one
     that passes on a retry prints as flaky. **Report flaky separately.**
   - **Expect the step to run for more than an hour. Push nothing to the branch while it runs.**
3. **The build job's "Run all tests" step completes in run 2**, with its figures. **The target is
   `7158 passed | 1 skipped (7159)`**, matching the Mac and two containers. If `live.test.ts` still
   fails, report the count and say so plainly.
4. **The build job reaches "Build web app" in run 2 and that step's result is reported.** It has not
   run in at least 25 commits, and this is the first build CI will have attempted with the strict
   fetch from `cloud-lane-101` in place. **The build job's models cache will miss on this branch's
   first run, so "Build web app" downloads the five files itself.** The script makes one attempt per
   file with no retry (`apps/web/scripts/fetch-omr-models.mjs:116`, `:134-147`) and strict mode exits
   1 on any failure (`:153`). **A failure there with an HTTP or network message is reported as a
   network finding, with the script's own lines quoted, and is not this lane's fault. The lane adds no
   retry.**
5. Gates 3, 4, and 5 at their base figures in the lane's own clone: gate 3 `found 0 errors and 12
   warnings in 5 files`, gate 4 `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped
   (918)`, ratchets exit 0. **Report the exact Node version the "Set up Node.js" step prints in both
   jobs, and the Node version of the lane's own clone**, because `node-version: 22` installs whatever
   22.x the action resolves on the day.
6. **Whether the models cache saved.** Read the **build job's** "Post Cache the score reader's models"
   step in run 2 and quote its line. **What a save proves and does not prove:** the end-to-end job
   saves nothing while its suite is red, because `actions/cache@v4` is `post-if: "success()"`, and
   that holds for the Playwright browsers cache at `ci.yml:152-156` too. A cache saved on the lane's
   branch is not readable from `Shane`: a run reads caches from its own branch and the default branch,
   which is `main` here, and not from sibling branches. **So this done-when proves the save works;
   `Shane`'s own entry is made by `Shane`'s first green build job after the merge, and every new lane
   branch starts with a miss.**

## Out of scope, by name

**Upgrading Playwright**, and **moving to Node 24**: each its own row, both after this lands.

**`package.json:22`, `engines.node: ">=20.0.0"`.** The suite does not pass on Node 20 and a dependency
asks for 22, so the floor is stale. **Its own row, because Vercel reads that field to choose its
Node.**

**A retry in `fetch-omr-models.mjs`.** Its own row if a network red ever appears.

**Pinning the five actions by sha**, declined by DESK DEFAULT in the October brief and still declined.

**The known desktop and phone e2e failures on a clean clone.** This lane makes them visible in CI for
the first time; it does not touch them.

## What is NOT ESTABLISHED

- **The day this repository's runs moved to 26.04.** The window is read, 19 October to 19 November
  2026, from GitHub's changelog; the day is not.
- **The cause of the end-to-end job's failures of 2026-10-15 to 2026-10-18.**
  `brief-code-n197-black-october-hygiene_r1_2026-10-25.md:22` records the Playwright job failing on
  every run from 2026-10-15 to 2026-10-23, and the first four of those days precede the migration
  window, so 26.04 does not explain them. **The pin may uncover that cause.** A log from one of those
  runs answers it.
- **How far back the red runs go.** 25 of 25 on the first Actions page, N.239 to N.263, with N.259
  cancelled. There are 863 runs in all and the desk read the first page.
- **Whether anything in the DESKTOP SUITE depends on Node 20.** What ran under 22 is the unit suites,
  check, ratchets, and the build, so a regression in those would already have shown. The desktop suite
  at `0ab81ec6` is not covered; run 2 is its first reading.
- **The desktop suite's test count and failure count at `0ab81ec6`.** `playwright test --list
  --project=chromium` in a clone answers the first; run 2 answers the second. The "342 tests across 48
  files" figure on record is from `c94f7947`, and `apps/web/e2e/` has moved since.
- **Whether the desktop suite's web server starts inside 30 seconds on a runner.** Run 2 answers it.
- **Whether a strict fetch has ever failed on a runner.** Three successes in 2 to 6 seconds are on
  record from `cloud-lane-101`; no failure rate exists.
- **Which Playwright release first supports Ubuntu 26.04.** Its tracking issue is closed and labelled
  v1.61, unconfirmed against the release notes. It matters only to the upgrade row.
- **How long `ubuntu-24.04` stays available.** GitHub's changelog gives no retirement date.

## Report

Write to `docs/sessions/report-code-ci-runner-pin_r1_2026-12-03.md`. **Commit and push it only after
both jobs of run 2 have finished**, because `ci.yml:9-11` cancels a running workflow on any newer
push, and the desktop suite runs for more than an hour. The report's own push starts one more run;
nothing waits on it.
