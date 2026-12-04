# Delta review: brief-code-long-dash-joins-the-word_r3_2026-12-04 (Fable)

Filed by the desk 2026-12-04 as returned by Fable (subagent, 259,544 tokens, 6 tool uses, 3.1 minutes). Read on `Shane` at `8b3ce10c`.

**Verdict: SEND WITH AMENDMENTS.** Clause (d) as Dann ruled it (join only where W is a word) is sound and fails safe: its worst case is today's behaviour. Two amendments are blocking: the definition of W, and what L and R are built from. The short extension line is covered by (d) with a small named remainder; the vertical geometry exists but is thrown away before `:402`.

Read on `Shane` at `8b3ce10c`; nothing was run. Paths are under `apps/web/src/lib/omr/` unless given in full. The r3 text reviewed is the ratification version of change item 2.

## Findings

**1. BLOCKING. W is not defined for a word cut more than once.** "Each taking every other dash and hyphen that already joins" is circular when the other dash is also undecided. Two bad outcomes follow:
- «су — е — ты»: if the second dash is not yet joined, W for the first is «суе», not a word, and nothing joins.
- «яр — ким — я — ни — ем,»: if every candidate is assumed to join, W is «яркимянием», and «ярким» stays cut although it is a word.

The code already holds the right computation: `sewByDictionary` picks the sewing with the most known letters and allows a join only where the dictionary holds the joined word (`underlay-fallback.ts:38-57`, `:47`).
- Amendment, replacing the definition of L, R, and W: "Within a row, take each run of syllable units linked by ordinary hyphens or by long dashes that pass (a) to (c). Its segments are the pieces between the long dashes, ordinary hyphens already joined. The long dashes that join are those inside a joined word of `sewByDictionary(segments, seams.isWord)`. `MAX_JOIN` is 4 (`underlay-fallback.ts:27`); the lane passes a larger cap for this call, 8, JUDGEMENT, without changing the fallback's. Tests: «су», dash, «е», dash, «ты» joins both; «яр», dash, «ким», dash, «я» gives «ярким» and «я»."

**2. BLOCKING. The lane must be told what a unit's text holds at `:402`.**
- **Order.** x-centre order, as `seatTokens` sorts (`underlay-seat.ts:225-227`).
- **Ordinary hyphens.** A unit ending in `-` continues (`underlay-tokens.ts:84`, `underlay-units.ts:130`); a lone `-` unit joins its neighbours (`underlay-words.ts:129-131`).
- **Folded clitics.** The fold at `:337-338` writes the clitic into its host with a no-break space (`underlay-clitics.ts:128`). «въ са» is not a word's piece.
- **Refused units.** `checked.refused[].index` indexes the list before the check; `units` is re-indexed after it (`underlay-page.ts:345-346`, `assert-vowel-per-note.ts:59-62`).
- **The lookup.** Every other caller hands `isWord` letters only, lower case, with a ё retry, through `wordKnown` (`underlay-language.ts:46-49`).
- Amendment: "Units are read in x-centre order. A segment's word is its units' letters only. A unit that carries a no-break space is a host with a folded clitic: a dash beside the clitic's side does not join (the clitic is a word boundary), and the clitic's letters are not part of W. Clause (c) gains (a)'s second half: no unit refused at `:345` stands between the dash and the unit after it. W is asked through `wordKnown`."

**3. NON-BLOCKING. A dash at a row's edge never joins, and the brief does not say so.** Clauses (a) and (c) need a unit on both sides in the same row. «те» ending one system and «бя» opening the next has none, and the next system's units do not exist yet inside the loop (`underlay-page.ts:269`, `:279`). The old unconditional sewing did carry across rows (`underlay-words.ts:85-87`).
- Amendment: "A long dash with no syllable unit on one side in its row stays a mark, is logged as `edge`, and is counted. NOT BUILT; the desk rules from the count."

