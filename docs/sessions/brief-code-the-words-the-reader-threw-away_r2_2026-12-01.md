# Code: the words the reader threw away come back to her text

r2, written by the desk 2026-12-01 02:5x. Fable reviewed r1 and returned SEND
WITH AMENDMENTS (`../sessions/review-fable-lanes-1-and-2_r1_2026-12-01.md`,
md5 `368e5b4c`); its four blocking amendments on this lane are applied, and its
nine non-blocking ones are folded in.

Lane 1 of three (`../sessions/plan-desk-what-the-singer-can-put-right_r1_2026-12-01.md`,
md5 `194235ca`). It carries no vowel rule and no banner; those are lanes 3 and 2.

Tree: `Shane` at `f96bc638`. Every line below was read by the desk from that tree
this session.

## What r2 changes about r1

r1 named the carrier and left four things unsaid, each of which a lane would have
had to invent: which tokens are carried, how the carried words reach
`collectScoreWords` without a line in a file that has none, what a carried word's
place is anchored to, and what shape a carried `ScoreWord` takes. **r1 also said
the carrier's place has to survive the page join, which is true and not
sufficient**: the arrival seam deals syllables onto later notes AFTER the ingestion
seam reads the field (`ingest.ts:341`, `withVowelPerNote` at `:373-381`,
`vowelless-fold.ts:12-13`), so an anchor on a note can land inside a word on any
verse the seam divides. r2 anchors on a word count instead.

## What this is for

A singer drops a scan. Where the print has more syllables than the reader finds
notes, the surplus tokens come back unseated and **their letters are thrown
away.** Only a count survives: `underlay-words.ts:89-90`, `underlay-page.ts:132-133`,
`:401`, `underlay-song.ts:60`, `:120`. The words are on the print in the Loupe's
aperture and in no text Ilya holds.

**Why this lane goes first, and it is Dann's own test.** Dann, 2026-12-01 02:03,
transcribed as written: *"My willingness to accept error is directly proportional
to the ability of Corrections to rectify it."* (`PRODUCT.md`, the section ruled
that minute.) Of the three text faults measured on «Средь шумнаго бала
случайно,», two are visible and repaired in place: a syllable on no note is grey
in the Loupe's row and takes one tap (N.147, Dann 2026-09-17), and a glued
two-vowel word is repaired by typing the space in the Lyrics box, measured live
and editable 2026-12-01 02:0x. **A thrown-away word is the only one she cannot
see.**

**What she gets from this lane alone:** the words come back into her text, where
Ilya already draws an unplaced syllable grey (N.114 ruling 4, Dann 2026-09-07) and
she already has the tap. **No note's seating changes and no vowel rule changes.**

**What the reader still throws away after this lane**, named so the report does
not claim more: `underlay-page.ts:139-140` and `:321`.

## The seam, read this session

1. `seatPage` returns `words`; `applyUnderlay` writes them as `<lyric>` into each
   page before the join (`underlay-song.ts:118`); the joined text is ingested
   (`scan.ts:99`, `restore.ts:109`).
2. **A kept reading holds the MusicXML and the stamp and nothing else**
   (`omr/stamp.ts`, `KeptReading`), and a reopened scan is ingested from that text
   (`restore.ts:53`, `:109`). A fact not in the text is lost on the second opening.
   `extend-convention.ts:4-8` states this in the tree as the reason its own fact
   rides where it does.
3. **Two facts already ride inside the text for that reason:** the unread bars
   (`unread-bars.ts:11-18`) and the extender line (`extend-convention.ts:4-8`),
   each one `<miscellaneous-field>` of `<identification>`, written by the shared
   `setMiscField` (`unread-bars.ts:79-94`) at `homr-reader.ts:423`
   (`markExtenders(markUnreadBars(musicXml, unreadBars))`), and read at the one
   seam every MusicXML passes, `ingest.ts:328`.
4. **`KeptReading.bands?` is not the precedent.** It is read only by the Loupe's
   print strips (`restore.ts:111`, `scan.ts:100`, `loupe-print-wiring.ts:80`,
   `+page.svelte:3367`); no ingestion code reads it. The desk proposed it in r1
   and Fable struck it.
5. **Her Lyrics text is the score's words.**
   `scoreWordsText(collectScoreWords(score, 1))` fills an empty Lyrics box
   (`+page.svelte:2835`, and the same call at `:418`, `:1976`), and
   `vowel-resolver.ts:320-323` states the rule this rests on: **ONE JOIN FOR EVERY
   READER.**
