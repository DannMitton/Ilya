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

## Step 1: `sewWords` reports the tokens it leaves out, and the reader writes them into the text it already writes

**Gates after this step:** type check 0 errors, 12 warnings; `pnpm ratchets` exit 0; `+page.svelte` 5,533 and `types.ts` 1,000 (no line added); gate 4 7030 passed, 5 skipped (7035), which is the 7001 baseline plus 29; gate 5 913 passed, 5 skipped (918), unchanged. The build is run at the last step.

**What was built**

- `sewWordsAndLeftOut` in `underlay-words.ts`, one walk with two results; `sewWords` is now that function's `.words`, so its two callers (`underlay-page.ts`, `underlay-tokens.ts`) keep the `Word[]` they have. The three cases, each read in the code: a token no branch of the `note === null` arm takes (the new `else`), a held run that ends on an unseated token, and a token still held at the end. A token the fold takes (directly, or through `pending`) is not reported. Hyphens are off the ends of each token and the tokens of one held run are joined, so «ны-» then «е» is «ные».
- `Seat.far?: true` in `underlay-seat.ts`, set where `monotone` leaves a token out before the alignment (`FAR_FACTOR`). It is absent on every other seat, so no existing `Seat` comparison changed.
- `UnderlayPage.carried?` and `SongUnderlay.carried?`, both absent when empty, so the `toEqual` assertions on them stand (the full omr suite passed unchanged before any test of mine was added: 716 tests).
- `applyUnderlay` puts the words in the song's order: a page's `at` plus the words of every earlier page that is read and is not a page of the piano alone. It also returns `given`, the number of words that reach the joined text.
- `markCarriedWords` in `carried-words.ts`, called at `homr-reader.ts` beside `markUnreadBars` and `markExtenders`. It writes one `<miscellaneous-field name="ilya-unseated-words">` through the shared `setMiscField`.

**The encoding, as the brief asks it stated.** Entries joined by `|`; an entry is `at:K:text`. `at` is a whole number. `K` is `u` (a surplus token, or no free note) or `f` (every token of the word was left out as FAR). In `text`, the characters `%`, `|`, `:`, `&`, `<`, `>`, and every control character are written `%XX` with two capital hex digits, and nothing else is touched, so Cyrillic stays Cyrillic. The value therefore holds no `<`, no `&`, and no separator inside a text. Tests: `&`, `<`, `>`, `|`, `:`, `%`, and a newline round-trip through `encodeCarried` and `decodeCarried`; a value that is not an encoding reads as nothing.

**Where the counts disagree.** `countLyricWords` counts the `single` and `begin` syllables in the joined text's `<lyric>` elements. Where that is not `given`, `markCarriedWords` writes nothing and the console line says `N unseated word(s) not carried: the joined text holds X words and the pages gave Y`. Tested through the reader with a word on a note that does not exist.

**Done-when items this step settles**

- A scan read whose seating leaves a token out produces a MusicXML text holding that token's letters: tested through `makeReader` on the Tchaikovsky fixtures (`underlay-integration.test.ts`), with the place of each word among the song's words (`3:u:и|4:f:Дудка`). The reading back through `ingest.ts` is step 2.
- A test over the `seatPage` layouts in `underlay-page.test.ts` that leave a token out: the surplus layout (line 125), the cue layout (line 285), and the two fold layouts («шумного», line 60, and «ного», line 241, of which the first is tested; the second is the same mechanism and is NOT separately re-tested here). A page with a fold and nothing else left out has no `carried` key at all.
- A layout where the fold takes a mid-word token: the token is not in the field. The half of that item about `scoreWordsText` is step 2's.
- A mutant was run: setting `at` to 0 in the whole-word branch fails three tests.

**DESK DEFAULTS made in this step, each reversible**

- A word is `f` only where every token of it was FAR; a word mixing FAR and surplus tokens is `u`, so a later choice to drop FAR words keeps the letters of a mixed one. The brief did not say.
- `at` counts the open word as standing before the left-out word, so a word left out right after «Средь» has `at` 1.
- The count check compares word counts, not note ordinals, so it cannot tell two words swapped. It also assumes the pages' sewn order is the notes' order in the joined text (rows seated in reading order). NOT ESTABLISHED on real print, as the brief says.

**NOT ESTABLISHED in this step**

