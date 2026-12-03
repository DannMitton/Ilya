SEND WITH AMENDMENTS

# Delta review: brief-code-omr-models-repoint r3, the CI half only

Reviewed by Fable 5.2, 2026-12-03. Brief under review md5 `5ce4de21931f9f86cf46365b00aa6f16`, 159
lines, confirmed. My own brief md5 `df52f716a68b1354b341c270617dcc2e`, 106 lines, confirmed. Tree
`Shane` at `083ca4734b3fa57735f628d1f591efc98eeb9c9d`; `git status` shows one untracked file, my own
brief, so every code line below is the committed line. Read only: nothing was run, installed,
cloned, or fetched, and no request left the machine.

**The CI design is sound: step 5 does move the download out of the web server's window, and the
build job covers itself. Two blockers, both wording in the done-whens, both the wrong-reason pass
this brief exists to remove. Twelve amendments. Steps 1, 2, and 3 are untouched by anything below.**

## The seven questions, answered from the tree

| # | Question | Answer |
|---|---|---|
| 1 | Does step 5 remove the failure? | **Yes, when all five arrive.** The skip (`fetch-omr-models.mjs:129-131`) needs the file present, `have.length === size`, and a matching SHA-256; a file step 5 wrote passed the same SHA check at `:121` before it was written (`:138-139`), so `pnpm dev` skips it. A file step 5 missed is requested again by `pnpm dev` (`:133-135`), inside the thirty seconds. See amendment 7. |
| 2 | Is the cache key sound? | **Sound for correctness, wider than the brief says.** `RELEASE` (`:39`) and `MODELS` (`:42-48`) both live in the hashed file, so the key moves whenever either does. It also moves on every other edit to the file: the comment (step 3), `unzipOne`, the warning text. That costs a cold run and nothing else. See amendments 5 and 6. |
| 3 | Does the build job need step 5? | **No.** Its fetch is command 4 of the `build` script (`apps/web/package.json:10`), run at `ci.yml:95-96` with no time limit over it. |
| 4 | Does anything run before the restore that defeats it? | **Nothing in the tree writes to `apps/web/static/omr/models` before `ci.yml:96` or `ci.yml:134`.** Install runs `prepare`, which is `svelte-kit sync` (`apps/web/package.json:12`); the three test files that name the folder hold it as strings only. The brief gives the cache step no position, though. See amendment 5. |
| 5 | Is the non-strict fetch defensible? | **Defensible, and strict is better.** See amendment 7. |
| 6 | Is done-when 6 measurable as written? | **No.** See blocker 1. |
| 7 | Did r3 close NB1? | **Three of its four points, yes. The fourth lost its command.** See blocker 2. |

## 1. Blockers

**1. Done-when 6 is true before the lane changes anything, and its warm figure cannot be reported
from where the brief asks for it.** r3 `:117-119`; `.github/workflows/ci.yml:132-134`;
`apps/web/playwright.config.ts:58-63`.

- **"Reaches the Playwright step" is a wrong-reason pass.** The job reaches "Run the desktop suite"
  (`ci.yml:132`) whenever the six steps above it pass, and none of them touches the models. The
  failure the finding paragraph describes happens inside that step, when the web server does not
  answer in thirty seconds (`playwright.config.ts:62`). Reaching the step is not surviving it.
- **Three steps in that job carry "Playwright" in their names** (`ci.yml:122`, `:128`, and the
  suite at `:132`, whose name does not). The item needs the step's own name.
- **The warm figure needs a second run, and the brief does not say so.** The key changes with
  steps 1 and 3, so the lane's first run is cold by construction. A warm run is a later push to the
  same branch with no further edit to `fetch-omr-models.mjs`, made after the first run has finished,
  because `ci.yml:9-11` cancels a run in progress when a newer push arrives.
- **The report cannot carry the timing of the run its own commit starts.** r3 `:159` commits the
  report with the work. The two timed runs come before that commit.
