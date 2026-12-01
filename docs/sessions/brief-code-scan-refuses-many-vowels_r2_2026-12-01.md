# Code: the scan reader refuses a note with two vowels, and never leaves a note bare in silence

r2, written by the desk 2026-12-01 01:3x. NOT SENT. Fable review owed before it
goes to a lane (`CONTRACT.md` section 1 item 19).

**What r2 changes about r1.** r1 covered one arm of the fault, the gluing arm,
where the reader folds a leftover syllable's letters into its neighbour and one
note is given two vowels. The walk of 2026-12-01 met the other arm: a whole
unseated word is left out of the seating and its notes stay bare. Both arms are
counted today and neither changes anything. r2 carries both.

Tree: `Shane` at `f96bc638`. Every line below was read by the desk this session
from that tree.

## What this is for

A singer drops a scan of a song. On one system the reader finds fewer notes than
the print has syllables. Russian lyric diction sings one vowel per note, no more
and no less (`docs/memory/CONTRACT.md` section 0.1, Dann 2026-10-29 01:18, said
again 2026-11-02 13:46 and 14:27, and again 2026-11-24 02:29). A note holding two
vowels "is an alert that there has been a mistake", a sung note that is not a
continuation and carries no syllable is a mistake counted by the same check, and
the rule is to be "enforced in code, not counted".

**Measured in the running app on Dann's Mac, 2026-12-01 01:2x, `localhost:5173`,
on «Средь шумнаго бала случайно,», the Jurgenson-1878 scan.** Counted off the
Loupe's own syllable row, `.loupe-syl-slot` and its `is-placed` class:

| | count |
|---|---|
| syllables in the row | 134 |
| placed on a note | 119 |
| unplaced, in six runs | 15 |
| placed syllables holding two Cyrillic vowel letters, pre-reform included | 3 |
| placed syllables holding none | 0 |

The fifteen: «вътре-», «вогѣмірс-», «кой» · «мо-», «ря-», «ра-», «ющін» ·
«ввонкій» · «е-», «е» · «рѣчьгруст-», «но» · «вѣдо-», «мыхъсп-», «лю». The
three: «Инѣ», «сиѣхът-», «мнѣчто». **Looked at as well as counted:** after
«чай-но,» the first system ends with four sung notes carrying no text.

**The scope of those figures, and it does not reach past this.** They are one
song's syllable row in one running app, not a rate over scans. **Which of the
fifteen the reader left unseated, and which never reached the seating at all, is
NOT ESTABLISHED**, because the row is derived from the transcription and does not
record where a syllable lost its note. Establishing it costs one scan read with
the `[omr]` console lines open on Dann's Mac, where all five homr model files sit
on disk; no sandbox can do it, and this lane is not asked to. **Do not write a
frequency into the report, and do not write that the reader dropped these
fifteen.**

## What she meets today, end to end, read this session

**Arm 1, the gluing arm.**

1. `underlay-words.ts:118-134`, the `seat.note === null` branch of `sewWords`.
   Where a word is open and the leftover token continues it, its letters are
   added to the previous syllable's text or held and prepended to the next. The
   file states it as intent at `:84-90`, with the example «ны-» then «е» gives
   «ные».
2. `underlay-page.ts:423-428`. `seatPage` sews the words, then counts the breach
   with `vowelsPerNote` and returns. Nothing refuses.
3. `underlay-words.ts:203-228`, `writeLyrics`. One syllable per note, first wins,
   rests and notes that already carry a lyric skipped. No vowel test.
4. On arrival, `score/ingestion/vowelless-fold.ts` does what section 0.1 asks of
   a two-vowel unit: it divides between the nuclei, the later syllables take the
   following notes and cascade (`:12-13`), and anything pushed past the last note
   that held text goes to `overflow` and into the record, never dropped in
   silence (`:54-56`, `:347`).

**Arm 2, the bare-note arm, and it is new in r2.**

5. In the same `seat.note === null` branch, a token that neither continues an
   open word nor ends in a hyphen reaches no case: the branch ends at
   `else if (endsHyphen)` with no final `else`, and the loop continues. The
   header says so at `:88-90`: "Any other unseated token is a whole unseated word
   and is left out: stage 2b counts those. It is never merged into a neighbouring
   word."
