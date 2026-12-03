# Brief: the score reader's models come from Dann's own release, and a missing one fails the build

r2, written by the desk 2026-12-03 10:4x. **r1 (md5 `817baebf`) is superseded.** Fable's review of r1
is `review-fable-brief-omr-models-repoint_r1_2026-12-03.md` (md5 `b5d62ab4`), SEND WITH AMENDMENTS,
four blocking and eight non-blocking. **All four blockers and six of the eight are applied here, each
named where it landed.** **Needs a branch from Dann.** **Three lines of change, not two.**

**WHAT r2 CHANGES, AND r1 WOULD HAVE SHIPPED A BUILD THAT LOOKED STRICT AND WAS NOT.** r1 said to
prefix `OMR_MODELS_STRICT=1 ` to the `build` script. **A leading assignment reaches only the command
it precedes, and the fetch is the FOURTH of eight commands in that `&&` chain.** The variable would
have been set for `copy-pdfjs-wasm.mjs` and the fetch would have stayed lenient. Fable measured the
shell to prove it. **That is the original fault wearing a new face: a build that reads green and is
not.** (Fable blocker 1.)

## What this is for

A singer uploads a scanned score and Ilya cannot read it, because the reader's model files are not in
the build. **It is the whole of the fixed need, a scan in and a melody out** (`CONTRACT.md` §1 item
13). Worse, Ilya tells her the fault is her score, which Dann ruled for repair on 2026-11-29 07:31.

## What is true today, measured by the desk at `26e1d367`

**Three of five models are gone from where the build fetches them**, measured twice on 2026-12-03, at
03:0x and 15:18 UTC: both `segnet_308` zips answer 206; all three `465` zips answer 404. The five
asset names are at `apps/web/scripts/fetch-omr-models.mjs:43-47`, and the URL each is fetched from is
formed at `:115` from `RELEASE` at `:39`. (Fable N1.)

**The build does not fail when the fetch fails.** Failures are counted at `:141`, warned per file at
`:142`, and summarized at `:148-152`; the process exits non-zero only when `OMR_MODELS_STRICT` is set
(`:50`, `:153`). (Fable N2.)

**DANN HAS DONE THE PART THAT WAS HIS.** The five files are on a release of his own public
repository: `omr-models-465` on `DannMitton/Ilya`, tagged at
`26e1d367752e4f46ce0b723cfcd231099444185b`,
https://github.com/DannMitton/Ilya/releases/tag/omr-models-465.

**VERIFIED BY THE DESK, UNAUTHENTICATED.** All five answer at the URLs `:115` will build. One was
downloaded whole and taken apart: one entry, `decoder_pytorch_model_465-…onnx`, 47,309,835 bytes,
SHA-256 matching the `MODELS` table. The zips were built by the desk from his disk with `zip -0`,
each holding one `.onnx` under its original name.

**Fable confirmed the existing code accepts them without change**: `unzipOne` (defined at `:58-112`,
called at `:119`) handles stored entries, unknown extra fields, zip64, name prefixes, and directory
entries, and `RELEASE` is read in exactly one place. (Fable blocker 3 corrected r1's citation of
`unzipOne`.)

## The repair, in three lines

**Step 1. Repoint the release URL.** `apps/web/scripts/fetch-omr-models.mjs:39`:

from `const RELEASE = 'https://github.com/liebharc/homr/releases/download/onnx_checkpoints';`
to `const RELEASE = 'https://github.com/DannMitton/Ilya/releases/download/omr-models-465';`

**Step 2. Make a release build fail when a model is missing, AND PUT THE ASSIGNMENT WHERE IT
REACHES THE FETCH.** In `apps/web/package.json`, the `build` script is an `&&` chain of eight
commands whose fourth is `node scripts/fetch-omr-models.mjs`. **Place the assignment immediately
before THAT command, inside the chain**, so it reads `… && OMR_MODELS_STRICT=1 node
scripts/fetch-omr-models.mjs && …`. **Do not put it at the head of the script.** **Leave `dev`
alone**, so a developer with no network still gets a dev server; the script's own comment at `:31-32`
says strict mode is "for a release build that must carry the models". DESK DEFAULT, Dann's to
overrule.

**Do not invert the default inside the script.** That makes `dev` strict too and is the wider change
this brief rejects.

**Step 3. The comment that step 1 makes false.** `fetch-omr-models.mjs:22` reads "Each file is homr's
own release asset, a zip holding the one `.onnx` file." After step 1 the asset is Dann's mirror of
homr's file. Rewrite that one line to say so. (Fable N3, taken; it is why this brief is three lines
and not two.)

