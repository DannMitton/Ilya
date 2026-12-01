# Review: lanes 1 and 2 of "what the singer can put right"

Fable, 2026-12-01. One sitting, two briefs, two verdicts.

Reviewed:

- Lane 1: `docs/sessions/brief-code-the-words-the-reader-threw-away_r1_2026-12-01.md` (206 lines, untracked, md5 `d99de0d7`). "L1:N" is a line of it.
- Lane 2: `docs/sessions/brief-code-loupe-tells-her-what-she-cannot-see_r1_2026-12-01.md` (187 lines, untracked, md5 `e2941409`). "L2:N" is a line of it.
- The plan: `docs/sessions/plan-desk-what-the-singer-can-put-right_r1_2026-12-01.md` (md5 `194235ca`).
- My delta review of the single-lane brief (md5 `a9d0e541`), read as a document only. Every claim about the code in this review was read again from the tree in this session.

Tree: branch `Shane` at `f96bc638`. `git diff --stat f96bc638 -- apps packages scripts` is empty, so every source line cited is the commit's. I read. I ran no gate, no test, no type check, no build, and no ratchet. Line counts are from `wc -l`. A line number with no file name belongs to the file named immediately before it.

Terms. "Carrier" is the brief's word and I adopt it. "Rider" is mine: a property carried on the score object that the package type does not declare.

LANE 1: SEND WITH AMENDMENTS
LANE 2: SEND WITH AMENDMENTS

## Summary

**Lane 1.** The carrier works end to end, and the gate at step 0 holds by reading, by one route the brief does not name. Four things in the brief produce wrong code if a lane builds them as written:

1. **The brief carries the wrong set of tokens.** The fold stays in this lane, so a mid-word unseated token is already in a `<lyric>`. Carrying "every syllable token `seatTokens` left unseated" puts those letters in her Lyrics twice. The set that is thrown away is decided inside `sewWords`, not by `seatTokens`.
2. **The brief names no route from the field to `collectScoreWords`.** That function takes a score and reads `vocalLine` alone, and `ParsedScore` lives in the file that has no line to give.
3. **The brief invites an anchor on a note.** The arrival seam moves syllables between notes after `ingest.ts:328`, so a note anchor read there can land a carried word inside another word.
4. **Nothing tests that a carried word comes back from the pipeline.** One carried word that does not is enough for `align` to return null, which leaves the whole song with nothing placed.

**Lane 2.** Both steps are buildable, and neither changes the page's output. Four things block it as written:

1. **Step 1's done-when asks for a count on the line and for no string to ship.** A lane cannot meet both.
2. **Step 2 names an option in `staff-renderer.ts`, which stands at 3,413 lines against a ceiling of 3,413.** The brief names `Loupe.svelte`'s ceiling (2,992 of 2,992, also no spare) and not this one.
3. **The IPA row has no hyphen anywhere on the page.** The brief gives it one in the Loupe and calls it the page's own mark.
4. **The target rule has no bound and counts a held note as an empty one.** Read literally it can send her past the run.

## Lane 1

### Check 1: does the carrier work, end to end

**The writing half: yes.** `setMiscField` writes one `<miscellaneous-field>` into the joined text and replaces a field already there (`omr/unread-bars.ts:79-94`). Its value may hold no `<` (`:76`, and the pattern at `:81` reads `[^<]*`). The two existing fields are written on the JOINED text, after the join, at `omr/homr-reader.ts:423` (`markExtenders(markUnreadBars(musicXml, unreadBars))`), from what `applyUnderlay` returned at `:408-412`. The brief does not name `homr-reader.ts` (481 lines, no ceiling).

**The kept half: yes.** A fresh drop keeps `{ musicXml, stamp, bands? }` (`omr/scan.ts:99`); a reopened scan with a current stamp returns the kept text unread (`omr/restore.ts:41-42`, `:53`) and ingests a file made of it (`:109`). `KeptReading` holds nothing else that ingestion reads (`omr/stamp.ts:60-68`).

**The reading half: yes at the seam, and nothing in the tree carries it further.** `ingest.ts:328` hands the text to `withUnreadBars` (`:148-153`) and `withExtenders` (`:165-171`). Both turn their field into a `ParseWarning` on the RESULT. What stops the letters from reaching `collectScoreWords` and `scoreWordsText` today:

- `collectScoreWords(parsed: ParsedScore, verseNumber)` walks `parsed.vocalLine` and reads nothing else (`score/vowel-resolver.ts:224`, `:264-311`). A word's `raw` is its cells' text joined (`:236`).
- Every caller hands it a score and not a parse result: `+page.svelte:418`, `:1976`, `:2835` pass `...result.score`; `clitic-seat.ts:487`, `score-seat.ts:113`, `vowel-resolver.ts:471`, `analysis/watchlist.ts:369` pass the `parsed` they were given. A warning on the result never arrives.
- `ParsedScore` has no field for words that own no note (`packages/score-parser/src/types.ts:36-129`), and that file stands at 1,000 lines.

So the carrier reaches `scoreWordsText` only if the carried words travel ON the score object. Check 2 says how.

**What survives after the seam.** The two steps that follow `:328` both copy the score by spread, so a property on it is kept: `foldDictionMarks` (`packages/score-parser/src/diction-marks.ts:272`, `{ ...parsed, vocalLine, dictionMarks }`) and `foldVowelessSyllables` (`score/ingestion/vowelless-fold.ts:363`, `{ ...parsed, vocalLine }`). `+page.svelte:2788` stores the outcome as it arrived (`ingestedScore = ingested`).

### Check 2: step 0, the gate

**Answer: by reading, the lane can be built with no line added to `apps/web/src/routes/+page.svelte` and no line added to `packages/score-parser/src/types.ts`. One route does it, and the brief names none.**

Measured this session: `+page.svelte` 5,533 lines, ceiling 5,533 (`scripts/ratchets.json`); `types.ts` 1,000 lines, no ceiling, so the 1,000-line limit applies (`scripts/ratchets.mjs:66-68`).

**`+page.svelte`: no line.** Its three sites call `scoreWordsText(collectScoreWords(score, 1))` (`:418`, `:1976`, `:2835`). Where the carried words come out of `collectScoreWords` itself, those three lines are untouched, and so are `sameWords` at `:429`, `:685`, `:1976`, `:2002`.

**`types.ts`: no line, by the rider.** The route:

