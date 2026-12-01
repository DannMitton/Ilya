# Code: the words the reader threw away come back to her text

r1, written by the desk 2026-12-01 02:2x. NOT SENT. Fable review owed before it
goes to a lane (`CONTRACT.md` section 1 item 19).

Lane 1 of three (`plan-desk-what-the-singer-can-put-right_r1_2026-12-01.md`,
md5 `194235ca`). It carries no vowel rule and no banner; those are lanes 3 and 2.

Tree: `Shane` at `f96bc638`. Every line below was read by the desk from that tree
this session.

## What this is for

A singer drops a scan. On a system where the print has more syllables than the
reader finds notes, the surplus syllable tokens come back unseated, and **their
letters are thrown away.** Only a count survives: `underlay-words.ts:89-90`
("Any other unseated token is a whole unseated word and is left out: stage 2b
counts those"), `underlay-page.ts:132-133` ("never written"), `:401`, and
`underlay-song.ts:60`, `:120`. The words are on the print in the Loupe's
aperture and in no text Ilya holds.

**Why this lane goes first, and it is Dann's own test.** Dann, 2026-12-01 02:03,
transcribed as written: *"My willingness to accept error is directly proportional
to the ability of Corrections to rectify it."* (`PRODUCT.md`, the section ruled
that minute.) Of the three text faults measured on «Средь шумнаго бала
случайно,», two are visible on her screen and repaired in place: a syllable on no
note is grey in the Loupe's row and takes one tap (N.147, Dann 2026-09-17), and a
glued two-vowel word is repaired by typing the space in the Lyrics box, measured
live and editable (`readOnly` false, 466 characters, 2026-12-01 02:0x). **A
thrown-away word is the only one she cannot see**, so it is the only one her own
test cannot reach, and making it visible is worth more than preventing it.

**What she gets from this lane alone:** the words come back into her text, where
Ilya already draws an unplaced syllable grey (N.114 ruling 4, Dann 2026-09-07) and
she already has the tap. **Nothing about the vowel rule changes, and no note's
seating changes.**

## The seam, read this session

1. `seatPage` returns `words`; `applyUnderlay` writes them as `<lyric>` into each
   page before the join (`underlay-song.ts:118`); the joined text is ingested
   (`scan.ts:99`, `restore.ts:109`).
2. **A kept reading holds the MusicXML and the stamp and nothing else**, and a
   reopened scan is ingested from that text
   (`omr/stamp.ts`, `KeptReading`; `restore.ts:53`, `:109`). So a fact that is
   not in the text is lost on the second opening of the song.
   `extend-convention.ts:4-8` states exactly this, in the tree, as the reason its
   own fact rides where it does.
3. **Two facts already ride inside the MusicXML text for that reason**: the
   unread bars (`unread-bars.ts:11-18`) and the extender line
   (`extend-convention.ts:4-8`), each as one `<miscellaneous-field>` of
   `<identification>`, written by one shared writer, `setMiscField`
   (`unread-bars.ts:79-94`), and read at the one seam every MusicXML passes,
   `ingest.ts:328` (`withExtenders(withUnreadBars(parse(...), text), text)`).
4. **`KeptReading.bands?` is not the precedent.** It is read only by the Loupe's
   print strips (`restore.ts:111`, `scan.ts:100`, `loupe-print-wiring.ts:80`,
   `+page.svelte:3367`), and no ingestion code reads it. A carrier there reaches
   nothing that builds her text. **The desk proposed `bands?` in an earlier
   revision and Fable struck it.**
5. **Her Lyrics text is the score's words.** `scoreWordsText(collectScoreWords(score, 1))`
   fills an empty Lyrics box (`+page.svelte:2833-2836`), and
   `vowel-resolver.ts:320-323` states the rule the whole design rests on: **ONE
   JOIN FOR EVERY READER**, so the poem a score fills and the text the clitic seat
   aligns against are the same string by construction.
