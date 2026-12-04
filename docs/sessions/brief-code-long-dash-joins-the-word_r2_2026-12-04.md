# Brief: a long dash between two syllables joins the word (r2, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane. **r2 applies every amendment of Fable's pre-send review** (`review-fable-brief-long-dash_r1_2026-12-04.md`, md5 `d54e467d`: SEND WITH AMENDMENTS, four blocking, four non-blocking). The review did not ask for a delta review; DESK DEFAULT: none is run, because every amendment is applied in its own wording, with one change of route: finding 6's "the desk stages the PDF" becomes a desk measure on Dann's Mac (done-when 6), since a cloud lane cannot reach `~/Downloads` and the scan is his, not the tree's. r1 is superseded.

**This lane lands first.** Its companion, `brief-code-poem-mends-a-cut-word_r2_2026-12-04.md`, is cut from a base that holds this lane (Fable, review 2, finding 8).

Tree: `Shane` at `8b3ce10c`. Every line cited below was read by the desk or by Fable from that tree this session.

## What this is for

A singer who reads a scan sees the words of her song in LYRICS, in TEXT, and under the notes in MELODY and the Loupe. Each of those shows a word as the print divides it into syllables. **When Ilya cuts one word into two, she sees two pieces that are not Russian words**, «те» and «бя» for «тебя», and in the Loupe a bar that opens on «бя» with nothing to say it ends a word.

**Dann, 2026-12-04 18:00, in the project thread, on the desk's sentence "Ilya's scan reader reads «тебя» as two separate words, «те» and «бя», so it never tells the Loupe that «бя» is the end of a word":** *"lol yes: this is the problem we are solving"*. **And 18:03:** *"I can see how this messes with our system. Can you accommodate house styles like the Jurgenson so that future songs get better realization than what we currently have?"* Provenance: both transcribed by the desk from the live thread minutes after he wrote them (`CONTRACT.md` §0.5 states the remedy for a sentence never filed).

So the rule this lane builds is not tuned to one engraver: a print that sets the hyphen between syllables as a long dash keeps its words whole, whatever the house style.

The Loupe half is built and waiting on his merge: `cloud-lane-103` draws a hyphen before a bar's first syllable when that syllable is `middle` or `end`. On the scan it draws nothing, because Ilya hands it «бя» as a word of its own.

## What the desk looked at and measured, 2026-12-04

- **Looked:** `cloud-lane-103` served from a scratch copy, Dann's Jurgenson scan (`~/Downloads/Tchaikovsky_Op38-3_Sred-shumnogo-bala_Jurgenson-1878.pdf`, not in the tree) read at a fresh origin, MELODY, the Loupe on m. 17. The print in the aperture reads «те - бя я у - ви - дѣ»; the bar below reads «бя я у-», nothing before «бя». The same bar from the MusicXML fixture reads «-бя я у-».
- **Measured:** the page draws no hyphen between «те» and «бя»; LYRICS reads, in part, «вътревогѣмірской су еты, те бя я удѣлъ, но тан на тво покры вала чер ты»; the console (`underlay-reader.ts:173`) reports 10, 23, and 18 long-dash tokens on the three pages, 51 in all, against 5, 4, and 8 ordinary hyphens; 138 syllables written on 3 of 3 pages, 2 units left unseated.

## The cause, read

Paths under `apps/web/src/lib/omr/`.

`underlay-tokens.ts:53-66`, `splitTokens`: a letterless `joint` token wider than half the row's ink height keeps `longDash: true` and its text becomes `''`, a `mark`. `sewWordsAndLeftOut` skips a mark (`underlay-words.ts:128`), so `glue` is never set and the next syllable opens a new word (`:173-177`).

The comment at `underlay-tokens.ts:54-63` records why: a desk ruling of 2026-11-09 on one measure, `report-desk-row181-c-drop_r1_2026-11-05.md`. **That measure does not support the split as a rule, and its report says so.** Seats right were 376 sewing and 385 splitting, of 590, "One capture per arm", with "whether these two systems are the joint or reader variance... NOT ESTABLISHED" (`:19`; the comment says "captured three times", `underlay-tokens.ts:57`: the new comment follows the report). The word credit fell because the scorer's truth counts every word as one syllable, so the drop "measures 'more syllables sewn into longer words', not 'more words wrong'", and "Whether the longer words are right: NOT ESTABLISHED" (`:8`). One sewing looked wrong: «яр|ким|я|ни|ем,|е» (`:21`), where both «ким|я» and «ем,|е» join two words.

## The change

