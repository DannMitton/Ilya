SEND WITH AMENDMENTS

# Delta review: brief-code-omr-models-repoint r2

Reviewed by Fable 5.2, 2026-12-03. Brief md5 `3eb2ea6940a04afb5ff55882d1c56b08`, confirmed. My r1
review md5 `b5d62ab419e34a2480b5ac8bdfa2131e`, confirmed. Tree `Shane` at
`26e1d367752e4f46ce0b723cfcd231099444185b`; `git status` shows changes only under `docs/memory/` and
untracked files under `docs/sessions/`, so every code line below is the committed line.

**Three of the four r1 blockers are closed and one is partly closed. Two new blocking amendments,
both wording only, both in the done-whens r2 added. The repair itself (steps 1, 2, and 3) is sound
as written and can go to a lane unchanged.**

## The line the build script must read

`apps/web/package.json:10`, in full, after step 2:

    "build": "node scripts/copy-pdfjs-wasm.mjs && node scripts/copy-ort-wasm.mjs && node scripts/copy-heif-wasm.mjs && OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs && node scripts/copy-metre-model.mjs && node scripts/copy-underlay-model.mjs && vite build && node scripts/stamp-sw.mjs",

The only change from today's line is the twenty characters `OMR_MODELS_STRICT=1 ` before the
fourth command. `apps/web/package.json:9` (`dev`) does not change.

## A. The four r1 blockers

**B1. CLOSED.** r2 `:54-58`: "Place the assignment immediately before THAT command, inside the
chain", with the shape `… && OMR_MODELS_STRICT=1 node scripts/fetch-omr-models.mjs && …` and "Do not
put it at the head of the script."

- **The tree agrees with r2's count.** `apps/web/package.json:10` is a chain of eight commands and
  `node scripts/fetch-omr-models.mjs` is the fourth.
- **The position sets the variable for that command and no other. Measured twice in this run.**
  - In `sh`: `true && X=1 sh -c 'echo fourth sees [$X]' && sh -c 'echo fifth sees [$X]'; echo outer
    sees [$X]` printed `fourth sees [1]`, `fifth sees []`, `outer sees []`.
  - Through a package script, with `npm run` in a scratch folder outside the repository: with the
    assignment mid-chain, command 1 saw `undefined`, command 4 saw `1` and its exit of 1 stopped
    the chain (exit 1, command 5 never ran). With the assignment at the head, command 1 saw `1`,
    command 4 saw `undefined`, and the chain exited 0. That second run is r1's fault reproduced.
- **The script reads it where r2 says.** `fetch-omr-models.mjs:50` reads the variable and `:153` is
  the only exit that depends on it.
- **No setting in the tree changes the shell.** There is no `.npmrc` at the root or in `apps/web`,
  and `pnpm-workspace.yaml` holds only `packages` and `ignoredBuiltDependencies`.

**B2. PARTLY CLOSED.** r2 `:89-92` adds the negative control through
`pnpm --filter @ilya/web build`, which is the control r1 lacked. It drops the evidence my r1 review
asked for ("Report the exit code and the last line printed", r1 review `:32-33`), and without it the
item passes for the wrong reason. See NB1.

**B3. CLOSED.** r2 `:42-43`: "`unzipOne` (defined at `:58-112`, called at `:119`)". The tree:
`function unzipOne(zip, want) {` at `fetch-omr-models.mjs:58`, its closing brace at `:112`, and
`const bytes = unzipOne(zip, file);` at `:119`.

**B4. CLOSED.** r2 `:123`: "`upload.err.parseFailed` at `apps/web/src/lib/i18n.ts:1205`". The tree:
`:1205` opens with `'upload.err.parseFailed':`, and `:1187` is the comment r1 pointed at.

## New blocking amendments

**NB1. Done-when 4 passes when any of the first three commands fails, so it does not yet prove
step 2.** r2 `:89-92` asks for "a non-zero exit before `vite build` starts". Each of commands 1 to 3
exits 1 on its own failure (`copy-pdfjs-wasm.mjs:50-51`, `copy-ort-wasm.mjs:27-28`,
`copy-heif-wasm.mjs:36-37`), and a scratch clone with no `pnpm install` fails at command 1 because
command 1 reads from `node_modules` (`copy-pdfjs-wasm.mjs:34`). That run meets the words of the
item and never reaches the fetch. **Amend the item to name the evidence, all from one captured log:**

