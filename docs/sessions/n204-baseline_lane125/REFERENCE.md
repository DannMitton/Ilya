# Lane 125 reference capture (families 1 to 9)

This folder holds the lane 122 harness outputs (the copy in `n204-baseline_acddaa6e/harness/`, unchanged) taken at lane 125's head, `8d6e27ae`. The next lane compares against this folder.

- Base: lane 124's head, `a15baeb4` (branch `cloud-lane-124`), compared with `docs/sessions/n204-baseline_lane124/`.
- Build: `VERCEL_GIT_COMMIT_SHA=cfec1edba3fc384fd96e2eab57923ffe31d099c0` (the stamp lanes 123 and 124 used), `TZ=UTC`, node v22.23.5, pnpm 10.28.0, in a separate worktree (`/tmp/wt`) at `8d6e27ae`. Vitest families run from the lane tree, as lane 122's repair requires.
- Manifest: 268 files, `MANIFEST.sha256` sha256 starts `6bd93737bef83a96`.

## Against lane 124's reference

- Families 1 and 3: byte-identical.
- Family 2: `approval-corpus.ipa.txt`, `approval-corpus.vs-committed.txt`, and `summary.json` byte-identical. `poem-library.ipa.txt` differs in 180 lines in 61 poems (step 6, expected). Sorted in `docs/sessions/lane-125-step6-changed-lines.txt`: 178 hold «…», 1 holds a parenthesis, 1 holds a curly quote, 0 hold none; no line loses a stress mark.
- Family 4: all six `*.sheets.html` byte-identical; PDF page counts equal (text 1, markup 2, insights 3 in English and 4 in French).
- Family 5: `saved-voice.{en,fr}.json` byte-identical; binder member names and sizes equal (the binders differ only by the random song id).
- Family 6: byte-identical (1,448 keys).
- Family 7: 213 files before and after; total 266,431,359 bytes before, 266,433,101 after (+1,742). Non-hashed paths: the same set, none with changed bytes. Worker chunks: `metre.worker` 17,165 to 17,549 bytes (+384), `underlay.worker` 16,242 to 16,628 (+386); the other workers are unchanged.
- Family 8: byte-identical.
- Family 9: only `buildDirBytes` (+1,742).
- Family 10: not run in full. A targeted run of twelve chromium specs at `8d6e27ae` gave 108 passed and 1 failed (`calibrate-new.test.ts:544`, which passed when run alone at the head and at the base); see the lane report.

See `docs/sessions/report-code-n204-lane-125_r1_2026-12-10.md`.
