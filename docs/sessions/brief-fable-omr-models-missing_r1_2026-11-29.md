# Fable review: Ilya's deployed score reader cannot start, and where its models should live

2026-11-29, written by the Opus desk. **Attack this.** It is a diagnosis plus a proposed
repair, neither reviewed. Nothing here is ratified and nothing has been built.

**NOT ESTABLISHED beats a complete invented answer.**

## How to read the tree

The repository is on Dann's Mac, reachable through `device_bash` at
`$HOME/mnt/ilya-rewrite`. HEAD is `5351972c`, branch `Shane`, working tree clean.
Live HTTP checks are allowed and wanted: `curl -sI` from `device_bash` reaches
github.com and the Vercel hosts.

## The symptom, seen this session

On the newest READY deployment, `ilya-pr6gxta45-dannmittons-projects.vercel.app`
(commit `5a05ad57`, N.227), the desk uploaded
`tools/e16-harness/scans/sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf` through INPUT in
Dann's Chrome at 07:12. Ilya showed "Reading your score, page 1 of 2", then this line in
INPUT, in red, with a "Try another file" button:

> This score could not be read. It may be incomplete or use unsupported features.

One console error:

> [omr] homr did not read sunless-01-...pdf: engine_missing ModelError:
> https://ilya-pr6gxta45-.../omr/models/92bd1833.../encoder_pytorch_model_465-5971...onnx
> answered 404 (the WebGPU read ended with error engine_missing, so the pages were read
> again on WebAssembly)

## What the desk established, each with its evidence

1. **`.gitignore:43` ignores `apps/web/static/omr/`.** The five homr model files are never
   committed. `apps/web/package.json` runs `scripts/fetch-omr-models.mjs` in both `dev` and
   `build`, which downloads them from
   `github.com/liebharc/homr/releases/download/onnx_checkpoints`.
2. **The script never fails a build.** Its header, lines 28 to 32: with a download that fails
   it "prints a warning naming the file and exits 0 ... only reading a scan fails, with
   homr-web's `engine_missing`. Set OMR_MODELS_STRICT=1 to make a failure exit 1". `vercel.json`
   does not set it.
3. **The build log of `dpl_HFd4NGfUBxoSqTSjW8pa8ETMHT7W` (5a05ad57) says it happened**, three
   times, verbatim: `fetch-omr-models: WARNING, <file> not fetched: HTTP 404 from
   github.com/liebharc/homr/releases/download/onnx_checkpoints/<file>.zip`, then
   `fetch-omr-models: 3 of 5 model files are missing ... The app runs; reading a scan will
   fail until they are fetched`. The build went green and deployed.
4. **The three missing files are the model-465 encoders (fp32 and fp16) and the model-465
   decoder.** The two segnet files still download.
5. **Upstream control, run from `device_bash`:** the two 465 encoder assets and the 465 decoder
   answer 404 at that release; the segnet answers 200. **The release's asset list, read through
   the GitHub API, holds 42 assets covering checkpoints 188, 220, 236, 242, 286, 331, 367, 396,
   414 and 426, and nothing for 465.** So the files were deleted upstream, not moved.
6. **Served state, measured by `curl -sI` on each of the five paths:**
   - `ilya-bj4qpusik-...` (66dfb5f9, N.221, 2026-11-25): 5 of 5 answer 200.
   - `ilya-jvhn9i5te-...` (b14d94b3, N.225) and `ilya-pr6gxta45-...` (5a05ad57, N.227): 2 of 5.
   - `ilya.dannmitton.com`: **0 of 5**, and the three model-396 paths answer 404 there too.
7. **The alias is pinned to `dpl_J14bV1A9e4wvt9KFsdQbkpXhbCe7`, updated 2026-09-21 03:18.** So
   the address Dann would give colleagues serves a September build with no OMR models at all.
8. **Dann's Mac holds all three missing files**, and their SHA-256 values equal the folder names
   the script expects, byte for byte: `50823c06...` (26,466,256 B), `92bd1833...` (52,861,122 B),
   `18801c1e...` (47,309,835 B). Total 126.6 MB.
