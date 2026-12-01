# Review: the brief "the scan reader refuses a note with two vowels", r2

Fable, 2026-12-01. Reviewed: `docs/sessions/brief-code-scan-refuses-many-vowels_r2_2026-12-01.md` (240 lines, untracked). Tree: branch `Shane` at `f96bc638`. `git status` showed only `docs/memory/INBOX.md` and `docs/memory/STATE.md` modified, so every source line below is the commit's. I read; I ran no gate, no build, and no test. A line number with no file name belongs to the file named immediately before it.

## Summary

The diagnosis of arm 1 is right and the direction is right: refuse, do not fold, name the bars. The brief as written cannot go to a lane, for four reasons I read in the tree:

1. Once step 2 lands, no step sends a system whose syllables outnumber its notes to the banner, so the second done-when item has no step behind it.
2. The brief names four pinned tests. I found nine more that pin one arm or the other.
3. The reader's output changes and the brief does not bump `UNDERLAY_READER`, so every kept scan, the Jurgenson included, keeps its old seating.
4. Step 3's effect on the banner is unmeasured, and by the code as read a cue note or a voice 2 note left bare would be named in it.

## Check 1: citations against the tree

Correct as cited (each read this session): `underlay-words.ts:84-90`, `:203-228`; `underlay-page.ts:423-428`, `:424-428`, `:424-426`; `underlay-song.ts:107`, `:124`; `vowels-per-note.ts:5-6`, `:57`, `:91`; `underlay-reader.ts:74`; `assert-vowel-per-note.ts:42`, `:6-13`; `underlay-units.ts:24`; `score/vowel-resolver.ts:159`; `score/ingestion/vowelless-fold.ts:12-13`, `:54-56`, `:347`; `text/poem-join.ts:227`; `text/poem-join.svelte.ts:234`, `:260`; `underlay-words.test.ts:131`, `:144`, `:145`, `:148`, `:150`, `:353`; `underlay-units.test.ts` holds the two vowel classes equal at `:16-18`; the md5 prefix `b5c0b61d` of the unit k read; the quotations from `CONTRACT.md` section 0.1, and its order of evidence, item 3.

Wrong, with what is at the line:

| Brief line | Citation | What the tree holds |
|---|---|---|
| 82 | `underlay-song.ts:122`, the status line "N units left unseated" | `:122` is the field `unseated,`. The status line is `:120`. |
| 84-85 | `unread` "is filled at `:107` and `:108`" | `:108` is `});`. `unread` is filled at `:101` (a page not read, or with no staff) and `:107` (a system not written). |
| 56, 129 | `underlay-words.ts:118-134`, the `seat.note === null` branch | The branch is `:119-137`. `:118` is the `continues` constant; `:135-137` close the branch. The unit k read has it right. |
| 76 | the header "at `:88-90`" | The quoted sentence is `:89-90`. Brief line 130 cites it correctly. |
| 139 | `../sessions/ratified-banner-words-partly-read_2026-10-28.md` as the banner's words | The path resolves. The file's second sentence ("Type the missing words into Lyrics...") is no longer the string. `i18n.ts:1577-1578` holds "Choose a bar to see your score's print there and fill the missing words.", ratified in `strings-row181_r1_2026-11-04.md:1`, `:15`. |
| 97-98 | "Its only production consumer is `underlay-page.ts:428`" | The same paragraph names a second, `text/poem-join.ts:227`. The sentence is true of the scan path only. |
| 100-102 | the grep's matches "are the counting sites named here" | The desk's list leaves out `underlay-counts.ts:50` and `:55` (`manyVowelsInUnits`, `manyVowelsMerged`) and their call sites `underlay-page.ts:391`, `:402`. `:391` is the count of the K-B2 case. |
| 12-13, 239-240 | "Every line below was read by the desk this session" | The rows above show at least two lines the desk did not read at the number it wrote. |

## Check 2: is each step possible where it lands

