# Lane 124 reference capture (families 1 to 9)

This folder holds the lane 122 harness outputs taken at lane 124's part B commit, `b3a534b5`. The lane's head, `e51f8413`, adds only part C (`.nvmrc`, `engines.node` in the root `package.json`, and `.github/workflows/ci.yml`), which no family captures. The next lane compares against this folder.

- Base: lane 123's head, `86eaf87d` (branch `cloud-lane-123`), compared with `docs/sessions/n204-baseline_lane123/`.
- Build: `VERCEL_GIT_COMMIT_SHA=cfec1edba3fc384fd96e2eab57923ffe31d099c0` (the same stamp lane 123 used, so the stamp footprint matches), `TZ=UTC`, node v22.23.5, pnpm 10.28.0, in a fresh clone (`/tmp/w/clone`). Harness run from the lane tree, as lane 122's repair requires.
- Manifest: 268 files, `MANIFEST.sha256` sha256 starts `640e5c769d5f00b0`.

## Against lane 123's reference

- Families 1, 2, and 3: byte-identical.
- Family 4: all six `*.sheets.html` byte-identical; PDF page counts equal (text 1, markup 2, insights 3 in English and 4 in French). The PDFs differ only in their dates.
- Family 5: `saved-voice.{en,fr}.json` byte-identical; binder member names and sizes equal (the binders differ only by the random song id).
- Family 6: 1,448 keys in both. Four keys differ, all ruled: `app.title` (B1), `calib.characteristics.passaggioPrimaryLabel`, `calib.characteristics.passaggioSecondaryLabel`, and `voiceIntake.top.stem` (B3). B2 is a comment and B4 is not in the table.
- Families 7 and 9: `index.html` and `notation-font-lab.html` (the static title, B1), `manifest.webmanifest` (B1), and one content chunk, `Bw-B8B3i.js` (was `B5ZhHrsL.js`, 1 byte smaller), which holds all four ruled strings. Seven more chunks change name only, at the same size, because they import it. `buildDirBytes` is 1 byte smaller.
- Family 10: not run in full. A targeted run of five chromium specs (`page-name`, `voice-stations`, `voice-links`, `voice-pane`, `welcome-sheet`) passed 68 of 68 at `b3a534b5`; log in `family10-targeted-playwright.log`.

See `docs/sessions/report-code-n204-lane-124_r1_2026-12-09.md`.
