SEND WITH AMENDMENTS

# Review of the CI runner pin brief, r2

Reviewed by Fable 5.2, 2026-12-03. My brief md5 `9c1d15b8ec87632b686d433b729230db`, confirmed and
read in full. Brief under review: `docs/sessions/brief-code-ci-runner-pin_r2_2026-12-03.md`, md5
`59f8771a945d34f18a477d50af0ac8be`, 109 lines, confirmed and read in full. Tree: `Shane` at
`0ab81ec6`, read through the bridge; the only untracked files were the two briefs. Read only:
`status`, `log`, `diff`, `symbolic-ref`, `branch -r`. Nothing ran against the tree and no gate was
run for this review.

**The repair is the right one: `ubuntu-24.04` and `node-version: 22`, each in two places. Two
blockers, both in how the lane is asked to prove it, both with replacement wording. Eleven
amendments. Apply the blockers and the brief can go without a delta review.**

**Every line the brief cites is where it says.** `ci.yml:16` and `:114` are `runs-on: ubuntu-latest`;
`:29` and `:127` are `node-version: 20`; `live.test.ts:80` is the `Object.defineProperty` line,
character for character; the October brief's `:22` is the Node 24 step.

## 1. Blockers

**1. The report cannot be committed "with the work", and pushing it early destroys the measurement.**
Brief `:109`; `.github/workflows/ci.yml:9-11`.

- Done-whens 2, 3, 4, and 6 are read off the run that the work's own push starts. The report holds
  that run's id and figures, so it is a later commit by construction.
- `ci.yml:9-11` cancels the running workflow when a newer push reaches the same branch. The desktop
  suite was timed at 64.9 minutes in a two-core container (`ENVIRONMENT.md:6449`). **A report pushed
  inside that window cancels the run it is reporting on.**
- This is the fault `cloud-lane-101` met and named as a departure (my as-built memo, finding 6).
- **Replacement for `:109`:** "Write to `docs/sessions/report-code-ci-runner-pin_r1_2026-12-03.md`.
  Commit and push it only after both jobs of the measured run have finished, because `ci.yml:9-11`
  cancels a running workflow on any newer push. The report's own push starts one more run; nothing
  waits on it."

**2. One run cannot say which change fixed what, so `:65-67` asks for a sentence with no
measurement under it.** Brief `:47-51`, `:65-67`, done-whens 2 and 3; `ci.yml:16`, `:29`, `:114`,
`:127`.

- Both jobs receive both changes. If the lane pushes them together, a green build job is evidence
  for "the pin and Node 22 together", and "step 2 fixed the build job alone" is an inference. That
  is the `CONTRACT.md` section 0.4 fault the desk asked me to catch.
- The steps are separable in fact, and proving it costs about fifteen minutes. **Replacement for
  `:65-67`:** "Two commits, two pushes, in this order. Push 1 is step 1 alone. Wait for the build
  job to finish and for the end-to-end job's 'Install Chromium for Playwright' step to finish, then
  record: the install step's result, and the build job's 'Run all tests' figures, predicted
  unchanged at 16 failed in `live.test.ts`. Do not wait for the desktop suite on this run. Push 2 is
  step 2; it cancels what remains of run 1, which is intended. Wait for both jobs of run 2 to
  finish, however long the suite takes, and read done-whens 2, 3, 4, and 6 off run 2. If either
  prediction fails, that is a finding and the report names it."
- Run 1 is also the first reading of the 16 failures on a 24.04 runner with Node 20, which removes
  the image from cause 2 by measurement on the runner itself.

## 2. The seven questions

