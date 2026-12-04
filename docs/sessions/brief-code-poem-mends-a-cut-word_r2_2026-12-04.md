# Brief: the poem mends a word the scan cut in two (r2, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane. **r2 applies every amendment of Fable's pre-send review** (`review-fable-brief-poem-mend_r1_2026-12-04.md`, md5 `9532b452`: SEND WITH AMENDMENTS, six blocking, two non-blocking). The review did not ask for a delta review; DESK DEFAULT: none is run. r1 is superseded.

**Cut from a base that holds `brief-code-long-dash-joins-the-word_r2_2026-12-04.md`** (review, finding 8). That lane removes the commonest cause on one house style; this one is the repair that holds on any print. **One string waits on Dann's ruling before this lane is cut** (change item 7).

Tree: `Shane` at `8b3ce10c`. Every line cited below was read by the desk or by Fable from that tree this session. Paths under `apps/web/src/lib/text/` unless given in full.

## What this is for

A singer who reads a scan sees its words in LYRICS, in TEXT, and under the notes. Where Ilya cuts one word in two, she sees two pieces that are not Russian words. Where she has the poem in POEM (Ilya fills it from its library, or she pastes it), Ilya already compares the two and repairs a garbled word; it does not mend a cut one.

**Dann, 2026-12-04 18:02, transcribed as written from the live thread** (filed in `../memory/INBOX.md`, last line): *"Ther should not be a space inside "те бя,: it should be "тебя," obviously. This is part of the pronblem of accepting flawed oCR data for lyrics. WE do have a contongency, and if the user has supplied a Poem for this piece then we should be asking Ilya to compaire its OCR lyric data to the Poem and repair obvious errors like this. Can we make that workl?"*

## What the desk looked at and measured, 2026-12-04

On Dann's Jurgenson scan of «Средь шумнаго бала случайно» (`~/Downloads/`, not in the tree), read in the running app: LYRICS reads, in part, «вътревогѣмірской су еты, те бя я удѣлъ, но тан на тво покры вала чер ты». INPUT shows "Ilya found this poem for your song: “Средь шумного бала, случайно”". **The desk pressed "Keep this poem", waited 8 seconds, and LYRICS was byte for byte the same.**

## Why the join leaves it, read

`poem-join.ts`. `Proposal` has four kinds, each with one `lyricsToken` or none (`:87-91`), and `applyProposals` edits one token per repair (`:330-335`). A cut word is two LYRICS tokens against one poem token: `alignWords` (`:195-220`) and `alignGap` (`:164-192`) pair at most one piece, and the other is left over. For «те» against «тебя», tier 1 needs the scan's word to fail the dictionary (`:260-262`); «те» is likely a word, which gives `keep-composer` (`:265-267`) (Fable, INFERRED: the dictionary was not queried). **Either way, no proposal kind joins two LYRICS tokens.**

## The change