- An app-side type beside `ScoreWord` in `score/vowel-resolver.ts`: `ParsedScore & { unseatedWords?: readonly CarriedWord[] }`.
- A third reader at `ingest.ts:328`, beside the two there, that reads the field from the text and returns `{ ...result, score }` with the property set.
- A cast inside `collectScoreWords` that reads it.

It holds because every function I found that derives a score copies it by spread: `foldDictionMarks` and `foldVowelessSyllables` (cited in check 1), `transposeScore` (`packages/score-parser/src/transposition.ts:221-222`), `engraveInKey` (`:345-346`), `shiftVocalOctave` (`vocal-octave.ts:125-126`), `verseView` (`verses.ts:119`), `sliceScore` (`page-layout.ts:137-138`), and `withSingerTempo` (`apps/web/src/lib/tempo/singer-tempo.ts:28`). The tree already relies on this for `dictionMarks` and says so (`types.ts:119-122`).

**The two routes that fail the gate or the design:**

- A declared field on `ParsedScore`, or a new `ParseWarningCode`. Each is a line in `types.ts`. The file already holds lines packed to dodge the limit (`:128`, `:946`, `:993`). Packing one more adds no line and passes the ratchet; I do not recommend it, and the brief needs to say the lane does not do it.
- A warning on the result. It adds no line to `types.ts` only by that same packing, and it never reaches `collectScoreWords`, so each of the nine sites would have to be handed the warnings too. That breaks "ONE JOIN FOR EVERY READER" (`vowel-resolver.ts:320-323`) the first time one site is missed.

**What I could not settle by reading, and exactly what settles it:** whether the type checker accepts the rider with 0 errors. A spike settles it: add the type, the cast, and the third reader with an empty body, then run the type check and `pnpm ratchets`. I expect it to pass (a spread into a variable of the intersection type is assignable to `ParsedScore`); I did not run it.

**If the desk wants a declared field instead:** the cheapest route that raises no ceiling is a separate, earlier lane that moves one self-contained block of `types.ts` into a new file and re-exports it, which frees lines. That is a refactor of a package's public types and is not something lane 1 does on the way past.

### Check 3: does the song still seat

**Answer: yes, provided the carried `ScoreWord` has one exact shape, and provided its letters come back from the pipeline. The brief states neither.**

Walked for a `ScoreWord` `{ raw, clean, slots: [], cells: [] }` whose letters are also in her Lyrics, because the fill is the same join:

- **`align`** (`score/clitic-seat.ts:183-237`). It never reads a cell's note. It asks `spellsAs([one], w.clean)`, then `spellsAs([one, two], w.clean)` (`:211-217`). On a match it does `offset += w.cells.length - owned` (`:221`), which is `0 - n` for a carried word of n vowels, pushes a row, and goes on. It does not return null. `:235` is satisfied because the carried word consumed its pipeline word.
- **`spellsAs`** (`score/vowel-resolver.ts:185-188`). True where the pipeline word's `cleanWord`, its printed spelling, or its `cyrillic` cleans to `w.clean`. It reads no cell.
- **`slotsOf`** (`clitic-seat.ts:200-201`). Counts the queue's slots for the pipeline word. It reads no cell.
- **`seatScoreWords`** (`score/score-seat.ts:107-160`). `nuclei` is empty (`:135`), `owned` is n (`:136`), `owned !== row.word.slots.length` holds (`:137`), so the row is withheld and the loop continues (`:138-139`). No null, and no note is written. Every other word is seated as today, because their rows are unchanged.

**What has to be stated, or the lane can build the fault:**

1. **The carried word's letters go in `raw` and `clean` only. No cell, no slot.** If a lane gives the carried word a cell with no note and a slot per vowel, a whole carried word passes the guard at `score-seat.ts:137` (counts equal), and `:144-145` writes `next[cell.eventId]` with `eventId` undefined: a pairing stored under the key `undefined`. `foldAt` reads `cells[...].eventId` the same way (`clitic-seat.ts:309-312`, `:328`).
2. **`align` returns null for the whole song on one carried word the pipeline does not give back** (`clitic-seat.ts:218`), and then nothing is seated (`score-seat.ts:119`). A carried token is the reader's least certain text, and a FAR token is by the code's own account text the voice does not sing (`omr/underlay-seat.ts:20-23`). `seatTokens` calls a token a syllable when it holds any letter of any script (`:158`, `HAS_LETTER`). The pipeline reads a hyphen inside a word as a typed division (`pipeline.ts:581`, `resolveTypedHyphens`) and peels a `#` (`:180`). Whether every such token comes back as one or two words that spell it is NOT ESTABLISHED by reading; a test settles it. This is the fault of my last review reached by another road.
3. **The offset goes negative after a carried word** (`clitic-seat.ts:221`), so `foldAt` refuses every clitic fold after it (`:286-287`, condition 5). On a scan I expect no fold to be lost, because the arrival seam has already fused a vowelless fragment into its host (`vowelless-fold.ts:10`, `:23-27`), which leaves `foldAt` no vowelless cell to find (`clitic-seat.ts:268-269`). I did not measure it.

**The sentence at L1:128-130 cannot arise in this lane.** `score-seat.ts:137-140` withholds a word whose counts disagree, and a word "that holds a carried token" would be one. With the fold kept, no word holds a carried token (check 6): a carried word is always a whole word of its own.

### Check 4: the two desk defaults

**"A carried token joins the word the print put it in" (L1:110-113).** In this lane the fold does that, not the carrier. `sewWords` joins an unseated token into the open word (`omr/underlay-words.ts:124-130`) or holds it and prepends it to the next syllable (`:131-135`, `:139-142`), and the brief keeps the fold (L1:134-135). So «шумного» reads whole today and after, with no line of this lane. The default is achievable only in one residual case: a printed word ALL of whose tokens are left out (`:120-123`), which the writer can join by the print's hyphens. It needs no ruling: it preserves what she has. The brief needs to say it as it is, or a lane will carry the folded tokens to satisfy the sentence.

**"A whole unseated word stands as a word of its own" (L1:113-115).** Achievable, and it is the whole of what this lane changes for her. A desk default is enough: it is reversible, it is marked, and it follows Dann's test of 02:03 (she can see the word, grey, and delete it; today it is in no text). Two things the brief owes him in plain words:

