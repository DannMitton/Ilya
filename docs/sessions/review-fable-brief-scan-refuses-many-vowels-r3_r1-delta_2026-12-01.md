# Delta review: the brief "the scan reader keeps an unseated word's letters, and seats no note with two vowels", r3

Fable, 2026-12-01. Reviewed: `docs/sessions/brief-code-scan-refuses-many-vowels_r3_2026-12-01.md` (299 lines, untracked, md5 `1640795e`), against my r2 review (md5 `64280e50`) and r2 of the brief. Tree: branch `Shane` at `f96bc638`; `git diff --stat f96bc638 -- apps packages scripts` is empty, so every source line below is the commit's. I read; I ran no gate, no build, no test, and no ratchet. Every line cited was read in this session. A line number with no file name belongs to the file named immediately before it. "r3:N" is a line of the brief.

## Summary

The diagnosis in r3 is right: remove the fold with no carrier and the letters are lost. Steps 2, 2b, 3, and 4 are now sound against the tree, with small repairs. **Step 1 cannot go to a lane as written**, for four reasons I read in the tree:

1. **r3 points the lane at the wrong carrier.** `KeptReading.bands?` never reaches the code that builds Lyrics. Two carriers that do reach it already exist, inside the MusicXML text, and r3 names neither.
2. **Step 1 as worded turns the automatic seat off for the whole song.** The seat that places 119 syllables today runs only while the Lyrics text is the score's words, word for word. A lane that adds words to Lyrics and changes nothing else leaves her with 0 placed, not 119.
3. **Step 1's chain ends in two files that are at their size limit today**: `routes/+page.svelte` at 5,533 of 5,533, and `packages/score-parser/src/types.ts` at 1,000 of 1,000. r3's ratchet sentence was true of r2's file set only.
4. **The step order strands the tests.** "The lane stops after step 4" leaves steps 6 and 7 undone, so the pinned tests fail.

## Check 1: the nine blocking amendments of r2

| r2 amendment | In r3 | Where | Note |
|---|---|---|---|
| 1, name every pinned test | Applied | r3:182-192 | The `seatPage` sentence now ends "the unseated token is recorded" in place of "named in `unread`". Sound, since the banner left. One of the thirteen, `underlay-page.test.ts:190-196`, no longer needs to change (check 7). |
| 2, step 2b | Partly applied | r3:138-148 | r3 drops "added to `unread`", which is sound. It then says "recorded" and names no home for the record and no reader of it (check 4). |
| 3, every fold site | Applied | r3:131-136 | As asked. Each site re-read: `underlay-words.ts:97`, `:99`, `:101`, `:120-123`, `:125`, `:127`, `:131-134`, `:138`, `:139-144`. |
| 4, K-B2 | Applied | r3:157-159, r3:204 | Coherent (check 5). |
| 5, the stamp | Partly applied | r3:172-180 | The step exists and waits on Dann, which is right. No done-when item states the stamp, and the order breaks the gate if he says no (check 6). |
| 6, measure or remove the banner step | Applied by its arm (c) | r3:35-40, r3:205 | The banner step left. Sound. |
| 7, the claim about the letters | Applied, by the other design | r3:15-27, r3:117-129 | I offered two paths; r3 took "keep the letters, with a carrier". That is the better path. The carrier is where r3 now fails (check 2). |
| 8, the naming clause | Partly applied | r3:208-226 | The homes are added. The clause now misses the value step 1 changes: the score's words as one text, and its readers (check 2). |
| 9, where the refusal is | Applied | r3:150-153, r3:233-235 | As asked. `underlay-words.test.ts:229`, `:258-260`, and `underlay-integration.test.ts:67` re-read; each holds a two-vowel text written through `writeLyrics`. |

## Check 2: step 1

### The chain, as read

