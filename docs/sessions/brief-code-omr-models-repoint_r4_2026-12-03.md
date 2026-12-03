# Brief: the score reader's models come from Dann's own release, and a missing one fails the build

r4, written by the desk 2026-12-03 12:5x. **r1 (md5 `817baebf`), r2 (md5 `3eb2ea69`), and r3
(md5 `5ce4de21`) are superseded.** Reviews answered: Fable on r1
(`review-fable-brief-omr-models-repoint_r1_2026-12-03.md`, four blocking), Fable's delta on r2
(`review-fable-brief-omr-models-repoint-r2_r1_2026-12-03.md`, md5 `625ab9e2`, two new blocking), and
Fable's delta on r3's CI half (`review-fable-repoint-r3-ci-delta_r1_2026-12-03.md`, md5 `b00b5a14`,
SEND WITH AMENDMENTS, two blocking, twelve amendments). **All fourteen are applied here.**

**THE BRANCH NEEDS RE-CUTTING.** `cloud-lane-101` sits at `26e1d367`, and brief r3 entered the tree
at `083ca473` (N.262), so the branch does not contain its own brief. It is re-cut from the tip after
this revision is committed.

## What this is for

A singer uploads a scanned score and Ilya cannot read it, because the reader's model files are not in
the build. **It is the whole of the fixed need, a scan in and a melody out** (`CONTRACT.md` §1 item
13). Worse, Ilya tells her the fault is her score, which Dann ruled for repair on 2026-11-29 07:31.

## What is true today, measured by the desk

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

**THE FIVE ZIPS TOTAL 212,617,201 BYTES, measured by the desk 2026-12-03 12:3x** as the
`content-length` each asset answers with, unauthenticated: 28,667,479; 26,466,558; 57,311,623;
52,861,414; 47,310,127. **The `MODELS` table's own figures are the UNZIPPED sizes** and sum to
212,615,781; the two totals agree to within 1,420 bytes because the entries are stored rather than
deflated. Earlier revisions quoted the unzipped total as the download size; it happens to be right,
and now it is measured rather than assumed.

**`Shane` is 1,270 commits ahead of `main`**, measured 2026-12-03 10:5x. **The figure moves with
every ship and is quoted fresh or not at all.**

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
NOT ESTABLISHED, carried from Fable's r2 delta: that pnpm 10 hands the script line to `sh` as
`npm run` did is an inference, not a measurement.

**Step 3. The comment step 1 makes false.** `fetch-omr-models.mjs:22` reads "Each file is homr's own
release asset, a zip holding the one `.onnx` file." Rewrite that one line to say the asset is Dann's
mirror of homr's file. **Keep it on one line and do not write `*/` inside it.** Nothing parses or
tests it: the ratchets walk `apps/web/src` and `packages/*/src` only (`scripts/ratchets.mjs:35`), no
test names the script, and there is no linter configuration.

## The repair: three CI steps, and they are why this is not a three-line lane

**THE SIZE OF THE PROBLEM, STATED AT ITS MEASUREMENT AND NOT PAST IT.** The end-to-end suite is a
SEPARATE job with its own checkout and install and no build step (`.github/workflows/ci.yml:98-141`;
a grep for `needs:` in that file returns nothing). It starts Playwright's web server, whose command is
`pnpm dev` (`apps/web/playwright.config.ts:59`), and `dev` runs the same fetch
(`apps/web/package.json:9`). **`webServer.timeout` is 30 seconds (`:62`) and `reuseExistingServer` is
false in CI (`:61`), and no cache holds the models**: the three caches in the file are pnpm's store in
each job (`ci.yml:30`, `:117`) and Playwright's browsers (`:122-126`). **So r2 would have put a
212.6 MB download inside the web server's thirty seconds on every run, and whether it fits there is
NOT MEASURED.** Two facts bear on it and neither settles it. **That download already sat in that
window:** the fetch entered `dev` at `0976735d` (2026-10-05) and the end-to-end job entered CI at
`d37c6da5` (2026-09-26), so every push from 2026-10-05 until homr's three files went missing ran all
five inside the same thirty seconds, and those runs' results are not in the tree. **And today's runs
still download the two `segnet_308` files** in that window, 85,978,568 bytes by the `MODELS` table
(`:43`, `:45`). **Step 5 is right either way**, because it removes the dependency on the runner's
speed rather than betting on it. The lane's size does not change; only this paragraph does.

