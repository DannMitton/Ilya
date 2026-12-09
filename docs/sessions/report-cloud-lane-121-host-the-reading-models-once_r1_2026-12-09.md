# Lane 121: host the reading models once (report r1, 2026-12-09)

Branch `cloud-lane-121` (also `claude/project-thread-6u2rdd`), cut from `Shane` at `308372f8`.

## Result

Every build of the app now reads homr's five model files from one permanent home, the
Vercel project `ilya-models`, and carries none of them.

| Measure | Before (`308372f8`) | After (lane tip) |
|---|---:|---:|
| `apps/web/build/`, bytes | 479.0 MB | 266.4 MB |
| of which homr models | 212.7 MB | 0 |
| of which dictionary (`data/`) | 174.5 MB | 174.5 MB (unchanged) |

Measured in the cloud workspace with `du -sb`, the same command as the N.204 baseline.
The host holds the models once: 212.7 MB in one deployment, not in every preview build.

## The home, and why not Vercel Blob

**`ilya-models`**, a second Vercel project on Dann's team (`prj_N9Nt0SjCgQxkAruqjVgaZrn2e3j5`),
built from `hosting/models/` in this repository. Production URL:
`https://ilya-models-dannmittons-projects.vercel.app/omr/models/<sha256>/<file>`.

Vercel Blob was rejected on numbers (Vercel's Blob pricing page, read 2026-12-09): on the
Hobby plan Blob includes 10 GB of transfer a month, and past it Blob stops for 30 days. One
singer's first scan reads about 102 MB (WebGPU) or 157 MB (WebAssembly), so 10 GB is
roughly 65 to 100 first readers a month. A project's static files instead share the plan's
100 GB of Fast Data Transfer, the pool that already served these files from the app.
Costs nothing new; deleting the project undoes it.

Settings made through the connector: Vercel Authentication OFF (it was on by default and
would have blocked the files), and an Ignored Build Step that builds only refs named
`models-host*` or `cloud-lane-121`. `hosting/models/vercel.json` also disables Git
deployments on every branch. So pushes to `Shane` or `main` never rebuild it.

## What changed in the app

- `apps/web/.env.production` (new): `PUBLIC_OMR_MODELS_BASE` names the host. `vite build`
  reads it; `vite dev` does not, so dev and Playwright still read `/omr/models/`.
- `apps/web/scripts/fetch-omr-models.mjs`: with a remote base and `OMR_MODELS_STRICT=1`,
  it downloads nothing and instead asks the host for the first byte of each file; the build
  STOPS unless every file answers 206 with the right total size and a CORS header.
  `--prune-build`, run after `vite build`, removes any model folder copied from
  `static/` (where `dev` puts them on the Mac). `OMR_MODELS_DEST` lets the host's build
  write elsewhere.
- `apps/web/package.json` `build`: the two calls above.
- `vercel.json`: the report-only CSP's `connect-src` names the host.
- `apps/web/src/lib/vercel-headers.test.ts`: the "names no origin" pin now allows exactly
  the models host, in `connect-src` only, and a new test pins `.env.production` to the same
  host (gate 4 +1).

Not moved: onnxruntime's WebAssembly, the metre model, and tesseract (about 44 MB under
`/omr/`). They come from the lockfile or the tree and change with the code.

## Offline

Unchanged. homr-web keeps each model in Cache Storage (`homr-web-models`, or OPFS) keyed
by SHA-256 and reads from there before the network (`third_party/homr-web/src/models/`).
The service worker still leaves any `/omr/` path alone, and the host keeps that path.

## Evidence

1. Host deployment `dpl_ARrU4116Ti5xeefY74f4adx5jtaC` READY in 23 s.
2. From the live `Shane` page in Dann's Chrome: a cross-origin fetch of each file answers
   200 with `Access-Control-Allow-Origin: *` and `Cache-Control: public, max-age=31536000,
   immutable`; the fp16 segmentation model downloaded whole (28,667,207 bytes) and its
   SHA-256 matched. Vercel serves these files brotli-compressed with no Content-Length (the
   app's own `/omr/` does the same today), which is why the build check uses a range request.
3. App preview build of the lane, `dpl_A5kUwwbGwpKshHEMKAnT2PLef739`
   (`ilya-git-cloud-lane-121-dannmittons-projects.vercel.app`): the log reads
   "all 5 model files are served by ...; the build does not carry them" and
   "the build carries no model files"; build 53 s.
4. On that preview, in Dann's Chrome: `tools/e16-harness/scans/sunless-01-...-scan.pdf`
   read end to end (two pages, about 2.5 minutes, lyrics in LYRICS). Afterwards Cache
   Storage `homr-web-models` held the three WebGPU files (`60f49549`, `50823c06`,
   `18801c1e`).

NOT DONE: a read with the network cut after that first read. It rests on homr-web's code
path above, read, not run.

## Gates (cloud workspace)

- check: 0 errors, 12 warnings.
- vitest `apps/web`: 7472 passed, 2 failed, 5 skipped. Base `308372f8`, same machine:
  7471 passed, 2 failed, 5 skipped. The same two fail on base:
  `insights/insights-blocks-baseline.test.ts` (bass) and (sung). That baseline is stale on
  `Shane` itself since N.289; not this lane's.
- ratchets: OK. score-parser untouched.

## The dictionary: not moved, and why

It would take the build to about 92 MB, but its files change with the app: a new
dictionary hash lands on `Shane` in the same commit as the code that reads it. A separate
host would then have to redeploy in step with each ship, by hand or with a production
branch the connector cannot set. The models never change (a new model invalidates every
accuracy figure measured on 465). Recommended later, as its own lane: the dictionary on the
same host, append-only by hash, with the build check above extended to it.

## If the models ever change

Change the list in `fetch-omr-models.mjs`, push it to a branch named `models-host-<n>`,
deploy `ilya-models` to production from that branch, THEN ship the app. The app's build
refuses to finish until the host serves every file.