**How Lyrics gets a scan's words.** `seatPage` returns `words` (`underlay-page.ts:423`, `:429`); `applyUnderlay` writes them as `<lyric>` into each page's MusicXML before the join (`underlay-song.ts:118`); the joined text is ingested (`scan.ts:99`, `restore.ts:109`). On an upload into an empty Lyrics box, and only then, `+page.svelte:2833-2836` fills the box with `scoreWordsText(collectScoreWords(ingested.result.score, 1))`. `scoreWordsText` joins each word's `raw` (`score/vowel-resolver.ts:325-327`), and `raw` is built from the syllables on notes alone (`:236`, `:264-310`).

**What the Loupe's row draws.** `LoupeSyllables.svelte:44-45` takes `slots` and `pairings`. A slot is a syllable of the transcription of Lyrics (`+page.svelte:412-413`, `buildSlotQueue(lines)`); it is drawn placed when some note carries a pairing from it (`LoupeSyllables.svelte:68-74`). So a row entry is an engine syllable of a Lyrics word. It is not a reader token.

**What places the 119.** `seatFilledPoem` (`+page.svelte:2728-2731`) calls `seatScoreWords`, which walks the score's words against the Lyrics words with `align` (`score/score-seat.ts:113-119`). `align` returns null when a score word is not spelled by the next one or two Lyrics words (`score/clitic-seat.ts:207-218`) and when a Lyrics word is left over (`:235`). On null, nothing is seated (`score-seat.ts:119`). Four further sites ask whether Lyrics still equals the score's words, through `sameWords`: `+page.svelte:429` (the `from score` tag), `:685` (Place from here), `:1976` (the waiting seat), `:2002` (the first seat). `text/same-words.ts` states the four and what turns off with them.

**Where a kept reading goes.** `restoreScan` returns the kept `musicXml` (`restore.ts:53`), and `restoreStoredScan` hands ingestion a file made of that text and nothing else (`:109`). `bands` is read at `restore.ts:111`, `scan.ts:100`, `score/loupe-print-wiring.ts:80`, and `+page.svelte:3367`: the Loupe's print strips. No ingestion code reads it.

**What `seatTokens` returns for an unseated token.** `note: null`, `unseated: true`, `by: 'monotone'`, in its place in x order (`underlay-seat.ts:272-279`). A FAR token and a surplus token come back identical; nothing on the `Seat` tells them apart (`:132-154`). `seatPage` keeps every seat of the page, unseated ones in place, in one list in reading order (`underlay-page.ts:399-403`), and that order is lost at `:423`.

### Is the requirement achievable in this tree

Yes, and not inside the reader alone. It needs four things, and r3 names the first only:

1. A carrier that reaches ingestion on a drop and on every later opening.
2. A reader of it at the ingestion seam.
3. The score's words as one text (`scoreWordsText`) to include the carried words, for every reader of that text at once. `vowel-resolver.ts:320-323` states the rule: "ONE JOIN FOR EVERY READER". The readers: `+page.svelte:418`, `:1976`, `:2835`; `clitic-seat.ts:491`; `vowel-resolver.ts:476`; and `collectScoreWords` alone at `score-seat.ts:113`, `clitic-seat.ts:487`, `vowel-resolver.ts:471`, `analysis/watchlist.ts:369`.
4. `align` to pass a carried word without losing the walk.

A lane that does 1 and 2 and then adds the carried words to the fill at `+page.svelte:2835` breaks `align` for the whole song and turns the `from score` tag off. That is the nearest path, and r3's done-when (r3:230-232) would pass on it.

### Does a carrier already exist that r3 missed

**Yes, two, and both are in the MusicXML text.** `unread-bars.ts:11-18` carries the unread bars as a `<miscellaneous-field>`; `extend-convention.ts:4-8` carries the extender line, and states the reason in the tree: "A kept reading holds only homr's joined MusicXML (`stamp.ts`), and a reopened scan is ingested again from that text (`restore.ts`), so the fact has to be in the text or it is lost on the second opening of the song." Both are read at one seam, `ingest.ts:328` (`withUnreadBars`, `withExtenders`), and both share one writer, `setMiscField` (`unread-bars.ts:79-94`).

