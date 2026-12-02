# Report: code, the strings row

Brief: `brief-code-strings-row_r2_2026-12-01.md`. Branch `cloud-lane-96`, cut at `a2b3d8b5`, the tip of `Shane`. Working tree was clean at the start. Nothing under `docs/memory/` was touched, and no key was renamed or added.

## Commits

One step per commit, in order:

1. `8bc88b2`: step 1, `intake.pdf.noText` and `upload.status.readingPage` in both languages, plus the two Playwright pins.
2. `0258d69`: step 2, `upload.err.wasmLoadFailed`, `upload.err.msczWasmLoadFailed`, `storage.saveFailed.generic`, and `storage.none` in both languages.
3. `1b0edf3`: step 3, the Guide's figure 25: French caption, French alt, English alt.
4. This report, committed last.

## What changed

- `i18n.ts` strings now read as the brief's tables say. The French in `noText` and `readingPage` is « l’imprimé ». Step 2's French is « Rechargez Ilya et réessayez » (twice), « lorsque vous fermerez cet onglet », and « de cet onglet ».
- `intake.pdf.noText` already wrote its apostrophes as `’` escapes, so I kept that convention on that line. The other five lines carry the literal U+2019 character, as they did before.
- The two Playwright pins now hold `Reading the print`: `apps/web/e2e/heic-offline.test.ts:77` and `apps/web/e2e/heic-reader-path.test.ts:16`.
- The Guide's French caption and both alt texts were extracted by script from `OPEN.md` lines 5576 to 5578, not retyped. That keeps every apostrophe U+2019.

**DESK DEFAULT.** The old French caption has a no-break space before its colon, so my first match failed on the plain space. The script stopped partway through step 3. The French alt had been written and the caption had not. I finished the remaining two edits with a pattern match and committed all of step 3 once, so the history shows one clean commit.

## Whether the two Playwright pins passed before or passed stale

NOT ESTABLISHED by a run: I did not run the Playwright suite, and the brief's gates do not include it. **Read from the code:** both pins were alternations, `/Ilya is reading the notes off your page|Reading the page/`. A match on the first alternative would pass whatever the second said. So they were not testing the string I changed unless the first alternative did not appear. The brief's own list of what the desk could not establish names this question as open, and it stays open.

## Grep 1: old fragments across `apps` and `packages`

Run with `grep -rnF`, excluding `node_modules`, `.svelte-kit`, `build`, and `dist`.

English: `Reading the page`, `picture of a page`, `Reload the page`, `leave this page`, `closing the page`.

```
(no output)
exit=1
```

French: `image de page`, `Lecture de la page`, `Rechargez la page`, `quittez cette page`, `fermeture de la page`.

```
(no output)
exit=1
```

Exit 1 is grep's code for no match.

## Grep 2: `закалённому` across `apps`

```
0
```

## Grep 3: U+0027 in the French lines this lane touched

For each of the six `i18n.ts` keys, I extracted the `fr:` value and counted lines still holding a typewriter apostrophe:

```
'intake.pdf.noText' apostrophes in fr value: 0
'upload.status.readingPage' apostrophes in fr value: 0
'upload.err.wasmLoadFailed' apostrophes in fr value: 0
'upload.err.msczWasmLoadFailed' apostrophes in fr value: 0
'storage.saveFailed.generic' apostrophes in fr value: 0
'storage.none' apostrophes in fr value: 0
```

The Guide's new French caption and alt: the count of added lines containing U+0027 is `0`. The old caption's typewriter apostrophes (`l'accent`, `n'est`) left with it.

## Gates

`pnpm install --frozen-lockfile` was run first on this fresh clone.

| gate | command | result | scipy |
|---|---|---|---|
| 3 | `pnpm --filter @ilya/web check` | exit 0, `svelte-check found 0 errors and 12 warnings in 5 files` | not applicable to this gate |
| 4 | `pnpm --filter @ilya/web test` | `Test Files 380 passed (380)`, `Tests 7119 passed \| 5 skipped (7124)` | **absent** (`ModuleNotFoundError: No module named 'scipy'`) |
| 5 | `pnpm --filter @ilya/score-parser test` | `Test Files 45 passed (45)`, `Tests 913 passed \| 5 skipped (918)` | **absent** |

I did not read the 12 warnings. The `LearnContent.svelte` tabindex warnings in gate 4's log are the only ones I saw by name.

## Did gate 4's count move

**The total did not move.** `STATE.md` line 19 records the previous measurement on the merged lane-95 tree: `7123 passed | 1 skipped (7124)` with scipy 1.18.1. Today's total is 7124 as well. My change adds no tests and removes none, which matches the brief's expectation.

The split differs: 4 fewer passed and 4 more skipped (7119 and 5, against 7123 and 1). That is the sandbox lacking scipy. **INFERENCE, not measured here:** `burg.test.ts:6` says its tests 1 and 3 are NOT RUN where Python lacks numpy or scipy, which is consistent with the shift, but I did not itemise which tests skipped, and the unit pins the brief names reference keys, not text. I did not run gate 4 on the parent commit, so there is no same-sandbox baseline. The comparison rests on the recorded figure.

Gate 5 matches its recorded baseline exactly: `913 passed | 5 skipped (918)`.

## What I left alone, as the brief says

- The Guide's other ten "the paper" and three « le papier ».
- `i18n.ts:1163`, `:914`, `:925`, and `:1177`.
- `loupe.apertureResize`.
- The «ё» lesson: its content is removed from the Guide's caption at `:183` and not relocated, as the brief states, and it is owed a home in both languages.

## Not established

- Whether the two Playwright tests passed before the change or passed stale (see above).
- Whether a singer reads `storage.saveFailed.generic` as a warning about moving between MELODY and TEXT. The brief says this was never measured.
