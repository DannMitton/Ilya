# Report: code the words the reader threw away (lane 1)

Brief: `brief-code-the-words-the-reader-threw-away_r2_2026-12-01.md`. Branch `cloud-lane-93`, cut from `Shane` at `0ab7d1fd`. One section per step, one commit per step.

## Baselines, measured on this base before any code (0ab7d1fd, clean tree, Linux, `pnpm install --frozen-lockfile`)

| Gate | Figure |
| --- | --- |
| Gate 4, web unit suite (`apps/web`, `pnpm test`) | 374 files, 7001 passed, 5 skipped (7006) |
| Gate 5, score-parser (`packages/score-parser`, `pnpm test`) | 45 files, 913 passed, 5 skipped (918) |
| Type check (`svelte-check`) | 0 errors, 12 warnings |
| `node scripts/ratchets.mjs` | exit 0 |
| `apps/web/src/routes/+page.svelte` | 5,533 lines, ceiling 5,533 |
| `packages/score-parser/src/types.ts` | 1,000 lines, no ceiling (1,000-line limit) |

The code under `apps/` and `packages/` is identical to the brief's tree (`git diff f96bc63 HEAD -- apps packages scripts` is empty). The brief's own figures for gate 4 and gate 5 are not quoted anywhere above; these are the lane's.

Reading "gate 4" and "gate 5" as the web suite and the score-parser suite comes from `docs/memory/ENVIRONMENT.md` (`gate 4 web-test`, `gate 5 score-parser`). The ship script that defines the gates is not in this repository, so that mapping is read from the memory file and not from the script. NOT ESTABLISHED against the script itself.

## Step 0: the spike

**Result: both passed.** Type check 0 errors and 12 warnings (the baseline); `pnpm ratchets` exit 0; no line added to `+page.svelte` or `types.ts`; no ceiling raised; no `.bak` file.

Built:

- `CarriedWord` and `ScoreWithUnseatedWords` beside `ScoreWord` in `apps/web/src/lib/score/vowel-resolver.ts`. `ScoreWithUnseatedWords` is `ParsedScore & { unseatedWords?: readonly CarriedWord[] }`.
- The cast inside `collectScoreWords`, for verse 1 only, which splices each carried word in at its `at`.
- An empty third reader: `withUnseatedWords` in `apps/web/src/lib/score/ingestion/ingest.ts`, wired outside `withExtenders` at the one MusicXML seam, returning `{ ...result, score }` with the property set. Its body is `readCarriedWords`, a stub in the new `apps/web/src/lib/omr/carried-words.ts` that returns an empty list, so a file with no field comes back by reference.

DESK DEFAULT, his to overrule: the brief names the property type as `readonly CarriedWord[]` and gives the carried word's shape as `{ raw, clean, slots: [], cells: [] }`. It also needs the word count the word stands after. I made `CarriedWord` a record `{ at, word }`, with `word` the exact shape the brief gives, so the anchor does not ride on the `ScoreWord` itself. Reversible: it changes one interface.

Checked after the build: the `src/lib/score` test folder, 86 files, 1551 passed. The full gates are run again at the last step, as the brief asks.

Not exercised yet, because the reader is empty: whether the property survives each deriving function (the brief's list of seven), which step 2 tests.
