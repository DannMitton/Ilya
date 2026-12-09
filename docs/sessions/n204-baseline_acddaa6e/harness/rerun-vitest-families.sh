#!/bin/bash
# usage: revit.sh <clone> <outdir> <TZ>   (the repaired vitest loop of capture.sh, run alone)
ROOT=$1; OUT=$2; export TZ=$3 ILYA_REPO_ROOT=$1 CAPTURE_OUT=$2
H=/home/user/Ilya/docs/sessions/n204-baseline_acddaa6e/harness
cd /home/user/Ilya/apps/web
for f in melody text i18n; do echo "== vitest: $f"; pnpm exec vitest run --config $H/vitest.capture.config.mts $H/$f.capture.ts 2>&1 | grep -E "Tests |Test Files"; done
