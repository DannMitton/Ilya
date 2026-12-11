# Lane 133 reference capture (families 1 to 9)

Harness: lane 122's (`n204-baseline_acddaa6e/harness/`, unchanged). Taken at lane 133's head before its last two i18n commits (the Tessitura heading is in family 6 only; family 6 here is retaken at the final head `9141b57c`). Build: `VERCEL_GIT_COMMIT_SHA=cfec1edba3fc384fd96e2eab57923ffe31d099c0`, `TZ=UTC`, node v22.23.5, pnpm 10.28.0, separate worktree.

- Base for comparison: `79901d3e` (A0 stack commit). Its capture is not kept in the tree.
- Families 1, 2, 3: byte-identical to the base. Family 4: page counts and byte sizes equal; the PDF hashes differ (PDF dates). Family 5: voice stores byte-identical; binder members equal except the random song id.
- Family 6: seven lines differ from the base (see the report), 1,456 keys.
- Family 7: 213 files both; 266,438,261 to 266,436,853 bytes (-1,408). Non-hashed paths: the same set; only `index.html` and `notation-font-lab.html` changed (they carry chunk names). Worker chunks unchanged. Family 8 (precache list) identical. Family 9: only `buildDirBytes`.
