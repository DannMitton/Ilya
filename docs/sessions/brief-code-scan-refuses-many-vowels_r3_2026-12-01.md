# Code: the scan reader keeps an unseated word's letters, and seats no note with two vowels

r3, written by the desk 2026-12-01 01:4x. NOT SENT. A Fable delta review is owed
before it goes to a lane (`CONTRACT.md` section 1 item 19), and one item in it is
Dann's before the lane runs (step 5).

## What r3 changes about r2, and why

Fable returned DO NOT SEND on r2 with nine blocking amendments
(`../sessions/review-fable-brief-scan-refuses-many-vowels-r2_r1_2026-12-01.md`,
md5 `64280e50`). Its first amendment is the one that reshapes the brief, and it
is right.

**r2 asserted that a withheld syllable's letters stay with the singer. They do
not.** A song's Lyrics text is built from the `<lyric>` elements the reader wrote
onto notes: `score/vowel-resolver.ts:325`, `scoreWordsText`, over
`collectScoreWords`. The Loupe's syllable row is derived from that transcription
on every render (`score/LoupeSyllables.svelte:25-28`). So today an unseated
token's letters reach the singer **only because the fold glues them onto a
seated neighbour**, which is the fault this brief removes. Remove the fold with
nothing in its place and the fifteen grey syllables she can tap today become
words she retypes from the print.

**So the carrier comes first and the refusals ride on it.** That is step 1 below,
and it is new in r3.

**The tree already states the contract the fold breaks, in the file above
`sewWords`.** `underlay-seat.ts:27`: an unseated token, whether far or surplus,
"is not dropped and not folded onto a neighbouring note."
`underlay-words.ts:55` states the opposite, and `sewWords` is what runs. Two
statements of intent in adjacent files, and the weaker one wins.

**The banner half of r2 has left this brief.** Fable's amendment 6 asks for a
figure the desk declined to measure, how many bars a bare-note rule would add to
the banner on a real song. Without it a lane may ship a banner that names most of
a song. That figure needs a scan read in the running app on Dann's Mac, so it is
desk work and not a lane's. **DESK DEFAULT: bare notes reaching the banner is its
own row**, measured first. Nothing in this brief sends a bare note to the banner.

Tree: `Shane` at `f96bc638`. Every line below was read by the desk from that tree,
this session or in the r2 pass of the same session, except the lines marked as
corrections of r2, which were read tonight against Fable's review.

## What this is for

A singer drops a scan of a song. On one system the reader finds fewer notes than
the print has syllables. Russian lyric diction sings one vowel per note, no more
and no less (`docs/memory/CONTRACT.md` section 0.1, Dann 2026-10-29 01:18, said
again 2026-11-02 13:46 and 14:27, and again 2026-11-24 02:29). A note holding two
vowels "is an alert that there has been a mistake", and the rule is to be
"enforced in code, not counted".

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
fifteen each arm produced is NOT ESTABLISHED**, because the row records no
provenance. Establishing it costs one scan read with the `[omr]` console lines
open on Dann's Mac, where all five homr model files sit on disk; no sandbox can
do it, and this lane is not asked to. **Do not write a frequency into the
report, and do not write that the reader dropped these fifteen.**

## What she meets today, end to end

**The seating layer leaves a token unseated in two cases only**
(`underlay-seat.ts:20-27`): the token is FAR from every free note, so it is text
the voice does not sing, or the tokens outnumber the notes and the surplus comes
back `unseated` with its index. The same comment states that neither case drops
or folds the token.

**The sewing layer then folds it anyway.** In `sewWords`
(`underlay-words.ts:119-137`, the `seat.note === null` branch), a token with no
note gives its letters to a seated syllable by three paths: `pending` (`:97`,
`:101`, `:125`, `:138`), the last-syllable arm (`:127`), and `held` (`:99`,
`:120-123`, `:131-134`, `:139-144`). The header states it as intent at `:89-90`.
A token that reaches none of those paths is left out, and only its count
survives: `underlay-page.ts:132-133` ("never written"), `:401`, and
`underlay-song.ts:60`, `:122`.

