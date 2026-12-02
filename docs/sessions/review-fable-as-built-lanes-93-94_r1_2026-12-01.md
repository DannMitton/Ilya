# Fable: the as-built read of lanes 93 and 94

r1, 2026-12-01. Read-only. I wrote nothing to any repository, ran no gate, installed nothing, and built nothing. Every line cited was read with `git show <sha>:<path>` from the branch the claim is about: lane 93 at `ab6d62a7`, lane 94 at `66ada33d`, base `0ab7d1fd`, `Shane` at `b7fa1b45`. "Read, not run" marks a conclusion I reached by reading and did not execute.

## Verdicts

| Lane | Verdict |
|---|---|
| **93, the carrier** | **MERGE WITH FIXES.** One blocking fix, on the carried word's place. |
| **94, N.204 items 7 and 6** | **MERGE.** No blocking fix. Three done-when items stay open for the desk's walk. |

## Blocking fix, lane 93: a carried word lands early by one word for every clitic the reader itself folded before it

**Read, not run. One test settles it, and I name the test below.**

The chain, each link read on `ab6d62a7`:

1. The production reader is handed the clitic call: `apps/web/src/lib/underlay-seams.ts:81` passes `cliticCalls` to `makeSeams`.
2. `seatPage` folds a printed «в» into its host before seating (`apps/web/src/lib/omr/underlay-page.ts:337-338`), and the fold joins the two with U+00A0 in ONE unit's text (`apps/web/src/lib/omr/underlay-clitics.ts:128`; the constant at `:60` is the bytes `302 240`). `underlay-page.test.ts:222-225` pins that unit as one `single` syllable on one note.
3. That unit is one page word, one `<lyric>`, and one word in every count the writer makes: `at` is `words.length` (`underlay-words.ts:160`, `:162`), the song offset is `given += page.words.length` (`underlay-song.ts:128`), and `countLyricWords` counts one `single` (`carried-words.ts:66`).
4. The reader of the field counts the same word as TWO: `before += 1 + (w.raw.split(NBSP).length - 1)` (`apps/web/src/lib/score/vowel-resolver.ts:352`).

So `before` runs ahead of `at` by one for each reader-folded clitic, and `placed[k].at <= before` comes true one word early each time. On a Russian text, where «в», «к», and «с» fall every few lines, a word carried late in the song stands several words before its place in the print.

**The report says the opposite, and this is the mismatch, quoted:** "It is wrong only where the joined text's own `<text>` held a no-break space, which no reader here writes." `underlay-clitics.ts:128` writes one, on the production path.

**Why it blocks.** The brief's first done-when item is "in the print's order". The weighting was added for the arrival's fusion, where two `<lyric>` elements become one word (`carried-words-ingest.test.ts:169-174` pins that case), and no test covers a unit the reader fused before the text was written. The two cases are indistinguishable in `raw`, so the reading side cannot tell them apart; the writing side can.

**The fix, by file and line.** `apps/web/src/lib/omr/underlay-song.ts:127-128`: compute each carried word's `at` in the unit the reader of the field counts, which is one for the word plus one for each U+00A0 in the page word's text, for the words before it on its page and on every earlier page. Keep `given` a raw count, because the guard at `carried-words.ts:79` compares it with `countLyricWords`. `vowel-resolver.ts:352` then stands as built.

**The test that settles it**, beside `carried-words-ingest.test.ts:169`: a `seatPage` layout with the clitic call, «в мир» folded on one note, a surplus token after a later word, written with `writeLyrics`, passed through `applyUnderlay` and `markCarriedWords`, ingested, and the carried word asserted between the same two words as on the page. If that test passes on `ab6d62a7` as built, I am wrong, the fix dissolves, and the verdict becomes MERGE.

**Unread link:** whether the parser keeps an internal U+00A0 in a lyric's text. `readLyricSegments` takes `textOf(c)` with no collapse on that path (`packages/score-parser/src/musicxml-parser.ts:878-892`); I did not read `textOf`.

## The three faults the brief names

**1. Done-when item 9 (lane 93). The desk's NOT ESTABLISHED is right about the named test, and the item is discharged by composition, not by any one test.**

The test named is `carried-words.test.ts:147-150` (the packet places it in `carried-words-ingest.test.ts`; it is in `carried-words.test.ts`). It asserts `'carried' in out` is false for `applyUnderlay` on one page. It ingests nothing, so alone it does not discharge item 9.

What does, link by link:

- `carried-words.test.ts:112-115`: `seatPage` on a layout with nothing left out has no `carried` key.
- `carried-words.test.ts:147-150`: `applyUnderlay` has none either.
- `underlay-integration.test.ts`, "writes no field where no page left a word out": the real reader's joined text holds no field.
- `carried-words-ingest.test.ts:94-98`: a text with no field ingests to a score with no `unseatedWords` key.
- The code: `underlay-page.ts:434`, `underlay-song.ts:140`, `carried-words.ts:76`, and `ingest.ts:186` each return what they were given when nothing is carried.