- Whether page and joined word counts agree on real print, which decides how often the carry-nothing fallback fires. The only joined texts run here are the three Tchaikovsky fixture pages, where they agree.
- How often a FAR token is joined by a hyphen. The fixtures do not hold one.
- The number of carried words on each fixture (the brief's Report item): no scan fixture of this repository has been put through the real seating here. That is for the last step, and only the layouts above are measured so far.

## Step 2: the ingestion reads the field into the score's words

**Gates after this step:** type check 0 errors, 12 warnings; `pnpm ratchets` exit 0; `+page.svelte` 5,533 and `types.ts` 1,000; gate 4 7054 passed, 5 skipped (7059), which is 7030 plus 24; gate 5 913 passed, 5 skipped (918).

**What was built**

- `readCarriedField` in `omr/carried-words.ts`: plain data out of the text, no import of the pipeline or the OMR reader (the rule `unread-bars.ts` states). The step 0 stub `readCarriedWords` and its `CarriedWord` import are gone from that file.
- `withUnseatedWords` in `ingest.ts` (the third reader from step 0) now turns each entry into `{ at, word: { raw, clean, slots: [], cells: [] } }`, with `clean` from `cleanForAlignment`. A file with no field comes back by reference, and the score has no `unseatedWords` key (tested).
- `collectScoreWords` places the carried words by `at` (`withCarried`, `vowel-resolver.ts`), for verse 1 only.

**FINDING THE BRIEF DID NOT FORESEE: a count of words is a count of the reading's words, and the arrival has since made some of them one.** `vowelless-fold.ts:26-27` fuses a vowelless whole word into its neighbour with U+00A0 (`vowelless-fold.test.ts`: «ты в мир дом» becomes `['ты', 'в мир', 'дом', null]`). The joined text had four words and the dealt score has three, so a carried word at `at` 3 would have landed one word late, or at the end. **The placement counts each no-break space in a word's `raw` as one more word of the reading.** Tested with a mutant: with the weighting removed, the fused-word test and the deal test both fail. It is a DESK DEFAULT, and it is wrong only where the joined text's own `<text>` held a no-break space, which no reader here writes. NOT ESTABLISHED: whether OCR can produce one in a token on real print. Two cases remain that the count does not survive, both from the arrival's own deal and not from this lane: a vowelless word with no host (`orphans`) and a word pushed off the end (`overflow`) each leave a score with fewer words, so a carried word after one would stand early, and past the end it goes last. Neither was measured on a fixture.

**Done-when items this step settles** (tests in `omr/carried-words-ingest.test.ts`, 24)

- Reading the text back through `ingest.ts` yields a score whose words hold the letters exactly once, in the print's order: at the start, in the middle, at the end, past the end, two at one place, and a capital and a comma kept.
- The letters survive a second opening: the kept text ingested twice gives the same text.
- The property survives `withDictionMarksFolded` and `withVowelPerNote` (the score comes back through both), `transposeScore`, `engraveInKey`, `shiftVocalOctave`, `verseView`, and `withSingerTempo`; `collectScoreWords(parsed, 2)` returns no carried word, nor does `collectScoreWords(verseView(score, 1), 2)`.
- A file with no field yields the score and the words it yields today.
- The place holds through `joinPages` on two pages, and on a page of the piano alone between two pages (its words and its left-out word move nothing).
- The place holds through `ingestScoreFile` on a reading with a token of two vowels earlier than the carried word: «тере» is divided into «те» and «ре» on two notes, and the carried word stands between the same two words before and after the deal.
- A layout where the fold takes a mid-word unseated token: the token is not in the field, and the word it belongs to is in the text once.

**A loss measured here, not this lane's.** On the «шумного» layout of `underlay-page.test.ts` (five notes), ingesting what the reader writes gives `Средь шумного ба`: the fold made «ного» a syllable of two vowels on one note, and the arrival's own deal pushes «ла» off the last note that held text. It is the same with or without this lane (the test asserts the carried-words write leaves the file byte for byte as it was). It is the one-vowel-per-note refusal and the fold's removal, which the brief gives to lane 3. Reported, not touched.

**NOT ESTABLISHED in this step:** the shape of a carried word against the pipeline (step 3), and the effect on `seatScoreWords` (step 5).

## Step 3: a carried word has to come back from the pipeline, or nothing seats

**Gates after this step:** type check 0 errors, 12 warnings; `pnpm ratchets` exit 0; `+page.svelte` 5,533 and `types.ts` 1,000; gate 4 7091 passed, 5 skipped (7096), which is 7054 plus 37; gate 5 913 passed, 5 skipped (918).

**What was built.** `isCarriable` in `omr/carried-words.ts`: the text, hyphens already off its ends, is Cyrillic letters (with combining marks) and at most trailing punctuation, on NFC. `withUnseatedWords` brings only those into the score's words. Any other word stays in the field, is not in the score's words, and is counted in a developer-facing `console.warn` (no singer-facing string, no French). One Step 2 test changed with it: a word holding `&`, `<`, and `|` now decodes from the field exactly and is kept out of the text.

**Done-when items this step settles** (`omr/carried-words-shape.test.ts`, 37 tests, on the engraved Sunless no. 1 with the real pipeline)

- A carried word in old spelling («лѣсъ»: ѣ and a final ъ), one with a capital («Ночь»), one with a trailing comma («ночь,»), and a vowel-bearing preposition («изъ», «о»): at the start, at 1, in the middle, last, and past the last word, `align` returns rows (the song still seats 96 syllables, as it does with no carried word), and `sameWords` is true. Five words at once also seat 96.
- A left-out token holding a Latin letter, a digit, or a mark between letters is in the field and not in `scoreWordsText`. Tested through `ingestScoreFile` on the Sunless file with a field of four words, one Cyrillic and three not; the console line counts the three.
- No carried word of the permitted shape failed, so the lane does not stop here.

**FINDING: the brief's reason for this filter did not reproduce as stated.** The brief says `align` returns null for the whole song on a score word the pipeline does not spell. Measured here (Sunless, one word carried at position 5, `seatScoreWords`), a Latin word «abc», «мир3», «м'ир», «м.ир», ««мир», «mир», and several other non-Cyrillic shapes each leave the song seating 96 syllables, the same as the baseline; they only raise `withheld`. The pipeline hands such a token back, and `spellsAs` compares letters only. **What does return null, and seats 0 for the whole song, is a token the pipeline splits into THREE or more words**: «мир дом ночь» and «м и р» both gave 0 (a token of two pipeline words, «ab cd», still seated 96, because `align` reads one or two). A token with no letter at all gives 0 too, but a token with no letter is never a syllable token, so it cannot be in the field. `isCarriable` rejects all of these, because it allows no whitespace. So the filter is correct, but the shapes it names Latin, digit, and mark are excluded as a precaution (DESK DEFAULT in the brief), not because they were shown to break the song. The desk may want to loosen it. Both facts are tests in the file.

**NOT ESTABLISHED:** whether OCR on real print ever hands the field a token with whitespace inside. Tokens come from word boxes, so it is expected not to, but no real scan was read here.

## Step 4: the score's words stay one text for every reader

**Gates after this step:** type check 0 errors, 12 warnings; `pnpm ratchets` exit 0; `+page.svelte` 5,533 and `types.ts` 1,000; gate 4 7095 passed, 5 skipped (7100), which is 7091 plus 4; gate 5 913 passed, 5 skipped (918). **No line was added to `+page.svelte`**: every reader below reaches the carried words through `collectScoreWords(score, 1)` or the page's own `scoreText`, which already calls it.

**The readers, and what each now receives.** The brief's line numbers are from `Shane` at `f96bc638`; the three in `vowel-resolver.ts` have moved down by the 19 lines of step 0 (they are `:514` and `:519`). **Read** means I read the code at that site this session. **Run** means a test in this lane exercises it.

| Reader | What it now receives | Basis |
| --- | --- | --- |
| `+page.svelte:418` `scoreText`, and `:445-448` `derivedPoem` | the string with the carried words in it, in the print's order | read |
| `+page.svelte:429` `poemFromScore`; `:1976`; `:2002`, `:2007`; `:685`, `:686-690` | `sameWords(doc.inputText, scoreText)`: true on arrival because the fill is `scoreText`; the same test on both sides | read; the arrival and the reopening are run in step 5 |
| `+page.svelte:2835` `fillText` | the same string, which fills an empty Lyrics box | read |
| `+page.svelte:409` `scoreTextQueue` and `clitic-seat.ts:487`, `:491` `readScoreText` | words and lines that include the carried words, so the slot queue holds their syllables too | read; run (`scoreWordsText(readScoreText(..).words)` equals the fill) |
| `+page.svelte:561` `findCliticFolds` | rows from `align` over the same words; folds after a carried word are refused (step 5) | read; run in step 5 |
| `+page.svelte:2730`, `:2874`, `waiting-seat.ts:45-46`, `replace-seat.ts:76`, `score-seat.ts:113` | `seatScoreWords` over the words: the carried row is withheld, every other word seats as it did | read; run (step 3: 96 syllables with and without; step 5) |
| `vowel-resolver.ts:514`, `:519` `buildUnderlayResolvers` (and `MarkupPane.svelte:599`, `InsightsPane.svelte:182`, `melody-pages.ts:87`) | the carried word has no slot, so `sylOwners.length !== sw.slots.length` withholds it, and `withholdWord` adds nothing for it; the walk's `j` moves on and later words resolve | read; run: every event's vowel, IPA, Cyrillic, and abstention is identical with five carried words |
| `analysis/watchlist.ts:369` | `w.slots.flat()` and `w.slots.map(...)` are empty for a carried word, so it adds no event to `wordByEvent` and no timbre turn | read, not run (it needs an analysed score) |
| `text/relining.ts:36-37` `lyricsInPoemLines`, `+page.svelte:2367`, `:2369` | `scoreText` as the second argument, compared with `sameWords` and laid out like the poem | read, NOT run: whether a carried word that the poem does not hold changes the laid-out lines is NOT ESTABLISHED |
| `loupe-print-wiring.ts:52-53` and `poem-join.svelte.ts:134` | `scanText: scoreText()`, so the carried word is a token of Lyrics with no note under it | read, NOT run: its effect on `buildRuns` and `planJoin` is NOT ESTABLISHED |

**Tests** (`omr/carried-words-readers.test.ts`, 4): the fill, `readScoreText`, and the row-108 helper read one string and it holds each carried word once; the string with no carried word is the string it was; the resolver gives every event its old vowel, IPA, Cyrillic, and abstention with five carried words at five places, and at the first and the last position. A mutant (a carried token the pipeline splits into three words) fails two of them, which shows what the step 3 filter prevents: the resolver's `localLost` latch turns on and every later word changes.

**FINDING, not reachable today: `verseView` hands a later verse the carried words.** `verseView(score, n)` returns `{ ...parsed, vocalLine }` with verse `n` renumbered to verse 1 (`packages/score-parser/src/verses.ts`, `verseView`), and so keeps `unseatedWords`; `melody-pages.ts:87` then calls `buildUnderlayResolvers(view, 1)`. For a score with a carried word and a second verse, `collectScoreWords(verseView(score, 2), 1)` would therefore include them. A scan has one verse (`writeLyrics` writes `<lyric number="1">` only), so it cannot happen on a scan; I did not run it, and did not touch the package. Worth a line in lane 3's brief if a second verse of a scan is ever read.

**NOT ESTABLISHED in this step:** the poem join, `lyricsInPoemLines`, and the watchlist on a real score with a carried word, as marked above.

## Step 5: the rest of the song still seats, and the tag still shows

**Gates after this step:** type check 0 errors, 12 warnings; `pnpm ratchets` exit 0; `+page.svelte` 5,533 and `types.ts` 1,000; gate 4 7103 passed, 5 skipped (7108), which is 7095 plus 8; gate 5 913 passed, 5 skipped (918); **build exit 0** (`pnpm build` in `apps/web`, 21 s).

**Done-when items this step settles** (`omr/carried-words-seat.test.ts`, 7; `omr/underlay-integration.test.ts`, 1)

- `align` returns a row for the carried word and goes on. The row owns the one slot its vowel makes in the queue and no cell; every later row's offset is one lower than it was (the offset goes negative, as the brief expected).
- `seatScoreWords` seats every other word on the same notes. On the engraved Sunless no. 1, five carried words (old spelling, a capital, a trailing comma, two prepositions) at four places each seat **96 syllables with and without them: equal**, and withhold exactly the one vowel each carried word has. The pairings are identical note for note once the origin's text position is set aside.
- `sameWords(fill text, scoreText)` is true on arrival and after `restoreScan` returns the kept reading, through the real reader, the join, the kept reading, and `ingestScoreFile` (Tchaikovsky fixtures, two words left out on two pages). The number of syllables `seatScoreWords` seats on that reading is equal with and without the property, and above zero; the figure itself was not recorded.

**The two consequences the brief asked to be reported, measured**

1. The offset goes negative after a carried word, so `foldAt` refuses every clitic fold after it (`clitic-seat.ts`, condition 5). Measured on the raw parse of the lone-«в» fixture (`sunless-01-finale-lone-v`): a carried word at or before the clitic refuses the fold (1 fold becomes 0); one after it cuts the fold's run short at the carried word (the fold's run is the whole slide to the end of the verse, 60 seats, and with the carried word at word 15 it is 1 seat, at word 25 it is 26).
2. **The expectation that this costs nothing on a scan holds, measured:** through `ingestScoreFile`, the same fixture has 0 clitic folds after the arrival with no carried word, and 0 with a carried word at 0, 20, and past the end, because the arrival seam has fused the lone «в» into its host. Every file reaches the page through that seam. **No fixture has a fold after a carried word, because no fixture carries the field**: `grep` finds `ilya-unseated-words` in 0 of the 218 `.musicxml` files in the tree.
3. `sameWords` keeps the `from score` tag true on arrival and on every reopening (tested above).

