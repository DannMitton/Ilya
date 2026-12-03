# Brief: CI runs on a runner Playwright supports

r1, written by the desk 2026-12-03 14:4x. **Needs a branch, cut from `Shane` AFTER `cloud-lane-101`
merges**, because that lane is the other editor of `.github/workflows/ci.yml` and is unmerged at this
writing. **Not yet Fable-reviewed.**

## What this is for

Every CI run on `Shane` is failing, and has been for at least 25 consecutive commits. Nothing a singer
touches is affected, and nothing shipped on a red gate: the eight gates on Dann's Mac have been green
on every ship. What has been failing is the one check that runs outside his Mac, and it has been
failing unread.

## What is true today, measured by the desk 2026-12-03 13:4x to 14:3x

**The end-to-end job dies at "Install Chromium for Playwright" in 43 seconds**, before any test runs.
From the job log of run `47168463665`, quoted: "Cannot install dependencies for ubuntu26.04-x64 with
Playwright 1.58.2!" and "ERROR: Playwright does not support chromium on ubuntu26.04-x64".
**`runs-on: ubuntu-latest` has rolled forward to Ubuntu 26.04** (`.github/workflows/ci.yml:103` for
the e2e job and `:16` for the build job, both `ubuntu-latest`). Nothing in Ilya changed.

**The code is not broken.** A clean clone of `Shane` at `74ccc081` in a two-core Linux container, Node
22.23.5, pnpm 10.28.0, `pnpm install --frozen-lockfile`, then `pnpm test`: **exit 0**, apps/web 382
files, 7158 passed and 1 skipped, dictionary 248, blurb 178, score-parser 913 passed and 5 skipped,
phonology 462. **Rerun under `TZ=UTC`: identical, exit 0.** Two desk hypotheses died there: timezone,
and then newer ICU data.

## The repair: one value, in two places

**Step 1. Pin the runner.** `.github/workflows/ci.yml`, both jobs: `runs-on: ubuntu-latest` becomes
`runs-on: ubuntu-24.04`. **Change nothing else in the file.**

**Why the pin and not a Playwright upgrade. DESK DEFAULT, Dann's to overrule.** Upgrading Playwright
past 1.58.2 would move the behaviour of 342 desktop tests and 48 spec files and become its own lane
with its own baseline. Pinning the image moves nothing and restores the baseline the suite was
measured against. **The pin is a floor, not a destination:** the image goes out of support eventually,
and the upgrade is then its own row, taken deliberately rather than under a red build.

## Done when

1. `grep -c "ubuntu-latest" .github/workflows/ci.yml` returns 0, and `grep -c "ubuntu-24.04"` returns
   2.
2. **The end-to-end job reaches and completes "Run the desktop suite"** on the lane's own branch, and
   the report gives the run id and the step's own result, pass or fail, with the figures. **Reaching
   the step is not the test; completing it is.**
3. **The build job's "Run all tests" step is reported with its figures**, whatever they are. If the 16
   `live.test.ts` failures are still there, say so with the count. **They are not this lane's to fix**
   and are not a reason to hold it.
4. Gates 3, 4, and 5 at their base figures in the lane's own clone: gate 3 `found 0 errors and 12
   warnings in 5 files`, gate 4 `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped
   (918)`, ratchets exit 0.
5. **One sentence on whether the cache step added by `cloud-lane-101` populated on this run**, since a
   green job is the first chance it has had to save.

## Out of scope, by name

**The 16 `live.test.ts` failures on the runner**, which fail with `TypeError: Object.defineProperty
called on non-object` and do not reproduce off the runner. **Its own row.** This lane may make them
visible, and it does not touch them.

**Node 20.** `ci.yml` sets `node-version: 20` in both jobs while GitHub forces every action onto Node
24, which is what the deprecation warnings are.
`brief-code-n197-black-october-hygiene_r1_2026-10-25.md:22` proposed moving both to 24 in October and
it never shipped. **Held out deliberately:** two variables in one run would leave the desk unable to
say which fixed what. Its own row, after this one lands.

**Pinning the five actions by sha**, declined in the October brief by DESK DEFAULT and still declined.

## What is NOT ESTABLISHED

- **Whether the 16 unit failures are caused by the same image drift.** The pin tests it: if they go
  when the runner goes back to 24.04, they were. Done-when 3 captures it either way.
- **How far back the red runs go.** 25 of 25 on the first Actions page, N.239 to N.263. There are 863
  runs in all and the desk read the first page.
- **When `ubuntu-latest` moved to 26.04.** Not read.

## Report

Write to `docs/sessions/report-code-ci-runner-pin_r1_2026-12-03.md` and commit it with the work.