r3:126-129 says the text "needs a carrier beside the MusicXML" and names `KeptReading.bands?` as the precedent. A field on `KeptReading` reaches the Loupe's print and nothing that builds Lyrics. On a reopened song, `scoreText` (`+page.svelte:417-419`) is derived again from the ingested score, so a carrier that ingestion cannot read makes Lyrics differ from the score's words on every reopening, and the four `sameWords` sites turn off.

One constraint r3 does not state: the carrier's place has to survive the page join. A note's ordinal on its page is not its place in the joined file (`underlay-song.ts:22-29`); a note's own text is copied through unchanged (`join-pages.ts:21`). The unread bars survive because they are renumbered to song bars (`underlay-song.ts:105`, `:107`).

I found no carrier that already holds an unseated token's text. The arrival seam has a record of "text with no note" (`ingest.ts:393-394`, `:438-447`), but it puts the text in a warning's prose message, and I found no reader of that warning outside its writer (`grep` for `'underlay-count'` in `apps/web/src` and `packages`, tests excluded: `ingest.ts:462` and the type at `packages/score-parser/src/types.ts:993`).

### What has to be ruled or stated, and is not the lane's to choose

- **Where a token's letters stand in Lyrics.** Today a leftover «но-» is folded, so she reads «шумного» whole. "In reading order" (r3:121) does not say whether the letters re-join their printed word or stand apart as «шум но го». The two give different words in Lyrics and different IPA. Preserving today means: inside the printed word, once.
- **A whole unseated word.** Today it is left out (`underlay-words.ts:89-90`; `underlay-words.test.ts:153-156`). Under step 1 it appears in her Lyrics, the reader's noise included. That is new for the singer. r3 states it as a requirement, so the lane does not invent it; it is the desk's default and r3 does not mark it as one.
- **A FAR token joined by a hyphen.** Today `sewWords` folds any token with no note, FAR or surplus (`underlay-words.ts:119-135` reads `seat.note` only). r3:122-124 excludes FAR tokens from the carrier. So the letters of a FAR token that the fold carries today leave Lyrics. How often that happens is NOT ESTABLISHED; which of the fifteen are FAR is NOT ESTABLISHED by r3's own account (r3:69-71).
- **The seat and the tag.** Whether the rest of the song still seats on arrival, and whether the `from score` tag still shows. Both are hers today.
- **The size limits.** Raising a ceiling is "on purpose in `scripts/ratchets.json`" (`scripts/ratchets.mjs:66`): the desk's or Dann's, not a lane's.

**Under-specified in a way that makes a lane invent singer-facing behaviour: yes.** The first, third, and fourth items above are behaviours she sees. That is blocking.

## Check 3: does step 1 plus step 2 preserve what she has

**The same fifteen: NOT ESTABLISHED, and by the code it will not be the same set.** The row draws engine syllables of Lyrics words, so a carried token of two vowels draws as two syllables and the count moves. Three things I can state from the code:

- **A word with an interior carried token arrives wholly unplaced.** With «но» carried, the score holds two vowel cells for «шумного» and the transcription three slots; `score-seat.ts:137-140` withholds every slot of a word whose counts disagree. So «шум» and «го», which the reader did seat, arrive grey beside «но». They stay tappable. The placed count on arrival may fall below 119; by how much is NOT ESTABLISHED.
- **A duplicate is possible between commits, and r3's own order produces it.** r3:114-115 puts step 1 before step 2, one commit each. At step 1's commit the fold still runs, so a mid-word token's letters reach Lyrics twice: once folded into the `<lyric>`, once by the carrier. The done-when test at r3:230-232 compares presence, not count, so it passes on the duplicate. After step 2 the fold's copy is gone, and after step 3 a withheld syllable is in no `<lyric>`, so I found no path to a duplicate at the end state, provided the carrier is built from the page `seatPage` returns last. `seatPage` runs twice where a second look is kept (`underlay-reader.ts:128`, `:167`).
- **A loss:** the FAR token with a hyphen, above.