1. **Where it lands: `underlay-page.ts:402`, and nowhere else.** That line already turns a long dash into `_` in a system that took the extender marks. In any other system, a long-dash unit that passes the join test below is handed to `seatTokens` with text `-`, a `joint`. `splitTokens`, `rowWordSpans`, and `sewWordsAndLeftOut` do not change. **Fable's reading, not measured: this cannot move a seat**, because `seatTokens` aligns syllable tokens only (`underlay-seat.ts:228-229`) and returns any other kind with `note: null` (`:287-290`), and `units` still carry `longDash` at `:402` (`underlay-units.ts:80-82`, `assert-vowel-per-note.ts:61-62`). The lane measures it anyway (done-when 2). A change in `splitTokens` would move seats through `rowWordSpans` (`underlay-page.ts:282`, `:310`, `:316`, `:326-327`, `:337-338`), which is why it lands here.
2. **The join test. A long dash joins only where all three hold; otherwise it stays the empty mark.** (a) The unit before it in x order is a syllable unit that was kept: not a mark, and no unit refused at `underlay-page.ts:345` stands between it and the dash. (b) That unit does not end in punctuation. (c) The unit after it is a syllable unit that does not open with a capital letter or with opening punctuation. **(b) is a DESK DEFAULT, (c) is JUDGEMENT; both are the desk's additions to Dann's ask, his to overrule.** Clause (a) answers «ким|я», whose INFERRED mechanism is a joint setting `glue` while a word is open however far back its last syllable stands (`underlay-words.ts:129-131`). The dictionary is not the test: this print is in the pre-reform spelling, and the poem is not available inside `omr/` (`underlay-clitics.ts:17-18`).
3. **A log, not a rule.** For every long dash, one console line per page lists the syllable before, the syllable after, join or no join, which clause refused it, and the gaps from the previous unit's `x1` to the dash's `x0` and from the dash's `x1` to the next unit's `x0`. The lane builds no geometry rule; the desk sets one from that list if the three clauses leave wrong joins on Dann's prints.
4. **A system that takes the extender marks does not join.** Under `?extender=a|b` a long dash stays `_` (`underlay-page.ts:402`); the default is off (`underlay-switch.ts:39-41`). Unchanged.
5. **The kept reading is read again.** `UNDERLAY_READER` becomes `underlay@7` (`stamp.ts:54`), with one sentence added to the comment at `stamp.ts:38-52`: a long dash between two syllables joins the word; a reading kept as `underlay@6` is read again once. **DESK DEFAULT under `CONTRACT.md` §1 item 4a** (stored work is in flux until release, so a re-read is reversible and the desk takes it): Fable flagged that `@6` was ruled by Dann (`stamp.ts:52`); that ruling was about `@6` itself, and this is a new stamp.
6. **The row's words keep ending at a long dash, deliberately.** `rowWordSpans` and its readers (`underlay-page.ts:282`, `:310`, `:316`, `:319-324`, `:337-338`; `underlay-choose.ts:31`) are not changed: that disagreement with the page's words is what keeps the seats still. The lane says so in a comment at `:402` and reports what each would do if it joined, without changing it. `fallbackRow` reads the same row words (`underlay-page.ts:310`, `underlay-fallback.ts:60-66`) and computes none of its own.
7. **Comments.** Rewrite `underlay-tokens.ts:54-63` to say a long dash is a mark for the row's words and a joint for the page's words where the join test passes, citing this brief and the report's lines 8 and 19. Correct the comments that say a long dash ends the word or is the print's line: `underlay-extender.ts:15`, `underlay-switch.ts:36`, `underlay-page.ts:401`, `underlay-seat.ts:80`, `underlay-tokens.ts:22-24`.
8. **Tests.** These stay as they are, comments corrected only: `underlay-tokens.test.ts:62-71` and `:92-98` («ту — ман» gives `['ту', 'ман']` from `rowWords`), and `underlay-page.test.ts:52-61`. New tests in `underlay-page.test.ts`, on `seatPage`: «те», long dash, «бя» gives one word with `begin` and `end`; «ем,», long dash, «е» gives two words; one case for each refusal of clauses (a), (b), and (c). `underlay-extender.test.ts:185-196` still passes. The four files that carry only `longDash: 0` in a stats fixture (`carried-words-ingest.test.ts:180`, `carried-words.test.ts:122`, `underlay-integration.test.ts:51`, `underlay-song.test.ts:24`) need no change.

## Scope

Only the scan reader's words. Not the Loupe, not the page's drawing, not TEXT's directional arrows (`CONTRACT.md` §0.1, scope ruling of 2026-10-29 01:23), not the poem join, and no string in either language. Coin no string and no French.

## Done when

The Jurgenson PDF is not in the tree and a cloud lane cannot reach `~/Downloads`. The lane proves the change on the one scan the tree holds; **the desk proves it on Dann's prints on his Mac, from several publishers, before he merges** (Dann's 18:03 ask).

1. **On `tools/e16-harness/scans/sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf`**, read through the app's own scan route: the console's long-dash list (change item 3) for every page, quoted in full in the report.
2. **Seats, compared by script:** for each page, the `(note, text)` list of syllable seats is identical before and after. Where it is not, the lane stops and reports the difference by system.
3. **One vowel per note:** the breaches by kind and the `carried` words, before and after. If either changes, the lane stops and reports the tokens (an unseated token beside a joint folds into a neighbour, `underlay-words.ts:151-157`, `:166-169`).
4. **The words:** the page's sewn words before and after, every changed word listed.
5. Gates 4 and 5 at their baselines plus the tests this lane adds, both measured on the lane's own base first; type check 0 errors; build exit 0; `pnpm ratchets` exits 0, no ceiling raised.
6. **A desk line, not the lane's:** on Dann's Mac, the desk reads the Jurgenson scan and at least two scans from other publishers in `~/Downloads` on the lane's build, judges every long dash in the log against the print, lists every wrong join and every word still cut, and counts the Jurgenson words against the poem with no poem kept (so the join has not run). With `cloud-lane-103` merged, the Loupe on m. 17 reads «-бя я у-».

## What could not be established

- Whether clause (c) or any gap threshold separates a hyphen from a dash between words on any print. No measure exists. **NOT ESTABLISHED beats a complete invented answer.**
- Whether «ким|я» came from a dropped syllable, an unread one, or a misread; the capture is not in the tree.
- Whether the Lamm scan carries long dashes at all; if its log is empty, the lane says so and the proof moves to the desk's line.
