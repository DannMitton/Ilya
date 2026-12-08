# Brief: A9, INSIGHTS counts the song as MELODY prints it (r1, 2026-12-07)

Written by the desk (Opus 5.5). QUEUE row 230 (strophic lane C). For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## The ruling

Dann 2026-12-07 22:05, transcribed as written: *"YUes I agree with your recommendation: one report for the whole song as sung"*. Record: `docs/memory/OPEN.md`, "A9, INSIGHTS ON A SONG WITH SEVERAL VERSES". What he agreed to:

- INSIGHTS counts the song exactly as MELODY prints it: every pass, each with its own verse's words, in one report.
- Every count, chart, and watch item covers all of it.
- A flagged moment is named by its bar and its verse, with the ratified tag `markup.verseTag` (EN "%m · verse %v", FR « %m · couplet %v », `i18n.ts:2099`).
- No block per verse and no verse switch.

## What the desk saw (look, then code)

Looked at 2026-12-07 22:0x in the dev server, `packages/score-parser/src/fixtures/strophic-repeat.musicxml` loaded at `http://sunless.localhost:5173` (bars 4 to 9 inside a repeat, three verses under them):

- MELODY prints three passes, verse 2 from «День», verse 3 from «Мгла».
- INSIGHTS reports "You phonate for about 56 s of this 1 min 8 s piece, at ♩ = 60" and "the score as sung, including repeats". 68 s is 44 beats plus one repeat of bars 4 to 9: two passes, not MELODY's three.

Code, read at `Shane` `2c1fd864`:

- `InsightsPane.svelte:179`: `analysisScore = scoreInPerformanceOrder(readingScore).score`. That unfolds the repeat once and keeps the SAME event ids on each pass (`packages/score-parser/src/performance-order.ts`, header).
- `:181-186`: `buildUnderlayResolvers(readingScore, 1, ...)`. Verse 1 only, so every pass is read with verse 1's vowels.
- `:198`: `buildWatchList(readingScore, analyzed, 1, ...)`. Verse 1 again.
- MELODY does it right, and this lane copies MELODY: `apps/web/src/lib/melody/melody-pages.ts:120-180` takes `renderScoreOf(score)` (`packages/score-parser/src/render-score.ts`), and for each later place builds that verse's own view (`verseView`), resolvers, and analysis under derived ids `<id>~v<k>` (`laterVerse`, `:85-110`).

## The work

1. **One sung score, one analysis.** For INSIGHTS, take `renderScoreOf(readingScore)`. When its `path` is `'notated'` (one sung verse, or no later pass kept), change nothing: today's `scoreInPerformanceOrder` path stays, and the output is byte-identical to today's (done-when 1). Otherwise, analyse `render.score`, the score MELODY paginates, with a vowel resolver that reads an event with a derived id `~v<k>` through verse place k's resolvers (as `laterVerse` builds them) and every other event through verse 1's, with the pairings and drawn underlay `InsightsPane.svelte:187` applies today. Do not run `scoreInPerformanceOrder` over the render score a second time; say in the report how you established that the render score already is the sung order for both `'repeats'` and `'stacked'` paths.
2. **Every consumer reads that one analysis.** Each place `InsightsPane.svelte` hands `analysisScore`, `analyzed`, or `vowelResolver` to a consumer (`:191`, `:198-199`, `:212-217`, `:229-231`, `:257`, `:277`, `:281`, `:330`, `:341`, `:351-352`, `:371`): each now receives the render-based score, analysis, and resolver. `buildWatchList`'s verse argument stops being a fixed 1; how it learns an event's verse is the lane's call, stated in the report.
3. **A flagged moment names its verse.** Where INSIGHTS names a bar (a comment's bar, `:281`; the watch list; any other bar label the lane finds), an event in a later place carries the tag `markup.verseTag` with its printed bar number and its place. An event in place 1 is named as today, with no tag. No new string.
4. **Reuse, do not fork.** Lift what `laterVerse` does into a shared function both MELODY and INSIGHTS call, in `apps/web/src/lib/analysis/` or `$lib/melody/`, so the two documents cannot drift. MELODY's output must stay byte-identical (`strophic-byte-baseline.test.ts` and the rest of MELODY's tests pass unchanged).
5. **Ratchet.** `InsightsPane.svelte` is at its ceiling, 668 of 668 (`scripts/ratchets.json:18`). The new work goes in a module; the pane's line count does not rise. If it must, stop and report rather than move the ratchet.
6. **Leave alone.** The notated score MELODY draws for a one-verse song; the Loupe; TEXT; the key search's own logic (it receives the new score at `:330` and nothing else changes in it).

## Done when

1. Every existing INSIGHTS test passes unchanged, and a new test proves that for a song whose `renderScoreOf` path is `'notated'` (one sung verse; and a one-verse song with a repeat), the analysis, the watch list, and the rendered blocks are deep-equal to today's.
2. On `strophic-repeat.musicxml`, `strophic-stacked.musicxml`, and `strophic-volta-23.musicxml`: the piece's duration INSIGHTS states equals the summed length of `render.score`'s measures at the stated tempo, and the test states the number for each.
3. On the same fixtures, per-vowel seconds equal the sum over places of each verse's own vowels (computed in the test from `verseView` per place, independently of the new code path), within one quaver at the stated tempo.
4. A watch-list item or comment on a later-pass event carries "%m · verse %v" in English and « %m · couplet %v » in French; one on a place-1 event carries no tag.
5. MELODY is byte-identical before and after on every strophic fixture.
6. Gates 3, 4, and 5 and the ratchets pass. Report the counts.
7. Pictures, desktop, English and French: INSIGHTS on `strophic-repeat.musicxml`, both pages, before and after; one picture of a verse-tagged item. Phone, English: the same pages after.
8. A report, `docs/sessions/report-cloud-lane-N-a9-insights-by-verse_r1_2026-12-07.md`, quoting code with file and line, stating the before and after duration and per-vowel figures on the three fixtures, and saying what was not measured.