**Nothing refuses.** `seatPage` sews the words, counts the breach with
`vowelsPerNote`, and returns (`underlay-page.ts:423-428`). `vowels-per-note.ts:5-6`
says of itself: "It reports; it changes nothing." Its readers are the console line
(`underlay-reader.ts:74`) and `underlay-counts.ts:50`, `:55`.
`omr/assert-vowel-per-note.ts` holds the refusal the scan path does use, and its
`Refusal` type is `'vowelless' | 'stray'` (`:42`): it has no many-vowel case. The
pattern this brief asks for already exists in the tree on the poem path, where
`vowelsPerNote` IS a gate (`text/poem-join.ts:227`, `okWord`).

**Corrections of r2's citations, each re-read tonight:** the status line is
`underlay-song.ts:120`, not `:122`, which is the `unseated` field; `unread` fills
at `:101` and `:107`, not `:107` and `:108`; the `note === null` branch is
`underlay-words.ts:119-137`, not `:118-134`; a unit the cut left whole with two
vowels is counted at `underlay-page.ts:391`; a cue note and a note in voice 2 or
later are marked `wouldSkip` and are among the sung notes (`:267-268`,
`:291-293`).

## The change

**Give the unseated words somewhere to live, then refuse the breach.** Steps in
this order, one commit each.

**Step 1. An unseated token's words reach the singer.** Today the reader keeps
an unseated token's count and throws its text away. **Requirement, stated as what
the singer gets, because the shape is the lane's to choose:** after a scan read,
every syllable token the seating left unseated is in the song's Lyrics text, in
reading order, and draws in the Loupe's syllable row as an unplaced syllable she
can place with N.147's tap. A FAR token is not the voice's text
(`underlay-seat.ts:20-24`, `:240-241`) and is excluded; `seatTokens` already
knows which is which. **The seam that makes this necessary:** Lyrics is built from
`<lyric>` elements alone (`score/vowel-resolver.ts:325`), and an unseated token
sits on no note, so the text needs a carrier beside the MusicXML. **The precedent
for the shape:** `KeptReading` took `bands?` additively in row 181 step 3
(`omr/stamp.ts:63-68`), and a reading without it reads as before. **The report
names the shape the lane chose and why**, and says which code now reads it.

**Step 2. No token's letters are folded into a seated syllable.** Remove every
path by which a token with no note gives its letters to a seated syllable:
`pending` (`underlay-words.ts:97`, `:101`, `:125`, `:138`), the last-syllable arm
(`:127`), and `held` (`:99`, `:120-123`, `:131-134`, `:139-144`). After this step
a syllable's text comes from one token. This makes `underlay-words.ts:55` and
`underlay-seat.ts:27` agree, with `underlay-seat.ts` as the one that was right.

**Step 2b. The surplus case reaches the record.** With tokens outnumbering notes,
`monotone` gives every note a token (`underlay-seat.ts:18-27`, `:177-180`), so
once the fold is gone `vowelsPerNote` returns neither `many-vowels` nor
`no-syllable` and no breach fires. A seated system in which `seatTokens` left a
syllable token over because the tokens outnumber the free notes is recorded with
its system and its bars. A token left out because it is FAR does not count.
`seatTokens` knows which is which at `:241`; carry it out on the `Seat` as an
optional field, so the `Seat` literals at `underlay-words.test.ts:19-33` and
`underlay-tokens.ts:108-125` still type-check. `underlay-page.test.ts:65-76` is
that exact case. **"Step 2b" is Fable's name for it, adopted.** Without this step,
step 2 turns a visible fault into a dropped syllable nothing counts.