**Step 1, `seatPage`, `underlay-page.ts:423-428`.** Possible, with one piece of data missing. `words` (`:423`), `textOf` (`:426-427`), and the breaches with their note ids (`:428`, `vowels-per-note.ts:60`) are in scope. The system and the bar of a note are not: `sung` holds `{ id, continuation }` only (`:262`, `:389`). The lane has to carry the system index and `n.bar` at `:389`, where both are in scope (`s`, `seatNotes`). No caller breaks on the withholding itself: the two callers are `underlay-reader.ts:128` and `:167`.

Three things step 1 leaves open:
- The brief's heading says "refuse at the write seam". The write seam is `writeLyrics`, called at `underlay-song.ts:118`. Step 1 puts the refusal in `seatPage`, upstream of it. A lane that gates `writeLyrics` breaks `underlay-words.test.ts:229` («вторая»), `:258-260` («первый»), and every stub page of `underlay-integration.test.ts:67` («шумного», «случайно», «тревоге»).
- A withheld syllable leaves its word with roles assigned at `underlay-words.ts:155-160` for a word it is no longer in. `collectScoreWords` tolerates a dangling role (`score/vowel-resolver.ts:280`, `:287`, `:294-295`), so nothing crashes, but the MusicXML written carries a `begin` with no `end`.
- Whether `stats.counted.breaches` is taken before or after the withholding. After it, the withheld note reads `no-syllable`, and `underlay-page.test.ts:243` changes meaning.

**Step 2, `sewWords`.** Possible. The only other caller is `rowWordSpans` (`underlay-tokens.ts:134`), and `asSeats` gives every syllable token a note (`underlay-tokens.ts:117`), so the `note === null` branch is never reached from there. No caller breaks.

The brief says the branch "stops folding the token's letters into an open word". The fold has more sites than that, and one of them is not an open word:
- `:125` (`pending += text`), consumed at `:138` and by `flush` at `:101`;
- `:127` (onto the last syllable);
- `:120-123` and `:131-134` (`held`, where no word is open), consumed at `:141`.
The held arm writes two vowels too (`underlay-words.test.ts:158-161`: «ны-» with no note, then «е», gives «ные»). If the lane leaves it, step 1 then withholds «ные» whole, and «е», which the print put on its own note, is lost with it.

**After step 2, nothing reports the surplus case.** `monotone` leaves a token over only when it is far or when tokens outnumber notes, and in the second case every note takes a token (`underlay-seat.ts:18-27`, `:177-180`). With the fold gone, the leftover token is dropped, every note holds one vowel, and `vowelsPerNote` returns neither `many-vowels` nor `no-syllable`. Step 1 and step 3 both key on a breach. So the system the brief opens with ("the reader finds fewer notes than the print has syllables", brief line 17) reaches the banner by no step, and done-when item 2 (brief lines 192-193) cannot be met. `underlay-page.test.ts:65-76` is that exact case: six units, five notes.

**Step 1 against "out of scope: K-B2".** After step 2, the `many-vowels` breaches that remain are single tokens of two vowels: a unit the engine did not cut (`underlay-units.ts` `mismatched`, counted at `underlay-page.ts:391`), and the fallback row's whole tokens. That is K-B2. Step 1 as written withholds them; the out-of-scope list (brief line 174) says K-B2 is not touched. The lane cannot satisfy both. `underlay-page.test.ts:120-124` and `:183-188` decide which reading the lane took.

**Step 3, `underlay-song.ts`.** Possible. `unread` takes a free-string `why` (`:49`), and `unreadBars` is built from it (`:124`). What would break if the lane takes the nearest path:
- A new `why` written on `SystemWords.why` is turned into «no Russian row» by `whyOf` (`:77`) and stored in the kept systems (`:105`). The new reason belongs on `Unread` only.
- A new field on `SystemWords` has to be optional and absent when empty: `underlay-page.test.ts:67`, `:104-107`, `:113`, `:117`, `:185` compare `page.systems` with `toEqual`, and the stubs at `underlay-song.test.ts:25-26` build `SystemWords` by hand.
- The console line at `:116` begins "no words in" for every entry of `unread`. For a written system that sentence is false; it is desk-facing, and tests pin its text.