9. **Licence.** `third_party/homr-web/LICENSE` is AGPL-3.0; `NOTICE` records that the models are
   homr's own, built on oemer (MIT, segmentation) and Polyphonic-TrOMR (Apache 2.0, transformer).
   homr-web's own `README.md`, section "Hosting the models", tells integrators to serve the model
   files themselves, unchanged, at `${baseUrl}/${sha256}/${filename}`.
10. **`DannMitton/Ilya` is public** (`"private": false`, GitHub API, unauthenticated).

## The desk's proposed repair, unreviewed

1. Dann attaches the three files to a release on his own public `DannMitton/Ilya` repository.
2. `fetch-omr-models.mjs` takes those three from that release, raw `.onnx` rather than zipped,
   keeping its SHA-256 check unchanged.
3. `vercel.json`'s build command sets `OMR_MODELS_STRICT=1`, so a build that cannot get the
   models fails instead of deploying a reader that cannot start.
4. The alias moves to a current build.

Rejected, and say if a rejection is wrong:

- **Commit the files into the repository.** 127 MB in git for ever, and it multiplies Vercel's
  deployment storage, which Dann already watches.
- **A Vercel Blob store.** Costs storage on his account and may cost money; a store creation is
  his to approve.
- **Move Ilya to checkpoint 426**, the newest homr publishes. No hosting at all, but it changes
  the model Ilya reads with and invalidates every accuracy figure this project measured on 465.

## What the desk wants attacked

1. **Is the diagnosis complete?** Is the 404 of those three files sufficient to produce that
   message, on both the WebGPU and the WebAssembly paths, or is something else also broken on
   `5a05ad57`? Read `apps/web/src/lib/omr/homr-reader.ts` and whatever raises the string.
2. **Is the desk's home for the files the right one**, against the three rejected options and
   against any option the desk did not think of?
3. **Does `OMR_MODELS_STRICT=1` cost more than it saves?** Name its failure mode: a transient
   GitHub outage would then block every deploy. Does the Ignored Build Step
   (`vercel.json`, the docs-only check) change that exposure?
4. **Does re-hosting satisfy AGPL-3.0, MIT and Apache 2.0**, and what notice must travel with the
   release? Quote the clause you rely on.
5. **The string a singer reads is false.** "This score could not be read. It may be incomplete or
   use unsupported features" blames her score when the fault is Ilya's missing files. Find the
   key and say what the line should distinguish. `CONTRACT.md` section 6, the page is never wrong.
6. **Anything in paragraphs 1 to 10 the desk read wrongly.** Verify each, including the alias
   pin, and say which you checked and which you took on trust.

## What you could not establish

End your report with this section, naming every claim you could not verify and why.

## ADDED 2026-11-29 07:3x: the control and the census, both measured after the body above

**THE POSITIVE CONTROL, run in Dann's Chrome, same file, same session, four minutes apart.**
The same `sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf` uploaded to
`ilya-bj4qpusik-...` (66dfb5f9, 5 of 5 models) READ: MELODY drew the notes with IPA and
Russian underlay, and REPERTOIRE listed the song. On `ilya-pr6gxta45-...` (5a05ad57, 2 of 5)
the same file returned "This score could not be read." **n is 1 in each arm.**

**THE CENSUS, five model paths against all seven READY deployments, `curl -sI`:**

| build | date | models served |
|---|---|---|
| `5a05ad57` (N.227), `b14d94b3` (N.225) | 28 Nov | 2 of 5 |
| `66dfb5f9`, `7bf8e6b1`, `39b2096b`, `ac52a225` | 24 and 25 Nov | 5 of 5 |
| `2b980e7b`, target `production`, branch `main`, N.153 stage 3b | 21 Sep | 0 of 5 |

**Arithmetic.** The three missing files are 126,637,213 B of the 212,615,781 B the reader
needs. The break falls between 25 and 28 November and took only the checkpoint-465 files.
Production is 69 days old and has never served an OMR model of either generation.

**One more thing for you to judge:** the deployment the alias points at is the only one with
`target: production`, and it is on branch `main`, while every build since September is a
preview on `Shane`. Say whether moving the alias is a promotion of `Shane` or something that
needs `main` to move first, and what that costs.