**Step 3. A syllable of two vowels or more is not seated.** The refusal goes in
`seatPage`, before the words are returned; `writeLyrics` and `applyUnderlay` are
not gated, because a lane that gates `writeLyrics` breaks
`underlay-words.test.ts:229`, `:258-260` and the stub pages of
`underlay-integration.test.ts:67`. Use `vowelsPerNote`, which already names this
breach kind (`vowels-per-note.ts:57`, `:91`). The syllable that would have been
seated is withheld, and its token is recorded by step 2b's path so its words still
reach Lyrics by step 1. **This includes a unit the engine's cut left whole with
two vowels or more** (counted at `underlay-page.ts:391`) **and the fallback row's
whole tokens** (`underlay-page.test.ts:183-188`). Say in the report what
`stats.counted.breaches` holds after the withholding, since it is taken before it,
and what `manyVowels.cut`, `manyVowels.merged` and the console wording then
report. Re-assign the syllabic roles after a withholding, and state in the report
the result for a word with an interior gap.

**Step 4. Nothing is re-seated in silence.** No step moves a syllable onto a
different note. A re-allocation is a claim about the composer's setting, so the
page shows what it did rather than sliding text along
(`claude/e24-the-unused-boolean_2026-08-04` section 6, and `CONTRACT.md` section 6,
the page is never wrong). The cascade that re-deals a two-vowel unit lives at the
arrival seam and is out of scope.

**Step 5. The stamp, and it waits on Dann.** The reader's output changes, so
`omr/stamp.ts:54` becomes `underlay@7`, with one sentence added to the header at
`:26-53` saying what changed; `stamp.test.ts:34` and `underlay-switch.test.ts:62-63`
follow. `stamp.ts:30-32` records what a bump spends: every scan kept before the
commit fails `isCurrent` and is read again once on its next opening. `stamp.ts:52`
records that Dann ruled the last bump, on 2026-11-11 23:37. **This step does not
run until he has said yes.** If he says no, the lane stops after step 4 and the
desk carries the bump to him again; nothing in steps 1 to 4 reaches a stored scan
without it.

**Step 6. Thirteen pinned tests change on purpose**, because they pin one arm or
the other. The four r2 named, in `underlay-words.test.ts`: `:131`, `:144`, `:148`,
`:353`. The nine Fable found: `underlay-words.test.ts:101-104`, `:114-117`,
`:140-142`, `:158-161`, and `underlay-page.test.ts:65-76`, `:120-124`, `:183-188`,
`:190-196`, `:241-246`. **Each `sewWords` test asserts that no syllable holds
letters from a token that had no note. Each `seatPage` test asserts that no
returned syllable holds two vowels and that the unseated token is recorded.**
r2's instruction cannot be carried out on the `sewWords` tests, because `sewWords`
has no system and no bars; that error is corrected here. The lane names any
further test it finds and does not change a test this brief has not named without
saying so in the report.

**Step 7. Correct the comments that now say something false:**
`underlay-words.ts:51-60` and `:89-90`; `omr/assert-vowel-per-note.ts:6-13`, which
claims every writing path passes through that file; `underlay-seat.ts:29-34`; the
describe title above `underlay-page.test.ts:241`; and the comment at
`underlay-words.test.ts:99-100`.

**Out of scope, named so no step reaches for them:** the arrival seam
(`score/ingestion/vowelless-fold.ts`), the typed path (`score/pairings.ts`), the
poem path (`text/poem-join.ts:227`, the gate; and `text/poem-join.svelte.ts:234`,
`:260`, the Fill defect unit m found, which is its own row and a different file
from the gate), the engine's cut itself (`cutUnits`, `GraysonEngine.syllabify`),
bare notes reaching the banner, the Loupe's syllable row and its ink, and
wayfinding to an unplaced syllable.

## The naming clause, answered

This brief changes how the reader's own record of unseated tokens is computed, and
step 2b adds a field to it. **It does not change `unreadBars`**, because the
banner step left this brief. `unreadBars`' readers, for the row that does change
it: the banner (`ingest.ts:116-121`), the kept MusicXML (`homr-reader.ts:423`,
`unread-bars.ts:97-101`), the Loupe's walk (`loupe-print-wiring.ts:82`), and the
poem join (`poem-join-wire.ts:151`). **A second site already computes the bars of
sung notes with no syllable**, `score/ingestion/underlay-count.ts:71-73`, written
into the `underlay-count` warning at `ingest.ts:433`, `:462`; that site and the
banner read continuations differently and may name different bars for one song.
The bare-note row inherits that and this lane does not touch it.

