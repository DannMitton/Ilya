MERGE

# As-built review: `cloud-lane-101`, the OMR models repoint

Reviewed by Fable 5.2, 2026-12-03. My brief md5 `282b71636c7cf3159a77dd96a5f7a360`, 103 lines,
confirmed. Brief built against: r4, md5 `3dd2da5d5ed14851318c5ddf659946e5`, 236 lines, confirmed and
read in full. My r3 delta, md5 `b00b5a144e4d41c1c84bffd85bda99c7`, read in full. Branch cloned in my
own container at tip `4f69c74e6a2066a2431145b506ec12b1708743d9`, with 40 commits of history. Read only
on the repository: clone, `log`, `show`, `diff`, `status`. Nothing was edited on the branch.

**The lane built what r4 specifies, in four files and no others. No blockers. Six non-blocking
findings, one of which corrects the desk: the 16 `live.test.ts` failures are Node 20, measured, and a
runner pin will not clear them.**

## 1. Blockers

None.

## 2. The six questions

| # | Question | Answer |
|---|---|---|
| 1 | Steps 1, 2, 3 as r4 specifies? | **Yes.** `apps/web/scripts/fetch-omr-models.mjs:39` is the `DannMitton/Ilya` `omr-models-465` URL. `apps/web/package.json:10` carries `OMR_MODELS_STRICT=1` directly before `node scripts/fetch-omr-models.mjs`, fourth of eight, and matches r4's line character for character; `:9` (`dev`) is absent from the diff. `fetch-omr-models.mjs:22` is one line, 100 columns, with no `*/` in it. `grep -n liebharc` on the script returns nothing, exit 1. |
| 2 | Steps 4, 5 as specified? | **Yes.** Cache step at `.github/workflows/ci.yml:40-44` (build job) and `:138-142` (end-to-end job), each directly after "Install dependencies" (`:32-33`, `:130-131`), `actions/cache@v4`, path `apps/web/static/omr/models`, key exactly as r4 gives it. In the build job it precedes "Build web app" (`:106-107`). Step 5 at `:148-150`: `working-directory: apps/web`, `OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs`, after the cache step and before all three Playwright steps (`:152`, `:158`, `:162`). `apps/web/playwright.config.ts` is not in the diff; `timeout: 30_000` stands. The `metre/` and `underlay/` hazard is named in a comment at both cache steps. |
| 3 | Anything outside the four files? | **No.** `git show --stat` on each of the three commits: `e90b36f0` touches `ci.yml` (+30), `apps/web/package.json` (+1 -1), `fetch-omr-models.mjs` (+2 -2); `25a909ce` adds the report (+150); `4f69c74e` edits the report (+15 -1). `diff --numstat 74ccc081 4f69c74e` lists the same four paths and no binary row (a binary row prints `-`; the count of such rows is 0). `binder.ts` is not among them. |
| 4 | Do done-when 6's failures predate the lane? | **Yes, by step outcome, read from the runs.** See finding 1 for the cause of the build job's, which the desk has wrong. |
| 5 | Does anything depend on the cache across the two jobs? | **No.** See finding 3. |
| 6 | Is the departure material? | **No, and the wording that forced it was mine.** See finding 6. |

## 3. Non-blocking findings

**1. The 16 `live.test.ts` failures are caused by Node 20, not by the runner image. MEASURED.**
`apps/web/src/lib/voice/engine/live.test.ts:80`; `.github/workflows/ci.yml:29`, `:127`.

- Line 80 is `Object.defineProperty(globalThis.navigator, 'mediaDevices', ...)`. Under Node 20.20.2,
  `typeof globalThis.navigator` printed `undefined`; under Node 22.23.5 it printed `object`.
- I ran that one file on the lane tip under both. **Node 20.20.2: `Tests 16 failed (16)`, with
  `TypeError: Object.defineProperty called on non-object` at `live.test.ts:80:9`.** Node 22.23.5:
  `Tests 16 passed (16)`. Same clone, same install, Linux, two cores.
- `ci.yml:29` and `:127` set `node-version: 20`. The desk's clean reproduction ran Node 22.23.5, which
  is why it passed. **So "the 16 CI failures do not reproduce off the runner" is corrected: they
  reproduce off the runner on Node 20.**
