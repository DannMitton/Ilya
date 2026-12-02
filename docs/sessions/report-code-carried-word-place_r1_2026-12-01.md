# Report: a carried word counts the folds the reader already made

r1, written 2026-12-02 on branch `cloud-lane-95`, cut from `ab6d62a7` (lane 93's tip). Brief: `brief-code-carried-word-place-counts-folds_r2_2026-12-01.md` on `origin/Shane`. Nothing under `docs/memory/` was edited.

## Step 1: the settling test failed on the code as built

The fault reproduces. Test: `carried-words-ingest.test.ts`, `describe('the place holds through a fold the READER made, through applyUnderlay …')`. It builds the page with `seatPage` and a `Seams.clitics` that calls `в` a proclitic, then runs `applyUnderlay`, `joinPages`, `markCarriedWords`, and `lyricsOf`. It does not pass `at` or `given` by hand.

The three preconditions held, and each is asserted before the text:

- `seated.stats.clitics.folded` is 1.
- The seated word at the fold holds U+00A0.
- `carried[0].at` is 2 (at least 2).

Printed on `ab6d62a7` unchanged (commit `c2c95436` holds the test alone):

```
Expected: "в мир дом ах ты"
Received: "в мир ах дом ты"
```

The one-page test and the two-page test (fold on page 1, «ах» on page 2) both failed this way, which is Fable's trace. So the stop condition did not apply.

## Step 2: the fix

`underlay-song.ts`, the carried loop. Each page word weighs 1 plus the U+00A0 characters in its syllables' text. Two running numbers: `weighted` offsets a place across pages; `given` stays the raw word count.

**One departure from the brief, and why.** The brief names the offset across pages. The one-page test also needs the place INSIDE the page weighted: `c.at` is the raw count of page words before the left-out token (`underlay-words.ts:160`), so with the fold on the same page the offset alone leaves «ах» at 2, which the arrival reads as "after «в мир»". I therefore weight the page's first `c.at` words too. Without it the one-page test still fails. This is a reading of the code, confirmed by the test, not a change to any vowel rule or note seating.

## Sites that count the number, after the change

| Site | Number after the change |
|---|---|
| `underlay-words.ts:148, :160, :162, :183` | Unchanged: the raw count of page words pushed so far. A fused pair counts once. |
| `underlay-song.ts` carried loop | Changed: `at` is the weighted count (a fused pair is two), over all earlier pages plus the page's words before the token. `given` is unchanged, the raw count. |
| `carried-words.ts:66-68` and the guard at `:79` | Unchanged: `countLyricWords` counts a fused pair once and is compared with the raw `given`, so a song with a fold is not refused. |
| `ingest.ts:185` (read) | Unchanged. NOT re-read in this lane beyond confirming no test in `omr` or the web suite broke. |
| `vowel-resolver.ts:345-355` (read back) | Unchanged logic. It counts 1 plus each U+00A0, which now matches what was written. Comment only. |

`carried-words-ingest.test.ts:169` (the arrival's fusing) passes. The compensation at `vowel-resolver.ts:352` is untouched.

Comments updated: `carried-words.ts` (the place and the guard's count), `underlay-song.ts` (the record's `carried` doc and the loop), `vowel-resolver.ts` (`withCarried`).

## Done when

1. The step 1 test exists, routes through `applyUnderlay`, asserts its three preconditions and the whole text. It failed as built.
2. It passes after the fix. `carried-words-ingest.test.ts` passes whole (26 of 26).
3. The two-page test, fold on page 1 and «ах» on page 2, exists and passes.
4. Gate 4, `pnpm --filter @ilya/web test`: 379 files passed, 7105 tests passed, 5 skipped (7110). **scipy was NOT present** (`python3 -c "import scipy"` raised `ModuleNotFoundError`). `burg.test.ts` says its tests 1 and 3 are skipped where Python lacks scipy; I did not trace which of the 5 skips are those.
5. Gate 5, `pnpm --filter @ilya/score-parser test`: 45 files passed, 913 tests passed, 5 skipped (918). **scipy was NOT present**, as above. Whether any of these 5 skips depends on scipy is NOT ESTABLISHED.

## Not established

- Whether «Средь шумнаго бала случайно,» has the failing shape. Not measured.
- A left-out unit that itself holds a fold is still not carried (`isCarriable`, `carried-words.ts:101`). Out of scope, still owed as its own row.
- What a singer sees in the running app. No build was looked at.
- A page word whose syllable text holds U+00A0 for any reason other than the reader's fold would also weigh two. `underlay-clitics.ts:128` is the only writer found by the brief's search; I did not repeat the search.

## Addendum, 2026-12-02: gate 3, the type error gate 4 could not see

Gate 3 is `pnpm --filter @ilya/web check`. I ran it on `4ea02323`, before changing anything.

**Before the fix, gate 3 reported the error.** Exact line: `svelte-check found 3 errors and 12 warnings in 6 files`. The three errors were all in `carried-words-ingest.test.ts`, at `:241:42`, `:253:62`, and `:253:69`, each reading `Property 'ms' is missing in type 'Omit<UnderlayPage, "ms">' but required in type 'UnderlayPage'.` Gate 4 passed on the same tree (379 files, 7105 tests), so vitest does not type-check and gate 4 cannot see this class of error. **Gate 3 covers test files.** It was my omission not to run it in the first report.

**The fix.** `seatedPage` (`carried-words-ingest.test.ts:232`) now returns `seatPage`'s result spread with `ms: { prepare: 0, read: 0, seat: 0 }`, typed `UnderlayPage`, as `underlay-page.test.ts:193` and `underlay-extender.test.ts:147` do. The precondition at the old line 239 now asserts `carried[0].text` is `ах` and `carried[0].at` is exactly 2.

**After the fix.**

- Gate 3: `svelte-check found 0 errors and 12 warnings in 5 files` (exit 0). The 12 warnings are unchanged and none is in this file.
- Gate 4: `Test Files  379 passed (379)` and `Tests  7105 passed | 5 skipped (7110)`. scipy was NOT present, as before. The test count is the same because the change adds assertions, not tests.
