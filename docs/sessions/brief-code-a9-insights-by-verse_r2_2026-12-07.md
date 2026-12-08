# Brief: A9, INSIGHTS counts the song as MELODY prints it (r2, 2026-12-07)

Written by the desk (Opus 5.5). QUEUE row 230 (strophic lane C). r2 applies Fable's review of r1 (`docs/sessions/review-fable-brief-a9-insights-by-verse_r1_2026-12-07.md`, SEND WITH AMENDMENTS: four blocking, seven non-blocking, all taken). Supersedes r1. Read the review before you start: it is the source of every MEASURED figure below.

For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## The ruling

Dann 2026-12-07 22:05, transcribed as written: *"YUes I agree with your recommendation: one report for the whole song as sung"*. Record: `docs/memory/OPEN.md`, "A9, INSIGHTS ON A SONG WITH SEVERAL VERSES". What he agreed to:

- INSIGHTS counts the song exactly as MELODY prints it: every pass, each with its own verse's words, in one report.
- Every count, chart, and watch item covers all of it.
- A flagged moment is named by its bar and its verse, with the ratified tag `markup.verseTag` (EN "%m · verse %v", FR « %m · couplet %v », `i18n.ts:2099`).
- No block per verse and no verse switch.

The details below are the desk's. The lane does not take questions back to Dann.

## What the desk saw (look, then code)

Looked at 2026-12-07 22:0x in the dev server, `packages/score-parser/src/fixtures/strophic-repeat.musicxml` loaded at `http://sunless.localhost:5173` (bars 4 to 9 inside a repeat, three verses under them):

- MELODY prints three passes, verse 2 from «День», verse 3 from «Мгла».
- INSIGHTS reports "You phonate for about 56 s of this 1 min 8 s piece, at ♩ = 60". 68 s is two passes, not MELODY's three. Fable measured the same: 136 quavers elapsed today, 184 in `render.score`.

Code, read at `Shane` `2c1fd864`:

- `InsightsPane.svelte:179`: `analysisScore = scoreInPerformanceOrder(readingScore).score`. That unfolds the repeat once and keeps the same event ids on each pass (`packages/score-parser/src/performance-order.ts`, header).
- `:180-187`: `buildUnderlayResolvers(readingScore, 1, ...)`. Verse 1 only, so every pass is read with verse 1's vowels.
- `:198`: `buildWatchList(readingScore, analyzed, 1, ...)`.
- MELODY: `apps/web/src/lib/melody/melody-pages.ts`, `paginateMelody` at `:106-178`, takes `renderScoreOf(score)` (`packages/score-parser/src/render-score.ts`), and for each later place builds that verse's view and resolvers (`:86-87`) under derived ids `<id>~v<k>` (`laterVerse`, `:85-104`).

## The work

1. **One sung score, one analysis.** In a new module (step 5), compute:

   > `sung = renderScoreOf(readingScore)`. `analysisScore = scoreInPerformanceOrder(sung.score).score`.

   The second call is needed. `render.score` is not always the sung order: `planFromRepeats` strips repeat marks only from spans a kept pass touched (`render-score.ts:159-167`), and `planStacked` strips nothing (`:190`). A repeat round bars with one line of words, or none, stays in `render.score` as a drawn repeat (MEASURED, synthetic: `strophic-stacked` plus a repeat round its one-line ending is 128 quavers in `render.score` and 144 sung). On the nine `strophic-*` fixtures the second call returns its input by reference.

   `sung.score` stands wherever the chain reads the notated score today: the first argument of `buildWatchList` (`:198`), the `readingScore` handed to `buildInsights` (`:217`), and `barsFrom` to `noteConditions` (`:231`). On the `'notated'` path `sung.score === readingScore` (`render-score.ts:64-66`), so a one-verse song runs today's chain with no branch. Write none.

   **The vowel resolver routes by id alone**, since `:352` calls it with `{ id }` only. An id containing `~v<k>` resolves through place k's resolvers. Strip the place with `/~v\d+/`, as `melody-pages.ts:154` does, not from the end of the id: a grace note's derived id carries its own suffix after the place (`render-score.ts:326`). An id in `render.liveVerse1Ids` resolves through verse 1's resolver under its bare id, because MELODY draws those bars from verse 1's channels (`melody-pages.ts:153-163`); `strophic-volta-23` has four. Every other id resolves through verse 1's resolvers, with the pairings and drawn underlay `InsightsPane.svelte:188` applies today.

2. **Every consumer reads that one analysis.** Each place `InsightsPane.svelte` hands `analysisScore`, `analyzed`, or `vowelResolver` to a consumer (`:191`, `:198-199`, `:212-217`, `:229-231`, `:257`, `:277`, `:281`, `:330`, `:341`, `:351-352`, `:371`) now receives the new score, analysis, and resolver.

   **`buildWatchList` takes `sung.score` first, and its verse argument stays 1.** Why: it joins every analysed id against its first argument's `vocalLine` and skips what it does not find (`watchlist.ts:407`, `if (!ev || !ev.pitch) continue;`), so handed `readingScore` every later-pass entry vanishes with no error. It reads words with `collectScoreWords(parsed, verseNumber)` (`:369`), and in `render.score` every verse's words are verse 1 (MEASURED on the three done-when fixtures). An entry's bar comes from `sung.score.measures[...].number` (`:517-522`), the printed number.

