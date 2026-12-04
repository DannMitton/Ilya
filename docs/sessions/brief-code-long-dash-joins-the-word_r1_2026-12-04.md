# Brief: a long dash between two syllables joins the word (r1, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane. **Not yet reviewed by Fable; it does not go to a lane before that review's amendments are applied** (`../memory/CONTRACT.md` §1 item 19).

Tree: `Shane` at `8b3ce10c`, working tree clean. Every line cited below was read by the desk from that tree this session.

## What this is for

A singer who reads a scan in Ilya sees the words of her song in LYRICS, in TEXT, and under the notes in MELODY and the Loupe. Each of those shows a word as the print divides it into syllables, with a hyphen where a word goes on. **When Ilya cuts one word into two, she sees two words that are not Russian**, «те» and «бя» for «тебя», and in the Loupe a bar that opens on «бя» with nothing to say it is the end of a word.

**Dann, 2026-12-04 18:00, in the project thread, on the desk's sentence "Ilya's scan reader reads «тебя» as two separate words, «те» and «бя», so it never tells the Loupe that «бя» is the end of a word":** *"lol yes: this is the problem we are solving"*. Provenance: transcribed by the desk from the live thread minutes after he wrote it; not yet filed elsewhere (`CONTRACT.md` §0.5 states the same remedy).

The Loupe half is built and waiting on his merge: `cloud-lane-103` draws a hyphen before a bar's first syllable when that syllable is `middle` or `end` (`apps/web/src/lib/score/loupe-lead-hyphen.ts`, on the branch). **On the scan it draws nothing, because Ilya hands it «бя» as a word of its own.** This lane fixes the word, not the Loupe.

## What the desk looked at and measured, 2026-12-04

- **Looked:** `cloud-lane-103` served from a scratch copy on localhost:5174, your Jurgenson scan (`~/Downloads/Tchaikovsky_Op38-3_Sred-shumnogo-bala_Jurgenson-1878.pdf`) read at a fresh origin, MELODY, the Loupe on m. 17. The print in the aperture reads «те - бя я у - ви - дѣ»; the bar below reads «бя я у-», nothing before «бя». The same bar from the MusicXML fixture (`apps/web/src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml`, m. 17 `end` «бя») reads «-бя я у-».
- **Measured, the page:** Ilya draws no hyphen between «те» (m. 16) and «бя» (m. 17); the page's hyphens near the bar are on events `m14-1-4` and `m16-1-4` only.
- **Measured, LYRICS:** the scan's sung words read, in part, «вътревогѣмірской су еты, те бя я удѣлъ, но тан на тво покры вала чер ты; лишь о пе чаль но гля дѣ».
- **Measured, the console** (`[omr] underlay: page read`, `underlay-reader.ts:173`): 10, 23, and 18 long-dash tokens on the three pages, 51 in all, against 5, 4, and 8 ordinary hyphens. 138 syllables written on 3 of 3 pages, 2 units left unseated.

## The cause, read

`apps/web/src/lib/omr/underlay-tokens.ts:53-66`, `splitTokens`: a token with no letter, of kind `joint`, whose box is wider than half the row's ink height, is kept with `longDash: true` and its text set to `''`. `''` is a `mark` (`underlay-seat.ts`, `SeatKind`), and `sewWordsAndLeftOut` skips a mark (`underlay-words.ts:131`, `if (seat.kind === 'mark') continue;`), so `glue` is never set and the next syllable opens a new word (`underlay-words.ts:174-178`). `rowWordSpans` (`underlay-tokens.ts:134`) sews with the same `sewWords`, so the split reaches every reader of the row's words.

The comment at `:53-63` records why: a desk ruling of 2026-11-09 on one measure, `report-desk-row181-c-drop_r1_2026-11-05.md`. **That measure does not support the split as a rule, and its own report says so:**

1. Seats right (b) were 376 sewing and 385 splitting, of 590, one capture per arm; the gain was +12 on one system and -3 on another, and "whether these two systems are the joint or reader variance is NOT ESTABLISHED" (`:19`).
2. The word-exact credit (c) fell when sewing because the scorer's truth "carries only `start` and `single`": every word is one syllable, so a correctly sewn «яс|на|я?» scores 0 (`:8`). **The drop measured "more syllables sewn into longer words", not "more words wrong"** (same line).
3. One sewing on that print looked wrong: «яр|ким|я|ни|ем,|е», two words sewn across a comma (`:21`).