**Re-ordering.** The order exists where the carrier would be built: `seatTokens` returns seats in x order with unseated tokens in place (`underlay-seat.ts:221`, `:272`), systems are appended top to bottom (`underlay-page.ts:403`). Nothing in the steps re-orders, provided the place survives the join.

**Outside step 1's reach, and unchanged from today:** a scan dropped onto a song whose Lyrics already hold text fills nothing (`+page.svelte:2834`), so no carried word reaches Lyrics there. r3:230-231 ("is in the song's Lyrics text after a scan read") is wider than that.

## Check 4: step 2b

**Correct against `underlay-seat.ts`.** `monotone` seats every note when tokens outnumber notes (`:177-180`, `:188-191`); the FAR filter is `:240-241`; a FAR token and a surplus token both come back through `:278`. An optional field on `Seat` leaves every literal type-correct: `underlay-words.test.ts:19-33`, `underlay-tokens.ts:108-125`, a third r3 does not name at `underlay-counts.test.ts:8`, and the spread at `underlay-words.ts:69`. `underlay-page.test.ts:65-76` is the case.

Three gaps:

- **Step 1 depends on step 2b and comes before it.** r3:123-124 says "`seatTokens` already knows which is which". It computes it at `:241` and returns it nowhere. Step 2b is what carries it out.
- **The record has no home.** "Recorded with its system and its bars" (r3:142, r3:237-238) names no field and no reader. A required field on `SystemWords`, `UnderlayStats`, or `UnderlayPage` breaks the `toEqual` assertions at `underlay-page.test.ts:67`, `:84`, `:91`, `:104-107`, `:113`, `:117`, `:185`, `:200`, `:213`, and the hand-built pages at `underlay-song.test.ts:24-30` and `underlay-integration.test.ts:47-62`.
- **A third unseated case.** r3:80 says "two cases only". `underlay-seat.ts:39-40` and `:278` give a third: where no note of the system is free, every syllable token is `unseated` with `by: null`. `seatPage` still seats such a system when its row is Russian (`underlay-page.ts:311-322`; only the fallback asks for a free note, `:305`).

## Check 5: step 3

**The place is right**: after `sewWords` at `underlay-page.ts:423`, before the return at `:429`, on `vowelsPerNote`'s `many-vowels` (`vowels-per-note.ts:91`). `writeLyrics` and `applyUnderlay` stay ungated.

**The K-B2 resolution is coherent.** After step 2 the only two-vowel syllables left are single tokens: a unit the cut left whole (`underlay-page.ts:391`) and the fallback row's tokens (`underlay-page.test.ts:183-188`). r3:157-159 withholds both, and r3:204 puts only the cut itself out of scope. The two no longer contradict.

**Does a withheld syllable reach step 1's carrier: only if the lane builds a path r3 does not describe.** r3:155-156 says the token "is recorded by step 2b's path". Step 2b's path is per system, inside the loop, from `placed` (`underlay-page.ts:399-403`), and is defined for a surplus. The withholding happens after the loop, page-wide, on a `Syllable` that holds a note id and a text (`underlay-words.ts:27-35`), and `sung` holds `{ id, continuation }` with no system (`underlay-page.ts:262`, `:389`). The lane can join them, since after step 2 a syllable is one token. r3 does not say so.

**The interior gap is not the lane's to decide** (r3:162-163). What Lyrics shows for the word follows from check 2: the printed word whole. The roles follow from that.

**The bare note left behind** reaches the arrival seam as a sung note with no text; `ingest.ts:428-431` records it as an abstention where the count is damaged. I did not trace every reader of that note.

## Check 6: the stamp, and stopping after step 4

