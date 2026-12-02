# Gate 4 measured on the lane 93 and lane 94 merge results

Measured 2026-12-01 on a Linux cloud machine (2 cores, Node v22.23.5, pnpm 10.28.0, vitest v4.1.6). scipy 1.18.1 was present in both runs. I did not run without scipy, because scipy was installed; the figures below are the with-scipy kind.

## Figures (summary lines verbatim)

| Merge result | Tree | Test Files line | Tests line | Wall time |
|---|---|---|---|---|
| lane 93 + Shane b7fa1b45 | 6b5a87bb8eb43a19ca04b81cc6312c60fa6e57a2 | ` Test Files  380 passed (380)` | `      Tests  7110 passed \| 1 skipped (7111)` | 661 s (vitest Duration 658.34s) |
| lane 94 + Shane b7fa1b45 | 72b7b701e1889a044b382ef12f56a564838b053a | ` Test Files  375 passed (375)` | `      Tests  7019 passed \| 1 skipped (7020)` | 655 s (vitest Duration 653.65s) |

Both runs exited 0.

## Caveat that changes how the figures read

`git archive` produces a tree with no `.git`. The first run (lane 93, no `.git`) printed `Test Files  3 failed | 377 passed (380)` and `Tests  6447 passed | 1 skipped (6448)`. The three failing files were `src/lib/melody/markup-pages.test.ts` (`git ls-files failed ... Command failed: git ls-files -z -- *.musicxml`), `src/lib/melody/strophic-byte-baseline.test.ts` (`Command failed: git ls-files -z -- *.musicxml`), and `src/lib/score/ingestion/fixture-rule.test.ts` (`Command failed: git rev-parse --show-toplevel`). They fail at collection, so their tests do not count. I then ran `git init`, `git add -A`, and one local commit inside each extracted directory (not in the original clone) and re-ran. The figures in the table are from the re-runs. The lane 94 run was made only after `git init`; I did not measure lane 94 without `.git`.

## Commands

```
node -v; pnpm -v; python3 -c "import scipy; print(scipy.__version__)"
mkdir -p /home/claude/gate4/lane93 /home/claude/gate4/lane94
git -C /home/claude/dannmitton/ilya archive 6b5a87bb8eb43a19ca04b81cc6312c60fa6e57a2 | tar -x -C /home/claude/gate4/lane93
git -C /home/claude/dannmitton/ilya archive 72b7b701e1889a044b382ef12f56a564838b053a | tar -x -C /home/claude/gate4/lane94
# apps/web/package.json confirmed present in both
cd /home/claude/gate4/laneNN && pnpm install --frozen-lockfile
cd /home/claude/gate4/laneNN && git init -q && git add -A && git commit -qm snapshot   # local identity flags only
cd /home/claude/gate4/laneNN && pnpm --filter @ilya/web test
```

Both `git archive` calls worked on the bare tree hashes, so no `merge-tree` re-run was needed. The first lane 93 run was interrupted by a server restart; I killed the surviving vitest process and re-ran from the start, so all wall times are from uninterrupted runs. Logs: /home/claude/gate4/run93_nogit.log, run93_git.log, run94.log.