| # | Question | Answer |
|---|---|---|
| 1 | Is `ubuntu-24.04` the right pin? | **Yes.** Playwright 1.58.2 is what the lockfile holds (`pnpm-lock.yaml:539`, `:1066`, `:1071`). Its dependency table lists `ubuntu24.04-x64` and stops there: the keys in `playwright-core/lib/server/registry/nativeDeps.js` are ubuntu 20.04, 22.04, 24.04 and debian 11, 12, 13. `hostPlatform.js:80-82` maps 24.04 to a supported platform and any later Ubuntu to `ubuntu<version>`, unsupported. Both quoted log strings match that version's templates (`dependencies.js:108`, `registry/index.js:1152`). Nothing in either job asks for a newer image: every step is an action, pnpm, node, or Playwright. GitHub's changelog of 2026-09-17 gives the `ubuntu-latest` move as a gradual rollout from 19 October to 19 November 2026 and names pinning to `ubuntu-24.04` as the way to stay on the earlier image (https://github.blog/changelog/2026-09-17-ubuntu-26-generally-available-and-latest-migration). |
| 2 | Is Node 22 right, and is the spelling right? | **Yes to both, and I agree with 22 over 24.** `node-version: 22` is the same unquoted major-only form as the `20` it replaces, which `actions/setup-node@v4` reads as the newest 22.x. Beyond the two measured runs: `homr-web`, a runtime dependency, declares `node: '>=22'` (`pnpm-lock.yaml:973`, `third_party/homr-web/package.json:60`), so Node 20 was already below a dependency's stated floor. See amendment 4 for the scope of "22". |
| 3 | Will raising Node break anything else? | **Nothing in the tree is pinned to 20.** `package.json:22` is `>=20.0.0`, a floor that admits 22. No `.nvmrc`, `.node-version`, `.npmrc`, or `.tool-versions` exists at depth three. Of the 35 distinct `engines` strings in `pnpm-lock.yaml`, none excludes 22.23; three ask for 22 or a late 20 (`homr-web`, `pdfjs-dist@6.2.108`, `vite@7.3.1`). `grep` for `process.version` in `scripts/` and `apps/web/scripts/` returns nothing. Measured under 22.23.5 in my own container earlier today, on `4f69c74e`: check, the unit suite, score-parser, ratchets, and the build, all at base figures. `0ab81ec6` differs from `4f69c74e` in four files, all under `docs/`. |
| 4 | Are the two steps separable? | **Separable, and not separately measured as the brief stands.** Blocker 2. |
| 5 | Is done-when 2 measurable? | **Yes, once "completes" is defined, and the count it cites is the wrong one for this job.** `ENVIRONMENT.md:6449` is quoted correctly: eight, four desktop and four phone. CI runs the desktop project alone (`ci.yml:164`), so the figure that bears on this job is four. Amendment 6. |
| 6 | Is done-when 4 safe to ask for? | **Safe to ask for; the build job can go red for a network reason, and the cache does not protect the lane's first run.** Amendments 7 and 8. |
| 7 | Does the brief claim anything it has not measured? | **Five sentences outrun their measurement:** `:10-11`, `:12-13`, `:60-62`, `:65-67`, `:104-105`. One runs the other way: `:33-34` marks as inferred something that was measured. Blocker 2 and amendments 1, 2, 3, 5, and 10. |

## 3. Amendments, by the brief's line numbers

**1. `:10-11`, "a clean clone passes everything".** A clean clone passes `pnpm test`. It fails eight
end-to-end tests (`ENVIRONMENT.md:6449`). Write: "a clean clone passes `pnpm test`".

**2. `:12-13`, "neither of them Ilya's code".** True of cause 1. Cause 2 is a line of Ilya's own test
file meeting a Node that `package.json:22` says the project supports. Write: "Cause 1 is the runner
image. Cause 2 is a test that needs a global `navigator`, run on a Node that has none. No code a
singer runs is involved in either."

**3. `:33-34`, the mechanism is MEASURED, not INFERRED.** My as-built memo, `:35-36`: under Node
20.20.2 `typeof globalThis.navigator` printed `undefined`; under 22.23.5 it printed `object`. Cite
that and drop "INFERRED".

**4. `:55-58`, say what "22" was measured as.** The two runs were on 22.23.5. `node-version: 22`
installs whatever 22.x the action resolves on the day. Add: "The lane reports the exact Node version
the 'Set up Node.js' step prints, in both jobs, and the Node version of its own clone for done-when
5." Add the dependency fact from question 2 as a second reason for 22.

**5. `:60-62`, two sentences to narrow.**
- "342 desktop tests across 48 spec files" is the count at `c94f7947` on 2026-11-30. At `0ab81ec6`,
  `apps/web/e2e/` holds 50 `.test.ts` files, and `git diff --stat c94f7947 0ab81ec6 -- apps/web/e2e`
  shows 7 files changed, +936 -6. The test count at `0ab81ec6` is not measured. Name the commit
  beside the figure or drop the figure.
- "Pinning the image restores the baseline the suite was measured against" is not measured: the
  suite's figures come from two-core containers, never from an `ubuntu-24.04` runner. Write:
  "Pinning the image returns the job to a platform Playwright 1.58.2 lists as supported."

**6. Done-when 2, `:73-77`.** Replace the last two sentences with:
- "Completing means Playwright's own summary lines print: passed, failed, flaky, skipped. A run
  that ends before any test, for example on the web server's 30 seconds
  (`apps/web/playwright.config.ts:62`), is a separate finding and is reported as that."
- "Four desktop tests are known to fail on a clean clone: `insights-key-lines:780`,
  `insights-page:224`, `loupe-header:47`, `repertoire-recedes:13`. Measured at `c94f7947` with three
  of five model files absent; the tree and the models have both moved since, so the count today is
  not established. Report each failing test by file and line."
- "CI sets `retries: 2` (`playwright.config.ts:16`), so a failing test runs three times and a test
  that passes on a retry prints as flaky. Report flaky separately."
- "Expect the step to run for more than an hour. Push nothing to the branch while it runs."

**7. Done-when 4, `:81-83`.** Add: "The build job's models cache will miss on this branch's first
run, so 'Build web app' downloads the five files itself. The script makes one attempt per file with
no retry (`apps/web/scripts/fetch-omr-models.mjs:116`, `:134-147`) and strict mode exits 1 on any
failure (`:153`). A failure there with an HTTP or network message is reported as a network finding,
with the script's own lines quoted, and is not this lane's fault. The lane adds no retry."

**8. Done-when 6, `:87-88`.** Name the job and the step, and say what a save does and does not
prove:
- "Read the build job's 'Post Cache the score reader's models' step in run 2 and quote its line."
- The end-to-end job saves nothing while its suite is red: `actions/cache@v4` declares
  `post-if: "success()"`, and GitHub's reference says a new cache is created when the job completes
  successfully. That holds for the Playwright browsers cache at `ci.yml:152-156` too.
- A cache saved on the lane's branch is not readable from `Shane`. GitHub's reference limits a run
  to caches from its own branch and the default branch, which is `main` here
  (`refs/remotes/origin/HEAD`), and excludes sibling branches
  (https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching). **So this
  done-when proves the save works. `Shane`'s own entry is made by `Shane`'s first green build job
  after the merge, and every new lane branch starts with a miss.**

**9. `:53`, a pin with no comment invites its own reversal. DESK DEFAULT, taste, Dann's or the
desk's to decline.** The file dates and explains its own changes (`ci.yml:7-8`, `:57-59`,
`:111-112`). Allow one comment above each `runs-on` line, giving the date and the reason and naming
the Playwright upgrade as the condition for lifting it. If taken, done-when 1's first grep becomes
`grep -c "runs-on: ubuntu-24.04"`, so a comment cannot change the count.