**Steps 1 to 4 are safe to ship without the bump, in this sense:** a reading kept under `underlay@6` is reused as stored (`restore.ts:41-42`, `:53`), with its folded lyrics and no carrier, and reads as before so long as the carrier's reader is additive. The new code is reachable: every new drop is read by the new reader (`scan.ts:99`). Nothing is unreachable and nothing is wrong on either kind of song.

**What it costs, and r3 does not say:** one stamp then names two readers. A song kept before the change keeps its two-vowel notes until the bump, and a song dropped after it does not, both stamped `underlay@6`. That is the state `stamp.ts:34-36` exists to prevent. It is the owner's to accept for a time; it is not a defect in code.

**What is blocking is the order.** r3:178-179: "If he says no, the lane stops after step 4". Steps 6 (the pinned tests) and 7 (the comments) come after step 5. A lane that stops after step 4 leaves the pinned tests asserting the fold, and gate 4 fails. The same order makes the commits of steps 2, 2b, and 3 red under "one commit per step" (r3:275), because their tests change in step 6.

**r3:179-180, "nothing in steps 1 to 4 reaches a stored scan without it",** holds for the reader. It does not hold for step 1's ingestion half, which runs on every stored song at every opening.

## Check 7: the thirteen pinned tests

Every range re-read. All thirteen are as r3 cites them: `underlay-words.test.ts:101-104`, `:114-117`, `:131` (to `:138`), `:140-142`, `:144` (to `:146`), `:148` (to `:151`), `:158-161`, `:353` (to `:361`); `underlay-page.test.ts:65-76`, `:120-124`, `:183-188`, `:190-196`, `:241-246`. `stamp.test.ts:34` and `underlay-switch.test.ts:62-63` are as cited; `:62` is the list of old stamps, which gains `'underlay@6'`.

- **`underlay-page.test.ts:190-196` no longer pins either arm.** It asserts that the fallback system leaves `unread` and `unreadBars` empty. With the banner out of r3, that stays true after step 3, and it is the one test that guards "nothing in this brief sends a bare note to the banner" (r3:39-40). It belongs on a list of tests that pass unchanged. Twelve change.
- **I found no further test that pins the fold.** `underlay-words.test.ts:92-97`, `:153-156`, and `:163-169` hold unseated tokens and stay true. I read every `seatPage` assertion in `underlay-page.test.ts`, and the `seatPage` calls in `underlay-extender.test.ts`, `underlay-prepare.test.ts`, `underlay-reader.test.ts`, and `note-kinds.test.ts`: none expects a two-vowel syllable or a folded one.
- **Tests that pin what step 1 touches, and r3 names none**, because r3 does not name the files: whatever covers `align`, `seatScoreWords`, `scoreWordsText`, and `sameWords`. I did not read them (see the last section).

## Check 8: claims wider than their evidence

- r3:18-22: "So today an unseated token's letters reach the singer **only because the fold glues them onto a seated neighbour** ... Remove the fold with nothing in its place and the fifteen grey syllables she can tap today become words she retypes from the print." The first half holds for the reader. The second ties the fifteen to the fold, and r3:69-71 says which arm produced each is NOT ESTABLISHED. The arrival seam also divides a two-vowel `<lyric>` and deals the pieces onward, and what it pushes off the end leaves the notes (`score/ingestion/vowelless-fold.ts:12-13`, `:54-56`), so a folded letter is not shown to reach Lyrics in every case either.
- r3:80: "The seating layer leaves a token unseated in two cases only". Three (check 4).
- r3:123-124: "`seatTokens` already knows which is which." It computes it and returns it nowhere.
- r3:126: "the text needs a carrier beside the MusicXML". The tree's two carriers are inside it, for a stated reason.
- r3:179-180: quoted in check 6.
- r3:244-246: "No file this lane touches carries a ceiling today; the largest, `underlay-page.ts`, stands at 430". True of the reader's files. Step 1 reaches further (check 9).
- r3:287: "whose nine blocking amendments are applied here". Six applied, three partly (check 1).
- The table at r3:57-63 and its scope paragraph stay within their evidence. I did not repeat the measurement.