- **Reading a run's log from a cloud session is recorded as refused** unless the repository is
  attached to the session: `docs/memory/ENVIRONMENT.md:150`, `:5044`, `:5683`, `:6359`. Whether the
  lane's session has that access is NOT ESTABLISHED. The item needs a fallback line.

**Text to put in place of r3 `:117-119`:**

> 6. **CI, proved from two runs' own logs on the lane's branch, both before the report is written.**
>    **The cold run** (the first push carrying steps 1 to 5): in the end-to-end job, the model cache
>    step reports no hit; step 5's log shows five "downloading" lines (`:133`) and no WARNING line
>    (`:142`); "Run the desktop suite" (`ci.yml:132`) runs tests rather than stopping on the web
>    server; and step 5's elapsed time. In the build job, "Build web app" (`ci.yml:95`) passes.
>    **The warm run** (a later push to the same branch, after the cold run has finished, with no
>    edit to `fetch-omr-models.mjs`): the model cache step reports a hit; step 5 prints no
>    "downloading" line; and step 5's elapsed time. **If the lane's session cannot read the runs,
>    it says so in one line and gives the two commit hashes; the desk reads them.**

**2. Done-when 4's second half has no command, and the only reading left to the lane undoes
step 2.** r3 `:110`: "Then the same clone with no variable set, printing the same summary and
exiting 0." `apps/web/package.json:10` after step 2 (r3 `:60`).

- After step 2 the variable is set inside the `build` line itself, so `pnpm --filter @ilya/web build`
  cannot be run "with no variable set". A lane that reads the sentence as a second build has to
  edit `package.json` back to do it, which measures r2's tree and not the deliverable, and then
  runs a full lenient build that creates the `apps/web/build/` folder the first half proved absent.
- My r2 delta named the command (review `:71-73`): `node scripts/fetch-omr-models.mjs` run directly.
  r3 kept the sentence and dropped the command.

**Text to put in place of that sentence:**

> **Then, in the same clone, `node scripts/fetch-omr-models.mjs` run directly from `apps/web` with
> no variable, printing the same summary and exiting 0.** That pairs the non-zero exit with the
> variable, and the variable with `package.json:10`.

## 2. Amendments

**1. r3 `:9-10` and `:16`, "r2 would have broken CI on every run" and "it would fail every run".
Not measured, and the tree gives a reason to doubt it.** Write: "r2 put a 212.6 MB download inside
the web server's thirty seconds on every run, and whether it fits is not measured."

- The sentence outruns its measurement (`docs/memory/CONTRACT.md:58-62`). No run was timed.
- **The same download already sat in that window.** The fetch entered `dev` at `0976735d`
  (2026-10-05) and the end-to-end job entered CI at `d37c6da5` (2026-09-26). Every push from
  2026-10-05 until homr's three files went missing ran all five downloads inside the same thirty
  seconds. The results of those runs are not in the tree; they would settle the claim either way.
- **"Only because the fetch 404s on three files" is also unmeasured.** Today's runs still download
  the two `segnet_308` files, 85,978,568 bytes by the `MODELS` table (`:43`, `:45`), in that window.
- Step 5 is right either way: it removes the dependency on runner speed. The lane's size does not
  change. Only the sentence does.

**2. r3 `:11`, `ci.yml:102-134`.** The job is `ci.yml:98-141`. See measurement 2.

**3. r3 `:14-15`, "the only cache is Playwright's browsers".** There are three: pnpm's store in each
job (`ci.yml:30`, `:117`) and the browsers (`:122-126`). Write "no cache holds the models".

**4. r3 `:17-18` and `:73`, "four CI steps".** Steps 4 and 5 add three: a cache step in each job and
one fetch step. A lane told four will look for a fourth. Write three, or name the fourth.

**5. r3 `:75-77`, step 4: give the position and the whole key.**