3. **A flagged moment names its verse.** An event in a later place carries `markup.verseTag` filled with its printed bar number and its place; an event in place 1 is named as today. The tag goes into the existing bar slot, so a sentence that already says "Bar" or "m." reads "Bar 7 · verse 2: ..." and "m. 7 · verse 2 · G4". No new string. Surface by surface:

   | # | Surface | Where | Tag |
   |---|---|---|---|
   | 1 | The comment tag, `loupe.measureTagShort` then the pitch | `InsightsPane.svelte:273-275` | Yes |
   | 2 | `barOf` in `insights.r2.fr1.one` | `singer-blocks.ts:230` | Yes |
   | 3 | A finding's `measure`, from `WatchEntry.bar`, and the `watch.line.*` templates | `insights.ts:475`, `i18n.ts:2356` | Yes |
   | 4 | The sustained note and the first note outside the range | `singer-page.ts:88`, used at `singer-blocks.ts:170`, `:178` | Yes |
   | 5 | The key lines | `key-suggest.ts:173` | Yes |
   | 6 | `passaggioBars`, behind "Notes in eleven bars sit near your passaggio" | `insights.ts:799` | No. Each printed bar counts once, however many verses sing it. |
   | 7 | `untrustedMeasures` | `insights.ts:534` | No. Each printed bar is listed once. |

   Rows 6 and 7 are DESK DEFAULT, recorded in `OPEN.md` under the A9 ruling. Any further bar label the lane finds follows rows 1 to 5 and is listed in the report.

4. **Reuse, do not fork.** Lift the part both documents need, the view and its resolvers for a place (`melody-pages.ts:86-87`), into a shared function in `apps/web/src/lib/analysis/` or `$lib/melody/`. Do not share `laterVerse`'s analysis (`:88-91`): it runs the whole song once per verse, and INSIGHTS runs one analysis over `sung.score`. MELODY's output stays byte-identical (`strophic-byte-baseline.test.ts` and the rest of MELODY's tests pass unchanged).
5. **Ratchet.** `InsightsPane.svelte` is at its ceiling, 668 of 668 (`scripts/ratchets.json:18`). The new work goes in a module; the pane's line count does not rise. If it must, stop and report rather than move the ratchet.
6. **Leave alone, and say so in the report.**
   - The notated score MELODY draws for a one-verse song; the Loupe; TEXT; the key search's own logic (it receives the new score at `:330` and nothing else changes in it).
   - MELODY's box, which builds its watch list for verse 1 over the notated score (`MarkupPane.svelte:743`), and MELODY's key ruler, which searches `scoreInPerformanceOrder(printedReading)` (`transposition-ruler.ts:310`). After this lane the two documents can disagree on a strophic song, against "one set of gates for both documents" (`insights.ts:282`). Not fixed here; the desk opens a QUEUE row.
   - A repeat marked for more passes than there are verses. `strophic-repeat` with `repeatTimes: 4` is 232 quavers today and 184 in `render.score`: the fourth pass is dropped, so INSIGHTS falls from four passes to three. That matches MELODY and the ruling. State it; do not fix it.

## Done when

1. Every existing INSIGHTS test passes unchanged. No test mounts `InsightsPane.svelte`, so a new test calls the new module and compares its score, analysis, resolver output, and watch list with today's chain written out in the test, deep-equal, on a one-verse song and on a one-verse song with a repeat.
2. Elapsed length in quavers, `totals.elapsed` (`phonation.ts:372`), equals:

   | Fixture | Today | After | Sung after |
   |---|---|---|---|
   | `strophic-repeat` | 136 | 184 | 160 |
   | `strophic-stacked` | 64 | 128 | 112 |
   | `strophic-volta-23` | 104 | 104 | 104 |

   And the duration INSIGHTS states on `strophic-repeat` (the only one with a tempo mark) is 1 min 32 s at ♩ = 60, from 1 min 8 s. `strophic-stacked` and `strophic-volta-23` state no duration (`insights.ts:544-545`). `strophic-volta-23` does not move in length; only its vowels move.
3. On the same three fixtures, per-vowel length in quavers equals, exactly, the sum over places of each place's own vowels, computed in the test independently of the new path: for place k, only the bars `render.bars` gives place k, read through that verse's view.
4. A watch-list item or comment on a later-pass event carries "%m · verse %v" in English and « %m · couplet %v » in French; one on a place-1 event carries no tag. Rows 6 and 7 of step 3's table name each printed bar once.
5. MELODY is byte-identical before and after on every strophic fixture.
6. Gates 3, 4, and 5 and the ratchets pass. Report the counts.
7. Pictures, desktop, English and French: INSIGHTS on `strophic-repeat.musicxml`, both pages, before and after; one picture of a verse-tagged item. Phone, English: the same pages after.
8. A report, `docs/sessions/report-cloud-lane-N-a9-insights-by-verse_r1_2026-12-07.md`, quoting code with file and line. It states the before and after figures of done-whens 2 and 3; how many of the comments shown on `strophic-repeat` differ only by verse (merge none); the key search's time on `strophic-repeat` before and after; every item of step 6; and what was not measured.