**Step 4. Cache the models in BOTH jobs**, with `actions/cache@v4`, path
`apps/web/static/omr/models`, key
`omr-models-${{ runner.os }}-${{ hashFiles('apps/web/scripts/fetch-omr-models.mjs') }}`, in the shape
of the existing key at `ci.yml:126`. **Position: after "Install dependencies" in each job
(`ci.yml:32-33`, `:119-120`)**, so the checkout has happened and the hashed file exists, and **before
"Build web app" (`:95`) in the build job and before step 5 in the end-to-end job.** The key moves on
any edit to that file, which includes every change to the model set or the release; an unrelated edit
to it costs one cold run and nothing else.

**The cache path holds more than homr's five, and that is named rather than hidden.**
`apps/web/static/omr/models` also receives `metre/` (`copy-metre-model.mjs:21`) and `underlay/`
(`copy-underlay-model.mjs:38`), written by commands 5 and 6 before either job ends. They are
overwritten by name on every run (`copyFileSync`, `copy-metre-model.mjs:27`,
`copy-underlay-model.mjs:58`), so a restored copy is harmless while the names hold. **Both carry a
revision in their file names** (`metre-a-r6.onnx`, `rus_prereform_r2_29000.traineddata`) **and the key
hashes neither script, so after a revision the old file returns from the cache and sits beside the new
one in CI's build output.** Nothing deploys from CI's build, so the cost is a CI build that differs
from a clean one. **DESK DEFAULT, Dann's to overrule: name the hazard and keep the one path**, rather
than narrowing the path to five hash folders.

**Step 5. Fetch the models EXPLICITLY in the end-to-end job, before the Playwright step**, as
`OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs` with `working-directory: apps/web`. **This is
the step that removes the failure**: the download then happens outside the web server's thirty
seconds, and when `pnpm dev` starts, the files are present and the fetch skips them at `:129-131`.

**DESK DEFAULT, REVERSED FROM r3 ON FABLE'S REASONS: the step IS strict.** A lenient miss puts the
download back where step 5 took it from, because the missed file is absent, so `pnpm dev` requests it
again (`:129` fails, `:133-135`) inside the thirty seconds, and a slow second request turns the job
red as a web server timeout with its cause one step up. **The suite does not need the models at all**:
no file under `apps/web/e2e/` or `apps/web/e2e-phone/` reads a scan, and the only `omr` paths there
are `.musicxml` fixtures, so the models matter to this job for the thirty seconds alone. Strict costs
a red run only on a cold cache, and that red run names its cause in a step of its own. Dann's to
overrule.

**Do not raise `webServer.timeout`.** It would hide the problem rather than move the download out of
the window, and a thirty-second server start is the right expectation once the files are local.

## Done when

1. `grep -n liebharc apps/web/scripts/fetch-omr-models.mjs` returns nothing.
2. **The positive control, and the SCRIPT PATH MATTERS.** `fetch-omr-models.mjs:40` forms the
   destination from the script's own location, so **the copy must sit at
   `<scratch>/scripts/fetch-omr-models.mjs`**, which writes to `<scratch>/static/omr/models/`. **A copy
   placed beside the original resolves to the real destination, where all five files are present on
   Dann's disk, skips them at `:129-131`, and exits 0 having requested nothing.** Report **five
   "downloading" lines** (`:133`) and the five sizes written, each matching the `MODELS` table.
3. **The negative control on the script, with its positive half.** In that same scratch layout,
   misspell one asset name in `MODELS`, run `OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs`,
   and report a non-zero exit, the words `HTTP 404` against that one file (`:117`), and `1 of 5` in
   the summary (`:150`). **Run it in a FRESH scratch, not the one done-when 2 filled**, or the skip at
   `:129-131` makes the positive half a no-op. **The 404 itself is measured and is not the lane's to
   establish**: the desk requested a misspelled asset on `omr-models-465` on 2026-12-03 12:3x and got
   404, by `curl` and by `fetch(url, { redirect: 'follow' })` in node, which is the call `:116` makes
   and `:117` tests.
4. **The negative control on the BUILD, and it names its evidence from ONE captured log, captured
   with BOTH STREAMS.** With a misspelled asset name in a scratch clone whose models folder is empty,
   run `pnpm --filter @ilya/web build` and report, from that single log: the success lines of commands
   1 and 3 (`copy-pdfjs-wasm.mjs:86`, `copy-heif-wasm.mjs:61`), **the fetch summary (`:150`) as the
   last script line before pnpm's failure**, no `vite` banner, no `apps/web/build/` folder, and the
   exit code. **Both streams, because the success lines are `console.log` and the summary is
   `console.warn` (`fetch-omr-models.mjs:149-150`)**, so a log of standard output alone holds no
   summary and this item fails for the wrong reason. `copy-ort-wasm.mjs` prints no success line, which
   is why only commands 1 and 3 are named. **Then, in the same clone,
   `node scripts/fetch-omr-models.mjs` run directly from `apps/web` with no variable, printing the
   same summary and exiting 0.** That pairs the non-zero exit with the variable, and the variable with
   `package.json:10`. **Do not edit `package.json` back to run a second lenient build**: after step 2
   the variable lives inside the `build` line, so a build "with no variable set" would measure r2's
   tree and not the deliverable.