**FINDING NOT IN THE BRIEF, unreachable through the seam, and worth the desk's eye.** On the RAW parse (no arrival), with a carried word LAST and a fold running to the end, the fold seats the carried word's syllable on the song's last note: the baseline's fold blanks that note (`blanked: ['m17-5-8']`), and with a carried word at the end it blanks nothing and seats «лѣсъ» («ɫs») there, 61 seats against 60. That would change a note's seating. It cannot happen on any file that has passed `ingestScoreFile`, because there is no fold to run, and the app builds every score that way. I did not assert it in a test (a test would fix a wrong behaviour in place) and did not touch `clitic-seat.ts`.

**FINDING: a carried word moves the text position of every pairing after it by one word.** Each pairing's `origin.wordIndex` is a position in the poem text, and the text gained a word. On the engraved Sunless no. 1 with a word carried at 5, 83 of 96 origins are one word later; the other 13 and every syllable, vowel, IPA, and note are unchanged (tested). For a song made after this lane the origins and the text agree, because both come from the one text. A stored pairing made before the lane belongs to a text without the word: it is not met on a reopening of a stored scan (its kept reading has no field), and it IS met if lane 3's stamp bump re-reads a stored scan and the new reading carries a word. The brief's note for lane 3 covers `sameWords`; **the origin shift is a second thing that bump meets**, and `reconcilePairings` (`+page.svelte`, against `slotQueue`) is where it would show. NOT ESTABLISHED: what `reconcilePairings` does with a shifted origin; it was not run.