- Line 80 entered at `c763bab7`, 2026-11-16 (`git log -S` on Dann's tree). Whether the build job has
  been red since that day is NOT ESTABLISHED; I read no run older than `26e1d367`.
- **What it changes for the desk.** `brief-code-ci-runner-pin_r1_2026-12-03.md` (untracked in Dann's
  tree) holds Node 20 out as a later row and lists "whether the 16 unit failures are caused by the
  same image drift" as not established. It is now established that they are not. After a pin to
  `ubuntu-24.04` the build job stays red at "Run all tests", "Build web app" stays skipped, and the
  build job's cache never saves. Two repairs exist and the choice is the desk's: move `node-version`
  to 22 or later, or guard line 80 so the test builds its own `navigator` when none exists.
- **Not a blocker against this lane**, as the brief rules, and I agree: the lane touches neither file
  on any line that bears on it.

**2. What done-when 6 leaves unproved on the runner, to carry into the CI repair lanes.** Three runs
on the branch, all read by step outcome: `47172289303` (`e90b36f0`), `47173618796` (`25a909ce`),
`47174639701` (`4f69c74e`, the tip, which the lane's report could not cover).

- **Proved, three times:** step 5 succeeds in strict mode on the runner, in 6, 2, and 2 seconds
  (step start to step end: 18:19:04 to 18:19:10, 18:26:01 to 18:26:03, 18:31:24 to 18:31:26). A
  strict step that succeeds means five of five fetched.
- **Not proved:** that "Run the desktop suite" survives the web server's start (skipped in all
  three); that the strict build passes in CI ("Build web app" skipped in all three); that the cache
  saves and restores ("Post Cache the score reader's models" skipped in both jobs of all three).
- Each of these becomes measurable on the first green job, and none is a reason to hold the merge.
  The pin brief's done-when 5 already asks for the cache sentence in the end-to-end job. The build
  job's half waits on finding 1.

**3. Nothing depends on the cache.** `ci.yml:40-44`, `:138-142`, `:148-150`;
`fetch-omr-models.mjs:129-131`; `apps/web/package.json:10`.

- Build job: on a miss, command four of `build` downloads with no time limit over it.
- End-to-end job: on a miss, step 5 downloads before the web server exists. Measured three times,
  each with a miss.
- On a hit of any content, the skip at `:129-131` trusts a file only when its length and SHA-256
  match, so a short or stale restore is fetched again. I ran the script a second time over a full
  folder in my container: no "downloading" line, 0.34 seconds. That is a container figure, not a
  runner figure.
- The two jobs share one key. Which saves first, and what the loser logs, is unmeasured; neither job
  reads the other's result.

**4. Merging to `Shane` starts a Vercel build that now runs the strict fetch.** `vercel.json:3`,
`:45`; `apps/web/package.json:10`.

- `vercel.json:3` builds with `pnpm --filter @ilya/web build`, and `:45` enables deployment on
  `Shane`. **So the merge itself is the first measurement of the strict line on Vercel**, and a failed
  fetch there now stops the deployment instead of shipping a reader with no models. That is the
  ruling's intent; the desk will want to read that deployment's log.
- **Vercel reaches GitHub release assets. MEASURED, for homr's repository.** Deployment
  `dpl_2H3YRGaiyySt6Tvdu9VVqgRni7RX` (`Shane` at `26e1d367`, READY) logged the five "downloading"
  lines, no WARNING for either `segnet_308` file, and `HTTP 404` WARNING lines for the three `465`
  files, ending `3 of 5 model files are missing`. Each `segnet_308` download took about one second by
  the log's timestamps. That Dann's release answers Vercel the same way is an inference from the same
  host, `github.com/.../releases/download/`, and not a measurement.
- The same log shows Vercel running pnpm v10.28.0 and Node 26.x, the latter because `package.json:22`
  says `>=20.0.0` and Vercel's warning says that range "will automatically upgrade". Outside this
  lane; named because it sits beside finding 1.
- **Each `Shane` build grows by 126,637,213 bytes** over today's builds, the three restored files by
  the `MODELS` table (`fetch-omr-models.mjs:44`, `:46`, `:47`). FROM MEMORY, not read this session:
  the Deployment Storage meter read 8.82 GB of 10 GB on 2026-11-22. Whether the meter counts static
  files this way is NOT ESTABLISHED.

**5. pnpm 10 hands the script line to a shell as `npm run` did. MEASURED, closing the item carried
from my r2 delta.** In a scratch package under pnpm 10.28.0 on Linux, a mid-chain assignment reached
its command (exit 7 from the command that tested the variable) and a head-of-line assignment did not
reach the second command (exit 0, the third command ran). The lane's report lists this as not
established; it no longer is, on Linux.

**6. The departure is immaterial, and r4's sentence came from my own delta.** r4 done-when 6 says
"both before the report is written", which is the text I supplied in blocker 1 of the r3 delta. A
warm run needs a second push with no edit to `fetch-omr-models.mjs`, and the only file left for the
lane to push was its report, so the sentence could not be met as worded. The lane named the
departure, pushed the report as the second push, and appended the warm result in `4f69c74e`. Both
runs are reported and both match the runs' step records.

**The lane's report, checked against the runs.** Every step outcome and every step time it quotes for
the four runs it names matches the jobs API: the two failing steps, the skipped suite, the skipped
"Build web app", the skipped "Post Cache" steps, and the 6 and 2 second figures. Its "only the four
permitted files" matches `git show --stat`. Its gate 4 figure, `7154 passed | 5 skipped (7159)`, is
its container's; mine is the base figure (section 4).

## 4. The gates and controls I measured

All in my own container on the lane tip `4f69c74e`, Node 22.23.5, pnpm 10.28.0, two cores, after
`pnpm install --frozen-lockfile` (exit 0).

| what | command | result |
|---|---|---|
| gate 3 | `pnpm --filter @ilya/web check` | `svelte-check found 0 errors and 12 warnings in 5 files`, exit 0 |
| gate 4 | `pnpm --filter @ilya/web test` | `Test Files 382 passed (382)`, `Tests 7158 passed \| 1 skipped (7159)`, exit 0 |
| gate 5 | `pnpm --filter @ilya/score-parser test` | `Test Files 45 passed (45)`, `Tests 913 passed \| 5 skipped (918)`, exit 0 |
| ratchets | `node scripts/ratchets.mjs` | `ratchets: OK.`, exit 0 |
| done-when 1 | `grep -n liebharc apps/web/scripts/fetch-omr-models.mjs` | nothing, exit 1 |
| done-when 2 | script copied to `<scratch>/scripts/`, run with no variable | five "downloading" lines, exit 0, 5.7 seconds; sizes 28,667,207; 26,466,256; 57,311,361; 52,861,122; 47,309,835, each equal to the `MODELS` table |
| done-when 3 | fresh scratch, decoder name misspelled, strict | exit 1; five "downloading" lines; `HTTP 404` against that one file; `1 of 5 model files are missing`. Same scratch with no variable: exit 0, one "downloading" line, `1 of 5` |
| done-when 5 | `pnpm --filter @ilya/web build` on the tip, models folder absent at the start | exit 0; five "downloading" lines, no WARNING; `built in 17.52s` and `built in 28.13s`; the five SHA-256 folders `18801c1e...`, `50823c06...`, `60f49549...`, `6ed36640...`, `92bd1833...` beside `metre/` and `underlay/`; `git status` clean afterward |
| `live.test.ts` | `vitest run src/lib/voice/engine/live.test.ts` | Node 20.20.2: 16 failed (16). Node 22.23.5: 16 passed (16) |

**Not run:** the four gates defined in `~/Downloads/ilya-ship.sh`, which I did not read; and
done-when 4's negative control on the build, which needs an edited copy of the tree. Its two halves
are covered separately above: the strict exit by done-when 3, and the assignment reaching command
four by finding 5.

## What I could not establish

- **The text of any CI log.** The jobs API gave me each step's outcome and times without credentials;
  the log endpoint answered 403, and my container's `gh` is refused for this repository. So these rest
  on the lane's word and the desk's: the `ubuntu26.04-x64` message, the 16 failures' text on the
  runner, the `Cache not found` lines, and the five "downloading" lines in step 5. Step outcomes agree
  with all four. An authenticated `gh run view --log` for runs `47172289303`, `47173618796`, and
  `47174639701` answers it. I did not ask for write credentials to get there.
- **Whether the end-to-end job's failure is the Ubuntu 26.04 message.** Established: "Install
  Chromium for Playwright" fails within one second on `e90b36f0`, `25a909ce`, `4f69c74e`, `74ccc081`,
  and `26e1d367`, and "Run the desktop suite" is skipped on each. The message itself: see above.
- **Whether the end-to-end suite survives the thirty seconds with the models local**, whether the
  strict build passes in CI, and whether the cache saves and restores under this key. A green job in
  each answers them (finding 2).
- **Whether Vercel reaches Dann's release, as distinct from homr's.** The first `Shane` deployment
  after the merge answers it (finding 4).
- **Whether the Deployment Storage meter moves with the three restored files.** A reading of the
  Usage page after the first strict build answers it.
- **How far back the build job has been red.** Runs between 2026-11-16 and `26e1d367` answer it.
- **What the skip costs on a runner.** 0.34 seconds in my container; a warm run on a green branch
  answers it.
- **The four gates in `ilya-ship.sh`.**
- **Whether any earlier desk ruling bears on Node's version in CI** beyond the line the pin brief
  cites (`brief-code-n197-black-october-hygiene_r1_2026-10-25.md:22`), which I did not open.

## Terms

"Wrong-reason pass", "cold run", and "warm run" are carried from my r3 delta. No new term is coined
here.