**4. NON-BLOCKING. What ratification costs, and what `isWord` covers.**
- **Coverage.** `isWord` is `lookupStress(word) !== null`, then the modern form (`pipeline.ts:228-230`, `underlay-seams.ts:36`). Entries carry a `lemma` field (`packages/phonology/src/engine.ts:697-715`), so inflected forms are entries where Wiktionary lists them. How many it lacks: NOT ESTABLISHED.
- **It skips the poetic retry.** `isKnownWord` is "the same first lookup `processText` itself makes before any poetic-forms retry" (`pipeline.ts:226`). A poetic form the transcription resolves can fail here.
- **Words that stay cut:** a W with any misread letter (the measured LYRICS has «тан на» and «тво»); proper names; rare and poetic forms; a pre-reform form `modern` cannot map; a word with a dropped syllable. Each is the status quo, not a regression, and the poem mend is the next witness.
- **Wrong joins that remain:** two real words whose letters make a third, such as «и»+«ли», «у»+«же», «да»+«же», «за»+«то», «по»+«том», «то»+«же». INFERRED from Russian, not from the dictionary.
- Amendment to change item 3: "The log's last line counts the long dashes refused by (d) alone, and lists each W. The desk reads that list for forms the poetic retry would have found."

**5. Dann's question: a short extension line taken for a hyphen.**
- **5a. The vertical position exists and is dropped at `underlay-page.ts:225-233`.** `wordsOf` keeps `y0` and `y1` for every word and symbol box (`underlay-recognize.ts:77-83`; `WordBox`, `underlay-page.ts:46-54`). `pageTokens` unframes the box and returns `text`, `x0`, and `x1` only (`:232`); `Token` has no y (`underlay-seat.ts:76-87`). The row is framed to an ink height of 32 px with 16 px of padding (`underlay-frame.ts:119-120`, `:375-376`), so a box's height in the ink band is computable in framed pixels. Whether tesseract's box for a dash is tight vertically or spans the line: NOT ESTABLISHED.
- **5b. Nothing in the default path distinguishes them.** An underscore the reader gives as `_` is an `extender` and is never a long dash (`underlay-tokens.ts:53`; `underlay-tokens.test.ts:77-79`). The risk is only a line the reader gives as a hyphen or dash character. With the arm off, `markExtenderNotes` marks nothing (`underlay-extender.ts:56`). Its note-spanning test (`:69-70`) would not separate the two: a hyphen inside a melisma also lies under notes. INFERRED, not measured.
- **5c. Clause (d) covers it, and no geometry clause should be built yet.** A line after a word's last syllable makes W the two words run together, which joins only for the pairs in finding 4. Finding 1's sewing also keeps the next word whole: «бала», line, «слу», dash, «чай», dash, «но» gives «бала» and «случайно».
- Amendment to change item 3: "`pageTokens` carries the dash box's `y0` and `y1` on a letterless token, in framed pixels. The log gives, for each long dash, its mid-height as a fraction of the ink band, beside the two gaps. A line at the baseline that starts at the syllable's end, against a dash at mid-height centred between syllables, is what the desk looks for. No rule is built from it in this lane."

**6. NON-BLOCKING. Seats: finding 1 of review 1 stands.** Clause (d) only chooses which letterless units become `-`. `seatTokens` aligns syllable tokens alone (`underlay-seat.ts:228-229`). Two notes:
- The page's words now depend on the dictionary's contents, which the stamp does not track (`stamp.ts:54`).
- `seatPage` holds `seams` only after the dictionary has loaded (`underlay-seams.ts:76-80`), so (d) never runs against an empty dictionary.

**7. NON-BLOCKING. The applications of review 1 are faithful.** Three wordings to change:
- Change item 3 says "if the three clauses leave wrong joins": four now.
- "Clause (a) answers «ким|я»" holds only where the lost syllable was refused at `:345`. A syllable the reader never gave leaves nothing for (a) to see. Under ratification (d) does answer it, given finding 1.
- Done-when 1: the Lamm scan is in the tree (`tools/e16-harness/scans/sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf`). Tell the lane how the app reaches it; the desk's own note says a file under `tools/` is refused by the dev server and is staged under `apps/web/static/reader/`.
- The stamp default rests on `CONTRACT.md:98` (item 4a), whose occasion was a stamp bump. That reading is fair.

## What I could not establish

- Whether the dictionary holds «тебя», «суеты», «покрывала», «черты», or any of finding 4's pairs. Nothing was looked up.
- How often a long dash stands at a row's edge on any print.
- Whether tesseract's dash box is vertically tight enough to tell a baseline line from a mid-height dash.
- Whether the Lamm scan carries any long dash.
- Whether `sewByDictionary`'s tie rule (more pieces on a tie, `underlay-fallback.ts:50`) ever prefers two known pieces over one known word; by the letter count it should not, but it was not run.