- **Position.** After "Install dependencies" in each job (`ci.yml:32-33`, `:119-120`), so the
  checkout has happened and the hashed file exists; before "Build web app" (`:95`) in the build job
  and before step 5 in the end-to-end job.
- **Key.** `omr-models-${{ runner.os }}-${{ hashFiles('apps/web/scripts/fetch-omr-models.mjs') }}`,
  in the shape of the existing key at `ci.yml:126`. A bare hash is legal and unreadable in a list.
- **The reason given is narrower than the truth.** Replace "so the key moves when the model set or
  the release does" with "so the key moves on any edit to that file, which includes every change to
  the model set or the release".

**6. r3 `:76`, the cache path holds more than homr's five.** `apps/web/static/omr/models` also
receives `metre/` (`copy-metre-model.mjs:21`) and `underlay/` (`copy-underlay-model.mjs:38`), which
commands 5 and 6 write before either job ends. They are overwritten by name on every run
(`copyFileSync`, `copy-metre-model.mjs:27`, `copy-underlay-model.mjs:58`), so a restored copy is
harmless while the names hold. Both carry a revision in their file names (`metre-a-r6.onnx`,
`rus_prereform_r2_29000.traineddata`), and the key hashes neither script, so after a revision the
old file returns from the cache and sits beside the new one in CI's build output. Nothing deploys
from CI's build, so the cost is a CI build that differs from a clean one. **Name it in the brief, or
narrow the path to the five hash folders.** DESK DEFAULT suggested: name it and keep the one path.

**7. r3 `:83-85`, the DESK DEFAULT that step 5 is not strict. Recommend strict:
`OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs`.**

- **A lenient miss puts the download back where step 5 took it from.** The missed file is absent,
  so `pnpm dev` requests it again (`:129` fails, `:133-135`) inside the thirty seconds. If that
  second request is slow, the job goes red as a web server timeout, with the cause one step up.
- **The suite does not need the models.** No file under `apps/web/e2e/` or `apps/web/e2e-phone/`
  reads a scan; the only `omr` paths there are `.musicxml` fixtures. So the models matter to this
  job for one reason, the thirty seconds, and step 5 is the whole of that protection.
- **Strict costs a red run only on a cold cache**, and that red run names its cause in a step of
  its own.
- **If lenient stays,** add one sentence for whoever reads a red run: step 5's log carries a WARNING
  line per missed file (`:142`) and the summary (`:150`), and a web server timeout after such a log
  is the model fetch and not the code.

**8. r3 `:82`, "in under a second".** The skip reads and hashes every byte of all five files
(`:130-131`), 212,615,781 bytes. Not measured. The warm figure in done-when 6 is that measurement;
say so and drop the figure.

**9. r3 `:105-110`, done-when 4's "ONE captured log".** Say "captured with both streams". The
success lines are `console.log` (`copy-pdfjs-wasm.mjs:86`, `copy-heif-wasm.mjs:61`) and the summary
is `console.warn` (`fetch-omr-models.mjs:149-150`), so a log of standard output alone holds no
summary and the item fails for the wrong reason. The citations themselves are correct, and
`copy-ort-wasm.mjs` prints no success line, so naming commands 1 and 3 only is right.

**10. r3 `:129`, the redirect host.** Replace "(**the host name itself is NOT ESTABLISHED**)" with
the desk's measurement and its time. It rests on the desk's word; see measurement 3.

**11. r3 `:131`, "done-whens 2 to 6 then move to Dann's Mac".** Write "2 to 5". Done-when 6 runs on
GitHub's runner, not on the lane's machine or the Mac, and the lane's reach says nothing about the
runner's. The cold run of done-when 6 is the first measurement of the runner's reach; say that here.

**12. r3 `:151`, the bullet on a 404 for a misspelled asset.** Strike it, or move it up as measured.
See measurement 4.

**In scope and needing no change:** the paragraph "Do not raise `webServer.timeout`" (r3 `:87-88`);
its citations hold (`playwright.config.ts:62`). The fourth NOT ESTABLISHED bullet (r3 `:155`) has no
bearing on CI. The third (r3 `:152-154`) stands as written.