## Check 9: ratchets and callers

`scripts/ratchets.json` holds 16 ceilings, one exemption (`i18n.ts`), and `newFileMaxLines` 1000. Read with `wc -l` and the configuration:

| File | Lines | Limit | Step |
|---|---|---|---|
| `apps/web/src/routes/+page.svelte` | 5,533 | ceiling 5,533 | 1: the fill at `:2835`, `scoreText` at `:418`, the four `sameWords` sites |
| `packages/score-parser/src/types.ts` | 1,000 | 1,000, no ceiling | 1: a new `ParseWarning` code or a field on `ParsedScore`. `:993` already holds two codes on one line. |
| `score/vowel-resolver.ts` | 675 | 1,000 | 1 |
| `score/ingestion/ingest.ts` | 517 | 1,000 | 1 |
| `score/clitic-seat.ts` | 497 | 1,000 | 1 |
| `omr/homr-reader.ts` | 481 | 1,000 | 1 |
| `omr/underlay-page.ts` | 430 | 1,000 | 1, 2b, 3 |
| `omr/underlay-seat.ts` | 291 | 1,000 | 2b |
| `omr/underlay-words.ts` | 228 | 1,000 | 2 |
| `score/score-seat.ts` | 160 | 1,000 | 1 |
| `omr/underlay-song.ts` | 127 | 1,000 | 1 |
| `omr/unread-bars.ts` | 101 | 1,000 | 1 |

**One added line in either of the first two files fails `pnpm ratchets`.** `score/pairings.ts` (1,372 lines against a ceiling of 1,422) is out of scope in r3 and stays so.

Modules: `omr` is not one of the six in `ratchets.mjs:78-85`, and `ingest.ts:49-50` already imports from `$lib/omr`, so a reader of the carrier at the ingestion seam breaks no module rule.

Callers: `seatTokens` is called in source at `underlay-page.ts:399` only. `sewWords` is called at `underlay-page.ts:423` and `underlay-tokens.ts:134`, where every syllable has a note (`:117`), so step 2 changes nothing there. `seatPage` is called at `underlay-reader.ts:128` and `:167`. `applyUnderlay` is called at `homr-reader.ts:408`. The callers of `collectScoreWords` and `scoreWordsText` are listed in check 2.

DO NOT SEND

## Amendments

**Blocking**

1. **r3:124-129 (step 1), name the carrier that reaches Lyrics.** Replace from "**The seam that makes this necessary:**" to "a reading without it reads as before (`omr/stamp.ts:63-68`)." with: "**The seam:** Lyrics is filled from `scoreWordsText(collectScoreWords(score, 1))` on an upload into an empty box (`+page.svelte:2833-2836`), and that text holds the syllables on notes alone (`score/vowel-resolver.ts:236`, `:325`). **The carrier rides inside the MusicXML text**, as the unread bars and the extender line do (`omr/unread-bars.ts:11-18`, `omr/extend-convention.ts:4-8`), and is read at the ingestion seam beside them (`ingest.ts:328`), because a reopened scan is ingested from the kept text and nothing else (`restore.ts:109`). `KeptReading.bands?` is not the precedent: no ingestion code reads it. **The carrier's place survives the page join:** a note's ordinal on its page does not (`underlay-song.ts:22-29`); a note's own text and a song bar do (`join-pages.ts:21`, `underlay-song.ts:105`)." Unchanged, the lane builds a carrier that is lost on the second opening of the song, or threads it through `+page.svelte`, which is at its ceiling.

