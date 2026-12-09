#!/bin/sh
# Builds the models host (README.md beside this file): the five homr model files,
# fetched and checked by SHA-256, with homr-web's NOTICE and LICENSE beside them.
set -e
OMR_MODELS_STRICT=1 OMR_MODELS_DEST=public/omr/models node ../../apps/web/scripts/fetch-omr-models.mjs
cp ../../third_party/homr-web/NOTICE public/omr/models/NOTICE-homr-web.txt
cp ../../third_party/homr-web/LICENSE public/omr/models/LICENSE-homr-web.txt
cp index.html public/index.html