`unreadBars` has more readers than the banner, and the brief names none of them: it is written into the kept MusicXML (`homr-reader.ts:423`), read back as the `words-partly-read` warning (`score/ingestion/ingest.ts:148-152`), walked by the Loupe (`score/loupe-print-wiring.ts:82`, `toCheck`), and handed to the poem join (`text/poem-join-wire.ts:151`, where a run in a listed bar is `unread`, not `blank`; I found no reader of that `kind` in the three `poem-join` files).

**The stamp.** `stamp.ts:34-36` says `UNDERLAY_READER` is "bumped when the reader's output changes", because a kept reading is reused while its stamp is equal. It is `underlay@6` at `:54`. Steps 1 to 3 change the words written and the bars carried. The brief does not mention the stamp. Unbumped, a song kept before this change reopens with its two-vowel notes and its old banner. `stamp.test.ts:34` and `underlay-switch.test.ts:62-63` pin `underlay@6`. `stamp.ts:52` records that Dann ruled the last bump.

## Check 3: does step 3 need a new singer-facing string

No new string is needed for the code. The banner's line is built from the bars alone: `scanNotice` picks one of two keys from the bar list (`ingest.ts:116-121`) and `noticeText` fills `{bars}` or `{bar}` (`:135-137`). No reason travels to the page, so a new `why` adds nothing a singer reads.

Whether the ratified sentence is true of the new case depends on which bars step 3 names. The sentence is "it could not read the words in bars {bars}" (`i18n.ts:1577`). Named with the bar of the bare note, it holds. Named with the whole system's range, it tells her Ilya could not read bars whose words stand on the page in front of her. The brief asks for both ("carry their bar numbers", then "named with its bars exactly as a system that was not written is"). The sentence was ratified for "a system Ilya cannot read loses only itself" (`ratified-banner-words-partly-read_2026-10-28.md`, Occasion); a system read in part is a new occasion for it, and that is Dann's to strike, in one line, not a lane's to assume. No French is needed.

## Check 4: the pinned tests

The four named tests are as the brief says. Changing them is right: each asserts a syllable of two vowels or more as the intended result.

One instruction about them cannot be carried out. Brief lines 158-159: "Each becomes an assertion that no written syllable holds two vowels and that the system's bars reach the banner." Three of the four call `sewWords` alone, which has no system and no bars.

Tests that pin either arm and are not named in the brief:

| Test | What it pins |
|---|---|
| `underlay-words.test.ts:101-104` | «су-» and «е» on one note give «суе»: the fold after `oneToANote` |
| `underlay-words.test.ts:114-117` | «су», a lone hyphen, «е» on one note give «суе» |
| `underlay-words.test.ts:140-142` | «ку-» then «ха-» with no note give «куха» |
| `underlay-words.test.ts:158-161` | the held arm: «ны-» with no note, then «е», gives «ные» |
| `underlay-page.test.ts:65-76` | `seatPage` writes «ного» on note 2, and `page.systems` equals a written system with no further field |
| `underlay-page.test.ts:120-124` | a whole token «ного» is written and sewn into «шумного» across a system break |
| `underlay-page.test.ts:183-188` | the fallback row writes «тейской», «неза.», «шимый» whole |
| `underlay-page.test.ts:190-196` | that system leaves the banner: `unread` and `unreadBars` are empty |
| `underlay-page.test.ts:241-246` | «ного» is counted `many-vowels` and "nothing moved" |