6. **That is why the carried words go into the join and not into the fill.**
   `align` (`clitic-seat.ts:205-236`) walks the score's words against the Lyrics
   words and returns null on a word it cannot spell (`:218`) and on a Lyrics word
   left over (`:235`); on null nothing is seated. Add carried words to the Lyrics
   fill alone and the two sides stop describing the same text, so **the whole song
   arrives with nothing placed, 0 syllables in place of 119.** Add them inside
   `collectScoreWords` and both sides see them, because the fill is built from that
   same call.

## The change

**Step 0, and it gates the lane. Can this be built without one added line in
`apps/web/src/routes/+page.svelte` or `packages/score-parser/src/types.ts`?**
Measured 2026-12-01 02:1x: `+page.svelte` stands at 5,533 lines against a ceiling
of 5,533, and `types.ts` at exactly 1,000 with no ceiling, which
`scripts/ratchets.mjs:60-70` treats as a 1,000-line limit. **One added line in
either fails the gate, and no lane raises a ceiling.** The route this brief
describes touches neither, because `+page.svelte:2835` keeps calling what it
already calls. **Report in one line whether that held.** Where it cannot hold, the
lane stops after step 0 and says which file and why; it does not raise a ceiling
and it does not refactor a 5,533-line file on the way past.

**Step 1. The reader writes the unseated tokens into the text it already
writes.** One `<miscellaneous-field>`, through the existing `setMiscField`, beside
the unread bars and the extender line. It holds each unseated syllable token's
letters and where it stands in reading order. **Its place has to survive the page
join**: a note's ordinal on its page does not survive it
(`underlay-song.ts:22-29`), a note's own text and a song bar do
(`join-pages.ts:21`, `underlay-song.ts:105`). **Build it from the page `seatPage`
returned last** (`underlay-reader.ts:128`, `:167`), so a second look carries
nothing twice.

**Which tokens.** Every syllable token `seatTokens` left unseated, in both of its
cases (`underlay-seat.ts:20-27`): the surplus, and the FAR token. **The FAR token
is carried, not excluded.** It is text the voice may not sing, and today a FAR
token that a hyphen joins to a seated syllable is folded into her Lyrics
(`underlay-words.ts:119-137` reads `seat.note` only), so excluding it would
remove letters she has today. How often that happens is NOT ESTABLISHED, and
Dann's standing rule is that an edge case reaches him only with a count showing it
is common (`CONTRACT.md` section 5, Dann 2026-11-17 23:18 and 23:38), so the
desk takes the reading that loses nothing and asks him nothing. **DESK DEFAULT**,
his to overrule. Mark a FAR token in the record as FAR, so a later lane can act
on the distinction without another read.

**Step 2. The ingestion reads it into the score's words, at the seam the other two
use.** `ingest.ts:328`. **A carried token joins the word the print put it in.**
Where the print's hyphens put the token inside a word, the word reads whole, so
Lyrics reads «шумного» as it does today and the `<lyric>` roles keep that word one
word. **A whole unseated word stands as a word of its own**, which is new: today
it is left out. **DESK DEFAULT**, his to overrule, and the one place this lane
changes what her Lyrics says rather than restoring what it lost.

**Step 3. The score's words stay one text for every reader.** The carried words
enter the string `scoreWordsText` returns (`vowel-resolver.ts:325-327`), so every
reader of it agrees by construction, which is that function's own stated rule at
`:320-323`. Its readers, to be named in the report with what each now receives:
`+page.svelte:418`, `:1976`, `:2835`; `clitic-seat.ts:491`; `vowel-resolver.ts:476`;
and `collectScoreWords` at `score-seat.ts:113`, `clitic-seat.ts:487`,
`vowel-resolver.ts:471`, `analysis/watchlist.ts:369`.