- **The reason given for carrying a FAR token does not apply to this lane.** L1:99-103 says leaving it out "would remove letters she has today". The fold that gives her those letters is untouched here, so nothing is removed either way. What the default adds is new: a whole FAR word, text the reader itself judged the voice does not sing, enters Lyrics, which is the sung text that transcribes (`+page.svelte:2372-2373`). The honest reason is the 02:03 test: `FAR_FACTOR` is a judgement, not a sourced number (`underlay-seat.ts:59`), so a FAR word may be a sung one, and a word she can delete costs less than a word she cannot see.
- **It can be reversed with no second read**, provided the FAR mark rides in the field: the ingestion reader can leave FAR words out later. That is what makes it a desk default and not a ruling. `seatTokens` returns no such mark today (`:278`: FAR and surplus come back identical), so the lane adds one.

### Check 5: what else reads the score's words

The nine sites at L1:120-123 are correct as far as they go. Each receives the carried words as extra `ScoreWord`s with no slot and no cell, or the text with those words in it. **The list is not complete.** Also reading, by the same two functions or by `scoreText`:

| Site | Through | What it now receives |
|---|---|---|
| `+page.svelte:409` | `readScoreText` (`clitic-seat.ts:483-497`) | `scoreTextQueue`, the Loupe's row when her own text is empty: slots for the carried words, drawn unplaced |
| `+page.svelte:448` | `scoreText` | `derivedPoem`: the carried words are transcribed where Lyrics is empty |
| `+page.svelte:561` | `findCliticFolds` (`clitic-seat.ts:146-167`) | rows with a negative offset after a carried word (check 3, item 3) |
| `+page.svelte:686-687`, `:690`, `:2007`, `:2730`, `:2874` | `seatScoreWords`, `seatCliticFolds` | as check 3 |
| `score/waiting-seat.ts:45-46`, `score/replace-seat.ts:76` | the same two | as check 3 |
| `+page.svelte:2369`, `text/relining.ts:36-37` | `scoreText` into `sameWords` | true while Lyrics is the fill |
| `+page.svelte:2367`, `score/loupe-print-wiring.ts:52-53`, `text/poem-join.svelte.ts:134`, `text/poem-join-wire.ts:186-187` | `scoreText` as `scanText` | the poem join compares her Lyrics against a scan text that now holds the carried words |
| `insights/InsightsPane.svelte:182`, `melody/MarkupPane.svelte:599`, `melody/melody-pages.ts:86-87` | `buildUnderlayResolvers` on a DERIVED score | the carried words, because the rider survives the spread; `withholdWord` walks an empty `slots` and marks nothing (`vowel-resolver.ts:440-442`, `:588-593`) |
| `analysis/watchlist.ts:369-392` | `collectScoreWords` | no entry for a carried word: `w.slots.flat()` is empty |

L1:134-139 puts "the poem path" out of scope. The poem join still receives the new text. The brief needs to say the lane changes no line there and reports what the join now compares.

### Check 6: does anything get the letters twice

**Yes, by the brief's own wording, and this is the first blocking amendment.**

- **The fold.** L1:97 carries "every syllable token `seatTokens` left unseated". `sewWords` already writes a mid-word unseated token into a `<lyric>` (`underlay-words.ts:124-130`, `:131-135`, `:139-142`). Carry it too and «но» is in her Lyrics twice: once inside «шумного», once as a word. The brief's first done-when ("exactly once", L1:146) would fail on it, and the lane would be left to choose how to make it pass.
- **The set that is thrown away is narrower and is decided in one place.** A token is left out of every word in three cases, all inside `sewWords`: no branch takes it (unseated, not continuing an open word, not ending in a hyphen: `:119-136`); a held run ends on an unseated token (`:120-123`, `held = null`); a token is still held when the page's seats run out (`:154` flushes `pending` and not `held`). `seatTokens`' flags do not say which of its unseated tokens end up there.
- **The second look.** `seatPage` runs twice where a look is kept (`omr/underlay-reader.ts:128`, `:167`). L1:93-95 has this right: build from the page returned last.
- **A reopening.** The field is read from the text each time; a reader that sets the property from the text, as `withUnreadBars` guards at `ingest.ts:150`, carries nothing twice. `setMiscField` replaces a field already there (`unread-bars.ts:82`).
- **The arrival seam's own record.** "Text with no note" there goes into a warning's message and into no word (`ingest.ts:393-394`, `:438-447`). No second copy.
- **The poem join.** Whether "fill from poem" (`LoupePrintStrip.svelte:290-292`) can now write a poem word into a bar whose carried word is already in Lyrics is NOT ESTABLISHED. I read no line of the fill.

### The place of a carried word (bears on checks 1 and 6)

L1:90-93 says the place "has to survive the page join" and offers a note's own text and a song bar. The precedent in the tree for a field that names notes is `extenderMelismaIds`, which maps to event ids at the seam (`omr/extend-convention.ts:66-107`). A lane that follows the precedent builds this fault:

- `withVowelPerNote` runs AFTER the seam (`ingest.ts:341`, `:373-381`).
- It divides a token of two vowels and deals the later syllables onto the following notes, cascading (`vowelless-fold.ts:12-13`, `:17-19`).
- The fold this lane keeps is what writes tokens of two vowels.

So an anchor on a note or an event, read at `:328`, stands one note early for every division before it in the verse, and the carried word can land inside a word. A place counted in TEXT order does not move: the number of the reading's words that stand before the carried word. Division keeps a word one word (`vowelless-fold.ts:32-34`).

Two more facts the writer needs:

- A page of the piano alone has its notes taken out by the join (`omr/underlay-song.ts:17-18`, `:85`, `:97`); `applyUnderlay` leaves its words out of the syllable count for that reason (`:110`) and still writes them into the page (`:118`). Its words are not in the joined text and its count is not in the place.
- `writeLyrics` leaves a syllable unwritten where its note is a rest, already holds a lyric, or is not in the part (`underlay-words.ts:199-201`, `:222`). So the count of words the pages gave and the count in the joined text can differ. The writer is at `homr-reader.ts:423`, on the joined text, where the second count can be taken.

### Check 7: the done-when list

Observable: yes, each item. Not complete against what the lane changes. Missing:

- No letters twice: a layout where the fold takes a mid-word unseated token, asserting the token is NOT in the field and its letters are in `scoreWordsText` once.
- The place survives the join: two pages and a page of the piano alone, through `joinPages`.
- The place survives the arrival seam: a reading with a token of two vowels earlier in the verse than the carried word, through `ingestScoreFile`.
- The pipeline gives the carried word back (check 3, item 2).
- The rider survives each deriver, and `collectScoreWords(parsed, 2)` returns no carried word.
- A MusicXML file with no field ingests exactly as today. L1:157-158 covers a scan layout only.
- The field's value: a token holding `&`, `<`, or the separator the lane chooses is read back as written.
- L1:164-166, the desk's own line, cannot show this lane on the stored song: a kept reading with a current stamp is reused unread (`restore.ts:53`). The scan has to be dropped again, into a new song with an empty Lyrics box (`+page.svelte:2833-2834`).

