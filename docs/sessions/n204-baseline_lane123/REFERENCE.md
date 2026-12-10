# Lane 123 reference capture (families 1 to 9)

This folder holds the lane 122 harness outputs taken at lane 123's head, `acd0a37f1f94c751c688ac4e5eaf834b123211f4`. They are byte-identical to the capture of the lane's base, Shane `cfec1edba3fc384fd96e2eab57923ffe31d099c0`, under the comparison rules in `docs/sessions/n204-baseline_acddaa6e/REFERENCE.md`.

- Build: `VERCEL_GIT_COMMIT_SHA=cfec1edba3fc384fd96e2eab57923ffe31d099c0`, TZ=UTC, node v22.23.5, pnpm 10.28.0.
- Families 1, 2, 6: byte-identical to base.
- Family 3: identical.
- Family 4: `sheets.html` identical, page counts equal (PDFs differ only in dates).
- Family 5: voice JSON identical, binder member names and sizes equal (binders differ only by random song id).
- Families 7 to 9: same file lists.
- Family 10 (Playwright): not run.
- Lane 122's reference base (`acddaa6e`) differs from this lane's base by more than step-1 files, so I captured `cfec1edb` myself as the base.

See `docs/sessions/report-code-n204-lane-123-dead-code_r1_2026-12-10.md`.