2. **r3:117-129 (step 1), state what stays hers.** Add: "**The score's words stay one text for every reader.** The carried words enter the text `scoreWordsText` returns, so that its readers agree by construction (`vowel-resolver.ts:320-323`): `+page.svelte:418`, `:1976`, `:2835`; `clitic-seat.ts:491`; `vowel-resolver.ts:476`; and `collectScoreWords` at `score-seat.ts:113`, `clitic-seat.ts:487`, `vowel-resolver.ts:471`, `analysis/watchlist.ts:369`. **The automatic seat still runs:** `align` (`clitic-seat.ts:183-237`) passes a carried word and seats nothing from it, and every syllable the reader seated on a note, in a word with no carried token, arrives placed as today. **The `from score` tag still shows** on arrival and on every reopening (`sameWords` at `+page.svelte:429`, `:685`, `:1976`, `:2002`). The report lists each reader and says what it now receives." Add to "Done when": "On a reading with one carried token, `seatScoreWords` seats every other word's syllables, and `sameWords(fill text, scoreText)` is true on arrival and after `restoreScan` returns the kept reading." Unchanged, the nearest implementation leaves her with no syllable placed in the whole song.

3. **r3:119-122 and r3:230-232 (step 1), say where the letters stand, and test it once.** Replace "every syllable token the seating left unseated is in the song's Lyrics text, in reading order, and draws in the Loupe's syllable row as an unplaced syllable she can place with N.147's tap" with: "the letters of every syllable token the seating left unseated, and of every syllable step 3 withholds, are in the text an empty Lyrics box is filled with, exactly once, at their place in reading order. A token the print's hyphens put inside a word stands inside that word, so Lyrics reads «шумного» whole, as it does today; the `<lyric>` roles keep that word one word. A whole unseated word stands as a word of its own (DESK DEFAULT: today it is left out, `underlay-words.ts:89-90`). Their syllables draw unplaced in the Loupe's row. The row draws the transcription's syllables, not the reader's tokens, so a token of two vowels draws as two." Replace the first done-when item with: "For each `seatPage` layout in `underlay-page.test.ts` that leaves a token unseated or withholds a syllable, the text `scoreWordsText(collectScoreWords(...))` gives for the ingested reading holds each such token's letters exactly once, in the print's order, and holds no other change." Delete r3:162-163's "state in the report the result for a word with an interior gap". Unchanged, the lane chooses between «шумного» and «шум но го» in her Lyrics, and "the unit's fixtures" names no file.

4. **r3:244-246, the ratchet sentence.** Replace with: "`pnpm ratchets` exits 0. `apps/web/src/routes/+page.svelte` stands at 5,533 lines against a ceiling of 5,533, and `packages/score-parser/src/types.ts` at 1,000 against the 1,000-line limit: this lane adds no line to either. Where step 1 cannot be built without one, the lane stops and says so; it does not raise a ceiling." Unchanged, the gate fails on the first line step 1 adds to either file, or the lane raises a ceiling nobody ruled.

