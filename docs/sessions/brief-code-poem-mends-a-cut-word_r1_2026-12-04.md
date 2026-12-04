# Brief: the poem mends a word the scan cut in two (r1, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane. **Not yet reviewed by Fable; it does not go to a lane before that review's amendments are applied** (`../memory/CONTRACT.md` §1 item 19). A companion of `brief-code-long-dash-joins-the-word_r1_2026-12-04.md`, which removes the commonest cause on one print; this lane is the repair that holds on any print.

Tree: `Shane` at `8b3ce10c`. Every line cited below was read by the desk from that tree this session.

## What this is for

A singer who reads a scan sees its words in LYRICS, in TEXT, and under the notes. Where Ilya cuts one word in two, she sees two pieces that are not Russian words. Where she has the poem in POEM (Ilya fills it from its library, or she pastes it), Ilya already compares the two and repairs a garbled word; it does not yet mend a cut one.

**Dann, 2026-12-04 18:02, transcribed as written from the live thread** (filed in `../memory/INBOX.md`, last line): *"Ther should not be a space inside "те бя,: it should be "тебя," obviously. This is part of the pronblem of accepting flawed oCR data for lyrics. WE do have a contongency, and if the user has supplied a Poem for this piece then we should be asking Ilya to compaire its OCR lyric data to the Poem and repair obvious errors like this. Can we make that workl?"*

## What the desk looked at and measured, 2026-12-04

On Dann's Jurgenson scan of «Средь шумнаго бала случайно» (`~/Downloads/Tchaikovsky_Op38-3_Sred-shumnogo-bala_Jurgenson-1878.pdf`), read in the running app at a fresh origin: LYRICS reads, in part, «вътревогѣмірской су еты, те бя я удѣлъ, но тан на тво покры вала чер ты». INPUT shows "Ilya found this poem for your song: “Средь шумного бала, случайно”". **The desk pressed "Keep this poem", waited 8 seconds, and LYRICS was byte for byte the same.**

## Why the join leaves it, read

`apps/web/src/lib/text/poem-join.ts`. The tiers (`:243-267`) run once for each LYRICS token that `alignWords` (`:195-222`) gives ONE poem token. A cut word is two LYRICS tokens against one poem token: `alignGap` (`:160-192`) pairs at most one of them, at an edit distance within `NEAR` (`:106`), and the other is left over. For the paired piece, «те» against «тебя», a dictionary-known poem word with a different slot count is an `offer` with `why: 'count'` (`:261`), never a `repair`. **No proposal kind joins two LYRICS tokens.** `applyProposals` (`:325-357`) edits one token at a time.

## The change

**A new tier, MEND, applied and marked like a repair: two or more consecutive LYRICS tokens, standing between the same two anchors, whose letters run together fold to one poem word, are joined into one word.**

1. **The test.** `fold` of the pieces' letters concatenated (`coreOf` each, no space) equals the poem word's `fold`, or is one confusion pair from it (`confusionPairApart`, the table the repair tier already uses). The pieces are consecutive in LYRICS, with no line break between them unless the poem word itself ends a line there, and every piece came from the print (`by` is `'print'`); a piece the singer typed or placed by hand gets at most an offer, as the hand rule says (`:250-253`).
2. **The letters are the print's, not the poem's.** A mend removes the space between the pieces and keeps the scan's own letters and punctuation: «те бя,» becomes «тебя,», and «гля дѣ…» never becomes the poem's modern «гляде…». **DESK DEFAULT**, on the page-is-never-wrong rule (`CONTRACT.md` §6): the print set «дѣ», the poem's edition did not. Where the joined letters differ from the poem's by a confusion pair, the mend joins and the existing repair tier then runs on the joined word in the cross-check as it would on any word.
3. **The slots.** The joined word's slot count (`slotsFor`, `:228-234`) equals the sum of the pieces' slot counts, and the word passes the one-vowel check (`CONTRACT.md` §0.1). Else nothing is applied: an `offer` with a new `why`, or `dropped`, as the repair tier does.
4. **The notes do not move.** The joined word sings on the notes its pieces sat on. The page applies the join through `setLyrics` and the reseat by diff (`apps/web/src/lib/score/reseat.ts`, read by the lane; `poem-join.svelte.ts:15-17`); the lane reads what the reseat does with two words replaced by one and proves with a test that every syllable keeps its note. Where it does not, the lane stops and reports before changing `reseat.ts`.
5. **The mark and the receipt.** A mended word takes the repaired word's dotted underline (`Written`, `:311-318`, gains `'mend'` or reuses `'repair'`, the lane's call, said in the report), and the console line (`poem-join.svelte.ts:145`) counts mends. **No new string and no French**: the receipt a singer reads is unchanged unless the lane finds it counts repairs in words, in which case it stops and reports the string.
6. **The self-check holds.** `crossCheck` (`:366-383`) runs on the mended text; a second pass that would mend again is a fault, counted with the repairs.

**Every other site that computes the same thing** (`CONTRACT.md` §4): the join's other consumer is the Loupe's "Fill from the poem" (the door of `OPEN.md`, "JOINING POEM TO LYRICS ON A SCAN", Dann 2026-11-04 14:00) and `poem-join-wire.ts`. The lane reads both and says whether either assumes one LYRICS token per aligned poem token.

## Scope

The join only. Not the scan reader (its companion brief), not the Loupe, not POEM, which is never written (`poem-join.ts:9`, Dann 2026-11-04 10:12 item 3). Not a score opened from a MusicXML or MNX file: the join runs only for a song read from a scan (`poem-join.svelte.ts:10-13`), and that stays.

## Done when

1. **On the Jurgenson scan, in the running app, with the poem kept:** LYRICS reads «суеты», «тебя», «покрывала», and «черты», each with the print's letters, each underlined as repaired, and Revert takes them back. The report quotes LYRICS before and after in full and lists every mend.
2. **Seats, counted:** every syllable of a mended word sits on the note its piece sat on before. The report gives the pairings of each mended word before and after.
3. **The console's join line** before and after, with its mend count and `0 fault(s) on the second pass`.
4. **Tests** in `poem-join.test.ts`: «те бя» against «тебя» mends; three pieces mend; a hand piece is not mended; a mend whose slots differ is not applied; pre-reform letters are kept («гля дѣ» against «гляде»); the cross-check counts no fault after a mend.
5. Gates 4 and 5 at their baselines plus the tests this lane adds, both measured on the lane's own base first; type check 0 errors; build exit 0; `pnpm ratchets` exits 0 with no ceiling raised (`+page.svelte` is at its ceiling, `poem-join.svelte.ts:5-6`: this lane adds no line to it).

## What could not be established

- The console's join line on this song before the change: the page logs over 600 lines on load and the desk's read of the buffer missed it. LYRICS unchanged after "Keep this poem" is the measurement taken. **NOT ESTABLISHED beats a complete invented answer.**
- Whether «о пе чаль но» and «гля дѣ эз толосътзкъ» align at all: the poem reads «Лишь очи печально глядели», and the scan's text there is garbled beyond a cut. The lane reports what the mend does there and what it leaves.
- What `reseat.ts` does with two words replaced by one: not read by the desk.