Also touched: the comment at `underlay-words.test.ts:99-100`; `stamp.test.ts:34` and `underlay-switch.test.ts:62-63` if the stamp is bumped. Tests that pin `no-syllable` as a count and stay true if the count is kept: `underlay-page.test.ts:299`, `:315`, `:356`; `underlay-prepare.test.ts:240`, `:305`; `underlay-extender.test.ts:101`, `:106`. The test nearest to "a seated system's `unread` contribution" is `underlay-song.test.ts:35-44` (stub pages), with `underlay-page.test.ts:190-196` and `underlay-extender.test.ts:142-148` on real `seatPage` output.

I searched `apps`, `packages`, and `tests` for `vowelsPerNote`, `many-vowels`, `manyVowels`, `no-syllable`, every call of `seatPage`, `sewWords`, `applyUnderlay`, and `makeUnderlayReader`, and the texts «ные», «куха», «чальные», «ного», «суе». I found no pin outside `apps/web/src/lib/omr/`.

## Check 5: claims wider than their evidence

- Brief lines 88-91: "So both arms end in a number and neither ends in a refusal or a bar number. The letters are not lost to the singer: the Loupe's syllable row is derived from the transcription on every render and draws an unplaced syllable grey". For arm 2 the lines the brief cites say the opposite. A whole unseated word is "left out" (`underlay-words.ts:89-90`), `writeLyrics` writes only `words` (`:204-205`), and the one thing `seatPage` returns about it is the number `stats.unseated` (`underlay-page.ts:401`). The brief cites no line that carries those letters to the transcription, and I found none in the files I read. The sentence also stops being true of arm 1 the moment step 2 lands: the fold is what carries a leftover token's letters into the lyric today. After steps 1 and 2 the letters of a withheld or leftover syllable are in nothing the song keeps, and her repair is to type them, not to tap a grey syllable. The brief does not say so.
- The same sentence, "nor a bar number": on arrival, `withUnderlayRecord` writes an `underlay-count` warning that names the bars of sung notes with no syllable (`ingest.ts:433`, `:462`; `underlay-count.ts:71-73`), for every MusicXML that passes `ingest.ts:341`. I found no page that reads that warning, so the sentence may hold for what she sees; it does not hold for the code.
- Brief lines 179-180: "This brief adds refusals and changes no computed number, so `CONTRACT.md` section 4's naming clause is answered rather than triggered." Steps 1 and 3 change how `unreadBars` is computed, and step 3 adds a second site that computes "the bars of sung notes with no syllable" beside `underlay-count.ts`, with a different reading of what a continuation is (per system here, `underlay-page.ts:349-357`; per verse there). The clause is triggered.
- Brief lines 181-185, "The rule has these homes": the list leaves out `score/ingestion/underlay-count.ts` (the arrival count of the "none" half), `underlay-counts.ts` (`:50`, `:55`), `score/pairings.ts` (named only as out of scope), and `fixture-rule.test.ts` (the fixture guard, `:106`, `:115`, `:243`, `:430`).
- Brief lines 12-13 and 239-240, already quoted in check 1.
- The table (brief lines 29-35) and its scope paragraph are stated within their evidence. The two NOT ESTABLISHED markers are placed correctly. I did not repeat the measurement.

## Check 6: does any step re-seat text in silence

No step, as written or as amended below, moves a syllable to a different note. Step 1 withholds; step 2 drops; step 3 reports. Two neighbours of the rule that the brief leaves unstated:
- Step 2 leaves a word with a gap sewn as one word: «шум-», a leftover «но-», «го» gives «шум» and «го» as `begin` and `end`, because `glue` stays set through the leftover token (`underlay-words.ts:118`, `:124-125`, `:145`). The page then reads «шумго». Nothing moved, and the written word is one the print does not hold. That is acceptable only if the system is named in the banner, which is amendment 2.
- The cascade the unit k read ran as D1 goes away with the fold, because the arrival seam divides only a token of two vowels or more (`vowelless-fold.ts:12-13`), and the scan path stops writing one.

## Check 7: the done-when list

