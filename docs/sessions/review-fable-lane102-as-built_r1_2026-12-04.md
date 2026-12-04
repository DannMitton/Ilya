MERGE

# As-built read of `cloud-lane-102` (CI runner pin)

Reviewed by Fable 5.2, 2026-12-04. My brief: `docs/sessions/brief-fable-lane102-as-built_r1_2026-12-04.md`, read in full. The lane's brief: `brief-code-ci-runner-pin_r3_2026-12-03.md`, md5 `878ea51d65536dda8a40f0e735078f63`, confirmed and read in full, with its review.

**Where I read.** The Mac's tree is `Shane` at `e014a259`, dirty (`docs/memory/QUEUE.md` and `STATE.md` modified, my brief untracked). The lane is not fetched here. I read it through `gh api` at head `3416a0f5c865fcc716f3e1a28dc024686a92535b`, which `repos/DannMitton/Ilya/branches/cloud-lane-102` confirms is the branch tip. Logs downloaded to the scratchpad: jobs `144720942393`, `144737825322`, `144737824749`, and, beyond the brief's list, `144777537945` and `144777537509` of run `47254287359`. No git write, no suite run, no dev server.

**No blockers. The `ci.yml` change is the brief's change, every figure in the report that I checked against a log is in the log, and the merge cannot conflict. `Shane`'s CI stays red after the merge, on the end-to-end job, for failures the lane did not cause and was told not to touch.**

## 1. The `ci.yml` diff

**It does what the brief asks and nothing else, with one small departure.** Read from the compare `e014a259...3416a0f5` and from each commit.

- `0fa461da` (parent `12240884`): `.github/workflows/ci.yml` +6 -2. `runs-on: ubuntu-latest` becomes `runs-on: ubuntu-24.04` in both jobs, each with a comment above it.
- `beabb031`: `ci.yml` +2 -2. `node-version: 20` becomes `node-version: 22` in both jobs, unquoted.
- `fa7188b8` and `3416a0f5`: the report only.
- Two files changed in the whole lane: `ci.yml` and the report.
- **Departure, non-blocking:** the brief asks for "one comment line above each". The lane wrote two lines above each. The report says "a two-line comment" and does not flag it as a departure.

## 2. The done-whens

| # | Result | What I read |
|---|---|---|
| 1 | **Met.** | On `ci.yml` at `3416a0f5`: the four greps return 2, 0, 2, 0. |
| 2 | **Met.** | Job `144737824749`: `Running 370 tests using 1 worker`; `5 failed`, `2 skipped`, `363 passed (1.3h)`; no flaky line. The five by file and line are as the report lists them, each failing three times. |
| 3 | **Met on the total, not on the brief's literal target.** | Job `144737825322`: `Test Files 382 passed (382)`, `Tests 7154 passed \| 5 skipped (7159)`. The brief's target is `7158 passed \| 1 skipped`. The report cites an amendment that changed the target; that amendment is not in the repository. See section 6. |
| 4 | **Met.** | "Build web app" `success`, 01:28:46 to 01:29:16. Models cache missed, five `fetch-omr-models: downloading` lines, `Wrote site to "build"`. |
| 5 | **Not established by me.** | The lane's clone is gone. The Node versions are confirmed from the logs: run 1 build `node: v20.20.2`, run 2 both jobs `node: v22.23.5`. The clone's gate figures match what the runner printed for the same commands. |
| 6 | **Met.** | Job `144737825322`: `Cache saved with key: omr-models-Linux-e61fabfe…`. Run `47254287359` then printed `Cache hit for: omr-models-Linux-e61fabfe…` in both jobs, so the entry reads back on the branch. |

**Run 1's two predictions.** Build job `144720942393`: `Image: ubuntu-24.04`, `node: v20.20.2`, `Tests 16 failed | 7138 passed | 5 skipped (7159)`, 16 `FAIL` lines, all `live.test.ts`. Confirmed. End-to-end job `144720942934`: the step record shows "Install Chromium for Playwright" `success`, 00:39:26 to 00:40:26. Its log still returns 404 today, as the report says.

**Both runs used the same image, `ubuntu-24.04` version `20261129.29.1`,** so the report's sentence that the two build jobs differ only in Node holds.

## 3. The five desktop failures: the pin, or Node 22?

**Two are excluded by reading the code. Three are excluded by mechanism only, not by measurement.** No desktop suite has completed on Node 20, on any image, so a measured comparison does not exist.