6. **So the carried words go into the join, never into the fill.** `align`
   (`clitic-seat.ts:205-236`) walks the score's words against the Lyrics words and
   returns null on a word it cannot spell (`:218`) and on a leftover Lyrics word
   (`:235`); on null nothing is seated (`score-seat.ts:119`). Carried words in the
   fill alone would leave the whole song with nothing placed, 0 in place of 119.

## The change

**Step 0, the spike, and it gates the lane.** Measured 2026-12-01 02:1x:
`apps/web/src/routes/+page.svelte` 5,533 lines against a ceiling of 5,533;
`packages/score-parser/src/types.ts` exactly 1,000 with no ceiling, which
`scripts/ratchets.mjs:66-68` treats as a 1,000-line limit. **One added line in
either fails the gate, and no lane raises a ceiling.** Build the type, the cast,
and an empty third reader, then run the type check and `pnpm ratchets`. **Report in
one line whether both passed.** Where the type checker refuses the shape, the lane
stops at step 0 and says so; it does not pack a field onto an existing line of
`types.ts`, does not add a `ParseWarningCode`, and does not refactor a
5,533-line file on the way past.

**The route, and the lane does not choose another.** `collectScoreWords(parsed, verseNumber)`
reads `parsed.vocalLine` alone (`vowel-resolver.ts:224`, `:264-311`) and every call
site hands it a score, so the carried words ride ON the score object as a property
the package type does not declare: an app-side type beside `ScoreWord`,
`ParsedScore & { unseatedWords?: readonly CarriedWord[] }`; a third reader at
`ingest.ts:328` beside the two already there, returning `{ ...result, score }` with
the property set; and a cast inside `collectScoreWords` that reads it, **for verse 1
only**. It survives because every function that derives a score copies it by
spread: `diction-marks.ts:272`, `vowelless-fold.ts:363`, `transposition.ts:221`,
`:345`, `vocal-octave.ts:125`, `verses.ts:119`, `page-layout.ts:137`,
`tempo/singer-tempo.ts:28`. **The tree already relies on exactly this and says so**
at `types.ts:117-123`, of `dictionMarks`: it travels with the score because the
resolver is handed derived scores, "which spread the score and so keep this field."

**A carried `ScoreWord` is `{ raw, clean, slots: [], cells: [] }`.** Its letters
are in `raw` and `clean` and in no cell and no slot. **This is not a detail:** give
a carried word a cell with no note and a slot per vowel and it passes the guard at
`score-seat.ts:137`, and `:144-145` then writes a pairing under the key
`undefined`; `foldAt` reads a cell's `eventId` the same way
(`clitic-seat.ts:309-312`, `:328`).

**Step 1. `sewWords` reports the tokens it leaves out, and the reader writes them
into the text it already writes.**

**Which tokens: exactly the syllable tokens `sewWords` leaves out of every word,
and no other** (`underlay-words.ts:89-90`). Three cases, read this session: a
token no branch of the `seat.note === null` arm takes (`:119-137`); a held run that
ends on an unseated token (`:120-123`); and a token still `held` when the walk ends,
which the `flush()` at `:154` does not carry, since `flush` carries `pending`
alone. **`sewWords` is the one place that knows them**, so it reports them, by a
second function over the same walk or an added return; its two callers keep the
`Word[]` they have (`underlay-page.ts:423`, `underlay-tokens.ts:134`).

**A token the fold takes is not carried.** The fold stays in this lane
(`underlay-words.ts:124-135`, `:139-142`); its letters are already in a `<lyric>`,
and carrying them too would put them in her Lyrics twice. **A word the fold
completes, «шумного», is untouched by this lane and reads as it does today.**

**Tokens of one printed word that are all left out are carried as one word**,
joined as the print's hyphens join them.

**A FAR token and a surplus token are carried alike.** `seatTokens` returns no mark
that tells them apart (`underlay-seat.ts:278`): add an optional `far?: true` to
`Seat` (`:132-154`), set where `:239-241` leaves the token out before the
alignment, and write it into the record. **DESK DEFAULT**, his to overrule: a whole
FAR word enters her Lyrics. The reason is his test of 02:03. `FAR_FACTOR` is a
judgement (`underlay-seat.ts:59`); a word she can see and delete is a cost, a word
in no text is a defect. **It reverses with no second read**, because the mark rides
in the kept text. The unseated cases are three, not two
(`underlay-seat.ts:20-27`, and `:39-40` where a system has no free note).