| Item | Observable | Note |
|---|---|---|
| 1, "No text `writeLyrics` writes holds two Cyrillic vowel letters" | Not as worded | `writeLyrics` is not gated by any step; the refusal is in `seatPage`. "The unit's fixtures" names no file; `seatPage`'s tests build layouts by hand. |
| 2, syllables outnumber free notes | Yes | No step delivers it (check 2). |
| 3, a bare sung note reaches the banner | Yes | |
| 4, "No step moves a syllable" | Not as worded | No test is asked for. |
| 5, the four pinned tests | Yes | Nine more exist (check 4). |
| 6, gates at baseline plus new tests | Yes | I did not run them. |
| 7, `pnpm ratchets` | Yes | |
| 8, type check and build | Yes | |

Changed and unmeasured by the list: the stamp; `stats.counted.breaches` and the console line at `underlay-reader.ts:74` after a withholding; the console line at `underlay-song.ts:116`; the syllabic roles of a word that lost a syllable; the kept systems' `why`; the three comments of step 6. Nothing in the list is looked at in the running app, where the brief's own evidence was taken.

## Check 8: the ratchets

The configuration is `scripts/ratchets.json`, read by `scripts/ratchets.mjs`. None of the files these steps touch has a ceiling; each falls under `newFileMaxLines`, 1000. Sizes read with `wc -l`: `underlay-page.ts` 430, `underlay-words.ts` 228, `underlay-song.ts` 127, `assert-vowel-per-note.ts` 72, `vowels-per-note.ts` 95, `underlay-reader.ts` 180. Test files are skipped (`ratchets.mjs:37`, `:61`), and `i18n.ts` is exempt and untouched. `omr` is not one of the six modules of `ratchets.mjs:78-85`, so the module table does not bind these files. No step pushes a file over.

DO NOT SEND

## Amendments

**Blocking**

1. **Brief lines 152-163 (step 5), name every pinned test.** Replace "Four pinned tests" with the full list: the four named, plus `underlay-words.test.ts:101-104`, `:114-117`, `:140-142`, `:158-161`, and `underlay-page.test.ts:65-76`, `:120-124`, `:183-188`, `:190-196`, `:241-246`. Replace the sentence at lines 158-159 with: "Each `sewWords` test asserts that no syllable holds letters from a token that had no note. Each `seatPage` test asserts that no returned syllable holds two vowels and that the system is named in `unread`." Unchanged, the lane meets nine failing tests it has no authority to change.

2. **Brief, after line 130, add a step for the surplus case.** Exact text: "Step 2b. A seated system in which `seatTokens` left a syllable token over because the tokens outnumber the free notes is added to `unread` with its own `why`, with the system's bars. A token left out because it is far from every free note (`underlay-seat.ts:20-24`, `:240-241`) does not count: it is not the voice's text. `seatTokens` knows which is which at `:241`; carry it out on the `Seat` as an optional field, so the `Seat` literals at `underlay-words.test.ts:19-33` and `underlay-tokens.ts:108-125` still type-check." Add `underlay-seat.ts` to the files touched. Unchanged, done-when item 2 has no step, and step 2 turns today's visible fault into a dropped syllable nobody is told about. "Step 2b" is my name for it.

3. **Brief lines 127-130 (step 2), name every fold site.** Replace "stops folding the token's letters into an open word (`underlay-words.ts:118-134`)" with: "removes every path by which a token with no note gives its letters to a seated syllable: `pending` (`underlay-words.ts:97`, `:101`, `:125`, `:138`), the last-syllable arm (`:127`), and `held` (`:99`, `:120-123`, `:131-134`, `:139-144`). After this step a syllable's text comes from one token." Unchanged, the held arm keeps writing «ные».

4. **Brief lines 117-125 and 174 (step 1 against K-B2), remove the contradiction.** At line 174 replace "K-B2 (the two-vowel token the engine cannot cut)" with "the engine's cut itself (`cutUnits`, `GraysonEngine.syllabify`): this lane changes neither. A unit the cut left whole with two vowels or more is withheld by step 1 like any other." Add to step 1: "This includes the fallback row's whole tokens (`underlay-page.test.ts:183-188`)." If the desk means the other reading, it says so in the same two places and strikes `underlay-page.test.ts:120-124` and `:183-196` from amendment 1.