## Lane 2

### Check 8: the count and the walk

**Is the queue song-wide: yes.** `Loupe.svelte:144-146` declares `slots` as "the whole poem's queue, `+page.svelte`'s `slotQueue`", and `+page.svelte:413` is that queue (her own, else the score's). The brief's citation, `LoupeSyllables.svelte:25-28`, says the row is read-only and derived; it does not say song-wide. The claim is right and the line is the wrong one.

**Is "placed" one predicate: not yet.** It lives inside the row (`LoupeSyllables.svelte:68-74`: some pairing of kind `syllable` carries the slot's origin). A count on another element needs the same test, so it moves to one shared pure function, or the line and the row can disagree.

**Is the target computable from what the Loupe holds: yes.** `Loupe.svelte` holds `slots` and `pairings` (`:146`, `:149`), and `bundle.readingScore` with its `vocalLine` and `measures` (`loupe-render.ts:86`, `:92`). A pairing gives slot to note; `vocalLine` gives note order and `measureIndex`.

**Does the rule return a sensible bar: not as worded (L2:60-68).** Three gaps, each of which a lane fills by guessing:

1. **No bound.** "The first sung note after the earlier of those two that carries no syllable; where there is none" does not say the search stops at the first placed syllable after the run. Unbounded, a run in bar 20 with no empty note before bar 60 sends her to bar 60.
2. **"Carries no syllable" is true of a held note.** A note tied into the one before, and a note with a `melisma` pairing, carry no syllable by nature. Read literally, the target of nearly every run is the first held note after the last placed syllable.
3. **"Next" has no reference point.** Next after the Loupe's bar, or the first run always; and whether the walk wraps after the last run. With the first run left unrepaired, the two readings behave differently on the second press.

**A run that spans a system break.** With the bound and the exclusions stated, the rule returns one note: the first undecided note after the last placed syllable, which is on the earlier system. That is sensible. She arrives at the start of the gap and steps on with the chevron (`LoupePrintStrip.svelte:284-289`). One target is enough; a second adds nothing she cannot reach in one press.

**How the Loupe moves.** The chevrons call `loupePrint.goto(bar)` (`loupe-print.svelte.ts:94-96`), which finds the bar's first note and calls the page's `show(id)`: Markup forward, the drawer lowered on a phone, the cursor on the note, the Loupe open (`loupe-print-wiring.ts:85-89`, `+page.svelte:2367`). The Loupe also holds `onpick(eventId)`, the page's `setCursor` (`Loupe.svelte:117-124`). Either moves it with no line in `+page.svelte`. `onpick` with the target's own id leaves the note her tap needs already taken; `goto` takes the bar's first note. Whether `setCursor` alone moves the held measure I did not read (`handleLoupePick`).

**The line itself.** It is `Loupe.svelte:2268`: `<p class="loupe-tag"><LoupeBarLine text={loupePrint.tagFor(...) ?? tag} .../></p>`. It has five forms, not one: `loupe.measureTag`, `measureTagShort`, `measureTagFill`, `measureTagBoth` (`Loupe.svelte:2124-2161`), and on a listed bar of a scan `loupe.measureTagCheck`, «m. 14 · to check, 1 of 3» (`loupe-print.svelte.ts:118-122`, `i18n.ts:737`). On that last form the line already carries one count, and the brief adds a second. On a scan the line's text is itself a button (`LoupeBarLine.svelte:18`), so the new control is a sibling, not a child. The same text is passed to a hidden twin for the screen reader (`Loupe.svelte:2267`, `LoupePrintStrip.svelte:37-38`, `:283`).

**Room.** `Loupe.svelte` stands at 2,992 lines against a ceiling of 2,992. Step 1 adds no line there: it passes what it needs on the existing line `:2268`, and its markup lives in `LoupeBarLine.svelte` (27 lines) or a new component mounted from it. `score/loupe.ts` stands at 990 of 1,000; the rule goes in a new module.

### Check 9: the leading hyphen

**Can an option on `StaffRenderOptions` do it: the geometry yes, the file no.**

- The drawing loop is `packages/score-parser/src/staff-renderer.ts:3314-3330`. It draws between consecutive entries on their `sylType` (`:3317`), at one height, `hyphenY = cyrY - 4` (`:3309`). `joinsWord` (`:944-952`), which the brief cites, is the SPACER's test (`:1468`), not the drawing.
- The mirror case is `:3332-3346` (N.155): the last entry that carries Cyrillic, where it is `start` or `middle`, gets a hyphen centred `LINE_END_HYPHEN_OFFSET_PX` right of its ink (`:3342-3345`, `:1003-1009`). A leading mark is the same arithmetic from `leftEdgeOf` (`:3306-3307`): the first entry that carries Cyrillic, where it is `middle` or `end`, centred `LINE_END_HYPHEN_OFFSET_PX` left of its ink.
- An option would reach the renderer: `renderLoupeMeasure` builds the options (`loupe-render.ts:89`) and `renderSystemSlice` spreads them through (`page-layout.ts:246-247`).
- **`staff-renderer.ts` stands at 3,413 lines against a ceiling of 3,413.** An option's field, its place in the `DEFAULTS` omit list (`:439`), and a drawing branch are lines the file does not have. The brief does not name this ceiling.

**The route that raises no ceiling and touches no page code:** the Loupe draws the mark on its own render. `renderLoupeMeasure` holds the bundle and the measure, so it can tell that the measure's first Cyrillic-carrying event is `middle` or `end` by the renderer's own reading (`sylTypePreview` over the file's type, `staff-renderer.ts:3148`). The string gives the rest: the Cyrillic `<text>` elements are emitted in entry order with `x`, `y`, `text-anchor`, and `font-size="${CYR_FONT_SIZE}"` (`:3247-3248`), and the Loupe already finds the Cyrillic row by that font size (`score/loupe-hold.ts:186`). `loupe-render.ts` stands at 280 lines with no ceiling. The width estimate and the hyphen constants are not exported from the package index today (`index.ts:49-60`, 225 lines, no ceiling); exporting them lets the Loupe measure as the renderer does. A page render is then identical by construction, and that matches Dann's scope of 01:18 better than an option in the page's renderer does.

**The IPA row.** The page draws no hyphen on the IPA row, between syllables or anywhere: one `hyphenY`, taken from `cyrY` (`:3309`); the IPA text is written at `ipaY` with no mark (`:3258`). So L2:102-105 is wrong on the fact: there is no "same treatment" to give. Built as written, the Loupe's bar reads «-бя я у-» on the Cyrillic row over an IPA row with a leading mark and no trailing one. The lane would also have to invent the mark's height and its left edge on that row, which the brief admits it did not measure (L2:164-166). A hyphen on the IPA row is a new mark, and it is taste: Dann's.

**What the lane must not disturb:**

- The page's two calls, `page-layout.ts:317` and `:398`, and the line-end hyphen of N.155.
- The spacer: `columnAdvance` reserves `HYPHEN_GAP_PX` only between two syllables of one word (`:1468`). The leading mark reserves no room, as N.155's does not (`:3336-3337`), so no column moves and the Loupe's spacing search reads the same widths.
- The string's `viewBox` (`loupe-render.ts:96`).
- Every reader of `[data-hyphen]`: `loupe-hold.ts:197` (the row bands), and the tests that count it (`staff-renderer.test.ts`, `clitic-seat.test.ts`; I did not open them).
- The extender loop, `:3348` onward.

### Check 10: strings

- **The lane coins nothing, by its own constraint (L2:177).** The three keys and both columns are the desk's drafts, marked.
- **`i18n.ts` is exempt** from the size ratchet (`scripts/ratchets.json`, `exempt`), so the keys cost no ceiling. Confirmed.
- **The French is built from the file where it says so, and not where it does not.** « syllabe » is in `loupe.undo.placed` (`i18n.ts:511`) and « Mesure suivante » in `loupe.stepNext` (`:749`), as cited. « Aller à » is in no value of the file. The file's own step labels are "Next X" and « X suivante »: `correct.next` (`:366`), `loupe.nolet.step` (`:713`), `loupe.checkNext` (`:739`), `loupe.stepNext` (`:749`). That belongs in the open choices put to Dann.
- **`%n`** matches the `loupe.*` family's `%m`, `%s`, `%t`; newer keys use `{n}` (`:734`, `:1083`). Either works; say which.
- **A string the brief does not name:** none, where the control is a button whose label is visible. Where the desk wants a glyph, `loupe.unplacedNext` becomes its `aria-label` and still no fourth key is needed.
- **The contradiction.** L2:135-137 requires the line to show the count and the control to work. L2:146-147 requires that no string ships, with the keys "present and unused, or absent". L2:177 forbids shipping a string without his ruling. A count with no words is a bare number on the line, which nobody specified. This is blocking.

### Check 11: scope

Step 1 reaches nothing past the Loupe: it reads the queue and the pairings, and it moves the cursor the way the chevrons already do. Step 2 as written edits the page's renderer file, though not the page's output; with the drawing moved to `loupe-render.ts` it edits no page code at all. Neither step changes the underlay, the transcription, or a seating. No step of either brief changes the vowel rule.

## Both briefs

### Check 12: ratchets and callers

| File | Lines | Limit | Lane and use |
|---|---|---|---|
| `apps/web/src/routes/+page.svelte` | 5,533 | ceiling 5,533 | neither adds a line |
| `packages/score-parser/src/types.ts` | 1,000 | 1,000 | neither adds a line |
| `packages/score-parser/src/staff-renderer.ts` | 3,413 | ceiling 3,413 | lane 2 step 2 as written: no room |
| `apps/web/src/lib/score/Loupe.svelte` | 2,992 | ceiling 2,992 | lane 2 step 1: existing line `:2268` only |
| `score/loupe.ts` | 990 | 1,000 | lane 2: not the home of the rule |
| `score/vowel-resolver.ts` | 675 | 1,000 | lane 1 |
| `score/ingestion/ingest.ts` | 517 | 1,000 | lane 1 |
| `omr/homr-reader.ts` | 481 | 1,000 | lane 1, the writer; not named in the brief |
| `omr/underlay-page.ts` | 430 | 1,000 | lane 1 |
| `omr/underlay-seat.ts` | 291 | 1,000 | lane 1, the FAR mark |
| `score/loupe-render.ts` | 280 | 1,000 | lane 2 step 2 |
| `omr/underlay-words.ts` | 228 | 1,000 | lane 1 |
| `packages/score-parser/src/index.ts` | 225 | 1,000 | lane 2 step 2, exports |
| `omr/underlay-reader.ts` | 180 | 1,000 | lane 1 reads it; no change needed |
| `omr/underlay-song.ts` | 127 | 1,000 | lane 1 |
| `omr/unread-bars.ts` | 101 | 1,000 | lane 1 |
| `score/LoupeBarLine.svelte` | 27 | 1,000 | lane 2 step 1 |
| `apps/web/src/lib/i18n.ts` | 2,767 | exempt | lane 2 |

The plan's counts for lane 1's files match mine. `clitic-seat.ts` (497) and `score-seat.ts` (160) need no change for lane 1.

Modules: `omr` is not one of the six in `ratchets.mjs:78-85`, and `ingest.ts:49-50` already imports from `$lib/omr`.

Callers. `sewWords`: `underlay-page.ts:423`, `underlay-tokens.ts:134` (which maps its `Word[]`). `seatTokens`: `underlay-page.ts:399`. `seatPage`: `underlay-reader.ts:128`, `:167`. `applyUnderlay`: `homr-reader.ts:408`. `setMiscField`: `unread-bars.ts:100`, `extend-convention.ts:43`. `renderLoupeMeasure` and `LoupeBarLine`: I read their definitions and `Loupe.svelte:2268`; I did not list every caller of `renderLoupeMeasure`.

### Check 13: claims wider than their evidence

Lane 1:

- L1:97-98: "Every syllable token `seatTokens` left unseated, in both of its cases". There are three: where no note of the system sings, every syllable token comes back unseated with `by: null` (`underlay-seat.ts:39-40`, `:278`). And the thrown-away set is `sewWords`' to decide, not `seatTokens`'.
- L1:101-103: "so excluding it would remove letters she has today". Not in this lane: the fold that gives her those letters is kept.
- L1:110-113: "so Lyrics reads «шумного» as it does today". True, by the fold and with no line of this lane.
- L1:125-127: "`align` passes a word that owns no note and seats nothing from it". True by reading for a word the pipeline gives back. Not measured for the reader's leftover tokens.
- L1:128-130: "`score-seat.ts:137-140` withholds a whole word that holds a carried token". Cannot arise in this lane.
- L1:29-31: "A thrown-away word is the only one she cannot see". The reader also drops units with no vowel letter and stray marks, counted and written nowhere (`underlay-page.ts:139-140`, `:340`, `:390`), and seats one row per system (`:321`). Those letters are also in no text. They are outside this lane; the brief needs to say so.

Lane 2:

- L2:109-110: "In a full system a word's left-hand neighbour is always in view, so a leading hyphen never arises." Not so for a system's first syllable when its word began on the system before; N.155 exists for the mirror of that case (`staff-renderer.ts:3332-3339`). The page draws no leading mark there on purpose, which is why the Loupe's must stay the Loupe's.
- L2:107-109: the hyphen "is drawn" at `:941` and `:944`. Those lines are the spacer's test. The drawing is `:3314-3330`.
- L2:102-105: "The mark is the one the page already uses between syllables" and "The IPA row takes the same treatment". The page uses no such mark on the IPA row.
- L2:46-47: the line "today reads `m. 17 · system 2 of 12`". One of five forms.
- L2:50-51: "her repair is the tap she already has". True for a syllable whose note exists. After lane 1 a carried word may have no note; then the repair is entering the note in Corrections, or deleting the word in Lyrics.
- L2:70-73: song-wide, shown by a count taken on one bar. The tree line is `Loupe.svelte:144-146`.
- L2:25: "Six runs across 91 bars", and the 134, 119, and 15. I did not repeat the measurement.

### Check 14: do the lanes collide

**Files:** none in common. Lane 1 is in `omr/`, `ingest.ts`, and `vowel-resolver.ts`. Lane 2 is in the Loupe's own files, `loupe-render.ts`, `index.ts`, and `i18n.ts`.

**Tests and done-whens:** neither breaks the other's. Lane 2's fixtures are slots and pairings. Lane 1 changes what `collectScoreWords` returns only for a score that carries the rider.

**Baselines:** both briefs cite the same two figures. Whichever ships second measures its own baseline first; the brief as written would report the first lane's tests as its own.

**Lane 2's count, before and after lane 1.** Correct both times, as a count of the row. Before: a thrown-away word is in no text, so the count is short of the print and true of Lyrics. After, on a scan dropped fresh: each carried word's syllables are unplaced slots and are counted; the bounded rule sends her to the first undecided note after the last placed syllable, or to the next placed syllable's note where the reader found no note for the word. Two consequences to state in lane 2's brief: the count on a stored song does not change when lane 1 ships (`restore.ts:53`), so the six-run table names which state it was taken in; and after lane 1 the count may never reach zero by tapping alone.

**One order effect for lane 3 to carry, not these two.** When the stamp is next bumped, every stored scan is read again once (`stamp.ts:29-32`), its text gains the field, and `scoreText` gains words her stored Lyrics does not hold. `sameWords` is then false for that song at `+page.svelte:429`, `:685`, `:1976`, `:2002`. And until that bump, one stamp names two readers (`stamp.ts:34-36`).

## Amendments

### Lane 1, blocking

**1. L1:97-107, which tokens. Replace the paragraph with:**

"**Which tokens.** Exactly the syllable tokens `sewWords` leaves out of every word, and no other (`underlay-words.ts:89-90`): a token no branch takes (`:119-136`), a held run that ends on an unseated token (`:120-123`), and a token still held when the page's seats run out (`:154`). `sewWords` is the one place that knows them, so it reports them, by a second function over the same walk or an added return; its two callers keep the `Word[]` they have (`underlay-page.ts:423`, `underlay-tokens.ts:134`). **A token the fold takes is not carried.** The fold stays in this lane (`:124-135`, `:139-142`), its letters are already in a `<lyric>`, and carrying it too would put them in her Lyrics twice. Tokens of one printed word that are all left out are carried as one word, joined as the print's hyphens join them. A FAR token and a surplus token are carried alike. `seatTokens` returns no mark that tells them apart (`underlay-seat.ts:278`): add an optional `far?: true` to `Seat` (`:132-154`), set where `:241` leaves the token out, and write it into the record. **DESK DEFAULT**, his to overrule: a whole FAR word enters her Lyrics. The reason is his test of 02:03: `FAR_FACTOR` is a judgement (`underlay-seat.ts:59`), a word she can see and delete is a cost, and a word in no text is a defect. It can be reversed with no second read, because the mark rides in the kept text."

In step 2, replace L1:110-115 from "**A carried token joins**" to "what it lost." with: "**Every carried word is a whole word and stands as a word of its own, at its place in reading order.** Today it is left out. **DESK DEFAULT**, his to overrule, and the one thing this lane changes in what her Lyrics says. A word the fold completes («шумного») is not touched by this lane and reads as it does today."

In step 4, delete L1:128-130 from "`score-seat.ts:137-140` withholds" to "its own row." and put: "**Report** the number of carried words on each fixture, and the number of syllables `seatScoreWords` seats with and without them, which must be equal."

Add to "Done when": "A layout where the fold takes a mid-word unseated token: the token is not in the field, and its letters are in `scoreWordsText` exactly once."

Unchanged, the lane puts a folded token's letters in her Lyrics twice, and its own first done-when fails.

**2. L1:76-85 and L1:109-110, the route. Add after L1:85:**

"**The route.** `collectScoreWords` takes a score and reads `vocalLine` alone (`vowel-resolver.ts:224`, `:264`), and every call site hands it a score. So the carried words ride ON the score object, as a property the package type does not declare: an app-side type beside `ScoreWord`, `ParsedScore & { unseatedWords?: readonly CarriedWord[] }`; a third reader at `ingest.ts:328` that sets it from the field; a cast inside `collectScoreWords` that reads it, for verse 1 only. It survives because every deriver copies the score by spread (`diction-marks.ts:272`, `vowelless-fold.ts:363`, `transposition.ts:221`, `:345`, `vocal-octave.ts:125`, `verses.ts:119`, `page-layout.ts:137`, `tempo/singer-tempo.ts:28`), as `dictionMarks` does (`types.ts:119-122`). **No new `ParseWarning` code, no field in `types.ts`, and no field packed onto an existing line of it.** **A carried `ScoreWord` is `{ raw, clean, slots: [], cells: [] }`**: its letters are in `raw` and `clean` and in no cell and no slot, because `score-seat.ts:144-145` and `clitic-seat.ts:309-312` read a cell's `eventId`. Step 0 is the spike: the type, the cast, and an empty third reader, then the type check and `pnpm ratchets`. Report in one line whether both passed."

Add to "Done when": "The property survives `withDictionMarksFolded`, `withVowelPerNote`, `transposeScore`, `engraveInKey`, `shiftVocalOctave`, `verseView`, and `withSingerTempo`, and `collectScoreWords(parsed, 2)` returns no carried word. A test asserts each." And: "A MusicXML file with no field yields the score and the words it yields today."

Unchanged, the lane stops at step 0 with nothing built, or packs a field into `types.ts`, or gives a carried word a cell with no note, which stores a pairing under the key `undefined`.

**3. L1:90-93, the place. Replace from "**Its place has to survive the page join**" to "`underlay-song.ts:105`)." with:**

"**Its place is a count in text order: the number of the reading's words that stand before it, over the whole song. It is not a note, an event id, or a bar.** `withVowelPerNote` runs after the seam (`ingest.ts:341`, `:373-381`) and deals syllables onto later notes where it divides a token of two vowels (`vowelless-fold.ts:12-13`, `:17-19`), and the fold this lane keeps is what writes such tokens, so an anchor on a note read at `:328` can land inside a word. The count is of words that reach the joined text: a page of the piano alone gives none (`underlay-song.ts:85`, `:110`). `applyUnderlay` hands the record on `SongUnderlay`, and the field is written on the joined text at `homr-reader.ts:423`, beside `markUnreadBars` and `markExtenders`. Where the number of words in the joined text's `<lyric>` elements differs from the number the pages gave (`writeLyrics` leaves some syllables unwritten, `underlay-words.ts:199-201`), nothing is carried for that song and the console line says so. DESK DEFAULT. New fields on `UnderlayPage` and `SongUnderlay` are optional and absent when empty, so the `toEqual` assertions on them stand."

Add to "Done when": "The place holds through `joinPages` on two pages and a page of the piano alone. The place holds through `ingestScoreFile` on a reading with a token of two vowels earlier in the verse than the carried word: the carried word stands between the same two words before and after the deal."

Unchanged, a lane that follows the extender convention's precedent anchors on an event, and a carried word arrives inside another word on any verse the arrival seam divides.

**4. L1:125-132, the pipeline. Add to step 4:**

"**A carried word has to come back from the pipeline.** `align` returns null for the whole song on one score word the next one or two pipeline words do not spell (`clitic-seat.ts:211-218`, `vowel-resolver.ts:185-188`), and then nothing is seated (`score-seat.ts:119`). So a left-out token enters the score's words only where its text, hyphens off its ends, is Cyrillic letters with at most trailing punctuation. Any other left-out token stays in the field, marked, out of the score's words, and counted in the report. DESK DEFAULT. Where a carried word of that shape still fails the test named in 'Done when', the lane stops and says which."

Add to "Done when": "For a carried word in old spelling (a ѣ, a final ъ), one with a capital, one with a trailing comma, and one that is a vowel-bearing preposition: `align` returns rows, `seatScoreWords` seats every other word, and `sameWords(fill text, scoreText)` is true. A left-out token that holds a Latin letter, a digit, or a mark between letters is in the field and not in `scoreWordsText`."

Unchanged, one junk token carried into Lyrics leaves the whole song with nothing placed, where today she has 119.

### Lane 1, non-blocking

5. L1:97-98: "both of its cases" becomes three; name `underlay-seat.ts:39-40`.
6. L1:87-89: name the writer (`homr-reader.ts:423`) and add `homr-reader.ts` (481) to the plan's file list.
7. Step 1: say how the field's value is encoded so it holds no `<` (`unread-bars.ts:76`, `:81`), and add the done-when for `&`, `<`, and the separator.
8. L1:120-123: complete the reader list with the table in check 5, and say the poem join receives the new `scanText` with no line changed there.
9. L1:164-166: the desk drops the scan again into a new song with an empty Lyrics box; the stored song reuses its kept reading (`restore.ts:53`).
10. L1:29-31: add one sentence naming what the reader still throws away after this lane (`underlay-page.ts:139-140`, `:321`).
11. L1:139-141: add that one stamp names two readers until lane 3, and that lane 3's bump makes `sameWords` false on every stored scan whose reading gains a carried word.
12. Report: say whether any scan fixture has a clitic fold after a carried word (`clitic-seat.ts:286-287`).
13. Baselines: the lane measures gate 4 and gate 5 on its own base before it starts.

### Lane 2, blocking

**1. L2:135-137, L2:146-147, L2:177, the strings. One of two, the desk's choice:**

(a) Hold step 1 out of this sending. Delete L2:44-96 and the done-when items at L2:135-139 and L2:146-147; the brief sends step 2 alone. Step 1 returns as its own brief once Dann has ruled the three strings, with the ratified values in the table. I recommend this: step 2 needs no string and no ruling.

(b) Take his ruling first. Replace the table at L2:84-88 with the ratified values, delete "DRAFT FOR DANN, not ratified" at L2:79, and replace L2:146-147 with "The three ratified keys ship as ruled, in both languages. The lane changes no word of them."

Unchanged, the lane ships a draft string, or draws a bare number on the line, or builds a control nobody can read.

**2. L2:115-119 and L2:144-145, where the mark is drawn. Replace the "How" paragraph with:**

"**How.** The Loupe draws the mark on its own render, and no line of `staff-renderer.ts` changes: that file stands at 3,413 lines against a ceiling of 3,413. `renderLoupeMeasure` (`loupe-render.ts:85-98`) holds the bundle and the measure. Where the measure's first event that carries Cyrillic is `middle` or `end`, read as the renderer reads it (`bundle.sylTypePreview` over the file's type, `staff-renderer.ts:3148`), it adds one `<line data-hyphen>` to the returned string: at the height of the renderer's own hyphens (`:3309`), centred `LINE_END_HYPHEN_OFFSET_PX` left of that syllable's ink (`leftEdgeOf`, `:3306-3307`), with the stroke the renderer's hyphens have (`:3345`). The syllable's `x`, `y`, and anchor are read from the string's first Cyrillic `<text>` (`:3247-3248`; found by font size, as `loupe-hold.ts:186` finds the row). `estimateCyrillicWidthPx`, `HYPHEN_HALF`, and `LINE_END_HYPHEN_OFFSET_PX` are exported from `packages/score-parser/src/index.ts` so the Loupe measures as the renderer does. The string's `viewBox` does not change."

Replace L2:144-145 with: "No file under `packages/score-parser/src` changes but `index.ts`, and there only export lines; the report carries `git diff --stat`. The mark's `x1` is not negative, and the `viewBox` is the same with and without it; a test asserts both."

Replace L2:151-153 with: "`pnpm ratchets` exits 0. `staff-renderer.ts` (3,413 of 3,413) and `Loupe.svelte` (2,992 of 2,992) have no spare line: this lane adds none to either, and stops and says so where it cannot."

Unchanged, the first line the lane adds to `staff-renderer.ts` fails the gate, or the lane raises a ceiling nobody ruled.

**3. L2:104-105, L2:140-142, L2:164-166, the IPA row. Replace L2:104-105 "The IPA row takes the same treatment as the Cyrillic row." with:**

"The Cyrillic row only. The page draws no hyphen on the IPA row anywhere (`staff-renderer.ts:3309`: one height, taken from the Cyrillic baseline), so a leading mark there would be the row's only hyphen. A hyphen on the IPA row is a new mark and is Dann's to rule; it is not in this lane."

In L2:140-142 replace "on both the Cyrillic and the IPA row" with "on the Cyrillic row; no mark is added to the IPA row". Delete L2:164-166.

Unchanged, the lane invents a mark's height and edge on a row where the page has none, and the Loupe's bar shows a leading hyphen on the IPA row with no trailing one.

**4. L2:60-68, the target rule. Replace from "For each run" to "sending her nowhere." with:**

"For each run of unplaced slots in the queue, A is the note of the last placed slot before the run and B the note of the first placed slot after it, read from `pairings` by origin (the earliest note where a slot sits on several). **The target is the first note, in `vocalLine` order, after A and before B, that can begin a syllable and has no decision**: a note, not a rest, not tied into the note before it, and with no entry in `pairings` of any kind (a `melisma` or an `empty` pairing is a decision). A run that opens the song has no A, and the search starts at the first note. A run that closes it has no B, and the search runs to the last note. Where there is no such note the target is B, and with no B, A. Where B does not stand after A in the line, the run has no target: it is left out of the walk and stays in the count. **The control takes the note, not only its bar**, so the note her tap needs is already taken: `onpick` with the target's id (`Loupe.svelte:117-124`) where that moves the held measure, else `loupePrint.goto` with the note's bar (`loupe-print.svelte.ts:94-96`); the lane reads `handleLoupePick` and says which. **Next** is the first run whose target stands after the Loupe's held measure, and after the last run, the first. Each of these is a **DESK DEFAULT**, his to overrule. **Report the table for the six runs**: run, A, B, target note and bar, and which arm chose it."

Unchanged, the lane decides where the singer is sent: a literal reading stops on the first tied or held note, or runs past the run to the next empty note in the song.

### Lane 2, non-blocking

5. L2:46-48: name the line (`Loupe.svelte:2268`), its five forms, and that on a scan its text is a button (`LoupeBarLine.svelte:18`), so the control is a sibling. Say whether the hidden twin (`LoupePrintStrip.svelte:283`) reads the count.
6. Step 1: "placed" is one shared pure function, moved out of `LoupeSyllables.svelte:68-74`, read by the row and the line. The rule lives in a new module, not `loupe.ts` (990 of 1,000).
7. Done-when: measure the line's height with and without the clause at the phone's width, in both languages, and report it. The line sits in `.loupe-top`, whose height the panel reads (`Loupe.svelte:2265`); Dann ruled at 00:47 that the Loupe does not jump under her (`OPEN.md`, the section that holds `:5489`).
8. L2:107-110: cite the drawing loop (`staff-renderer.ts:3314-3330`) and N.155 (`:3332-3346`); strike "so a leading hyphen never arises".
9. L2:90-96, the open choices for Dann: add that « Aller à » is in no value of `i18n.ts`, and that the file's step labels are "Next X" and « X suivante » (`:366`, `:713`, `:739`, `:749`). Say `%n` or `{n}`.
10. L2:50-51: add that after lane 1 a carried word may have no note, and the repair is then entering the note in Corrections or deleting the word in Lyrics; the count may not reach zero by tapping.
11. L2:67-68: the six-run table names the state it was taken in: the stored song, or a fresh drop, and before or after lane 1.
12. L2:70-73: cite `Loupe.svelte:144-146` and `+page.svelte:413`.
13. Baselines: the lane measures gate 4 and gate 5 on its own base before it starts.

## What I could not establish

- **Whether any gate passes, before or after.** I ran no suite, no type check, no build, and no `pnpm ratchets`. The two baseline figures in both briefs are the desk's.
- **Whether the rider passes the type check.** Read, not run. Lane 1's amendment 2 makes it step 0.
- **Whether the pipeline gives back every carried word as one or two words that spell it.** I read `splitIntoPreLines` (`pipeline.ts:172-194`) and `buildPreTranscribeWord` (`:580-590`) and did not trace them. Lane 1's amendment 4 makes it a test.
- **Whether the count of words the pages gave equals the count in the joined text on real print.** I read the two reasons they can differ and measured nothing.
- **Whether «Средь шумнаго бала случайно,» has a thrown-away word, and the 134, 119, 15, six, and 91.** I did not open the app.
- **Whether the poem join's fill can write a word into a bar whose carried word is already in Lyrics.** I read where `scanText` goes (`poem-join-wire.ts:186-187`) and no line of the fill.
- **Whether the corrected line (`score/bar-layer.ts`) copies the score by spread.** I did not open it. Markup's and Insights' resolvers read a score drawn from it.
- **The tests that pin `align`, `seatScoreWords`, `scoreWordsText`, `sameWords`, `sewWords`, and `applyUnderlay`.** I opened no test file in this sitting. The count of `toEqual` in `underlay-song.test.ts` (14) is a grep, not a read.
- **Whether a key present and unused in `i18n.ts` fails `i18n.test.ts` or `i18n-index.test.ts`.** I read their test names only.
- **Whether `setCursor` alone moves the Loupe's held measure.** I read `Loupe.svelte:117-124` and `loupe-print-wiring.ts:85-89`, not `handleLoupePick`.
- **Whether a leading hyphen has room on every measure.** The mark sits about 7 px left of the first syllable's ink. I did not measure where that falls against the slice's left edge, its clef, or its meter.
- **Every caller of `renderLoupeMeasure`, and every test that counts `data-hyphen`.**
- **`OPEN.md:1396`, N.114 ruling 4, N.147's ruling text, `CONTRACT.md` section 1 items 4a and 19, section 5, and section 7.** I confirmed `OPEN.md:5489` and the heading of `CONTRACT.md` section 0.1 only.
- **`INBOX.md` for Dann's words of 01:15, 01:18, and 02:03.** I took them from the briefs and the plan.
- **The project's knowledge documents under `claude/`.** No tool in this session reaches them.

NOT ESTABLISHED beats a complete invented answer.