## Summary of the lane

| | Baseline (measured on `0ab7d1fd` before any code) | After step 5 |
| --- | --- | --- |
| Gate 4, web unit suite | 374 files, 7001 passed, 5 skipped (7006) | 379 files, 7103 passed, 5 skipped (7108): +102 tests |
| Gate 5, score-parser | 45 files, 913 passed, 5 skipped (918) | unchanged: no test added there |
| Type check | 0 errors, 12 warnings | 0 errors, 12 warnings |
| `pnpm ratchets` | exit 0 | exit 0 |
| `+page.svelte`, `types.ts` | 5,533 and 1,000 lines | 5,533 and 1,000: no line added |
| Build | not run on the base | exit 0 |

Tests added per step: step 1, 29 (25 in `carried-words.test.ts`, 4 in `underlay-integration.test.ts`); step 2, 24; step 3, 37; step 4, 4; step 5, 8. That is 102.

**Carried words on each fixture:** 0 on every MusicXML fixture, because none carries the field. Layouts that leave a token out, measured through `seatPage`: the surplus layout of `underlay-page.test.ts` gives 1 («и», surplus); the cue layout gives 1 («Дудка», FAR); a note count of one gives 1; a lone tied note gives 1; the «шумного» layout, where the fold takes «но», gives 0 and has no `carried` key.