1. The success lines of commands 1 and 3 are present (`copy-pdfjs-wasm.mjs:86`,
   `copy-heif-wasm.mjs:61`), so the chain reached the fetch.
2. The fetch's summary line, "N of 5 model files are missing" (`fetch-omr-models.mjs:150`), is the
   last line any script prints, followed by pnpm's failure line and exit code 1.
3. No `vite` banner appears, and `apps/web/build/` does not exist in the scratch clone. That folder
   is the build's output (`vercel.json:4`) and is git-ignored (`.gitignore:6`), so a fresh clone
   starts without it.
4. In the same clone, `node scripts/fetch-omr-models.mjs` run directly with no variable prints the
   same summary and exits 0. That pairs the non-zero exit with the variable, and the variable with
   `package.json:10`.

Commands 5 and 6 print nothing on success (`copy-metre-model.mjs` and `copy-underlay-model.mjs`
hold no success line; their only output is the error at `:29` and `:60`), so their silence is not
evidence of ordering. Points 2 and 3 are.

**NB2. A "scratch copy of the script" writes to a scratch destination only when the copy sits one
folder below the scratch root, and r2 dropped that detail.** r2 `:81-82` says "run a scratch copy of
the script from an empty scratch folder". The destination is formed from the script's own location,
not from the folder it is run from: `fetch-omr-models.mjs:40`,
`new URL('../static/omr/models/', import.meta.url)`. Measured in this run with `new URL`:

| The copy sits at | It writes to |
|---|---|
| `<scratch>/scripts/fetch-omr-models.mjs` | `<scratch>/static/omr/models/` |
| `<scratch>/fetch-omr-models.mjs` | `<scratch>/../static/omr/models/`, outside the scratch folder |
| `apps/web/scripts/<any other name>.mjs` | `apps/web/static/omr/models/`, the real destination |

The third row is the wrong-reason pass. All five files are on Dann's disk in the real destination
(the five `MODELS` hashes are among the folders under `apps/web/static/omr/models/`, listed this
run), so a copy placed beside the original there skips all five (`:129-131`), prints nothing, and
exits 0 with no request made. r2 `:106-108` sends the work to Dann's Mac if a cloud lane cannot
fetch, which is where that happens. **Amend done-when 2 to give the path:** the copy goes at
`<scratch>/scripts/fetch-omr-models.mjs`, the lane confirms `<scratch>/static/` does not exist
before the run, and the evidence is five "downloading" lines (`:133`) with no warning line. The same
path governs done-when 3.

## B. What r2 added

**Step 3, the comment at `fetch-omr-models.mjs:22`. Executable, and nothing reads it.**

- The line reads as r2 quotes it, word for word.
- Nothing parses or tests it. The line's words appear nowhere else in executable code (a grep for
  "own release asset" outside `docs/` and backups returned the script, `NOTICES.md:79`, and
  `third_party/homr-web/tools/fetch-models.sh:4`). No test file names the script (the only code
  mention outside it is a comment at `apps/web/src/lib/omr/homr-reader.ts:32`). The ratchets walk
  `apps/web/src` and `packages/*/src` only (`scripts/ratchets.mjs:35`), so `apps/web/scripts/` is
  outside them. No prettier, eslint, or biome configuration exists at the root or in `apps/web`.
- The one way to break the file is to write `*/` inside the new line, which would end the comment
  block that runs `:1-33`.