No single test takes a no-left-out layout from `seatPage` to an ingested score and compares it with a pinned value. **Amendment, not blocking:** one such test. Also, the title at `carried-words-ingest.test.ts:94` says "and the score object itself" and asserts no identity.

**2. The four citation slips (lane 93). The desk is right that none changes a result.** Confirmed: (a) the shift is 43 (`:471` to `:514`) and step 0 added 25 lines (`git diff --stat 0ab7d1fd 99aa48e`); (c) `+page.svelte:2367` holds `let lastLaid`, and `:2369` is the `lyricsInPoemLines` call; (d) `+page.svelte:2874` holds `seatCliticFolds`. **One correction to the desk's correction (b):** `underlay-page.test.ts:60` is `expect(dash(1)).toEqual([''])` as the desk says, but `:64` is the `describe('seatPage'` line; the test is at `:65` and the «шумного» layout at `:66`.

**3. Families 7, 8, and 10 (lane 94). NOT ESTABLISHED is the right disposition, and the done-when item stays open.** No baseline was re-captured, so no difference can be named as observed. From the diff alone, what to expect: families 7 and 8 move on hashed chunk names and `sw.js`; family 10 gains four Playwright tests (three in `e2e/calibrate-new.test.ts`, one in `e2e/voice-pane.test.ts`) and one retitled test. That is an expectation, not a measurement. **Recommendation:** re-capture once, on the tree with both lanes merged, because each lane moves the chunk hashes and a capture per lane is paid twice.

## Lane 93: the report against its lines

**Mismatches, beyond the four above and the blocking one:**

- "the three in `vowel-resolver.ts` have moved down ... (they are `:514` and `:519`)": three are announced and two are given. `:514` is `collectScoreWords` and `:519` is `scoreWordsText`, both confirmed.
- The table groups `+page.svelte:2007` under `sameWords(doc.inputText, scoreText)`. `:2007` is `doc.pairings = seatCliticFolds(parsed, merged.map);`. The `sameWords` test is at `:2002`.
- The brief's step 3 says a token of another shape "stays in the field, marked". The lane writes no mark; `ingest.ts:183` filters at read time. Harmless, and it lets the filter loosen with no second read of the print.
- The console line at `ingest.ts:184` says "(not Cyrillic letters)" of every word kept out, which is untrue of a Cyrillic unit holding a no-break space. Developer-facing only.

**Confirmed as written:** `+page.svelte:409`, `:418`, `:429`, `:448`, `:561`, `:685-690`, `:1976`, `:2002`, `:2369`, `:2730`, `:2835`; `clitic-seat.ts:487`, `:491`; `waiting-seat.ts:45-46`; `replace-seat.ts:76`; `score-seat.ts:113`, `:119`, `:137`; `watchlist.ts:369`; `relining.ts:36-37`; `loupe-print-wiring.ts:53`; `poem-join.svelte.ts:134`; `MarkupPane.svelte:599`; `InsightsPane.svelte:182`; `melody-pages.ts:87`; `vowelless-fold.ts:26-27`; `underlay-page.test.ts:125`, `:241`, `:285`; 218 `.musicxml` files and 0 holding the field. Test counts by static count of the files: 25, 24, and 37 match. I ran none.

## Lane 93: what the brief forbade

Confirmed from the diff, not from the packet: `+page.svelte` is 5,533 lines and `types.ts` 1,000 on the tip, with no diff in either; nothing under `packages/` or `scripts/` moved; no `.bak`; `i18n.ts` untouched; the only new strings are `console.info` and `console.warn` lines (`homr-reader.ts:429`, `ingest.ts:184`).

**Section 0.1 and seating.** No path that writes text to a note changed. `sewWords` is `sewWordsAndLeftOut(seats).words` (`underlay-words.ts:103-104`) and the walk's handling of `words`, `open`, `pending`, and `glue` is as it was; the lane adds `leftOut.push` at `:148`, `:162`, and `:183` and two fields on `held`. `writeLyrics` is untouched. `Seat.far` is set only on a token already unseated (`underlay-seat.ts:290`). A carried word has `slots: []` and `cells: []` (`ingest.ts:185`), so it reaches no note. `CYRILLIC_VOWEL` is untouched.

## Lane 93: is the carrier faithful to what Ilya owes her

**It does what it exists for, read link by link:** `underlay-page.ts:428` to `:434`, `underlay-song.ts:123-128`, `homr-reader.ts:427`, `ingest.ts:346`, `vowel-resolver.ts:332`, and the fill at `+page.svelte:2835`. Every site that rebuilds a score keeps the property by spread, including three the brief did not list: `rebar.ts:427`, `render-score.ts:331-332`, and `page-layout.ts:139`.

**Three things it writes that could reach her screen as a claim Ilya has not established:**

