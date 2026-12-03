# Report: the score reader's models repointed to Dann's release

Lane: `cloud-lane-101`, cut at `74ccc081` (identical to `Shane`). Brief:
`docs/sessions/brief-code-omr-models-repoint_r4_2026-12-03.md`, md5 `3dd2da5d5ed14851318c5ddf659946e5`,
236 lines, read in full before any edit. Work commit: `e90b36f0`. No pull request was opened, and
nothing went to `Shane` or `main`.

## Summary

Steps 1 to 5 are in. Done-whens 1, 2, 3, 4, 5, and 7 are met. **Done-when 6 is NOT met, and the
reason is not this lane's change**: both CI jobs fail at a step before the ones the item names, and
they failed at the same steps on the two earlier commits. The cache cannot warm while that holds.

## Reach, reported before the work

This container reaches all five assets. A one-byte GET with a range header returned 206 for each of
the five, through `release-assets.githubusercontent.com`. A HEAD request returns 401 at that host,
because the signed URL is for GET, so HEAD is not a valid probe of these assets.

## Baseline, taken on the clean tree before any edit

| gate | command | brief | measured |
|---|---|---|---|
| 3 | `pnpm --filter @ilya/web check` | `found 0 errors and 12 warnings in 5 files` | same |
| 4 | `pnpm --filter @ilya/web test` | `7158 passed \| 1 skipped (7159)` | `7154 passed \| 5 skipped (7159)` |
| 5 | `pnpm --filter @ilya/score-parser test` | `913 passed \| 5 skipped (918)` | same |
| ratchets | `node scripts/ratchets.mjs` | exit 0 | exit 0 |

Gate 4: the totals agree. The four extra skips are the `burg` tests that need Python with numpy or
scipy, which this container lacks. That cause is recorded in an earlier report
(`report-code-arrival-seam-round-3_r1_2026-11-24.md:93`); I did not re-establish it here.

I ran only gates 3, 4, 5, and ratchets. The brief says "all eight gates" and I did not find a
definition of the other gates in the tree I read. **The other gates are NOT ESTABLISHED.**

## What changed

Only the four permitted files.

1. `apps/web/scripts/fetch-omr-models.mjs`, `RELEASE` now
   `https://github.com/DannMitton/Ilya/releases/download/omr-models-465`.
2. `apps/web/package.json`, `build` carries `OMR_MODELS_STRICT=1` directly before
   `node scripts/fetch-omr-models.mjs`, the fourth of eight commands. `dev` is unchanged.
3. `apps/web/scripts/fetch-omr-models.mjs`, the header comment is one line: "Each file is a release
   asset on Dann's mirror of homr's file, a zip holding the one `.onnx` file." It has no `*/`.
4. `.github/workflows/ci.yml`, a cache step in both jobs (`actions/cache@v4`, path
   `apps/web/static/omr/models`, key `omr-models-${{ runner.os }}-${{ hashFiles('apps/web/scripts/fetch-omr-models.mjs') }}`),
   placed directly after "Install dependencies". A comment names the `metre/` and `underlay/`
   hazard as the brief asks.
5. `.github/workflows/ci.yml`, an explicit strict fetch step in the end-to-end job
   (`OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs`, `working-directory: apps/web`),
   after the cache and before the Playwright steps. `webServer.timeout` is untouched.

The YAML parses (`yaml.safe_load`).

## Done-whens

1. **Met.** `grep -n liebharc apps/web/scripts/fetch-omr-models.mjs` returns nothing (exit 1).
2. **Met.** Script copied to `<scratch>/scripts/`. Five "downloading" lines, exit 0, 6.9 seconds.
   Sizes written, each equal to the `MODELS` table: 28,667,207; 26,466,256; 57,311,361; 52,861,122;
   47,309,835. The script's own SHA-256 check passed for each, or it would have warned.
3. **Met.** Fresh scratch, decoder name misspelled with a trailing `X`, strict. Exit 1. The warning
   reads `HTTP 404 from .../decoder_...eadd6X.zip` against that one file. The summary reads
   `1 of 5 model files are missing`. The same log holds five "downloading" lines, so the positive
   half ran.
4. **Met.** Scratch clone carrying my two edited files, with the decoder name misspelled and no
   models folder. `pnpm --filter @ilya/web build`, both streams in one log: exit 1. Success lines
   `copy-pdfjs-wasm: 13 files` and `copy-heif-wasm: 2 files` appear. The fetch summary
   (`1 of 5 model files are missing`) is the last script line before pnpm's
   `ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL`. No `vite` banner: the only two `vite` matches are the script
   text inside pnpm's echo and error lines. No `apps/web/build/` folder. No `OMR_MODELS_STRICT` in
   the environment. Then, in the same clone, `node scripts/fetch-omr-models.mjs` with no variable
   printed the same summary and exited 0. `package.json` was not edited between the two runs.
5. **Met.** In the same clone with the real name restored, the strict build exited 0 (two
   `built in` lines, 15.91 s and 24.88 s) and `apps/web/static/omr/models/` held the five hash
   folders, beside `metre/` and `underlay/`:
   `18801c1e3657bdea1b031db90b10d66e15accfc1d607780f09a9e059133e886a`,
   `50823c061533328f5e64df016d3ed16eb9071a9f5c5ee8621646cf9ac9c8a992`,
   `60f495496cb41473c0521d0811d8f44b9d5cff892d287974a8aebb3eaee2fa83`,
   `6ed36640db4ef5d223098b6d5efe4eda97c66b24a2c72faab8a018c749003a8d`,
   `92bd18338dc8da3c9b00185008ab14719ff9f912efe785ca42d7b623e06e0c6b`.