1. **Where the mend is found: in `alignWords`, per gap, after `l` and `pg` are made (`:204-205`) and before `alignGap` (`:207`).** Before `alignGap`, because a gap with equal sides pairs by position (`:166`): «те бя» against «тебя я» would pair «бя» with «я» and tier 1 would repair it to «я». Before the repeat pass, because a piece equal to a poem word in the window is taken as a repeat (`:212-217`). Scan `l` left to right; a run of 2 to 4 pieces (4 is JUDGEMENT) that passes the test against the next unused poem token of `pg` is a mend. Each piece is entered in `aligned` with that poem token and `how: 'mend'`. **A mend splits the gap:** `alignGap` and the repeat pass run on the tokens between mends, so nothing crosses one. The tier loop skips `'mend'` as it skips `'pair'` (`:248`). A piece `comparePoem` already paired is not taken (`:197`, `:204`); the lane lists each such case.
2. **The test.** All of these hold: (a) the pieces are consecutive LYRICS tokens, tokenized as one word with the spaces removed, and compared as `comparePoem` compares, `folded` or `alts` (`poem-compare.ts:101`), so «шум наго» mends against «шумного»; (b) **at least one piece fails the dictionary** (`isWord` of its fold), which is tier 1's own condition (`:260`); where every piece is a word («так же», «что бы», «за то»), nothing is applied, an `offer` with a new `why`; (c) no piece but the last ends in punctuation other than a hyphen, and no piece but the first opens with any; (d) no line break between the pieces unless the poem word itself is broken there; (e) every piece came from the print (`by` is `'print'`); a hand piece gets at most an offer, as the hand rule says (`:255-259`).
3. **The letters.** Where the joined fold equals the poem's (or matches through `alts`), the mend writes **the print's letters**, spaces removed, punctuation kept: «те бя,» becomes «тебя,», and «гля дѣ» never becomes the poem's modern «гляде». DESK DEFAULT, on the page-is-never-wrong rule (`CONTRACT.md` §6). **Where it is a confusion pair apart** and tier 1's conditions hold on the joined word (it fails the dictionary, the poem's passes, the slots are equal), one proposal joins and writes the poem's letters, as a repair does. Otherwise an offer. Note in the comment: `confusionPairApart` passes when every differing letter is a pair, however many differ (`:147-151`).
4. **The slots.** The joined word's slot count (`slotsFor`, `:223-229`) equals the sum of the pieces', and the word passes the one-vowel check (`CONTRACT.md` §0.1). Else nothing is applied: an `offer`, or `dropped`, as the repair tier does.
5. **The notes.** Fable read the reseat: the page diffs words (`routes/+page.svelte:2066`, `text-diff.ts:39-46`), so «те» and «бя» are removed and «тебя» added, and each new slot goes to the note after the anchor (`score/reseat.ts:131-142`, `:276-277`), left unseated where that note is taken (`:310-313`). **So a syllable keeps its note only where the pieces sit on consecutive notes directly after the previous word.** The lane's tests include a mended word with a `melisma` pairing between its pieces, and one with a tied note before it; the check compares event ids before and after, not counts. **If either fails, the lane stops and reports. It does not change `reseat.ts`, whose three rules are Dann's (`score/reseat.ts:4-11`)**, and proposes the merge rule for the desk to put to him.
6. **The cross-check and the page's counts.** `crossCheck`'s index map assumes one token for one (`:368`, `:375-380`): `before` adds (pieces − 1) for each mend before the token, with one test that a hand word after a mend is not counted as a fault. A second pass that finds a mend is a fault, counted with the repairs (`:383`). `#checkSeated`'s expected count includes mended slots (`poem-join.svelte.ts:161`), and its comparison is by event ids (item 5). `was` carries the pieces as they stood, spaces included, and the lane says what the caret note shows for a mended word (`poem-join.svelte.ts:153`, `IntakeViews.svelte:92`). `applyProposals` assumes edits do not overlap (`:343-354`): one test that a fill whose `afterWord` is a piece inside a mend gets the `order` offer and no edit.
7. **The receipt, and it waits on Dann.** The receipt reads "{n} syllables filled from your poem" (`i18n.ts:734-735`), with n from `syllables` (`poem-join.svelte.ts:148`). A mend writes the print's letters, so counting it there is not true, and a join of mends alone would read "0 syllables". **The receipt's count does not include mended slots. What the receipt says for mended words is Dann's copy ruling, put to him before the lane is cut**, with the desk's English and French drafts; the ratified line goes into this brief as r3, and the lane adds that key and its pin, nothing else.
8. **Marks.** A mended word takes the repaired word's dotted underline: `Written` (`:311-317`) gains `'mend'` or reuses `'repair'`, the lane's call, said in the report. The console line (`poem-join.svelte.ts:145`) counts mends.

**Every other site that computes the same thing** (`CONTRACT.md` §4): `fillBar` shifts marks by the tokens a fill inserts (`poem-join.svelte.ts:266`), which holds after a mend; `tokenMapReport` already allows several transcribed words to one token, not the reverse (`poem-join-wire.ts:66-69`), and a mended token is one word; `JoinResult.aligned` is read only inside `poem-join.ts` (`:245`, `:274-275`). A run beside a mended piece gains an anchor and may now fill (`:283-286`); the lane reports any new fill.

## Scope

The join only. Not the scan reader, not the Loupe, not POEM, which is never written (`poem-join.ts:9`, Dann 2026-11-04 10:12 item 3), and not a score opened from MusicXML or MNX: the join runs only for a song read from a scan (`poem-join.svelte.ts:10-13`).

## Done when

1. **Tests in `poem-join.test.ts`**, on the LYRICS string quoted above as a fixture against the poem's opening stanza: «те бя» mends to «тебя»; «су еты», «покры вала», «чер ты» mend; three pieces mend; «так же» against «также» is an offer; a hand piece is not mended; a mend whose slots differ is not applied; «гля дѣ» keeps «дѣ»; the cross-check counts no fault after a mend; the index-map, overlap, melisma, and tie cases of items 5 and 6.
2. **In the running app, a desk line, not the lane's** (the scan is not in the tree): on the Jurgenson scan with the poem kept, every cut word the long-dash lane leaves is listed with what the mend did to it, each mended word underlined, Revert taking them back, and every mended syllable on the note its piece held, compared by event id.
3. **The console's join line**, from the tests' harness or the app, with its mend count and `0 fault(s) on the second pass`.
4. Gates 4 and 5 at their baselines plus the tests this lane adds, both measured on the lane's own base first; type check 0 errors; build exit 0; `pnpm ratchets` exits 0 with no ceiling raised (`+page.svelte` is at its ceiling, `poem-join.svelte.ts:5-6`: this lane adds no line to it).

## What could not be established

- Whether «те», «вала», or «ты» are in the dictionary; the tier and the guard turn on it. The lane queries them and reports. **NOT ESTABLISHED beats a complete invented answer.**
- Whether a scan's seats pass `ownedByPoem` (`score/reseat.ts:162-163`, `:194-197`); if not, the pieces keep their notes and the joined word is unseated.
- What `eventIds` holds (tied notes or not), and how `diffWordGrid` matches words; item 5 rests on reading, not a run.
- The console's join line on this song before the change: the page logs over 600 lines on load and the desk's read missed it.