5. **Brief, the change and the done-when list, add the stamp.** Add a step: "`stamp.ts:54` becomes `underlay@7`, with one sentence added to the header at `:26-53` saying what changed; `stamp.test.ts:34` and `underlay-switch.test.ts:62-63` follow." Add the done-when item. This spends the one silent re-read of every stored scan, and `stamp.ts:52` records that Dann ruled the last bump: the desk tells him before the brief goes. Unchanged, the lane ships a reader whose output changed under an unchanged stamp, against `stamp.ts:34-36`.

6. **Brief lines 132-143 (step 3), measure before it is sent, and say which notes count.** (a) Before sending, the desk reads from the `[omr]` console line on the Jurgenson the figure `underlay-reader.ts:74` already prints, "N note(s) breaking one vowel per note over the sung notes (M with no syllable)", and writes into the brief how many bars step 3 would add to the banner for that song. The brief names this read at lines 46-48 and declines it; step 3 depends on it. (b) Add to step 3: "A note marked `wouldSkip` (a cue note, or a note in voice 2 or later: `underlay-page.ts:267-268`, `:291-293`) is not sent to the banner by this step." Those notes are among the sung notes today and are seated on or left bare (`note-kinds.test.ts:110-122`). (c) If the desk cannot take the measurement now, step 3 leaves this brief and goes in its own. Unchanged, the lane may ship a banner that names most of a song.

7. **Brief lines 88-93, correct the claim about the letters.** Replace "The letters are not lost to the singer: ... (Dann 2026-09-17)." with: "Arm 1 keeps a leftover token's letters today by folding them into a neighbour; arm 2 keeps nothing of an unseated word but a count (`underlay-words.ts:89-90`, `underlay-page.ts:401`). After this change neither arm keeps the letters: a withheld or leftover syllable is in no text the song holds, the banner names its bars, and she types the words. That is a cost of this change and the report says so." If the desk wants the letters kept unplaced, that is a different design and needs a carrier this tree does not have; say which before sending. Unchanged, the lane's report repeats a sentence the tree contradicts, and the design's cost reaches Dann unstated.

8. **Brief lines 179-186, answer the naming clause.** Replace the first sentence with: "This brief changes how `unreadBars` is computed. Its readers: the banner (`ingest.ts:116-121`), the kept MusicXML (`homr-reader.ts:423`, `unread-bars.ts:97-101`), the Loupe's walk (`loupe-print-wiring.ts:82`), and the poem join (`poem-join-wire.ts:151`). Step 3 adds a second site that computes the bars of sung notes with no syllable; the first is `score/ingestion/underlay-count.ts:71-73`, written into the `underlay-count` warning at `ingest.ts:433`, `:462`. The two read continuations differently and may name different bars for one song; the report says whether any page reads both." Add `underlay-count.ts`, `underlay-counts.ts`, and `fixture-rule.test.ts` to the list of homes.

9. **Brief lines 114-119 and 190-191, say where the refusal is.** Replace "Refuse at the write seam" with "Refuse in `seatPage`, before the words are returned; `writeLyrics` and `applyUnderlay` are not gated". Replace done-when item 1 with: "No syllable in the `words` `seatPage` returns holds two Cyrillic vowel letters, asserted by a new test over every layout in `underlay-page.test.ts` that seats a row." Unchanged, a lane that gates `writeLyrics` breaks `underlay-words.test.ts:229`, `:258-260`, and `underlay-integration.test.ts`.

**Non-blocking**