5. **r3:114-115, r3:172-180, r3:182, r3:194, r3:275, r3:278, the order.** Replace the order with: step 2b first (it adds the `Seat` field step 1 reads); then steps 1 and 2 in one commit (so no commit holds a token's letters twice or not at all); then step 3; then step 4's test; the stamp last. State: "Each commit carries the pinned tests and the comments its own step changes; steps 6 and 7 are lists, not commits. The stamp is the last step. If Dann says no, every other step is complete and both gates pass without it." Unchanged, a lane that stops after step 4 leaves the pinned tests failing.

6. **r3:122-124, the FAR token.** Either add: "A FAR token that a hyphen joins to a seated syllable is folded today (`underlay-words.ts:119-135` reads `seat.note` only), so its letters are in her Lyrics today and are not after this change. Dann accepted that on [date and time]."; or strike the exclusion for a hyphen-joined FAR token and carry it. The desk says which before sending; the first needs his word. Unchanged, the lane removes letters she has today and no one has said so.

**Non-blocking**

7. r3:80: "two cases only" becomes three; name `underlay-seat.ts:39-40` (no free note in the system) and say its tokens are carried as a surplus is.
8. r3:138-148 (step 2b): name the record's home, say it is optional and absent when empty, and cite the `toEqual` lines and the hand-built pages listed in check 4. Add `underlay-counts.test.ts:8` to the `Seat` literals.
9. r3:155-156 (step 3): replace "recorded by step 2b's path" with "added to the same record"; say `sung` carries the system index from `underlay-page.ts:389`, where it is in scope.
10. r3:182-187 (step 6): move `underlay-page.test.ts:190-196` to a line "passes unchanged, and guards that no bare note reaches the banner". Twelve tests change.
11. r3:172-180 and "Done when": add the item "`UNDERLAY_READER` is `underlay@7` (after Dann's yes)", and one sentence on the cost of a no: one stamp names two readers until the bump (`stamp.ts:34-36`).
12. r3:179-180: replace "nothing in steps 1 to 4 reaches a stored scan without it" with "a scan kept before this change keeps its reading until the bump; step 1's reader at the ingestion seam runs on it and finds no carrier".
13. r3:18-22: end the sentence at "a seated neighbour"; replace the next with "Remove the fold with nothing in its place and those letters are in no text the song holds."
14. r3:208-226 (the naming clause): add the score's words as one text, with the readers of amendment 2, and the arrival seam's "text with no note" record (`ingest.ts:393-394`, `:438-447`) as the second home of the same idea.
15. Report: ask for the number of reader-seated syllables that arrive unplaced because their word holds a carried token (`score-seat.ts:137-140`), on the lane's fixtures.
16. Step 1: say the carrier is built from the page `seatPage` returned last (`underlay-reader.ts:128`, `:167`), so a second look does not carry a token twice.
17. r3:287: "applied here" becomes "applied or answered here".

## What I could not establish

- **Whether any gate passes, before or after.** I ran no suite, no type check, no build, and no `pnpm ratchets`. The line counts are from `wc -l`; the ceilings from `scripts/ratchets.json`.
- **Whether step 1 can be built with no line added to `+page.svelte` or `types.ts`.** I read the call sites and the limits. I did not design the change. Amendment 4 has the lane stop where it cannot.
- **What `collectScoreWords`' other readers do with a word that owns no note.** I read `align` and `seatScoreWords`. I did not read `watchlist.ts:369`, `vowel-resolver.ts:471` onward, or `seatCliticFolds`, and I did not read `spellsAs`.
- **The tests that pin `align`, `seatScoreWords`, `scoreWordsText`, and `sameWords`.** I did not open `score-seat.test.ts`, `clitic-seat` tests, or `same-words` tests. Check 7 covers `omr/` only.
- **How the fifteen grey syllables arise today, and whether the same fifteen survive.** That needs the scan read in the running app with the console open. I did not open the app.
- **Whether folded letters reach Lyrics in every case today.** I read the header of `vowelless-fold.ts` and `withUnderlayRecord`; I did not trace the deal on a real reading.
- **How often a FAR token is joined by a hyphen and folded on real print.**
- **Whether the poem join fills a note step 3 leaves bare, or edits Lyrics that hold carried words.** I read no line of `text/poem-join*.ts` beyond `poem-join.ts:225-228` and `poem-join-wire.ts:149-152`.
- **`text/poem-join.svelte.ts:234` and `:260`** (r3:202-203), and **`CONTRACT.md` section 4 and section 6**. I confirmed section 0.1's heading and section 1 item 19 only.
- **`claude/e24-the-unused-boolean_2026-08-04` and the other `claude/` documents.** No tool in this session reaches project knowledge.
- **`PRODUCT.md` on N.147's gesture.** I read the gesture from `LoupeSyllables.svelte:16-18` and `:50-52` only.
- **Whether a page reads the `underlay-count` warning.** My grep of `apps/web/src` and `packages`, tests excluded, found its writer and its type only.

NOT ESTABLISHED beats a complete invented answer.
