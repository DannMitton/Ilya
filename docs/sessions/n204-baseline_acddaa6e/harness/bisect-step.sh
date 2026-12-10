#!/bin/bash
# bisect step: run the harness melody capture at this commit, compare one file with the b2869772 capture
F=$1   # fixture path
W=/home/user/bis; cd $W
H=docs/sessions/n204-baseline_acddaa6e/harness; mkdir -p $H; cp /home/user/Ilya/$H/*.ts /home/user/Ilya/$H/*.mts $H/ 2>/dev/null
OUT=/tmp/bisout; rm -rf $OUT; mkdir -p $OUT
pnpm install --frozen-lockfile >/dev/null 2>&1 || exit 125
cd apps/web
ILYA_REPO_ROOT=$W CAPTURE_OUT=$OUT pnpm exec vitest run --config $W/$H/vitest.capture.config.mts $W/$H/melody.capture.ts >/tmp/bis.log 2>&1 || exit 125
N=$(echo "$F" | sed 's#/#__#g').pages.svg
[ -f $OUT/family1-melody/$N ] || exit 125
cmp -s $OUT/family1-melody/$N /home/user/Ilya/docs/sessions/n204-baseline_b2869772/capture/family1-melody/$N