**DESK DEFAULTS made in the lane, each marked where it is made and each reversible**

- `CarriedWord` is a record `{ at, word }`, so the anchor does not ride on the `ScoreWord` (step 0).
- A word is `f` (FAR) only where every one of its tokens was; a mixed word is `u` (step 1).
- `at` counts the open word as standing before the left-out word (step 1).
- A no-break space inside a word counts as a word boundary when a carried word is placed (step 2).
- The console says so, once per ingestion, of words kept in the field and out of the text (step 3). The line is not for the singer.

**NOT ESTABLISHED, in one place**

- Whether page and joined word counts agree on real print, which decides how often the carry-nothing fallback fires; and whether the pages' sewn order is the notes' order in the joined text. Only the three Tchaikovsky fixture pages were joined here.
- How often a FAR token is joined by a hyphen. No fixture holds one.
- Whether OCR on real print can hand the field a token with whitespace inside, or a no-break space.
- The effect of a carried word on `lyricsInPoemLines`, the poem join, the watchlist (read, not run), and `reconcilePairings`.
- Whether «Средь шумнаго бала случайно,» has a thrown-away word at all, and how many. No figure for this lane's effect on that song is given, as the brief says.
- The desk's own line stands: after the merge, drop the Jurgenson into a NEW song and count the Loupe's row against 134 and 15.

**Left for lane 3, observed here and not touched:** the arrival's deal loses «ла» of «бала» on the five-note «шумного» layout, with or without this lane (step 2); `verseView` renumbers a later verse as verse 1 and keeps the carried words (step 4, a scan has one verse); the reader stamp is not bumped, so a stored scan is not re-read and gains no carried word until lane 3 bumps it.