10. Brief lines 56, 76, 82, 84-85, 97-98, 100-102, 129, 139: correct the citations as tabled in check 1, and cite `strings-row181_r1_2026-11-04.md` for the banner's live words.
11. Brief lines 117-130: put step 2 before step 1, so `underlay-page.test.ts:65-76` and `:241-246` change once, not twice.
12. Step 1: say that the roles of a word that lost a syllable are assigned again from the syllables left, so no `begin` is written without an `end` (`underlay-words.ts:155-160`); and state the intended result for «шум-», leftover «но-», «го». My recommendation: keep it one word, since the print's hyphens say so, and rely on the banner.
13. Step 1: say that `stats.counted.breaches` is taken before the withholding, so the console still counts `many-vowels` and `underlay-page.test.ts:243` keeps its meaning; and say what `manyVowels.cut` (`underlay-page.ts:391`) and the console wording at `underlay-reader.ts:74` report afterward.
14. Step 3: the new reason goes on `Unread.why` only, never on `SystemWords.why` (`underlay-song.ts:77`, `:105`; `underlay-reader.ts:132`); any new field on `SystemWords` is optional and absent when empty (the `toEqual` tests listed in check 2).
15. Step 3: give the lane the desk-facing words for the console line at `underlay-song.ts:116`, which says "no words in" for every `unread` entry, or permit it to word that one console clause; `underlay-song.test.ts` pins the line.
16. Steps 1 and 3: name the bar of the note itself where a note is known (a withheld syllable, a bare note), and the system's range only for step 2b. Then tell Dann in one line that the ratified sentence now also covers a system read in part; his to strike.
17. Brief lines 165-169 (step 6): add `underlay-words.ts:51-60` and `underlay-seat.ts:29-34`, which state the fold as the rule; the describe title above `underlay-page.test.ts:241` ("and changes none"); and the comment at `underlay-words.test.ts:99-100`.
18. Done-when: add a test for item 4 (for every seat with a note, the syllable returned on that note is that token's own text or nothing), and one line for the desk, not the lane: after the stamp bump, the Jurgenson is read again in the running app and the row is counted as at brief lines 29-35.

## What I could not establish

- **Whether the gates pass, before or after.** I ran neither suite, no type check, no build, and no `pnpm ratchets`, as instructed. Every statement that a test "breaks" is from reading its assertion against the code, not from a run.
- **`claude/e24-the-unused-boolean_2026-08-04`, section 6, and the other two `claude/` documents the brief cites.** They are in project knowledge. No tool in this session reaches it, and `git ls-files` finds no copy in the repository.
- **How the fifteen grey syllables in the brief's table arose.** The brief marks it NOT ESTABLISHED and so do I. I did not trace the path from the written lyrics to the Loupe's syllable row.
- **Whether any path other than the `<lyric>` carries an unseated token's letters into the song's text.** I read `seatPage`, `sewWords`, `writeLyrics`, `applyUnderlay`, and `homr-reader.ts:395-430`, and found none there. I did not read the whole of ingestion or the document store. Amendment 7 rests on what I read.
- **How many bars step 3 would add on any real page.** No scan was read. This is amendment 6.
- **How often the engine's cut leaves a token whole on real print**, which sets the cost of amendment 4. The unit k read marks it NOT ESTABLISHED too.
- **Whether a page reads the `underlay-count` warning.** My grep of `apps/web/src/lib` and `routes`, tests excluded, found only the line that writes it. I did not search other branches.
- **Whether the Loupe opens the print for a bar of a written system** when the walk reaches it (`loupe-print-wiring.ts:82`). I read the wiring, not `loupe-print.svelte.ts`.
- **Whether the poem join fills a note that step 1 leaves bare, and how it shows that.** I read `buildRuns` and `fillable` only.
- **`PRODUCT.md` on N.147.** I confirmed N.114 ruling 4 and its date at `PRODUCT.md:630-631` and that N.147 is transcribed from `:848`. I did not check the 2026-09-17 date or the gesture's wording.
- **The measurement in the running app.** I did not open the app or repeat the count.

NOT ESTABLISHED beats a complete invented answer.