1. **`loupe-aperture.test.ts:42`. Excluded.** `apps/web/src/lib/i18n.ts:742` reads "on the print"; `loupe-aperture.test.ts:46` expects "on the page". `git log -S` puts the copy change at `b3fdf9f4` (N.248), an ancestor of the lane's base. The app changed and the test did not follow.
2. **`repertoire-recedes.test.ts:13`. Excluded.** The locator at `:11` matches any button named `Input`. The log names the second match as `<button … data-link="input" class="link …">INPUT</button>`, which `components/Paper/BlankState.svelte:49` draws (lane 78, `5c7ba667`, 2026-11-22). The test dates from `71b64334` (N.201). A strict-mode violation in the DOM, on any image and any Node.
3. **`insights-key-lines.test.ts:780`. Mechanism says no.** The assertion at `:789` reads `scrollTop` in the page after a CDP `Input.synthesizeScrollGesture`. That runs in Chromium 145.0.7632.6, which Playwright 1.58.2 installs on any supported image; Node does not take part. It failed 3 of 3 in both runs I read.
4. **`insights-page.test.ts:224`. Mechanism says no; it is a time budget.** The test opens eleven browser contexts, each through `openInsights` with a fixed 1.5 s wait, inside the 60 s limit of `playwright.config.ts:19`. All three attempts ended on `Test timeout of 60000ms exceeded`.
5. **`loupe-header.test.ts:47`. Mechanism says no; it is flaky.** A six-step mouse drag read back as -55 against -60. In run `47254287359` it passed on a retry.

**Supporting evidence for 3, 4, and 5:** `docs/memory/QUEUE.md:102` records all three failing on a clean clone at `c94f7947` in a two-core container, and `memo-sonnet-gate-timing_r1_2026-11-30.md:10` gives that container as Node 22.23.5. So they predate the pin. That measurement was also Node 22, so it says nothing about Node 20.

**Without the pin the job runs no test at all, so the pin cannot make the suite's result worse than it was.**

## 4. The merge

**Clean by construction.** The compare reports `diverged`, ahead 4, behind 2, merge base `12240884`. `Shane`'s two newer commits (`022ceccb`, `e014a259`) change 13 files, all under `docs/`, none under `.github`, `apps`, or `packages`, and neither adds the report's path. The lane changes `ci.yml` and adds one new file.

**What the merge does to `Shane`'s CI:** the build job should go green and make `Shane`'s own models cache entry. The end-to-end job will be red.

## 5. Claimed beyond the evidence, and other findings (all non-blocking)

1. **The desktop result is not stable from run to run, and the report's verdict is one reading.** Run `47254287359` (head `fa7188b8`, the same `ci.yml`, a docs-only commit) printed `4 failed`, `4 flaky`, `2 skipped`, `360 passed (1.2h)`. `loupe-header:47` moved to flaky, and `time-signature-card.test.ts:78`, `:114`, and `:192` each timed out at 180 s and passed on a retry. The report marks that run NOT READ, which is honest, but its "Open" list treats five failures as the set. **The set on a runner is four that fail every time, plus at least four that fail sometimes.**
2. **"Playwright does not name the 2 skipped tests in this output" is wrong.** The log names them: `e2e/heic-offline.test.ts:43` (test 85) and `e2e/loupe-rest-bars.test.ts:22` (test 196).
3. **"Run 2 waited about 13 minutes after the push" misreads the gap.** `beabb031` is dated 01:08:21. The run's `created_at` is 01:17:20, and run 1's suite step was cancelled at 01:17:33, so GitHub received the push at about 01:17. Run 2's jobs then waited 5 minutes for run 1's job to end (01:22:21). The other 9 minutes are between the commit and the push arriving, on the lane's side.
4. **Two of the report's NOT ESTABLISHED items have answers in the tree.** The root-level 159 tests are `vitest run --config vitest.config.ts`, the second half of `package.json:7`. The four extra skips on Linux match four `it.skipIf(!havePython)` tests at `apps/web/src/lib/voice/engine/burg.test.ts:30`, `:31`, `:59`, and `:80`. INFERENCE for the second: I counted the conditions and did not list the skipped tests from a run.
5. **The end-to-end job saves no cache while it is red,** so every run downloads Chromium and the models again (39 to 60 s and 3 to 7 s in the runs read). The brief said so in advance.
6. **The report's own record of how the session went** (the read order skipped, the `looked:` line invalid) is the lane's statement. I checked none of it.

## 6. What I could not establish

- **The three "Amendments received"** (base `12240884` in place of `0ab81ec6`; done-when 3's target as `7154 | 5`; NOT ESTABLISHED over invention). They reached the lane outside the repository. The base is confirmed as built; who ruled it is not.
- **Done-when 5's figures in the lane's clone.** The clone is gone. The runner's figures for the same commands are confirmed.
- **Whether `insights-key-lines:780`, `insights-page:224`, and `loupe-header:47` pass on Node 20 or on another image.** Never measured anywhere. Run 1's end-to-end job ran 37 minutes of the suite on Node 20 and `ubuntu-24.04`, and its log returns 404.
- **Which of the five fail on the Mac today.** `QUEUE.md:102` says five of eight did at `c94f7947` and does not name them.
- **Run `47283973732`, at the lane's head.** Both jobs were in progress when I read.
- **Why the three `time-signature-card` tests timed out in run `47254287359`.** I read the summary lines only.
- **"Identical to `Shane` at N.264"** for run 1's build figures. I did not open a `Shane` run.
- **The `playwright-report` artifact.** Not downloaded.
