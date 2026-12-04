# Brief: CI runs on a runner Playwright supports, and on a Node that has `navigator`

r2, written by the desk 2026-12-03 15:1x. **r1 (md5 `a36b0879`) is superseded**: it held the Node
change out as an untested variable, and the cause has since been measured. **Needs a branch, cut from
`Shane` at `0ab81ec6`.** **Not yet Fable-reviewed.**

## What this is for

Every CI run on `Shane` is failing, and has been for at least 25 consecutive commits. **Nothing a
singer touches is affected and nothing shipped on a red gate**: the eight gates on Dann's Mac have
been green on every ship, and a clean clone passes everything. What has been failing is the one check
that runs outside his Mac, and it has been failing unread. **Two independent causes, both now
measured, neither of them Ilya's code.**

## Cause 1, the end-to-end job: the runner image moved

**The job dies at "Install Chromium for Playwright" in 43 seconds**, before any test runs. From the
log of run `47168463665`, quoted: "Cannot install dependencies for ubuntu26.04-x64 with Playwright
1.58.2!" and "ERROR: Playwright does not support chromium on ubuntu26.04-x64". **`runs-on:
ubuntu-latest` has rolled forward to Ubuntu 26.04.** Both jobs carry it, at `ci.yml:16` and `:114`.

## Cause 2, the build job: Node 20 has no global `navigator`

**16 tests fail in one file of 382, `apps/web/src/lib/voice/engine/live.test.ts`**, with `TypeError:
Object.defineProperty called on non-object`. **Measured with a control by Fable, 2026-12-03, that file
alone in a container: Node 20.20.2 gives 16 failed (16); Node 22.23.5 gives 16 passed (16).** The line
it dies on, read by the desk at `live.test.ts:80`:

```
Object.defineProperty(globalThis.navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
```

**Node 20 has no global `navigator`, so the call lands on nothing.** That mechanism is INFERRED from
the line plus the two runs; the two runs stand on their own. `ci.yml` sets `node-version: 20` in both
jobs, at `:29` and `:127`.

## What is true of the code, measured by the desk 2026-12-03 13:4x to 14:3x

**A clean clone of `Shane` in a two-core Linux container, Node 22.23.5, pnpm 10.28.0, `pnpm install
--frozen-lockfile`, then `pnpm test`: exit 0.** apps/web 382 files, 7158 passed and 1 skipped;
dictionary 248; blurb 178; score-parser 913 passed and 5 skipped; phonology 462. **Rerun under
`TZ=UTC`: identical, exit 0.** Two desk hypotheses died there, timezone and then newer ICU data, and a
third, that one image drift explained both jobs, died on Fable's Node control.

## The repair: two values, each in two places

**Step 1. Pin the runner.** `.github/workflows/ci.yml:16` and `:114`: `runs-on: ubuntu-latest` becomes
`runs-on: ubuntu-24.04`.

**Step 2. Raise Node to 22.** `.github/workflows/ci.yml:29` and `:127`: `node-version: 20` becomes
`node-version: 22`.

**Change nothing else in the file**, and change no file but this one and the lane's own report.

**Why 22 and not 24. DESK DEFAULT, Dann's to overrule.** 22.23.5 is the version two independent runs
measured the suite passing on, the desk's and Fable's. 24 is NOT MEASURED against this suite.
`brief-code-n197-black-october-hygiene_r1_2026-10-25.md:22` proposed 24 in October and never shipped;
moving to it is its own row, taken against a green build rather than a red one.

**Why the pin and not a Playwright upgrade. DESK DEFAULT, Dann's to overrule.** Upgrading past 1.58.2
would move the behaviour of 342 desktop tests across 48 spec files and become its own lane with its own
baseline. Pinning the image restores the baseline the suite was measured against. **The pin is a floor,
not a destination:** the image leaves support eventually, and the upgrade is then its own row.

**The two steps are separable and the report says which fixed what.** Step 1 is predicted to fix the
end-to-end job alone and step 2 the build job alone. If either prediction fails, that is a finding and
the report names it rather than smoothing it.

## Done when

1. `grep -c "ubuntu-latest" .github/workflows/ci.yml` returns 0 and `grep -c "ubuntu-24.04"` returns 2.
   `grep -c "node-version: 20"` returns 0 and `grep -c "node-version: 22"` returns 2.
2. **The end-to-end job reaches AND completes "Run the desktop suite"** on the lane's own branch.
   Report the run id and the step's own result, pass or fail, with its figures. **Reaching the step is
   not the test; completing it is.** The desktop suite has known failures on a clean clone
   (`ENVIRONMENT.md` records eight across desktop and phone), so a red suite is reported with its
   counts and is not by itself this lane's failure.
3. **The build job's "Run all tests" step completes**, and the report gives its figures. **The target
   is `7158 passed | 1 skipped (7159)`, matching the Mac and two containers.** If `live.test.ts` still
   fails, report the count and say so plainly.
4. **The build job reaches "Build web app" and that step's result is reported**, since it has not run
   in at least 25 commits and this is the first build CI will have attempted with the strict fetch
   from `cloud-lane-101` in place.
5. Gates 3, 4, and 5 at their base figures in the lane's own clone: gate 3 `found 0 errors and 12
   warnings in 5 files`, gate 4 `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped
   (918)`, ratchets exit 0.
6. **One sentence on whether the models cache populated**, since a green job is the first chance it has
   had to save an entry. `cloud-lane-101`'s warm run was a cache miss for exactly this reason.

## Out of scope, by name

**Upgrading Playwright**, and **moving to Node 24**: each its own row, both after this lands.

**Pinning the five actions by sha**, declined by DESK DEFAULT in the October brief and still declined.

**The eight known desktop and phone e2e failures on a clean clone.** This lane makes them visible for
the first time in CI; it does not touch them.

## What is NOT ESTABLISHED

- **When `ubuntu-latest` moved to 26.04.** Not read.
- **How far back the red runs go.** 25 of 25 on the first Actions page, N.239 to N.263, with N.259
  cancelled. There are 863 runs in all and the desk read the first page.
- **Whether anything else in the suite depends on Node 20.** The clean-clone runs were on 22, so a
  regression from raising it would already have shown; a run on the lane's branch is the proof.

## Report

Write to `docs/sessions/report-code-ci-runner-pin_r1_2026-12-03.md` and commit it with the work.
