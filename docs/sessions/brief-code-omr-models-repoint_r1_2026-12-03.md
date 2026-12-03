# Brief: the score reader's models come from Dann's own release, and a missing one fails the build

r1, written by the desk 2026-12-03 10:3x. **Fable review owed before this is sent** (`CONTRACT.md` §1
item 19). **Needs a branch from Dann.** **Two lines of change.**

## What this is for

A singer uploads a scanned score and Ilya cannot read it, because the reader's model files are not
in the build. **It is the whole of the fixed need, a scan in and a melody out** (`CONTRACT.md` §1
item 13). Worse, Ilya tells her the fault is her score, which is the false claim Dann ruled for
repair on 2026-11-29 07:31.

## What is true today, every figure measured by the desk at `26e1d367` on 2026-12-03

**Three of the five models are gone from where the build fetches them.** A ranged request against
each of the five assets `apps/web/scripts/fetch-omr-models.mjs:39` names, run twice today at 03:0x
and 15:18 UTC:

| asset | HTTP from homr's release |
|---|---|
| `segnet_308-…_fp16.zip` | 206 |
| `segnet_308-….zip` | 206 |
| `encoder_pytorch_model_465-…_fp16.zip` | **404** |
| `encoder_pytorch_model_465-….zip` | **404** |
| `decoder_pytorch_model_465-….zip` | **404** |

**The build does not fail when the fetch fails.** `fetch-omr-models.mjs` counts failures and warns
(`:141-148`) and the process exits 0 unless `OMR_MODELS_STRICT` is set (`:50`, `:153`). **So a green
build ships a reader that cannot start**, which is how production came to carry none of them.

**DANN HAS ALREADY DONE THE PART THAT WAS HIS.** The five files now sit on a release of his own
public repository: `omr-models-465` on `DannMitton/Ilya`, tagged at
`26e1d367752e4f46ce0b723cfcd231099444185b`,
https://github.com/DannMitton/Ilya/releases/tag/omr-models-465.

**VERIFIED BY THE DESK, UNAUTHENTICATED, AFTER HE CREATED IT.** All five assets answer at the URLs
the script will build. One was downloaded whole and taken apart: the zip holds exactly one entry,
`decoder_pytorch_model_465-597144cab54c8f6d0f6c9619df5c5312694eadd6.onnx`, 47,309,835 bytes, and its
SHA-256 matches the hash in the script's own `MODELS` table. **The zips were built by the desk from
his disk with `zip -0`, each holding one `.onnx` under its original name**, which is the shape
`unzipOne` (`:115-120`) already expects, so no unzip or integrity code changes.

## The repair, and it is two lines

**Step 1. Repoint the release URL.** `apps/web/scripts/fetch-omr-models.mjs:39`:

from `const RELEASE = 'https://github.com/liebharc/homr/releases/download/onnx_checkpoints';`
to `const RELEASE = 'https://github.com/DannMitton/Ilya/releases/download/omr-models-465';`

**Change nothing else in that file.** The `MODELS` table, the `.onnx` to `.zip` swap at `:115`, the
`unzipOne` reader, the SHA-256 check at `:121`, the size-and-hash skip at `:130-131`, and the failure
counting all stay exactly as they are, because the assets were built to fit them.

**Step 2. Make a release build fail when a model is missing.** In `apps/web/package.json`, prefix
`OMR_MODELS_STRICT=1 ` to the `build` script, and **leave `dev` alone.** The script's own comment at
`:31-32` says `OMR_MODELS_STRICT=1` is "for a release build that must carry the models", which is
this exactly. **DESK DEFAULT, Dann's to overrule: `dev` stays lenient**, so a developer with no
network still gets a dev server rather than a hard stop, and only the build that ships is strict.

**Do not invert the default inside the script.** That would make `dev` strict too and is the wider
change this brief rejects.

## Done when

1. `grep -n liebharc apps/web/scripts/fetch-omr-models.mjs` returns nothing.
2. **A clean checkout with `apps/web/static/omr/models/` emptied, then `node apps/web/scripts/fetch-omr-models.mjs`, downloads all five and prints no warning.** Report the five sizes it wrote and confirm they match the `MODELS` table.
3. **The negative control: with one asset name deliberately misspelled in a scratch copy of the script, `OMR_MODELS_STRICT=1 node …` exits non-zero.** Report the exit code. Do not commit the misspelling.
4. `pnpm --filter @ilya/web build` completes with all five models present.
5. All eight gates at their base figures: gate 3 `found 0 errors and 12 warnings in 5 files`, gate 4 `7158 passed | 1 skipped (7159)`, gate 5 `913 passed | 5 skipped (918)`, ratchets exit 0. **No test is added or removed by this brief, so gate 4 does not move.**

## Out of scope, by name

**Moving the production alias.** Every route to production rebuilds, and `main` is 1,263 commits
behind, so the alias is plan item C2 and waits for the release path, not for this lane.

**`upload.err.parseFailed`** (`i18n.ts:1187`), the line that blames a singer's score for Ilya's own
reader failing to start. **It is owed whatever happens to the hosting** and is its own row: the
English draft is the desk's and the French is Dann's.

**The three leftover checkpoint-396 model files** on Dann's disk, which nothing in `MODELS` reads.

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT
ESTABLISHED, establish it by reading or measuring, or report that you could not.

- **NOT ESTABLISHED: whether Vercel's build environment reaches `github.com` release assets.** The
  desk verified the URLs from its own bridge, not from a Vercel build. **Done-when 4 run in a lane is
  not that proof either.** The first deployment after this merges is the measurement, and the desk
  says so rather than assuming.
- **NOT ESTABLISHED: whether homr will restore its own three files.** Not watched, and the repair
  does not depend on it.

## Report

Write to `docs/sessions/report-code-omr-models-repoint_r1_2026-12-03.md` and commit it with the work.
