# Review: brief-code-long-dash-joins-the-word_r1_2026-12-04 (Fable, pre-send)

Filed by the desk 2026-12-04 as returned by Fable (subagent, 159,782 tokens, 11 tool uses, 2.7 minutes, no citation scout). Read on `Shane` at `8b3ce10c`.

**Verdict: SEND WITH AMENDMENTS.** The cause is right. Four amendments are blocking: the landing site, the tests, the discriminator, and the kept-reading stamp.

Read on `Shane` at `8b3ce10c`; `git status` showed only the untracked brief. Nothing was run; every finding is from reading. Paths are under `apps/web/src/lib/omr/` unless given in full.

## Answers in brief

1. **Cause:** correct, with three line slips (finding 7).
2. **Landing:** the inference is confirmed, but `:428` is the wrong line. It lands at `underlay-page.ts:402` (finding 1).
3. **Discriminator:** not sound alone. The report's own example has a wrong join with no punctuation (finding 3).
4. **Sites:** one reader is missing, `underlay-choose.ts:31`, plus four uses inside `seatPage` (finding 5).
5. **Done-whens:** 1, 2, and 3 are not executable as written (finding 6).
6. **Scope:** nothing narrows Dann's ask. The punctuation exception, the no-seat-move condition, and the poem count are desk additions; they are fair, but label them so.

## Findings

**1. BLOCKING. The change lands at `underlay-page.ts:402`, not `:428` and not `splitTokens`.**
- **`splitTokens` moves seats.** `rowWordSpans` (`underlay-page.ts:282`) feeds the row's language and the rescue row (`:310`, `:316`), which decide which row is seated (`:326-327`). It also feeds the clitic calls and the fold (`:337-338`), which change the units.
- **`:428` cannot see the flag.** `seats` is the whole page's list (`:408`). `Seat.token` indexes the per-row `toSeat` (`underlay-seat.ts:133-134`, `:285`), which is out of scope there, and `Seat` has no `longDash` (`underlay-seat.ts:132-160`).
- **`:402` has it and cannot move a seat.** `units` still carry `longDash`: `cutUnits` passes a letterless token through (`underlay-units.ts:80-82`) and `assertVowelPerNote` keeps it (`assert-vowel-per-note.ts:61-62`). `seatTokens` aligns syllable tokens only (`underlay-seat.ts:228-229`) and returns any other kind with `note: null` (`:287-290`).
- Amendment, replacing change item 1's last sentence: "The change lands at `underlay-page.ts:402`, where a long dash already becomes `_` in a system that took the marks. In any other system, a long dash unit that passes the join test is handed to `seatTokens` with text `-`, a joint. `splitTokens`, `rowWordSpans`, and `sewWordsAndLeftOut` do not change. Fable's reading, not measured: this cannot move a seat. The lane still measures."

**2. BLOCKING. Change item 4 pins the wrong tests.** With finding 1, these stay true and must not change: `underlay-tokens.test.ts:62-71` and `:92-98` («ту — ман» gives `['ту', 'ман']` from `rowWords`), and `underlay-page.test.ts:52-61`. The brief does not name `:92-98` at all. "The em-dash case at `:69`" is ambiguous: every case in `:63-71` uses «—».
- Amendment: "The `splitTokens` and `rowWords` tests stay as they are (`underlay-tokens.test.ts:62-71`, `:92-98`; `underlay-page.test.ts:52-61`); correct their comments only. New tests go in `underlay-page.test.ts`, on `seatPage`: «те», long dash, «бя» gives one word with `begin` and `end`; «ем,», long dash, «е» gives two words; each refusal in the join test gets one case. `underlay-extender.test.ts:185-196` must still pass. The four files that carry only `longDash: 0` in a stats fixture (`carried-words-ingest.test.ts:180`, `carried-words.test.ts:122`, `underlay-integration.test.ts:51`, `underlay-song.test.ts:24`) need no change."

**3. BLOCKING. The punctuation test alone leaves a wrong join the report already shows.** The report's example is «яр|ким|я|ни|ем,|е» (`report-desk-row181-c-drop_r1_2026-11-05.md:21`). The comma test cuts «ем,|е» only. «ким|я» is also two words sewn, with no punctuation.
- **Probable mechanism, INFERRED:** a joint sets `glue` whenever a word is open, however far back its last syllable stands (`underlay-words.ts:129-131`), and a mark does not clear it (`:128`). A dash whose own left syllable was dropped or never read then glues the next syllable to the previous word.
- **What the code already holds:** the refused units with their index (`underlay-page.ts:345`, `assert-vowel-per-note.ts:48`), and every unit's box (`underlay-seat.ts:76-79`).
- Amendment, replacing the bold rule: "A long dash joins only where all of these hold; otherwise it stays the empty mark. (a) The unit before it in x order is a syllable unit that was kept: not a mark, and no unit refused at `:345` stood between it and the dash. (b) That unit does not end in punctuation. (c) The unit after it is a syllable unit that does not open with a capital letter or opening punctuation. Clause (c) is JUDGEMENT. The lane also logs, for every long dash, the gap from the previous unit's `x1` to the dash's `x0`, and from its `x1` to the next unit's `x0`, with join or no join. It builds no geometry rule: the desk sets one from that list if the three clauses leave wrong joins."
- The dictionary stays out, as the brief says. The poem is not available inside `omr/` (`underlay-clitics.ts:17-18`).

