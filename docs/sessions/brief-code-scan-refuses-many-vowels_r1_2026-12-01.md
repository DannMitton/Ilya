# Code: the scan reader refuses two vowels under one note

r1, written by the desk 2026-12-01 00:1x. NOT SENT. Fable review owed before it
goes to a lane (`CONTRACT.md` section 1 item 19).

Tree: `Shane` at `f277288c`. Every line below was read by the desk this session
from that tree.

## What this is for

A singer drops a scan of a song. On one system the reader finds fewer notes than
the print has syllables. Today the reader keeps every letter by gluing the
leftover syllable onto the syllable beside it, so one note is given two vowels.
Russian lyric diction sings one vowel per note, no more and no less
(`docs/memory/CONTRACT.md` section 0.1, Dann 2026-10-29 01:18, said again
2026-11-02 13:46 and 14:27, and again 2026-11-24 02:29). A note holding two
vowels "is an alert that there has been a mistake", and the rule is to be
"enforced in code, not counted".

What she meets today, end to end, read this session:

1. `underlay-words.ts:118-134`, the `seat.note === null` branch of `sewWords`.
   Where a word is open and the leftover token continues it, its letters are
   added to the previous syllable's text (`:127`) or held and prepended to the
   next (`:139-141`). The file states it as intent at `:84-90`, with the example
   «ны-» then «е» gives «ные».
2. `underlay-page.ts:423-428`. `seatPage` sews the words, then counts the breach
   with `vowelsPerNote` and returns. Nothing refuses.
3. `underlay-words.ts:203-228`, `writeLyrics`. One syllable per note, first wins,
   rests and notes that already carry a lyric skipped. No vowel test.
4. On arrival, `score/ingestion/vowelless-fold.ts` does what section 0.1 asks of
   a two-vowel unit: it divides between the nuclei, the later syllables take the
   following notes and cascade (`:12-13`), and anything pushed past the last note
   that held text goes to `overflow` and into the record, never dropped in
   silence (`:54-56`, `:347`).

**So the arrival seam is correct and is not changed by this brief.** It is
faithfully repairing a fault the reader invented: the print held one vowel on
that note, and the reader put two there. The cost lands as every later syllable
of the verse one note late, with the last one off the notes.

## Why the check did not catch it

`vowels-per-note.ts:5-6` says of itself: "It reports; it changes nothing." Its
only production consumer is `underlay-page.ts:428`, and the only reader of that
is one console line (`underlay-reader.ts:74`). Desk grep this session over
`apps/web/src`, tests excluded, for `vowelsPerNote` and for
`many-vowels|manyVowels`: the matches are the counting sites named here, plus
`text/poem-join.ts:227`, where `vowelsPerNote` IS used as a gate (`okWord`). So
the pattern this brief asks for already exists in the tree, on the poem path, and
the scan path is the one that only counts.

`assert-vowel-per-note.ts` holds the refusal the scan path does use, and its
`Refusal` type is `'vowelless' | 'stray'` (`:42`): it has no many-vowel case. Its
header claims at `:6-13` that every path that writes text under a note passes
through that file, which is true of the vowelless half of the rule and false of
the many-vowel half.

## The change

**Refuse at the write seam, on the scan path only.**

**Step 1. A syllable of two vowels or more is not written.** The refusal goes
where `seatPage` has the sewn words and the sung notes, `underlay-page.ts:423-428`,
before the return. Use `vowelsPerNote`, which already names this breach kind
(`vowels-per-note.ts:57`, `:91`) and already counts it there. For each
`many-vowels` breach, the syllable that would have been written is withheld, and
the system it sits in is added to the unread bars that already exist
(`underlay-song.ts:107`, `:124`), so the banner tells her which bars to check and
she repairs them with the notation controls. That is section 0.1's own order of
evidence, item 3.

**Step 2. The leftover letters stay out of the neighbour.** `sewWords`'
unseated-token branch stops folding the token's letters into an open word
(`underlay-words.ts:118-134`). The token is left unseated and counted, which is
what the same file already does for an unseated whole word (`:89-90`).

**Step 3. Three pinned tests change on purpose**, because they pin the fold as
intended behaviour: `underlay-words.test.ts:131` («ны-» then «е» gives «ные»),
`:147` (a word whose middle was left over keeps every letter, writing «чальные»
on one note), and `:353` (which says in its own title "though it holds four
vowels"). Each becomes an assertion that no written syllable holds two vowels and
that the system's bars reach the banner.

**Step 4. Correct the two comments that now say something false:**
`underlay-words.ts:84-90`, which states the fold as the rule, and
`assert-vowel-per-note.ts:6-13`, which claims every writing path passes through
that file.

**Out of scope, named so no step reaches for them:** the arrival seam
(`vowelless-fold.ts`), the typed path (`score/pairings.ts`), the poem path
(`text/poem-join.ts`), and K-B2, the two-vowel token the engine cannot cut, which
is its own row.

## The other homes of this rule

This brief adds a refusal and changes no computed number, so `CONTRACT.md`
section 4's naming clause is answered rather than triggered. The rule has these
homes, read this session: `assert-vowel-per-note.ts` (the vowelless and stray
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
- The three pinned tests above assert the new behaviour, each changed
  deliberately and named in the report.
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report.
- `pnpm ratchets` exits 0.
- Type check 0 errors, build exit 0.

## What could not be established, and stays that way

**How often a real page hits this is NOT ESTABLISHED.** No live scan read was
available to the unit k reader, and the homr model files are absent from
sandboxes and from both reachable origins. Every figure in the unit k read came
from constructed input run against the unit's own modules. **Do not write a
frequency into the report.**

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## Source

The unit k judgement read, `docs/sessions/read-fable-n204-unit-k_r1_2026-11-30.md`
(md5 `b5c0b61d`), blockers K-B1 and K-B2. Every line that read cites and this
brief repeats was re-read by the desk from `f277288c` before this brief was
written.