5. **Five models present as an OUTCOME, checked by the five hash folders and not by a non-empty
   parent.** `metre/` and `underlay/` land in the same folder (`copy-metre-model.mjs:21`,
   `copy-underlay-model.mjs:38`), so a non-empty `models/` proves nothing. Name the five SHA-256
   folder names found.
6. **CI, proved from two runs' own logs on the lane's branch, both before the report is written.**
   **The cold run** (the first push carrying steps 1 to 5): in the end-to-end job, the model cache
   step reports no hit; step 5's log shows five "downloading" lines (`:133`) and no WARNING line
   (`:142`); "Run the desktop suite" (`ci.yml:132`) runs tests rather than stopping on the web server;
   and step 5's elapsed time. In the build job, "Build web app" (`ci.yml:95`) passes. **The warm run**
   (a later push to the same branch, after the cold run has finished, with no edit to
   `fetch-omr-models.mjs`): the model cache step reports a hit; step 5 prints no "downloading" line;
   and step 5's elapsed time. **If the lane's session cannot read the runs, it says so in one line and
   gives the two commit hashes; the desk reads them.**
   **Why the item is worded this way.** Reaching the Playwright step is a wrong-reason pass: the job
   reaches "Run the desktop suite" (`ci.yml:132`) whenever the six steps above it pass, and none of
   them touches the models, while the failure happens inside that step. Three steps in that job carry
   "Playwright" in their names (`:122`, `:128`, and the suite at `:132`, whose name does not), so the
   item names the step itself. The warm run must be a second push because the key changes with steps 1
   and 3, making the first run cold by construction, and `ci.yml:9-11` cancels a run in progress when
   a newer push arrives.
7. All eight gates at their base figures: gate 3 `found 0 errors and 12 warnings in 5 files`, gate 4
   `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped (918)`, ratchets exit 0. **The
   build is not one of the eight gates**, so strict mode does not touch them, and no test is added or
   removed.

## What the lane must report at once, not at the end

**WHETHER ITS OWN MACHINE CAN REACH THE RELEASE ASSETS.** `ENVIRONMENT.md:4825` records a 403 for a
GitHub archive zip fetched by `curl` in a cloud workspace. **A release asset redirects to
`release-assets.githubusercontent.com`, measured by the desk from the bridge 2026-12-03 12:3x**, so it
is that host and not `github.com` that a container must reach. The desk verified the five from its own
bridge, not from a lane's container. **If the lane cannot fetch them it stops and says so in one
line**; done-whens 2 to 5 then move to Dann's Mac, where the fetch is already proved. **Done-when 6 is
not among them**: it runs on GitHub's runner, whose reach is a separate question that the cold run is
the first measurement of.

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

- **Whether five downloads fit inside thirty seconds on a GitHub runner.** The end-to-end job's result
  on any `Shane` push between 2026-10-05 and the day homr's three files went missing would answer it
  from history; the cold run of done-when 6 answers it going forward.
- **Whether the end-to-end job is green on `Shane` today.** Not in the tree.
- **Whether Vercel's build environment reaches the release assets.** The first deployment after this
  merges is the measurement; Vercel's project settings were not read.
- **How `actions/cache@v4` behaves.** Nothing in the tree shows it. Unmeasured, from general knowledge
  only: it restores on an exact key match when no fallback keys are given; it saves at the end of a job
  that succeeded and not otherwise, so a red suite saves nothing; two jobs saving one key do not fail
  each other; and a cache written on one branch is not readable from a sibling branch, so each new lane
  branch starts cold. **The cold and warm runs of done-when 6 measure the first three.** Whether path
  exclusions would narrow the path cleanly is not established either, which is why step 4 names the
  hazard instead.
- **Whether the cache of step 4 is restorable across the two jobs on the same run**, since they are
  parallel and either may populate it first. **Step 5 is what makes the lane correct either way**, and
  the cache is an economy rather than a dependency.
- **What the skip at `:129-131` costs on a runner.** It reads and hashes every byte of all five files,
  212.6 MB. The warm run of done-when 6 is that measurement; no figure is quoted before it.
- **Whether the lane's session can push and can read a run's log.** The tree records refusals for
  unattached sessions (`ENVIRONMENT.md:150`, `:5044`, `:5683`, `:6359`) and nothing for this lane.
- **Whether homr will restore its three files.** Not watched; the repair does not depend on it.

## Report

Write to `docs/sessions/report-code-omr-models-repoint_r1_2026-12-03.md` and commit it with the work.