1. **The word's place**, which is the blocking fix above.
2. **A FAR word enters her Lyrics as a word of the song.** The reader's own comment calls such a token "not the voice's lyric" (`underlay-seat.ts:247`), and the lane puts it in the text under the `from score` tag with nothing to tell it from a seated word. The brief marks this a DESK DEFAULT, his to overrule. **A cost the brief did not name:** to remove one she edits Lyrics, and `sameWords(doc.inputText, scoreText)` is then false (`+page.svelte:429`, `:685`), so the tag drops and seating takes the other branch at `:689`. I hold with the default, because a FAR token is also what a real lyric becomes where the reader missed the notes, and the `f` mark rides in the field so it reverses at `ingest.ts:183` with no second read. **It is Dann's ruling to make with that cost in front of him.**
3. **Nothing else.** Both console lines are developer-facing.

**Letters still thrown away after this lane, which the report does not name:** a left-out unit that the reader folded with its clitic («в мир», U+00A0 inside) fails `isCarriable` (`carried-words.ts:101`) and stays in the field, out of her Lyrics. So does a word with a leading guillemet («мир) and one with an inner hyphen. The report's own measurement is that such shapes seat 96 of 96. **Amendment, not blocking:** loosen `isCarriable` to what was measured safe, after the place fix, since a unit holding U+00A0 bears on the count.

**Smaller, not blocking:** a carried word whose place falls inside an arrival-fused pair stands after the pair; the count guard compares totals, so it cannot see two errors that cancel.

## Lane 94: the read

**No lane 94 report was in the materials and none is on its branch**, so I checked the diff against the two briefs.

**Item 7, as briefed.** Import at `CalibrationWizard.svelte:49`; Finish `:868`, Print `:869`, Back `:870`; the file is 1,126 lines against a ceiling of 1,126 (`scripts/ratchets.json:14`, unchanged). The sheet lost the button, the prop, and the styles; `SummarySheet.svelte` lost the pass-through and the import. The comment at `:863` keeps Dann's 2026-09-10 sentence and "Finish writes nothing" word for word. The sheet's test pins no `<button` on screen or paper; `voice-pane.test.ts` pins the order by `getBoundingClientRect().top`.

**Item 6, as briefed.** `TAP_RADIUS_PX = 30` (`tap.ts:21`), the gate on zones gone and `best.d <= radius` at `:73`, `chartScale` at `:77`, `onFocus` carrying null (`VowelChart.svelte:47`), `wide` at `VowelCapture.svelte:172` and in the effect at `:179`. `wide` goes false on the queued move (`:206`), `startTake` (`:244`), and any vowel tap including the selected one (`:256`, set before `selected = v` at `:263`). Every writer of `selected` (`:204`, `:263`) is covered. `clearTapEffect` is pure and tested on all seven phases.

**Forbidden things:** no ceiling raised, no `.bak`, `i18n.ts` untouched, no new string (`T('sheet.print')` is the existing key), no French.

**Amendment, not blocking:** `e2e/calibrate-new.test.ts:196` leaves a `console.log('AXIS before', …)` in the test.

**Unit test delta by static count: 11**, which agrees with the lane's 7001 to 7012. I did not run it.

## Merges and N.248

From the packet, which I did not re-run: all three `git merge-tree --write-tree` results are clean. Confirmed from the diffs: neither lane touches `i18n.ts`, `loupe-appliance.test.ts`, or `loupe-print.svelte.test.ts`, and the two lanes share no file.

## What I could not establish

- **The blocking finding by execution.** Read, not run. Cost: one test, a few thousand tokens for a lane with dependencies installed.
- **What she sees for a carried word in the running app.** Nobody has looked (`CONTRACT.md` 0.3). The brief's own desk line, the Jurgenson dropped into a NEW song after the merge, is that look.
- **Gate 4 on either merge.** Not mine; the Sonnet helper has it.
- **Lane 94's report, and so its claims about lines.** None was supplied.
- **Lane 94 at 390 by 844 under a coarse pointer, the chart's rendered width there, that Print still prints, and the focus ring on the moved button.** No test in the diff covers any of them; they belong to the walk.
- **Families 7, 8, and 10 as observed.**
- **How often a FAR token is a real lyric and how often a cue on real print**, which is what the FAR default turns on.
- **Whether a carried word with trailing punctuation other than a comma comes back from the pipeline as one or two words.** `isCarriable` admits «ёлка!», «ночь…», and «слово.»» (`carried-words-shape.test.ts:31`); only the comma went through `align`.
- **What `reconcilePairings` does with a shifted origin**, as the report already says.

## Terms

"Reader-folded clitic" and "arrival-fused word" are my coinages for the two sources of U+00A0. `wide`, `carried`, `left out`, and FAR are the lanes' or the briefs'.

## Corrections owed to the record

- The report's sentence on the no-break space, quoted above, is contradicted by `underlay-clitics.ts:128`.
- The desk's correction (b) names `:64` as the test; it is `:65`, with the layout at `:66`.
- The packet names `carried-words-ingest.test.ts` for the item 9 test; it is `carried-words.test.ts:147`.
