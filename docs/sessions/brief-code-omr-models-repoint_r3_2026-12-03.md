# Brief: the score reader's models come from Dann's own release, and a missing one fails the build

r3, written by the desk 2026-12-03 10:5x. **r1 (md5 `817baebf`) and r2 (md5 `3eb2ea69`) are
superseded.** Reviews answered: Fable on r1 (`review-fable-brief-omr-models-repoint_r1_2026-12-03.md`,
four blocking) and Fable's delta on r2
(`review-fable-brief-omr-models-repoint-r2_r1_2026-12-03.md`, md5 `625ab9e2`, two new blocking, one
of r1's left partly closed). **Needs a branch from Dann;** `cloud-lane-101` exists at `26e1d367`.

**THE FINDING THAT CHANGES THIS LANE'S SIZE, AND THE DESK FOUND IT AFTER r2.** **r2 would have broken
CI on every run.** The end-to-end suite is a SEPARATE job with its own checkout and install and no
build step (`.github/workflows/ci.yml:102-134`), it has no `needs:` on the build job, and it starts
Playwright's web server, whose command is `pnpm dev` (`apps/web/playwright.config.ts:59`), and `dev`
runs the same fetch (`apps/web/package.json:9`). **`webServer.timeout` is 30 seconds (`:62`) and
`reuseExistingServer` is false in CI (`:61`), and nothing caches the models: the only cache is
Playwright's browsers (`ci.yml:122-126`).** So that job would have to download, unzip and SHA-256
212.6 MB inside thirty seconds, and it would fail every run. **Today it does not, only because the
fetch 404s on three files and exits clean.** **So this lane is three lines of source plus four CI
steps, and saying "three lines" would be the same kind of false green this brief exists to remove.**

## What this is for

A singer uploads a scanned score and Ilya cannot read it, because the reader's model files are not in
the build. **It is the whole of the fixed need, a scan in and a melody out** (`CONTRACT.md` §1 item
13). Worse, Ilya tells her the fault is her score, which Dann ruled for repair on 2026-11-29 07:31.

## What is true today, measured by the desk at `26e1d367`

**Three of five models are gone from where the build fetches them**, measured three times on
2026-12-03: 03:0x, 15:18 UTC, and again after Dann's release. Both `segnet_308` zips answer 206; all
three `465` zips answer 404. The asset names are at `fetch-omr-models.mjs:43-47`, the URL is formed at
`:115` from `RELEASE` at `:39`.

**The build does not fail when the fetch fails:** failures counted at `:141`, warned per file at
`:142`, summarized at `:148-152`, and the process exits non-zero only when `OMR_MODELS_STRICT` is set
(`:50`, `:153`).

**DANN HAS DONE THE PART THAT WAS HIS.** `omr-models-465` on `DannMitton/Ilya`, tagged at
`26e1d367752e4f46ce0b723cfcd231099444185b`. **Verified by the desk unauthenticated:** all five answer
at the URLs `:115` builds, and one was downloaded whole, unzipped to a single entry, 47,309,835 bytes,
SHA-256 matching the `MODELS` table. **Fable confirmed the existing code accepts them unchanged**:
`unzipOne` (`:58-112`, called at `:119`) handles stored entries, unknown extra fields, zip64, name
prefixes and directory entries, and `RELEASE` is read in one place.

**`Shane` is 1,270 commits ahead of `main`**, measured now against both `main` and `origin/main`.
**r1 and r2 both carried 1,263, which was right at 03:0x and went stale when Dann shipped seven
commits**, and r2 said in its own words that the figure moves and must be quoted fresh. **It then
quoted the stale one.** (Fable's delta caught it.)

## The repair: three lines of source

**Step 1. Repoint the release URL.** `apps/web/scripts/fetch-omr-models.mjs:39`, from the
`liebharc/homr` path to
`https://github.com/DannMitton/Ilya/releases/download/omr-models-465`.

**Step 2. Make the release build strict, with the assignment where it reaches the fetch.** The
`build` script at `apps/web/package.json:10` must read exactly this, and the `dev` line at `:9` does
not change:

```
"build": "node scripts/copy-pdfjs-wasm.mjs && node scripts/copy-ort-wasm.mjs && node scripts/copy-heif-wasm.mjs && OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs && node scripts/copy-metre-model.mjs && node scripts/copy-underlay-model.mjs && vite build && node scripts/stamp-sw.mjs",
```

**A leading assignment reaches only the command it precedes and the fetch is the fourth of eight.**
Fable measured both forms through `npm run`: the mid-chain form exited 1 at command four, the head
form exited 0. **Do not put it at the head and do not invert the default inside the script.**

**Step 3. The comment step 1 makes false.** `fetch-omr-models.mjs:22` reads "Each file is homr's own
release asset, a zip holding the one `.onnx` file." Rewrite that one line to say the asset is Dann's
mirror of homr's file. **Keep it on one line and do not write `*/` inside it.** Nothing parses or
tests it: the ratchets walk `apps/web/src` and `packages/*/src` only (`scripts/ratchets.mjs:35`), no
test names the script, and there is no linter configuration.

## The repair: four CI steps, and they are why this is not a three-line lane

**Step 4. Cache the models in BOTH jobs**, with `actions/cache@v4`, path
`apps/web/static/omr/models`, keyed on `hashFiles('apps/web/scripts/fetch-omr-models.mjs')` so the key
moves when the model set or the release does. One step in the build job and one in the end-to-end job.

**Step 5. Fetch the models EXPLICITLY in the end-to-end job, before the Playwright step**, as
`node scripts/fetch-omr-models.mjs` with `working-directory: apps/web`. **This is the step that
removes the failure**: the download then happens outside the web server's thirty seconds, and when
`pnpm dev` starts, the files are present and the fetch skips them at `:129-131` in under a second.
**DESK DEFAULT, Dann's to overrule: that step is NOT strict.** The build job is what produces the
shipped artifact and must be strict; the end-to-end job is kinder lenient, so one GitHub hiccup does
not turn the suite red for a reason unrelated to the code.

**Do not raise `webServer.timeout`.** It would hide the problem rather than move the download out of
the window, and a thirty-second server start is the right expectation once the files are local.

## Done when

1. `grep -n liebharc apps/web/scripts/fetch-omr-models.mjs` returns nothing.
2. **The positive control, and the SCRIPT PATH MATTERS.** `fetch-omr-models.mjs:40` forms the
   destination from the script's own location, so **the copy must sit at
   `<scratch>/scripts/fetch-omr-models.mjs`**, which writes to `<scratch>/static/omr/models/`. **A copy
   placed beside the original resolves to the real destination, where all five files are present on
   Dann's disk, skips them at `:129-131`, and exits 0 having requested nothing.** Report **five
   "downloading" lines** (`:133`) and the five sizes written, each matching the `MODELS` table. (Fable
   delta blocker NB2; r2's "empty scratch folder" could not have worked.)
3. **The negative control on the script, with its positive half.** In that same scratch layout,
   misspell one asset name in `MODELS`, run `OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs`,
   and report a non-zero exit, the words `HTTP 404` against that one file (`:117`), and `1 of 5` in
   the summary (`:150`). **Run it in a FRESH scratch, not the one done-when 2 filled**, or the skip at
   `:129-131` makes the positive half a no-op.
4. **The negative control on the BUILD, and it names its evidence from ONE captured log.** With a
   misspelled asset name in a scratch clone whose models folder is empty, run
   `pnpm --filter @ilya/web build` and report, from that single log: the success lines of commands 1
   and 3 (`copy-pdfjs-wasm.mjs:86`, `copy-heif-wasm.mjs:61`), **the fetch summary (`:150`) as the last
   script line before pnpm's failure**, no `vite` banner, no `apps/web/build/` folder, and the exit
   code. **Then the same clone with no variable set, printing the same summary and exiting 0.**
   **Without the named evidence this item passes when any of commands 1 to 3 fails**, for example in a
   clone with no `pnpm install` (`copy-pdfjs-wasm.mjs:34`). (Fable delta blocker NB1.)
5. **Five models present as an OUTCOME, checked by the five hash folders and not by a non-empty
   parent.** `metre/` and `underlay/` land in the same folder (`copy-metre-model.mjs:21`,
   `copy-underlay-model.mjs:38`), so a non-empty `models/` proves nothing. Name the five SHA-256
   folder names found.
6. **CI, proved rather than assumed.** On the lane's own branch, report that the end-to-end job
   reaches the Playwright step, and give the elapsed time of step 5's explicit fetch on a cold cache
   and on a warm one.
7. All eight gates at their base figures: gate 3 `found 0 errors and 12 warnings in 5 files`, gate 4
   `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped (918)`, ratchets exit 0. **The
   build is not one of the eight gates**, so strict mode does not touch them, and no test is added or
   removed.

## What the lane must report at once, not at the end

**WHETHER ITS OWN MACHINE CAN REACH THE RELEASE ASSETS.** `ENVIRONMENT.md:4825` records a 403 for a
GitHub archive zip fetched by `curl` in a cloud workspace, and a release asset redirects to a host
other than `github.com` (**the host name itself is NOT ESTABLISHED**). The desk verified the five from
its own bridge, not from a lane's container. **If the lane cannot fetch them it stops and says so in
one line**; done-whens 2 to 6 then move to Dann's Mac, where the fetch is already proved.

## Out of scope, by name

**Moving the production alias**, plan item C2. `main` is deploy-enabled (`vercel.json:46`) and its own
build script has no model fetch at all.

**`upload.err.parseFailed`** at `apps/web/src/lib/i18n.ts:1205`. Its own row: English draft the
desk's, French Dann's.

**`.gitignore:41` and `NOTICES.md:77-79`**, which repeat the comment step 3 fixes. **`NOTICES.md`
carries Dann's attributions, so its wording is his, and no draft is offered.** The models remain
homr's work either way; only where they are fetched from changes.

**The three leftover checkpoint-396 model files** on Dann's disk, which nothing in `MODELS` reads.

## What is NOT ESTABLISHED

- **Whether Vercel's build environment reaches the release assets.** The first deployment after this
  merges is the measurement; Vercel's project settings were not read.
- **Whether GitHub answers 404 for a misspelled asset on Dann's release**, which done-when 3 assumes.
- **Whether the cache of step 4 is restorable across the two jobs on the same run**, since they are
  parallel and either may populate it first. **Step 5 is what makes the lane correct either way**, and
  the cache is an economy rather than a dependency.
- **Whether homr will restore its three files.** Not watched; the repair does not depend on it.

## Report

Write to `docs/sessions/report-code-omr-models-repoint_r1_2026-12-03.md` and commit it with the work.