- No other comment in the file becomes false. `:2` ("homr's five model files") and `:8-9` (browsers
  cannot download from homr's release directly) stay true, and so does `homr-reader.ts:54`.
- The wording is left to the lane. It is a code comment and no singer reads it.

**Done-when 3's positive half (r2 `:86-88`). Executable, with one weak spot.** The words `HTTP 404`
are the real discriminator: `:117` forms them only from a response, so a machine with no route to
GitHub cannot print them (it prints the fetch's own error text at `:142` instead). The added
"run unmodified and report exit 0" is a no-op when the scratch destination already holds all five
files from done-when 2, because every file is skipped at `:129-131` and no request is made.
Non-blocking: either accept done-when 2 as the positive half, or ask for at least one "downloading"
line (`:133`) in the unmodified run.

**Done-when 4 (r2 `:89-92`). Executable, passes for the wrong reason as written.** See NB1. Three
smaller points, all non-blocking:

- "With the destination emptied" is not needed. A misspelled name changes the path at `:128`, misses
  the skip at `:129`, and is requested regardless of what else is present. Emptying costs four real
  downloads before the failure.
- A scratch clone carries only committed work. The clone must hold steps 1 and 2, so the lane
  commits first or copies its working tree. It also needs `pnpm install`.
- "Do not commit the misspelling" is said in item 3 only. It applies to item 4 too.

**Done-when 5 (r2 `:93-95`). Executable, two readings to pin.**

- "On the unmodified tree" means the lane's branch with no misspelling. Read literally as the tree
  before the repair, the build completes leniently and three models are absent, so the item fails
  visibly rather than silently. Say which tree anyway.
- "All five models present" must be checked by name. The same folder also receives `metre/`
  (`copy-metre-model.mjs:21`) and `underlay/` (`copy-underlay-model.mjs:38`) from commands 5 and 6,
  so a non-empty `static/omr/models/` proves nothing. The evidence is five "downloading" lines
  (`:133`), no warning, and the five hash folders from `MODELS` (`:43-47`).
- Items 4 and 5 conflict on order if they share a clone: after item 4, four of the five files are
  present, so item 5 no longer starts empty. Run 5 first, or drop "emptied" from 4 as above.
- A fresh clone starts empty without any deletion: `apps/web/static/omr/` is git-ignored
  (`.gitignore:43`).

**"What the lane must report at once" (r2 `:101-108`). Executable.** `ENVIRONMENT.md:4825` says what
r2 says it does: "`curl` of a GitHub archive zip returns 403", recorded for a cloud workspace. The
instruction to stop in one line is clear. It does not say how the lane tests reachability without
running a done-when; the first "downloading" line followed by a warning or not, in done-when 2, is
the test, and that is soon enough.

**"What this costs" (r2 `:110-115`). True, and it understates.**

- `.github/workflows/ci.yml:96` runs `pnpm --filter @ilya/web build`, `:30` caches pnpm only, and
  `:3-5` trigger on every push and pull request. Confirmed. The five sizes in `MODELS` sum to
  212,615,781 bytes.
- **The end-to-end job fetches too.** `ci.yml:134` runs Playwright, whose web server is `pnpm dev`
  (`apps/web/playwright.config.ts:59`), and `dev` runs the same fetch fourth in its chain
  (`apps/web/package.json:9`). After step 1 that job downloads all five as well, leniently. So one
  CI run is two downloads, not one.
- **That job's server has 30 seconds to answer** (`playwright.config.ts:62`), and the fetch now
  completes five downloads before `vite dev` starts. Today three of the five fail fast with 404, by
  the desk's own measure (r2 `:23-24`). Whether five full downloads fit in 30 seconds on a runner is
  not measured. Name it so a red end-to-end run on the lane's branch is read correctly.

## C. New faults and new citations in r2

**New citations r2 states that r1 did not, each checked:**

| r2 cites | What is there | Verdict |
|---|---|---|
| `fetch-omr-models.mjs:43-47`, `:115`, `:39` (r2 `:25-26`) | `MODELS` rows, the URL template, `RELEASE` | Correct |
| `:141`, `:142`, `:148-152`, `:50`, `:153` (r2 `:28-30`) | Count, per-file warning, summary, the variable read, the exit | Correct |
| `:58-112`, `:119` (r2 `:42-43`) | `unzipOne` and its call | Correct |
| `:31-32` (r2 `:59`) | The strict-mode sentence; r2's quoted words match | Correct. The citation sits in a paragraph about `package.json` and names no file; add `fetch-omr-models.mjs` |
| `:22` (r2 `:66`) | The comment, as quoted | Correct |
| `.gitignore:41`, `NOTICES.md:77-79` (r2 `:71`) | "are homr's release assets"; "are homr's own release assets, served unchanged" | Correct |
| `:40`, `:34-37`, `:129-131` (r2 `:80-81`, `:95`) | `DEST`, four built-in imports, the skip | Correct |
| `ENVIRONMENT.md:4825` (r2 `:103`) | The 403 record | Correct |
| `ci.yml:96`, `:30` (r2 `:112-113`) | The build step, `cache: pnpm` | Correct |
| `vercel.json:46` (r2 `:120`) | `"main": true` | Correct |
| `i18n.ts:1205` (r2 `:123`) | The key | Correct |
| `CONTRACT.md` §1 item 13 (r2 `:18-19`) | `docs/memory/CONTRACT.md:109` | Correct |
| `release-assets.githubusercontent.com` (r2 `:105`) | Not in the tree | NOT ESTABLISHED, see below |

**Faults:**

- **NB1 and NB2 above are new in r2**, because the text they sit in is new.
- **"`main` is 1,263 commits behind" (r2 `:119-120`) measures 1,270.**
  `git rev-list --count main..HEAD` and `origin/main..HEAD` both return 1270 at `26e1d367`, on this
  clone's refs. The figure is carried from r1 `:73`, and my r1 review did not check it. Out of scope
  for the lane; non-blocking.
- **The header undercounts its own work.** r2 `:5` says six of the eight non-blocking amendments are
  applied. Seven are named where they landed (N1 `:26`, N2 `:30`, N3 `:68`, N4 `:83`, N5 `:88`,
  N6 `:95`, N7 `:113`), and N8 is applied in the header's count at `:6`. Two are applied in part:
  N4 lost the `scripts/` path (NB2), and N7 lost its second half, that the first CI run on the
  lane's branch measures reachability from a GitHub runner.
- **No new fault in steps 1, 2, or 3.** Step 1's `from` line matches `:39` character for character.
  The new URL's owner and name match this clone's remote, `https://github.com/DannMitton/Ilya.git`.

## D. The three-line claim

**True.** r2 requires three changed lines in two files:

1. `apps/web/scripts/fetch-omr-models.mjs:39`, the URL.
2. `apps/web/scripts/fetch-omr-models.mjs:22`, the comment.
3. `apps/web/package.json:10`, the assignment.

It holds as long as the rewrite of `:22` stays on one line. The lane's report file (r2 `:142`) is a
new file and is not counted. Nothing else in the tree must change for the build to work: `RELEASE`
is read once (`:115`), and no test reads the URL or the script.

## Non-blocking amendments, in one list

1. Done-when 3: the unmodified run is a no-op after done-when 2 in the same scratch (`:129-131`).
2. Done-when 4: drop "emptied"; say the clone carries the lane's commits and has run `pnpm install`;
   repeat "do not commit the misspelling".
3. Done-when 5: say "the lane's branch, no misspelling"; check the five hash folders by name; run it
   before done-when 4 if they share a clone.
4. Cost section: add the end-to-end job's second download and its 30-second server timeout
   (`ci.yml:134`, `playwright.config.ts:59`, `:62`, `package.json:9`).
5. r2 `:59`: name the file for `:31-32`.
6. r2 `:119`: 1,270, or drop the figure.
7. r2 `:5`: the count of amendments applied.

## Terms

"Wrong-reason pass" is my coinage in this review for a done-when whose words are met by a run that
never exercised the thing under test. "Negative control" and "positive control" are r2's.

## What I could not establish

- **pnpm itself.** The bridge shell has `node` and `npm` and no `pnpm`. The package-script
  measurement under B1 ran through `npm run`. That pnpm 10 hands the script line to `sh` the same
  way on the Mac, on a GitHub runner, and on Vercel is an inference from the absence of any
  shell setting in the tree, not a reading.
- **The release assets.** Not fetched, by instruction. Their presence, shape, and hashes are the
  desk's record (r2 `:37-40`).
- **The tag.** r2 `:33-34` says `omr-models-465` is tagged at `26e1d367`. No such tag exists in this
  clone's local refs, and the remote was not queried.
- **The redirect host.** r2 `:105` names `release-assets.githubusercontent.com`. Nothing in the tree
  records it and no request was made.
- **Whether GitHub answers 404 for a misspelled asset on Dann's release.** r2 names this itself
  (`:135-136`). Still an inference.
- **Whether five downloads fit inside the end-to-end server's 30 seconds** on a GitHub runner
  (`playwright.config.ts:62`).
- **Whether both CI triggers fire for one push to a branch with an open pull request**, which would
  double the downloads again. Not read from any run.
- **Vercel's project settings, and whether Vercel reaches the release.** Not read; r2's own open
  item (`:133-134`).
- **The gates.** Not run. Done-when 6's figures were compared with `docs/memory/STATE.md:7` only.
- **The SHA-256 of the five files on Dann's disk.** Their folders carry the five `MODELS` hashes as
  names; the contents were not hashed.
- **Why the desk's 1,263 differs from the 1,270 measured here.** A different `main` at the time of
  the desk's count is one explanation; it was not looked up.
- **The 2026-11-29 07:31 ruling** cited at r2 `:19`. Not looked up.