6. **NOT met. See the next section.**
7. **Met for the gates I ran**, after the edits and with nothing editing during the runs: gate 3
   `found 0 errors and 12 warnings in 5 files`; gate 4 `7154 passed | 5 skipped (7159)` (identical
   to my baseline); gate 5 `913 passed | 5 skipped (918)`; ratchets exit 0. No test was added or
   removed. Gates other than these four: NOT ESTABLISHED.

## Done-when 6, the CI runs

I can read the runs with `gh api`, so no hand-off to the desk is needed for reading.

**Cold run**: run `47172289303`, commit `e90b36f0`. Both jobs are red.

End-to-end job, job id `144488621507`:

- Cache step "Cache the score reader's models": `Cache not found` (no hit), as expected.
- "Fetch the score reader's models": **five "downloading" lines and no WARNING line.** It started
  18:19:04 and finished 18:19:10, so **6 seconds** for all five files.
- "Install Chromium for Playwright" **failed in 1 second**: `Playwright does not support chromium on
  ubuntu26.04-x64` (Playwright 1.58.2). "Run the desktop suite" was **skipped**. The item's
  condition, that the suite runs tests, was not reached.

Build job, job id `144488621954`:

- Cache step: `Cache not found`.
- "Run all tests" **failed**. In `apps/web`, 1 file failed and 381 passed (382), all 16 failures in
  `src/lib/voice/engine/live.test.ts`, first at line 80 with
  `TypeError: Object.defineProperty called on non-object`. "Build web app" was **skipped**, so
  strict mode was not exercised in CI.

**Both failures are earlier than this lane's change.** The runs on `74ccc081` (`47168749800`) and
`26e1d367` (`47140808564`) failed at the same two steps, "Run all tests" and "Install Chromium for
Playwright". `runs-on` is `ubuntu-latest` in both jobs (`ci.yml:16`, `:114`). The Playwright message
names `ubuntu26.04`, so the runner image has moved. I did not establish whether that move also
explains `live.test.ts`; it is NOT ESTABLISHED. I did not touch either, because both sit outside
the four files.

**One consequence for the lane, measured and not inferred from the docs:** the "Post Cache the
score reader's models" step was skipped in both jobs, which fits a cache that saves only after a
successful job (brief: unmeasured, from general knowledge). So no cache entry was written, and
**the cache cannot be warm until these two earlier failures are repaired.**

**Warm run.** A warm run needs a later push with no edit to `fetch-omr-models.mjs`, and the only
file I may commit is this report. So this report's own commit is that push, and the warm-run result
is appended in a follow-up commit. This departs from the brief's "both before the report is
written". Because no cache was saved, I expect a miss, which would mean the warm run shows
"downloading" lines again.

**Warm run**: run `47173618796`, commit `25a909ce` (this report's first commit; no edit to
`fetch-omr-models.mjs`). Both jobs are red at the same two steps. **It is a miss, not a hit.**

- End-to-end job, id `144493387231`: the models cache step reports
  `Cache not found for input keys: omr-models-Linux-e61fabfe...` (the same key as the cold run).
  Step 5 printed **five "downloading" lines** and no WARNING, 18:26:01 to 18:26:03, **2 seconds**
  (the cold run took 6). "Install Chromium for Playwright" failed on `ubuntu26.04-x64` again, and
  "Run the desktop suite" was skipped.
- Build job, id `144493387828`: cache step success, "Run all tests" failed, "Build web app" skipped.
  I did not read its cache line.
- The "Post Cache" steps were skipped in both jobs again.

So the warm-run condition of done-when 6 (a hit, and no "downloading" line) is **NOT met**, for the
reason given above: no entry has ever been saved. Two cold runs back to back is what this measures.
The 6-second and 2-second figures are one sample each and are not a comparison of anything.

## For Dann

1. **The end-to-end job cannot test step 5's purpose until Playwright installs.** Playwright 1.58.2
   refuses `ubuntu26.04`. Pinning `runs-on` to `ubuntu-24.04` in that job is the smallest change I
   can see, but that is JUDGEMENT and outside this lane. Not done.
2. **`live.test.ts` fails on the runner** (16 tests) and blocks "Build web app", so strict mode has
   not run in CI. Cause NOT ESTABLISHED.
3. **Step 5's value, as measured:** the five files took 6 seconds on the runner, outside the web
   server's 30 seconds. Whether the same five would have fit inside the 30 seconds is NOT
   ESTABLISHED, because I did not run them there.

## NOT ESTABLISHED

- Whether the end-to-end suite passes on `Shane` today: it did not start.
- Whether strict mode behaves in CI: "Build web app" was skipped.
- Whether `actions/cache@v4` saves and restores for this key: nothing saved.
- Whether pnpm 10 passes the `build` line to `sh` as `npm run` does. The scratch build under pnpm
  v10.28.0 exited 1 at command four with the misspelled asset, and 0 with the real one, which is
  consistent with the assignment reaching the fetch, but I did not test a head-of-line form.
- The gates other than 3, 4, 5, and ratchets.