The comment's own sentence names the fact this brief rests on: "On this print the long dash is the printed hyphen between syllables, not an extender" (`underlay-tokens.ts:59-60`).

## The change

**A long dash joins the syllables either side of it, as an ordinary hyphen does, except where the syllable before it ends in punctuation.** The exception is the one wrong sewing the 2026-11-05 measure found (`ем,` then `е`). DESK DEFAULT on the exception; Fable may propose a better discriminator, and the dictionary (`seams.isWord`, `underlay-language.ts:46-49`) is NOT the rule, because this print is in the pre-reform spelling (`дѣлъ`, `мірской`) and `wordKnown` normalizes only ё.

1. **Seating does not change.** The lane decides where the change lands so that the seats `seatTokens` writes are the same before and after on the three test prints below. Where it cannot keep them the same, it stops and reports the difference by system before going on. The desk's reading, INFERRED and not measured: `cutUnits` and clitic folding read `rowWordSpans`, so a change in `splitTokens` may move seats, and a change at the sewing of the page's seats (`underlay-page.ts:428`) may not.
2. **The `longDash` flag and its counts stay.** `?extender=a|b` (`underlay-extender.ts`) and the console line read the box and the flag, not the text (`underlay-tokens.ts:63-64`); `underlay-page.ts:402` turns a long dash into `_` in a system that took the extender marks, and that path is unchanged.
3. **The comment at `underlay-tokens.ts:53-63` is rewritten** to say what the code now does and why, citing this brief and the 2026-11-05 report's lines 8 and 19.
4. **Tests.** The pinned behaviour at `underlay-tokens.test.ts:62-69` changes with the rule; update it, keep the em-dash case at `:69` as it is, and add: a long dash between «те» and «бя» sews one word «тебя» with `begin` and `end`; a long dash after «ем,» does not sew. The other test files that name the long dash are `carried-words-ingest.test.ts`, `carried-words.test.ts`, `underlay-extender.test.ts`, `underlay-integration.test.ts`, `underlay-page.test.ts`, and `underlay-song.test.ts`: read each and say in the report which assertions moved and why.

**Every other site that computes a word from the row's tokens** (`CONTRACT.md` §4, the computation line): `sewWordsAndLeftOut` (`underlay-words.ts:114`), `rowWordSpans` (`underlay-tokens.ts:134`), and the dictionary-sewing fallback `fallbackRow` (`underlay-fallback.ts`, called at `underlay-page.ts:310`). The lane reads all three and says in the report whether each now agrees on a long dash, and what depended on them agreeing.

## Scope

Only the scan reader's words. Not the Loupe, not the page's drawing, not TEXT's directional arrows (`CONTRACT.md` §0.1, scope ruling of 2026-10-29 01:23), and no string in either language. Coin no string and no French. The one-vowel-per-note check runs on the sewn words and must still pass (`vowels-per-note.ts`); report its counts before and after.

## Done when

1. **On the Jurgenson scan, in the running app:** LYRICS reads «суеты», «тебя», «покрывала», and «черты» as the print joins them, and every other word the print joins with a long dash, and the page draws a hyphen between «те» and «бя». The report quotes the LYRICS text before and after in full.
2. **Words against the poem, counted:** the number of the scan's sung words that equal a word of the poem Ilya found for the song (Wikisource, shown in INPUT), before and after, with every word that changed listed. A word sewn wrongly is listed and named as Ilya's misread.
3. **Seats, counted:** on the Jurgenson scan, the console's `syllables written` and `units left unseated` the same before and after (138 and 2 at base, measured by the desk 2026-12-04). On two further scans from the stage 1 harness (`../memory/ENVIRONMENT.md`, the N.135 harness rows) the same: seated and unseated per page, before and after, both taken by the lane on its own base.
4. **With `cloud-lane-103` merged into the lane's base, or after Dann merges it:** the Loupe on m. 17 of the scan reads «-бя я у-». A desk look, not the lane's, if 103 is not yet on `Shane` when the lane is cut.
5. Gates 4 and 5 at their baselines plus the tests this lane adds, both baselines measured on the lane's own base first; type check 0 errors; build exit 0; `pnpm ratchets` exits 0, no ceiling raised.

## What could not be established

- Whether a long dash on other prints in Dann's library is ever a dash between two words with no punctuation before it. The desk read one print this session. **NOT ESTABLISHED beats a complete invented answer.**
- Whether the seats move. INFERRED above; the lane measures it.
- Whether `fallbackRow` reads `splitTokens` output or its own; not read by the desk.
