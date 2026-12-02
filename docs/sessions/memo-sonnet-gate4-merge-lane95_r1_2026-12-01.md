# Gate 4 and gate 5 on the lane 95 merge result, with scipy

Tree: aece229a0b01f0b437c4a2d7b923eb80763b8016 (Shane 8ccb7a8b merged with cloud-lane-95 f78229bf)
scipy: 1.18.1 (already present). node v22.23.5, pnpm 10.28.0.

## Gate 4 (`pnpm --filter @ilya/web test`)

```
 Test Files  380 passed (380)
      Tests  7123 passed | 1 skipped (7124)
```

Vitest duration 694.56s; wall time 11m36.934s.

## Gate 5 (`pnpm --filter @ilya/score-parser test`)

```
 Test Files  45 passed (45)
      Tests  913 passed | 5 skipped (918)
```

Vitest duration 12.68s; wall time 0m14.489s.

No failures in either suite.

## Commands run

```
node -v; pnpm -v; python3 -c "import scipy; print(scipy.__version__)"
mkdir -p /home/claude/gate95 && git -C /home/claude/dannmitton/ilya archive aece229a0b01f0b437c4a2d7b923eb80763b8016 | tar -x -C /home/claude/gate95
cd /home/claude/gate95 && git init -q && git add -A && git -c user.email=a@b.c -c user.name=g commit -q -m gate
cd /home/claude/gate95 && pnpm install --frozen-lockfile
cd /home/claude/gate95 && pnpm --filter @ilya/web test
cd /home/claude/gate95 && pnpm --filter @ilya/score-parser test
```

The git init and commit ran inside /home/claude/gate95 only, not in the clone. Svelte a11y warnings were printed during gate 4 and did not affect the result.