**4. BLOCKING. A kept reading will not show the fix.** A kept scan is stamped `underlay@6` (`stamp.ts:54`), and each earlier change to what a page reads moved the stamp (`stamp.ts:46-52`). Done-when 1 reads at a fresh origin, so it cannot see this. A song already in Dann's library keeps «те» and «бя».
- Amendment: either "`UNDERLAY_READER` becomes `underlay@7`, with a sentence in the comment at `stamp.ts:38-52`: a long dash joins the word; a reading kept as `underlay@6` is read again once", or a sentence saying the stamp does not move and why. The `@6` move was ruled by Dann (`stamp.ts:52`), so this one is the desk's to put to him, not the lane's.

**5. NON-BLOCKING. The sites line is incomplete.**
- `underlay-choose.ts:31`: `scoreLook` chooses the second look by `rowWordSpans` words.
- Inside `seatPage`: `:310` and `:316` (language and rescue), `:319-324` (the console's known words), `:337-338` (clitic calls and fold).
- After finding 1, all of these keep reading a long dash as a word end while the page's words join. That disagreement is what keeps the seats still.
- Amendment: "The row's words (`rowWordSpans`: `underlay-page.ts:282`, `:310`, `:316`, `:319-324`, `:337-338`; `underlay-choose.ts:31`) still end a word at a long dash, deliberately. The lane says so in a comment at `:402` and reports what each would do if it joined, without changing it."
- **Brief's open question, answered:** `fallbackRow` reads the same `read.map((p) => p.words)` (`underlay-page.ts:310`, `underlay-fallback.ts:60-66`). It computes no words of its own from tokens.
- **Stale comments to add to change item 3:** `underlay-extender.ts:15`, `underlay-switch.ts:36`, `underlay-page.ts:401`, `underlay-seat.ts:80`, `underlay-tokens.ts:22-24`.

**6. BLOCKING for done-whens 1 to 3. They are not executable as written.**
- **Done-when 1.** The Jurgenson PDF is in `~/Downloads`; `git ls-files` shows no copy. "Every other word the print joins" needs a truth the lane does not have. Amendment: "The desk stages the PDF at <path>. The lane lists every long dash with join or no join and the two syllables; the desk judges the list against the print."
- **Done-when 2.** It needs Wikisource from the sandbox. Amendment: name the poem file, or say "where the poem cannot be fetched, report NOT ESTABLISHED and skip".
- **Done-when 3.** The stage 1 harness reads row crops held outside the tree (`docs/memory/ENVIRONMENT.md:5067-5068`) and scores syllables. It emits no "seated and unseated per page". Amendment: name two scan files by path and the route that reads them, or drop the clause and require this instead: "for each of the three pages, the `(note, text)` list of syllable seats is identical before and after, compared by script".
- **One vowel per note is exposed.** An unseated token beside a joint is folded into a neighbouring syllable (`underlay-words.ts:151-157`, `:166-169`), which can put two vowels on one note. Base has 2 unseated units and 51 long dashes. Amendment: "Report the breaches by kind and the `carried` words before and after. If either changes, stop and report the tokens."

**7. NON-BLOCKING. Citation slips in "The cause, read".**
- `if (seat.kind === 'mark') continue;` is `underlay-words.ts:128`, not `:131`.
- The new-word branch is `:173-177`, not `:174-178`.
- The comment is `underlay-tokens.ts:54-63`; the flag sentence is `:62-63`.
- The comment says "captured three times" (`:57`); the report says "One capture per arm" (`report:19`). Say which the new comment follows.
- Add the report's own sentence: "Whether the longer words are right: NOT ESTABLISHED" (`report:8`).

**8. NON-BLOCKING. A system that takes the marks does not join.** Under `?extender=a|b`, a long dash is `_` (`underlay-page.ts:402`). The default is off (`underlay-switch.ts:39-41`). The brief should say so.

## What I could not establish

- Whether seats hold in practice. The reading in finding 1 says they must; nothing was run.
- Whether «ким|я» came from a dropped syllable, an unread one, or a misread. The mechanism is inferred from the string at `report:21`; the capture is not in the tree.
- Whether clause (c) or any gap threshold separates a hyphen from a dash between words on any print. No measure exists.
- Which two further scans the desk meant, and whether a cloud lane can reach them.
- Whether `vowelsPerNote` counts a second vowel on a note as a breach; `vowels-per-note.ts` was not read.
- Whether `cloud-lane-103` reads `middle` and `end` as the brief says; the branch was not read.
- `CONTRACT.md` §1 item 19, §0.5, and the full text of §4's computation line were not read.