6. `underlay-page.ts:424-428` already counts this. Its own comment reads: a sung
   note with no syllable that is not a continuation is `no-syllable`, "Counted,
   never repaired." The count runs over every sung note of the seated systems.
7. `underlay-song.ts:122` puts the tally into a status line, "N units left
   unseated", beside the systems with no words at all. A seated system holding
   bare notes puts no bar into `unread`, because `unread` is filled at `:107` and
   `:108` from a system that was not written, not from a note that was not
   seated.

**So both arms end in a number and neither ends in a refusal or a bar number.**
The letters are not lost to the singer: the Loupe's syllable row is derived from
the transcription on every render and draws an unplaced syllable grey, which is
N.114 ruling 4 (Dann 2026-09-07, `PRODUCT.md`), and her repair is N.147's
inverted Finale gesture, select the note and tap the grey syllable (Dann
2026-09-17). **What is missing is the refusal at the write seam, and the bars.**

## Why the checks did not catch it

`vowels-per-note.ts:5-6` says of itself: "It reports; it changes nothing." Its
only production consumer is `underlay-page.ts:428`, and the only reader of that
is one console line (`underlay-reader.ts:74`). Desk grep this session over
`apps/web/src`, tests excluded, for `vowelsPerNote` and for
`many-vowels|manyVowels`: the matches are the counting sites named here, plus
`text/poem-join.ts:227`, where `vowelsPerNote` IS used as a gate (`okWord`). So
the pattern this brief asks for already exists in the tree, on the poem path, and
the scan path is the one that only counts.

`assert-vowel-per-note.ts` holds the refusal the scan path does use, and its
`Refusal` type is `'vowelless' | 'stray'` (`:42`): it has no many-vowel case and
no bare-note case. Its header claims at `:6-13` that every path that writes text
under a note passes through that file, which is true of the vowelless half of the
rule and false of the other two.

## The change

**Refuse at the write seam, on the scan path only, and route what is refused to
the bars.**

**Step 1. A syllable of two vowels or more is not written.** The refusal goes
where `seatPage` has the sewn words and the sung notes,
`underlay-page.ts:423-428`, before the return. Use `vowelsPerNote`, which already
names this breach kind (`vowels-per-note.ts:57`, `:91`) and already counts it
there. For each `many-vowels` breach, the syllable that would have been written
is withheld, and the system it sits in is added to the unread bars that already
exist (`underlay-song.ts:107`, `:124`), so the banner tells her which bars to
check and she repairs them with the notation controls. That is section 0.1's own
order of evidence, item 3.

**Step 2. The leftover letters stay out of the neighbour.** `sewWords`'
unseated-token branch stops folding the token's letters into an open word
(`underlay-words.ts:118-134`). The token is left unseated and counted, which is
what the same file already does for an unseated whole word (`:89-90`).

**Step 3. A seated system that leaves a sung note bare reaches the banner.** The
`no-syllable` breaches `underlay-page.ts:424-428` already counts carry their
note ids. Carry their bar numbers out of `seatPage` beside the count, and in
`underlay-song.ts` add those bars to `unread` with a `why` of its own, so a
system that was written but left notes bare is named with its bars exactly as a
system that was not written is. **The banner's existing strings take it**: the
system is already described as one where the words were read on some systems and
not others (`../sessions/ratified-banner-words-partly-read_2026-10-28.md`). **No
new string in either language**, and the report says in one line which existing
string carries it. If a new string turns out to be needed, the lane stops and
says so rather than coining one: strings are Dann's and French is his
(`CONTRACT.md` section 7).

**Step 4. Nothing is re-seated in silence.** Steps 1 to 3 withhold and report;
no step moves a syllable onto a different note. A re-allocation is a claim about
the composer's setting, so the page shows what it did rather than sliding text
along (`claude/e24-the-unused-boolean_2026-08-04`, section 6, and `CONTRACT.md`
section 6, the page is never wrong). The cascade that does re-deal a two-vowel
unit lives at the arrival seam and is out of scope below.