**Step 4. The rest of the song still seats, and the tag still shows.** `align`
passes a word that owns no note and seats nothing from it
(`clitic-seat.ts:205-236`), so every syllable the reader did seat arrives placed as
it does today. `score-seat.ts:137-140` withholds a whole word that holds a carried
token: **report the count of reader-seated syllables that arrive unplaced for that
reason**, and say whether that count is acceptable or wants its own row.
`sameWords` keeps the `from score` tag true on arrival and on every reopening
(`+page.svelte:429`, `:685`, `:1976`, `:2002`).

**Out of scope, named so no step reaches for them:** the one-vowel-per-note
refusal and the fold's removal, which are lane 3; the banner and wayfinding, which
are lane 2; the arrival seam (`score/ingestion/vowelless-fold.ts`); the typed path
(`score/pairings.ts`); the poem path; the engine's cut; the Loupe's own drawing.
**The reader stamp is lane 3's**, because this lane's text reaches a stored scan
only on a re-read and Dann has ruled that stored work is in flux until release
(`CONTRACT.md` section 1 item 4a, 2026-12-01 01:42).

## Done when

- A scan read whose seating leaves a token unseated produces a MusicXML text
  holding that token's letters, and the same text read back through `ingest.ts`
  yields a score whose words hold those letters exactly once, in the print's
  order. Proved by a test over every `seatPage` layout in
  `underlay-page.test.ts` that leaves a token unseated.
- The letters survive a second opening: a test that ingests the kept text a second
  time and finds them unchanged.
- **The song still seats.** On a reading with one carried token,
  `seatScoreWords` seats every other word's syllables, and
  `sameWords(fill text, scoreText)` is true both on arrival and after
  `restoreScan` returns the kept reading. **A test asserts both.**
- A word the print held whole reads whole in the Lyrics text, «шумного» and not
  «шум но го», asserted by a test.
- No note's seating changes: a test over a layout with no unseated token proves
  the ingested score is unchanged from today.
- `pnpm ratchets` exits 0, with no line added to `+page.svelte` or `types.ts`.
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report. Baselines at this writing:
  `7005 passed | 1 skipped (7006)` with scipy, `913 passed | 5 skipped (918)`.
- Type check 0 errors, build exit 0.
- **A desk line, not the lane's:** open «Средь шумнаго бала случайно,» in the
  running app after the merge and count the Loupe's row against 134 and 15.

## What could not be established

**Whether this song has a thrown-away word at all, and how many.** The desk's
count of 15 unplaced syllables was taken off the Loupe's row, which cannot show
what is in no text. Settling it costs one scan read with the `[omr]` console lines
open on Dann's Mac, where all five homr model files sit on disk. **No figure for
this lane's effect on that song goes in the report until that read is taken, and
the desk takes it, not the lane.**

**Whether step 0's route holds.**

**How often a FAR token is joined by a hyphen.** The desk carries it either way, so
no count is needed to proceed.

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- Add no line to `apps/web/src/routes/+page.svelte` or
  `packages/score-parser/src/types.ts`, and raise no ratchet ceiling. Stop and say
  so instead.
- Coin no singer-facing string and no French.
- Change no note's seating and no vowel rule.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## Source

Fable's delta review of the single-lane brief,
`../sessions/review-fable-brief-scan-refuses-many-vowels-r3_r1-delta_2026-12-01.md`
(md5 `a9d0e541`), whose check 2 found the carrier, struck the desk's `KeptReading`
proposal, and found the `align` fault that would have seated nothing. Its earlier
review, `..._r2_r1_2026-12-01.md` (md5 `64280e50`). The unit k judgement read,
`../sessions/read-fable-n204-unit-k_r1_2026-11-30.md` (md5 `b5c0b61d`). The plan,
`../sessions/plan-desk-what-the-singer-can-put-right_r1_2026-12-01.md`
(md5 `194235ca`). The measurement in the running app, taken by the desk in Dann's
Chrome 2026-12-01 01:2x to 02:0x.
