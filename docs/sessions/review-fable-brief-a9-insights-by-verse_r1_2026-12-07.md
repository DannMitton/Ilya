# Review: the brief for A9, INSIGHTS by verse (Fable, r1, 2026-12-07)

Reviewed: `docs/sessions/brief-code-a9-insights-by-verse_r1_2026-12-07.md` (untracked). Read from Dann's tree, branch `Shane` at `2c1fd864`; the working tree is clean apart from that one untracked brief. No git write, no server, no repository file edited but this one. The figures marked MEASURED come from a scratch vitest probe run from the session scratchpad against `packages/score-parser/src` (parser, `renderScoreOf`, `scoreInPerformanceOrder`, `aggregatePhonation`); the web-side chain (`buildWatchList`, `buildInsights`, the resolvers) was read, not run.

Tags: SOURCED (code quoted or cited by line), MEASURED (probe), INFERENCE, JUDGEMENT.

The ruling is not reopened. Everything below is about whether the brief gets the lane to it.

## Verdict

**SEND WITH AMENDMENTS.** The diagnosis is right and the plan is the right shape. Four things block: the central claim is false for a class of songs and the brief forbids the one call that repairs it; the watch list instruction points the lane the wrong way; the verse tag has no stated composition on the surfaces that print a bar; and two done-whens cannot be tested as written. The desk can settle all four; B3 has one question that is copy and may want Dann.

## What holds

- MEASURED. The 68 s the desk saw is today's chain: `strophic-repeat.musicxml` gives 136 quavers elapsed through `scoreInPerformanceOrder` (two passes), 68 s at quarter = 60. `render.score` gives 184 quavers, 92 s.
- MEASURED. On all nine `strophic-*.musicxml` fixtures `render.score` carries no repeat or ending mark, no duplicate id, and `scoreInPerformanceOrder(render.score)` returns it by reference (`reordered: false`, no flag). For those, `render.score` is the sung order on both paths.
- MEASURED. Every syllable in `render.score` is `verseNumber: 1` with no `versesInfo`, on all three done-when fixtures. Each later pass carries its own verse's words renumbered to 1.
- SOURCED. `notated()` returns `score: parsed` by reference (`render-score.ts:64-66`), so on the `'notated'` path anything built from `render.score` is built from `readingScore` itself.
- SOURCED. `InsightsPane.svelte:179`, `:198`, `i18n.ts:2099`, `scripts/ratchets.json:18` (668 of 668), and the consumer lines `:191`, `:212-217`, `:229-231`, `:257`, `:277`, `:281`, `:330`, `:341`, `:351-352`, `:371` are as cited.

## Blocking amendments

### B1. `render.score` is not always the sung order. Keep `scoreInPerformanceOrder`, run over it.

SOURCED. `planFromRepeats` strips repeat marks only from spans a kept pass touched (`render-score.ts:159-167`), and a later run that is not kept prints nothing for bars already seen (`:150-152`). `planStacked` strips nothing (`:190`, `unfolded: new Set()`). So a repeat round bars that have one line of words, or none, stays in `render.score` as a drawn repeat, printed once.

MEASURED, synthetic scores made by adding marks to the fixtures:

| Score | Today | `render.score` | `scoreInPerformanceOrder(render.score)` |
|---|---|---|---|
| `strophic-stacked` plus a repeat round the one-line ending (bars 7 to 8) | 80 | 128 | 144 |
| `strophic-stacked` plus a repeat round the wordless introduction | 80 | 128 | 144 |
| `strophic-repeat` plus a second repeat round bars 10 to 11 | 152 | 184 | 200 |

(quavers elapsed). Under the brief's step 1 the lane would report 128 and 184: the verses counted, and a repeat that today's INSIGHTS counts lost. The second run gives the right figure, keeps printed bar indices, and repeats the same ids on the repeated bars exactly as today's projection does.

Amend step 1: delete "Do not run `scoreInPerformanceOrder` over the render score a second time". Replace with:

> `sung = renderScoreOf(readingScore)`. `analysisScore = scoreInPerformanceOrder(sung.score).score`. `sung.score` stands wherever the chain reads the notated score today: the first argument of `buildWatchList` (`:198`), `readingScore` to `buildInsights` (`:217`), and `barsFrom` to `noteConditions` (`:231`).

This also makes done-when 1 true by construction: on the `'notated'` path `sung.score === readingScore`, so no branch is needed and none should be written.

Add to the report's "not measured or not covered": a repeat marked for more passes than there are verses. MEASURED: `strophic-repeat` with `repeatTimes: 4` is 232 quavers today and 184 in `render.score`; the fourth pass is dropped and the marks are stripped, so INSIGHTS will fall from four passes to three. That matches MELODY and the ruling; the lane states it and does not fix it.

### B2. `buildWatchList` takes `sung.score` and the verse stays 1.

SOURCED. `buildWatchList` joins every analysed id against its first argument's `vocalLine` and skips what it does not find: `if (!ev || !ev.pitch) continue;` (`watchlist.ts:407`). Handed `readingScore`, every `~v<k>` entry vanishes with no error. It reads words with `collectScoreWords(parsed, verseNumber)` (`:369`), and in `render.score` every verse's words are verse 1 (measured above).

Step 2's sentence "`buildWatchList`'s verse argument stops being a fixed 1; how it learns an event's verse is the lane's call" sends the lane to thread a verse per event through a function that needs none. Amend: first argument `sung.score`, verse argument 1, and say why. The bar an entry carries then comes from `sung.score.measures[...].number` (`watchlist.ts:517-522`), which is the printed number (`render-score.test.ts`, "keeps every bar its printed number").

### B3. Say how the tag composes, on each surface that prints a bar.

SOURCED. `markup.verseTag` is `'%m · verse %v'`, and MELODY fills `%m` with the bare number (`render-seam.ts:114`), so the page reads "7 · verse 2". `OPEN.md:5828` gives the ruling's example as "m. 7 · verse 2". INSIGHTS prints a bar in at least seven places, and "any other bar label the lane finds" leaves each to the lane:

1. The comment tag: `loupe.measureTagShort` ("m. %m") then the pitch (`InsightsPane.svelte:273-275`).
2. `barOf` in the sentence `insights.r2.fr1.one` (`singer-blocks.ts:230`).
3. A finding's `measure`, from `WatchEntry.bar` (`insights.ts:475`), and the `watch.line.*` templates, "Bar {bar}: ..." (`i18n.ts:2356`).
4. The sustained note and the first note outside the range (`singer-page.ts:88`, used at `singer-blocks.ts:170` and `:178`).
5. The key lines (`key-suggest.ts:173`).
6. `passaggioBars` (`insights.ts:799`): a `Set` of bar strings behind "Notes in eleven bars sit near your passaggio". With tagged strings, bar 5 in three verses counts as three bars.
7. `untrustedMeasures` (`insights.ts:534`): one entry per untrusted printed bar, so a repeated bar prints "5, 5, 5".

INFERENCE. Where a sentence already says "Bar" or "m.", dropping the tag in as `{bar}` gives "Bar 7 · verse 2: ..." and "m. 7 · verse 2 · G4". That reads, and uses no new string. Items 6 and 7 are counts and lists, not flagged moments.

Amend step 3 with a table of these seven, each marked tag or no tag, and for 6 and 7 whether a bar sung in three verses is one bar or three. JUDGEMENT: tag 1 to 5 by substitution into the bar slot; 6 and 7 name each printed bar once, untagged. The count in 6 is copy the singer reads, so it is Dann's if the desk is unsure.

### B4. Done-whens 1, 2, and 3.