## 3. The desk's four measurements

**1. CONFIRMED.** `ci.yml:3` is `on:`, `:4` is `push:`, `:5` is `pull_request:`, and neither carries
a branch filter. Two things the measurement does not say: `:5` means a branch with an open pull
request may start two runs for one push, and `:9-11` cancel a run in progress on a newer push to the
same ref.

**2. CONFIRMED, and the correct span is `ci.yml:98-141`.** `:98` is `  e2e:`, `:102` is
`    name: End-to-end (desktop)`. The job's last step, "Keep the report when it fails", runs
`:136-141`. The sentence at r3 `:10-11` is about the whole job (no build step, no `needs:`; a grep
for `needs:` in the file returns nothing), so it takes the whole span. `:98-134` ends at the suite
step and is the span `ENVIRONMENT.md:5528` uses.

**3. NOT CHECKED, and not checkable against the tree.** No file under `docs/memory/` records
`release-assets.githubusercontent.com`, and I made no request. Amendment 10 applies it on the
desk's word. It belongs in `ENVIRONMENT.md` beside the 403 record at `:4825`.

**4. CODE HALF CONFIRMED, NETWORK HALF NOT CHECKED.** `fetch-omr-models.mjs:116` is
`fetch(url, { redirect: 'follow' })` and `:117` throws `HTTP ${res.status}` when `res.ok` is false,
so a 404 answer prints the words done-when 3 asks for. The 404 itself was not re-measured.

**Other claims in the finding paragraph, checked:** `playwright.config.ts:59` is
`command: 'pnpm dev'`; `:61` is `reuseExistingServer: !process.env.CI`; `:62` is `timeout: 30_000`;
`apps/web/package.json:9` runs the fetch fourth of seven; the end-to-end job has its own checkout
(`ci.yml:105-106`) and install (`:119-120`) and no build step; the five sizes sum to 212,615,781
bytes, which is the unzipped total and not the size of the five downloads.

## 4. What I could not establish

- **Whether five downloads fit inside thirty seconds on a GitHub runner.** The end-to-end job's
  result on any `Shane` push between 2026-10-05 and the day the three files went missing answers it
  from history. The cold run of done-when 6 answers it going forward.
- **Whether the end-to-end job is green on `Shane` today.** Not in the tree.
- **The redirect host and the 404** (measurements 3 and 4). A request answers each; none was made.
- **How `actions/cache@v4` behaves.** Nothing in the tree shows it, and you asked for the tree. From
  general knowledge only, unmeasured here: it restores on an exact key match when no fallback keys
  are given; it saves at the end of a job that succeeded and not otherwise, so a red suite saves
  nothing; a lenient step 5 that missed a file could save a short cache under a key that then never
  refreshes; two jobs saving one key do not fail each other; and a cache written on one branch is
  not readable from a sibling branch, where this clone's `origin/HEAD` is `main`, so each new lane
  branch starts cold. The cold and warm runs of done-when 6 measure the first three.
- **Whether path exclusions in `actions/cache` would narrow the path cleanly** (amendment 6). Not
  established; it is why the suggested default is to name the hazard.
- **What the skip costs on a runner** (amendment 8). The warm run measures it.
- **Whether the lane's session can push and can read a run's log** (blocker 1). The brief says the
  branch is Dann's to give; the tree records refusals for unattached sessions and nothing for this
  lane.
- **The size of the five zips.** The `MODELS` table holds the unzipped sizes only.
- **pnpm on the runner.** Carried from my r2 delta: that pnpm 10 hands the script line to `sh` as
  `npm run` did in my measurement is still an inference.

## Terms

"Wrong-reason pass" is my coinage from the r2 delta. "Cold run" and "warm run" are adopted from the
desk's "cold cache" and "warm one" (r3 `:118-119`).