The rule's homes, read this session: `omr/assert-vowel-per-note.ts`,
`vowels-per-note.ts`, `underlay-count.ts`, `underlay-counts.ts`,
`score/ingestion/vowelless-fold.ts`, `text/poem-join.ts:227`,
`score/ingestion/fixture-rule.test.ts`, and the vowel class itself,
`underlay-units.ts:24` held equal to `score/vowel-resolver.ts:159` by
`underlay-units.test.ts`. **Nothing in this brief changes the vowel class.**

## Done when

- Every syllable token the seating left unseated, other than a FAR token, is in
  the song's Lyrics text after a scan read, proved by a test over the unit's
  fixtures that compares the Lyrics text against the tokens the seating returned.
- No syllable in the `words` that `seatPage` returns holds two Cyrillic vowel
  letters, asserted by a new test over every layout in `underlay-page.test.ts`
  that seats a row.
- No syllable holds letters from a token that had no note, asserted on `sewWords`.
- A seated system whose tokens outnumbered its free notes is recorded with its
  bars, proved by a test on `underlay-page.test.ts:65-76`'s case.
- No step moves a syllable from the note the reader gave it to another note,
  asserted by a test.
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report. Baselines at this writing:
  `7005 passed | 1 skipped (7006)` with scipy, `913 passed | 5 skipped (918)`.
- `pnpm ratchets` exits 0. No file this lane touches carries a ceiling today; the
  largest, `underlay-page.ts`, stands at 430 against the 1,000-line limit for a
  new file (`scripts/ratchets.json`, read by Fable 2026-12-01).
- Type check 0 errors, build exit 0.
- **A desk line, not the lane's:** after the stamp bump, re-read the Jurgenson in
  the running app and report the row's counts against the table above.

## What could not be established, and stays that way

**Which of the fifteen unplaced syllables each arm produced**, for the reason and
at the cost given above.

**How often a real page hits either arm.** No live scan read was available to the
unit k reader, and the homr model files are absent from sandboxes and from both
reachable origins. The figures in the table came from one song in Dann's running
app. **Do not write a frequency into the report.**

**Whether any path other than the `<lyric>` already carries an unseated token's
letters into the song's text.** Fable checked `seatPage`, `sewWords`,
`writeLyrics`, `applyUnderlay`, and `homr-reader.ts:395-430` and found none; it
did not check every path. **Step 1's first act is to confirm that**, and if a
carrier already exists the lane uses it and says so instead of adding one.

**Whether any page reads the `underlay-count` warning.** Fable's grep of
`apps/web/src/lib` and `routes` found only its writer.

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- Coin no singer-facing string and no French. Stop and say so instead.
- Do not run step 5 until the desk confirms Dann's yes.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## Source

The unit k judgement read, `../sessions/read-fable-n204-unit-k_r1_2026-11-30.md`
(md5 `b5c0b61d`), blockers K-B1 and K-B2. Fable's review of r2,
`../sessions/review-fable-brief-scan-refuses-many-vowels-r2_r1_2026-12-01.md`
(md5 `64280e50`), whose nine blocking amendments are applied here and whose
amendment 6 moved the banner work out of this brief. The walk of 2026-12-01 and
the measurement above, taken by the desk in Dann's Chrome. Prior work on the same
question, searched and read: `brief-code-n135-scan-vowelless-and-far-tokens_r1` to
`_r3_2026-11-02` with its six step reports,
`plan-desk-one-vowel-per-note-and-underlay_r1_2026-11-02`,
`report-desk-one-vowel-per-note-survey_r1_2026-10-29`, and in project knowledge
`claude/e24-n0-musician-read-and-measurements_2026-08-04`,
`claude/e24-the-unused-boolean_2026-08-04`, and
`claude/e20-phonation-aggregation-built-and-validated_2026-07-30`. **Those three
project documents are not in the repository and Fable could not reach them**; the
desk read them this session through the project tool and quotes none of them as a
line of code.