**Done-when 2 cannot be tested on two of its three fixtures, and its oracle is the wrong sum.** SOURCED: only `strophic-repeat.musicxml` carries a tempo mark (line 71); `strophic-stacked` and `strophic-volta-23` have none, so `resolveTempo` estimates (`tempo-seam.ts:475-477`), timing is `'range'`, and `phonationSection` sets `length` to null (`insights.ts:544-545`). INSIGHTS states no duration there. And the length it does state is `totals.elapsed`, the sum of vocal-line events (`phonation.ts:372`), not of measures: a bar with no event and a pickup bar both differ. Amend to quavers, with the numbers (MEASURED):

| Fixture | Elapsed today | Elapsed after | Sung after |
|---|---|---|---|
| `strophic-repeat` | 136 | 184 | 160 |
| `strophic-stacked` | 64 | 128 | 112 |
| `strophic-volta-23` | 104 | 104 | 104 |

and the stated duration on `strophic-repeat` only: 1 min 32 s at quarter = 60, from 1 min 8 s. `strophic-volta-23` does not move in length (today already takes three passes); only its vowels move, which is worth saying so the lane does not hunt for a change.

**Done-when 3: no tolerance, and bound the oracle.** `byVowel` is exact `Fraction`s; "within one quaver" is the length of a note in these fixtures and would pass a wrong vowel. Ask for equality in quavers. The oracle "from `verseView` per place" must take, for place k, only the bars `render.bars` gives place k; a verse view is the whole song.

**Done-when 1: name what is compared.** No test mounts `InsightsPane.svelte`. Say the test calls the new module and compares its score, analysis, resolver output, and watch list with the old chain written out in the test, on a one-verse song and a one-verse song with a repeat.

## Non-blocking amendments

**N1. The second-ending bars.** SOURCED: `melody-pages.ts:153-163` draws `render.liveVerse1Ids` from verse 1's channels under the bare id, so a correction made there reaches the page. MEASURED: `strophic-volta-23` has four such ids. Step 1's rule reads them through place k's resolver, which has no pairings and no transcribed lines. Add: an id in `liveVerse1Ids` resolves through verse 1's resolver under its bare id.

**N2. Route by id alone.** `:352` calls the resolver with `{ id }` only, so the per-place resolver cannot look at the event. A grace note's derived id carries its suffix after the `~v<k>` (`render-score.ts:326`), so strip with `/~v\d+/` as `melody-pages.ts:154` does, not from the end.

**N3. Step 4, what is shared.** The part both documents need is the view and its resolvers for a place (`melody-pages.ts:86-87`). `laterVerse`'s analysis (`:88-91`) runs the whole song once per verse; INSIGHTS wants one analysis over `sung.score`. Say so, or the lane may run both.

**N4. A divergence to record, not fix.** MELODY's box still builds its watch list for verse 1 over the notated score (`MarkupPane.svelte:743`) and its key ruler searches `scoreInPerformanceOrder(printedReading)` (`transposition-ruler.ts:310`). After this lane INSIGHTS' findings and key search read every verse, so the two documents can disagree on a strophic song, against "one set of gates for both documents" (`insights.ts:282`). Step 6 should name it as left alone, and a QUEUE row should hold it.

**N5. Comments.** The same note under three verses can earn three like comments. The lane reports how many of the shown comments on `strophic-repeat` differ only by verse, and merges nothing.

**N6. Citations to correct.** `:181-186` is `:180-187`; "`InsightsPane.svelte:187` applies" is `:188`; `melody-pages.ts:120-180` is `paginateMelody` at `:106-178` (the file has 178 lines); `laterVerse` is `:85-104`.

**N7. Cost.** The key search analyses each candidate key over a score up to three times as long. The lane reports the time on `strophic-repeat` before and after.

## One-verse songs and MELODY

SOURCED. A one-verse song returns at `render-score.ts:195` with the input by reference; with B1's wording the chain is today's chain. MELODY is touched only by step 4's lift, and `strophic-byte-baseline.test.ts` guards it. Nothing else in the brief reaches MELODY.