**NOT in this lane and NOT drafted: `.gitignore:41` and `NOTICES.md:77-79` say the same thing.**
`NOTICES.md` is an attribution document that goes out under Dann's name, so its wording is his. **The
models remain homr's work either way; only where they are fetched from changes.** Raise it to him
with that sentence and no draft.

## Done when

1. `grep -n liebharc apps/web/scripts/fetch-omr-models.mjs` returns nothing.
2. **A positive control, run where the destination is empty.** No deletion is needed and none is
   possible in Dann's folders: the destination is relative to the script's own location (`:40`) and it
   imports only Node built-ins (`:34-37`), so **run a scratch copy of the script from an empty scratch
   folder**, or a fresh clone. Report the five sizes written and confirm each matches the `MODELS`
   table. (Fable N4.)
3. **A negative control on the SCRIPT, with its own positive half.** In a scratch copy, misspell one
   asset name in `MODELS`, run `OMR_MODELS_STRICT=1 node …`, and report: exit code non-zero, the words
   `HTTP 404` against that one file, and `1 of 5` in the summary (`:148-152`). **Then run the same
   scratch copy unmodified and report exit 0**, so a machine with no route to GitHub cannot pass item
   3 for the wrong reason. Do not commit the misspelling. (Fable N5.)
4. **A negative control on the BUILD ITSELF, which is what proves step 2.** With the destination
   emptied in a scratch clone and one asset name misspelled there, run `pnpm --filter @ilya/web build`
   and report a non-zero exit **before `vite build` starts**. **Without this item, step 2 can fail
   silently and every other item still passes**, which is exactly how r1 was wrong. (Fable blocker 2.)
5. **`pnpm --filter @ilya/web build` completes on the unmodified tree with all five models present as
   an OUTCOME, not as a precondition**: the destination starts empty so the fetch actually requests
   them, since a present file of the right size and hash is skipped at `:129-131`. (Fable N6.)
6. All eight gates at their base figures: gate 3 `found 0 errors and 12 warnings in 5 files`, gate 4
   `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped (918)`, ratchets exit 0. **The
   build is not one of the eight gates, so strict mode does not touch them.** No test is added or
   removed, so gate 4 does not move.

## What the lane must report at once, not at the end

**WHETHER ITS OWN MACHINE CAN REACH THE RELEASE ASSETS.** `ENVIRONMENT.md:4825` records a 403 for a
GitHub archive zip fetched by `curl` in a cloud workspace, and a request to a release asset redirects
to `release-assets.githubusercontent.com`, a different host from `github.com`. **The desk verified the
five from its own bridge, not from a lane's container.** **If the lane cannot fetch them, it stops and
says so in one line rather than working around it**: done-whens 2 to 5 then cannot be met in a cloud
lane and the work moves to Dann's Mac, where the desk has already proved the fetch.

## What this costs, stated because nobody has stated it

**Every push and every pull request will download 213 MB.** `.github/workflows/ci.yml:96` runs the
same build, and `:30` caches pnpm and not the models (Fable N7). **The desk is not fixing that in this
lane and is not hiding it either**; caching the models in CI is its own row, and it is worth one
because this lane is what makes every CI run fetch them from Dann's own repository.

## Out of scope, by name

**Moving the production alias**, plan item C2: every route to production rebuilds and `main` is 1,263
commits behind. **Fable adds a fact that belongs with it:** `main` is deploy-enabled (`vercel.json:46`)
and its own build script has no model fetch at all.

**`upload.err.parseFailed`** at `apps/web/src/lib/i18n.ts:1205`, the line that blames a singer's score
for Ilya's reader failing to start. Its own row: the English draft is the desk's, the French is
Dann's. (Fable blocker 4 corrected r1's citation of `:1187`, which is a comment.)

**The three leftover checkpoint-396 model files** on Dann's disk, which nothing in `MODELS` reads.

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.**

- **NOT ESTABLISHED: whether Vercel's build environment reaches the release assets.** The first
  deployment after this merges is the measurement. Vercel's own project settings were not read.
- **NOT ESTABLISHED: whether GitHub answers 404 for a misspelled asset on Dann's release**, which
  done-when 3 assumes. If it answers something else, report what and the control still holds.
- **NOT ESTABLISHED: whether homr will restore its three files.** Not watched; the repair does not
  depend on it.

## Report

Write to `docs/sessions/report-code-omr-models-repoint_r1_2026-12-03.md` and commit it with the work.
