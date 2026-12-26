# The models host

A Vercel project of its own (`ilya-models`), built from this folder, that serves the
five homr model files Ilya reads a scan with. The app's deployed build reads them from
here (`PUBLIC_OMR_MODELS_BASE` in `apps/web/.env.production`), so the app's builds
no longer carry about 213 MB each.

**Why a project, not Vercel Blob.** On the Hobby plan, Blob includes 10 GB of transfer a
month, and past it Blob stops for 30 days. A project's static files share the plan's
100 GB of Fast Data Transfer, the same pool that served these files from the app before.
One deployment holds them, so Deployment Storage carries them once instead of once per
preview build.

**What it serves.** `/omr/models/<sha256>/<file>`, homr-web's layout, with
`Access-Control-Allow-Origin: *` and a one-year immutable cache (each path names its
SHA-256, so its bytes never change). homr-web keeps each file in the browser's Cache
Storage (or OPFS) after the first read, so reading a scan still works offline.

**How it builds.** `build.sh` runs `apps/web/scripts/fetch-omr-models.mjs` with `OMR_MODELS_DEST`, which
downloads the files from the `omr-models-465` release and checks each SHA-256, then
the homr-web NOTICE and LICENSE are copied beside them.

**It never deploys on a push** (`git.deploymentEnabled` is false for every branch). It
needs a new deployment only when the list of models in `apps/web/scripts/omr-models.json` changes.
Then deploy it to production from the branch that carries the change (the Vercel
dashboard's project page, or the connector's `create_deployment` with that ref and
`target: production`), BEFORE the app build that names the new files ships. The app's
build checks the host (`OMR_MODELS_STRICT=1`) and stops if any file is missing.