**10. "What is NOT ESTABLISHED", `:99-105`.**
- `:101`: the window is now read, 19 October to 19 November 2026, from GitHub's changelog. The day
  this repository's runs moved is still not read.
- **Add: the end-to-end job has an earlier red period with an unknown cause.** The October brief's
  `:22` records the Playwright job failing on every run from 2026-10-15 to 2026-10-23. The first
  four of those days precede the start of the migration window, so 26.04 does not explain them.
  The pin may uncover that cause. The four known desktop failures are one candidate and nothing
  here establishes it.
- `:104-105`: "a regression from raising it would already have shown" covers what was run under 22:
  the unit suites, check, ratchets, and the build. It does not cover the desktop suite at
  `0ab81ec6`. Narrow the sentence to those.
- **Add: the unit suite has not run on an `ubuntu-24.04` image.** The container runs name Node and
  pnpm and not the distribution. Run 1 of blocker 2 measures it.

**11. "Out of scope, by name", `:90-97`. Add two rows.**
- **`package.json:22`, `engines.node: ">=20.0.0"`.** The suite does not pass on Node 20 and a
  dependency asks for 22, so the floor is stale. Its own row, because Vercel reads that field to
  choose its Node (my as-built memo, `:94-95`).
- **A retry in `fetch-omr-models.mjs`.** Named by amendment 7; its own row if a network red ever
  appears.

**A note for the desk, not for the brief.** `ENVIRONMENT.md:6115` says "`.github/workflows/ci.yml:26-29`
pins Node 20, which does not load TypeScript". The first half goes stale when this lane merges.

## What I could not establish

- **The text of any CI log, and the run list.** The quoted `ubuntu26.04-x64` lines, the 16 failures'
  text on the runner, and "25 of 25" rest on the desk's reading. The GitHub API is closed to my
  container for this repository and I did not ask for credentials. What I did establish: both quoted
  strings match Playwright 1.58.2's templates. An authenticated `gh run view 47168463665 --log`
  answers the rest.
- **Which Playwright release first supports Ubuntu 26.04.** The request, issue 40117 in Playwright's
  repository, is closed and labelled v1.61, and was opened against 1.59.1 failing with the same
  message. The release itself I did not confirm. Playwright's release notes answer it, and it
  matters only to the later upgrade row.
- **How long `ubuntu-24.04` stays available.** GitHub's changelog page gives no retirement date.
- **The desktop suite's test count and failure count at `0ab81ec6`.** `playwright test --list
  --project=chromium` in a clone answers the first; run 2 answers the second.
- **Whether the desktop suite's web server starts inside 30 seconds on a runner.** Carried from my
  as-built memo; run 2 answers it.
- **Whether a strict fetch has ever failed on a runner.** Three successes in 2 to 6 seconds are on
  record from `cloud-lane-101`. No failure rate exists.
- **The cause of the end-to-end job's failures of 2026-10-15 to 2026-10-18.** A log from one of
  those runs answers it.
- **Node 24 against this suite.** Not run by me; the brief says the same.
- **Node 22's end of maintenance.** FROM MEMORY, not read this session: April 2027. Node's release
  schedule answers it and it sets the date by which the Node 24 row falls due.
- **Which Node the 2026-11-30 end-to-end timing ran under.** I did not open that memo for it.

## Terms

No term is coined here. "Run 1" and "run 2" are the two runs blocker 2 asks for. "Cold run" and
"warm run" from my earlier reviews are not used.