**Step 5. Four pinned tests change on purpose**, because they pin the fold as
intended behaviour. All four were read in `underlay-words.test.ts` this session:
`:131` («ны-» then «е» gives «ные»); `:144`, "merges a token the rule left over
at the end of a word into the last syllable of it", whose assertion at `:145`
writes «куха»; `:148`, "keeps every letter of a word whose middle was left over",
whose assertion at `:150` writes «чальные» on one note; and `:353`, which says in
its own title "though it holds four vowels". Each becomes an assertion that no
written syllable holds two vowels and that the system's bars reach the banner.
**A fifth test is new:** whichever test pins a seated system's `unread`
contribution gains a case for a written system with a bare sung note. The lane
names the file and line it found, and if no such test exists it says so and
writes one.

**Step 6. Correct the three comments that now say something false:**
`underlay-words.ts:84-90`, which states the fold as the rule;
`assert-vowel-per-note.ts:6-13`, which claims every writing path passes through
that file; and `underlay-page.ts:424-426`, whose "Counted, never repaired" stops
being true of the bars.

**Out of scope, named so no step reaches for them:** the arrival seam
(`vowelless-fold.ts`), the typed path (`score/pairings.ts`), the poem path
(`text/poem-join.ts:227`, the gate; and `text/poem-join.svelte.ts:234`, `:260`, the Fill defect unit m found, which is its own row and is a different file from the gate), K-B2
(the two-vowel token the engine cannot cut), the Loupe's syllable row and its
ink, and wayfinding to an unplaced syllable, which is a separate row.

## The other homes of this rule

This brief adds refusals and changes no computed number, so `CONTRACT.md`
section 4's naming clause is answered rather than triggered. The rule has these
homes, read this session: `omr/assert-vowel-per-note.ts` (the vowelless and stray
refusal), `vowels-per-note.ts` (the count, all four breach kinds),
`vowelless-fold.ts` (the arrival re-deal), `text/poem-join.ts:227` (the poem
gate), and the vowel class itself, `underlay-units.ts:24` held equal to
`score/vowel-resolver.ts:159` by `underlay-units.test.ts`. **Nothing in this
brief changes the vowel class.**

## Done when

- No text `writeLyrics` writes holds two Cyrillic vowel letters. A new test on
  `seatPage` asserts it over the unit's fixtures.
- A system whose syllables outnumber its free notes reaches the banner with its
  bar numbers, proved by a test that counts the bars the banner names.
- A seated system holding a sung note that is not a continuation and carries no
  syllable reaches the banner with its bar numbers, proved by its own test.
- No step moves a syllable from the note the reader gave it to another note.
- The four pinned tests above assert the new behaviour, each changed
  deliberately and named in the report.
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report. Baselines at this writing:
  `7005 passed | 1 skipped (7006)` with scipy, `913 passed | 5 skipped (918)`.
- `pnpm ratchets` exits 0.
- Type check 0 errors, build exit 0.

## What could not be established, and stays that way

**Which of the fifteen unplaced syllables each arm produced is NOT ESTABLISHED**,
for the reason and at the cost given above.

**How often a real page hits either arm is NOT ESTABLISHED.** No live scan read
was available to the unit k reader, and the homr model files are absent from
sandboxes and from both reachable origins. Every figure in the unit k read came
from constructed input run against the unit's own modules; the figures in this
brief's table came from one song in Dann's running app. **Do not write a
frequency into the report.**

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- Coin no singer-facing string and no French. Stop and say so instead.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## Source

The unit k judgement read, `docs/sessions/read-fable-n204-unit-k_r1_2026-11-30.md`
(md5 `b5c0b61d`), blockers K-B1 and K-B2. The walk of 2026-12-01 and the
measurement above, taken by the desk in Dann's Chrome. Prior work on the same
question, searched and read this session: `brief-code-n135-scan-vowelless-and-far-tokens_r1`
to `_r3_2026-11-02` with its six step reports,
`plan-desk-one-vowel-per-note-and-underlay_r1_2026-11-02`,
`report-desk-one-vowel-per-note-survey_r1_2026-10-29`, and in project knowledge
`claude/e24-n0-musician-read-and-measurements_2026-08-04`,
`claude/e24-the-unused-boolean_2026-08-04`, and
`claude/e20-phonation-aggregation-built-and-validated_2026-07-30`. Every line this
brief cites was read by the desk from `f96bc638` before it was written.