**The field's place: a count in text order, the number of the reading's words that
stand before it, over the whole song. Not a note, an event id, or a bar.**
`withVowelPerNote` runs after the seam (`ingest.ts:341`, `:373-381`) and deals
syllables onto later notes where it divides a token of two vowels
(`vowelless-fold.ts:12-13`, `:17-19`), and the fold this lane keeps is what writes
such tokens, so a note anchor read at `:328` can land inside a word. **The count is
of words that reach the joined text**: a page of the piano alone gives none
(`underlay-song.ts:85`, `:110`). `applyUnderlay` hands the record on
`SongUnderlay`, and the field is written on the joined text at
`homr-reader.ts:423`, beside `markUnreadBars` and `markExtenders`. **Where the
number of words in the joined text's `<lyric>` elements differs from the number the
pages gave** (`writeLyrics` leaves some syllables unwritten,
`underlay-words.ts:199-201`), **nothing is carried for that song and the console
line says so. DESK DEFAULT.** New fields on `UnderlayPage` and `SongUnderlay` are
optional and absent when empty, so the `toEqual` assertions on them stand. **The
field's value holds no `<`** (`unread-bars.ts:76`, `:81`): state its encoding and
test `&`, `<`, and the separator.

**Step 2. The ingestion reads the field into the score's words.** At
`ingest.ts:328`. **Every carried word is a whole word and stands as a word of its
own, at its place in reading order.** Today it is left out. **DESK DEFAULT**, his
to overrule, and the one thing this lane changes in what her Lyrics says rather
than restoring what it lost.

**Step 3. A carried word has to come back from the pipeline, or nothing seats.**
`align` returns null for the whole song on one score word the next one or two
pipeline words do not spell (`clitic-seat.ts:211-218`, `spellsAs` at
`vowel-resolver.ts:185-188`). **So a left-out token enters the score's words only
where its text, hyphens off its ends, is Cyrillic letters with at most trailing
punctuation. Any other left-out token stays in the field, marked, out of the
score's words, and counted in the report. DESK DEFAULT.** Where a carried word of
that shape still fails the test below, the lane stops and says which.

**Step 4. The score's words stay one text for every reader.** The carried words
enter the string `scoreWordsText` returns (`vowel-resolver.ts:325-327`), which is
that function's own stated rule at `:320-323`. **Readers, to be named in the report
with what each now receives:** `+page.svelte:409`, `:418`, `:429`, `:448`, `:561`,
`:685`, `:686-690`, `:1976`, `:2002`, `:2007`, `:2367`, `:2369`, `:2730`, `:2835`,
`:2874`; `clitic-seat.ts:487`, `:491`; `vowel-resolver.ts:471`, `:476`;
`score-seat.ts:113`; `analysis/watchlist.ts:369`; `waiting-seat.ts:45-46`;
`replace-seat.ts:76`; `relining.ts:36-37`; the poem join
(`loupe-print-wiring.ts:52-53`, `poem-join.svelte.ts:134`); and the three
`buildUnderlayResolvers` callers.

**Step 5. The rest of the song still seats, and the tag still shows.** Walked by
Fable against the tree for a carried word of the shape above: `align` never reads a
cell's note, matches on `spellsAs`, computes `offset += w.cells.length - owned`
(`clitic-seat.ts:221`), pushes a row, and goes on; `seatScoreWords` finds `nuclei`
empty, `owned !== row.word.slots.length` at `score-seat.ts:137`, withholds the row,
and continues; every other word seats as today. **Two consequences to report, not to
fix here:** the offset goes negative after a carried word, so `foldAt` refuses every
clitic fold after it (`clitic-seat.ts:286-287`, condition 5), which on a scan the
desk expects to cost nothing because the arrival seam has already fused a vowelless
fragment into its host (`vowelless-fold.ts:10`, `:23-27`); **report whether any scan
fixture has a clitic fold after a carried word.** `sameWords` keeps the `from score`
tag true on arrival and on every reopening (`+page.svelte:429`, `:685`, `:1976`,
`:2002`).

**Out of scope:** the one-vowel-per-note refusal and the fold's removal, which are
lane 3; the banner and wayfinding, lane 2; `vowelless-fold.ts`;
`score/pairings.ts`; the poem path; the engine's cut; the Loupe's own drawing.
**The reader stamp is lane 3's**, and one stamp names two readers until then
(`stamp.ts:34-36`); note for lane 3: its bump makes `sameWords` false on a stored
scan that gains a carried word.

## Done when

- A scan read whose seating leaves a token out produces a MusicXML text holding
  that token's letters, and reading that text back through `ingest.ts` yields a
  score whose words hold those letters exactly once, in the print's order. A test
  over every `seatPage` layout in `underlay-page.test.ts` that leaves a token out.
- **A layout where the fold takes a mid-word unseated token: the token is not in
  the field, and its letters are in `scoreWordsText` exactly once.**
- The letters survive a second opening: a test that ingests the kept text again
  and finds them unchanged.
- **The property survives** `withDictionMarksFolded`, `withVowelPerNote`,
  `transposeScore`, `engraveInKey`, `shiftVocalOctave`, `verseView`, and
  `withSingerTempo`, and **`collectScoreWords(parsed, 2)` returns no carried
  word.** A test asserts each.
- **A MusicXML file with no field yields the score and the words it yields today.**
- **The place holds** through `joinPages` on two pages and on a page of the piano
  alone; and through `ingestScoreFile` on a reading with a token of two vowels
  earlier in the verse than the carried word, where the carried word stands between
  the same two words before and after the deal.
- **The song still seats.** On a reading with one carried token, `seatScoreWords`
  seats every other word's syllables, and `sameWords(fill text, scoreText)` is true
  on arrival and after `restoreScan` returns the kept reading. A test asserts both.
- **For a carried word in old spelling (a ѣ, a final ъ), one with a capital, one
  with a trailing comma, and one that is a vowel-bearing preposition:** `align`
  returns rows, `seatScoreWords` seats every other word, and `sameWords` is true.
  **A left-out token holding a Latin letter, a digit, or a mark between letters is
  in the field and not in `scoreWordsText`.**
- No note's seating changes: a test over a layout with no left-out token proves the
  ingested score is unchanged from today.
- **Report** the number of carried words on each fixture, and the number of
  syllables `seatScoreWords` seats with and without them, **which must be equal.**
- `pnpm ratchets` exits 0, with no line added to `+page.svelte` or `types.ts`.
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report. **The lane measures both baselines on its own base before
  it starts** rather than taking them from this brief.
- Type check 0 errors, build exit 0.
- **A desk line, not the lane's:** after the merge, drop the Jurgenson into a NEW
  song and count the Loupe's row against 134 and 15. A stored song will not do it:
  it reuses its kept reading (`restore.ts:53`).

## What could not be established

**Whether the rider passes the type check.** Step 0 settles it. Fable expected it
to pass and did not run it.

**Whether the pipeline gives back every carried word of the permitted shape.** The
test above settles it; Fable could not settle it by reading.

**Whether «Средь шумнаго бала случайно,» has a thrown-away word at all, and how
many.** The desk's count of 15 unplaced syllables came off the Loupe's row, which
cannot show what is in no text. **No figure for this lane's effect on that song
goes in the report**, and the desk takes that reading, not the lane.

**Whether page and joined word counts agree on real print**, which decides how
often the carry-nothing fallback fires.

**How often a FAR token is joined by a hyphen.** The desk carries it either way.

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- Add no line to `apps/web/src/routes/+page.svelte` or
  `packages/score-parser/src/types.ts`, pack no field onto an existing line of
  either, and raise no ratchet ceiling. Stop and say so instead.
- Coin no singer-facing string and no French.
- Change no note's seating and no vowel rule.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## Source

Fable's review of r1, `../sessions/review-fable-lanes-1-and-2_r1_2026-12-01.md`
(md5 `368e5b4c`), whose checks 2 and 3 produced the route and the carried word's
shape, and whose four blocking amendments are applied here. Its delta review of the
single-lane brief, `..._scan-refuses-many-vowels-r3_r1-delta_2026-12-01.md`
(md5 `a9d0e541`), which found the carrier and struck `KeptReading`. The unit k
judgement read, `../sessions/read-fable-n204-unit-k_r1_2026-11-30.md`
(md5 `b5c0b61d`). The plan,
`../sessions/plan-desk-what-the-singer-can-put-right_r1_2026-12-01.md`
(md5 `194235ca`). The measurement in the running app, taken by the desk in Dann's
Chrome 2026-12-01 01:2x to 02:0x.
