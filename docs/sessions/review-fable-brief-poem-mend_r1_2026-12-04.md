# Review 2: brief-code-poem-mends-a-cut-word_r1_2026-12-04 (Fable, pre-send)

Filed by the desk 2026-12-04 as returned by Fable (the same subagent as the long-dash review, resumed; 224,839 tokens for both reviews together, 19 tool uses, 5.9 minutes). The companion review is `review-fable-brief-long-dash_r1_2026-12-04.md`.

**Verdict: SEND WITH AMENDMENTS.** The gap is real: no proposal joins two tokens. Five amendments are blocking: where the mend sits, the dictionary guard, the confusion-pair path, the cross-check's index map, and the seats. Paths are under `apps/web/src/lib/text/` unless given in full.

## Answers in brief

1. **Cause:** right in substance; one step is probably wrong (finding 1).
2. **Mend test:** sound only with a dictionary guard (finding 3). It sits in `alignWords`, before `alignGap`, as a new bound (finding 2).
3. **Reseat:** no, not every syllable keeps its note (finding 6).
4. **Print's letters:** right for an exact match; the confusion-pair case does not work as written (finding 4).
5. **Order:** brief 1 lands first; brief 2's done-when 1 then has nothing to mend on that scan (finding 8).

## Findings

**1. NON-BLOCKING. "No proposal kind joins two LYRICS tokens" is correct; the `count` offer is probably not what happens.**
- `Proposal` has four kinds, each with one `lyricsToken` or none (`poem-join.ts:87-91`). `applyProposals` edits one token per repair (`:330-335`).
- For «те» against «тебя», the `count` offer needs the scan's word to fail the dictionary (`:260-262`). «те» is likely a known word, which gives `keep-composer` (`:265-267`). INFERRED: the dictionary was not queried.
- The cited lines are off throughout: tiers `:244-270`, `alignGap` `:164-192`, `alignWords` `:195-220`, `slotsFor` `:223-229`, hand rule `:255-259`, count offer `:262`, `Written` `:311-317`, `applyProposals` `:324-356`, `crossCheck` `:364-384`.

**2. BLOCKING. The mend runs inside `alignWords`, between `:205` and `:207`, and each mend is a new bound.**
- **Why before `alignGap`:** a gap with equal sides is paired by position (`:166`). Lyrics «те бя» against a poem gap «тебя я» pairs «бя» with «я», and tier 1 then repairs «бя» to «я» (`:260-264`). The pieces must leave `l`, and the poem word must leave `pg`, first.
- **Why before the repeat pass:** a piece equal to a poem word in the window is taken as a repeat (`:212-217`).
- Amendment: "The mend is found in `alignWords`, per gap, after `l` and `pg` are made (`:204-205`) and before `alignGap` (`:207`). Scan `l` left to right; a run of 2 to 4 pieces (4 is JUDGEMENT) that passes the test against the next unused poem token of `pg` is a mend. Each piece is entered in `aligned` with that poem token and `how: 'mend'`. A mend splits the gap: `alignGap` and the repeat pass run on the tokens between mends, so nothing crosses one. The tier loop skips `'mend'` as it skips `'pair'` (`:248`)."
- **Limit to state:** a piece the LCS already paired never reaches the gap (`:197`, `:204`). Amendment: "A piece `comparePoem` paired is not taken. The lane lists each such case on the Jurgenson scan."
- **Runs gain anchors.** A run beside a mended piece is `unanchored` today (`:283-286`); aligned, it can fill in the same pass. A run between two pieces of one mend gets `order` (`:287-290`), which is right. The lane reports any new fill.

**3. BLOCKING. The test needs a dictionary guard, or it joins two real words the print set apart.** «так же» against «также», «что бы» against «чтобы», and «за то» against «зато» all pass "concatenation equals the poem word".
- Amendment, added to item 1: "At least one piece fails the dictionary (`isWord` of its fold). Where every piece is a word, nothing is applied: an `offer` with the new `why`. This is tier 1's own condition (`:260`)."
- **Equality must be `same`, not `===`.** The pairs match through `alts` for the old genitive endings (`poem-compare.ts:101`). Amendment: "The joined pieces are tokenized as one word and compared as `comparePoem` compares (`folded` or `alts`), so «шум наго» mends against «шумного»."
- **"One confusion pair" is looser than it reads.** `confusionPairApart` passes when every differing letter is a pair, however many differ (`poem-join.ts:147-151`). Say so in the brief.
- **Inner punctuation.** Amendment: "No piece but the last ends in punctuation other than a hyphen, and no piece but the first opens with any."

**4. BLOCKING. Item 2's last sentence is wrong on the mechanics.**
- `crossCheck` applies nothing; it counts second-pass repairs as faults (`:382-383`).
- A token the join wrote is `'poem'` on the second pass and is skipped (`:249`, `:373`, `:382`). On the page it is `'poem'` too (`poem-join.svelte.ts:130`, `poem-join-wire.ts:189`), and the same text does not run again (`poem-join.svelte.ts:120-121`).
- So a mend that is a confusion pair from the poem keeps its garble for good.
- Amendment, replacing that sentence: "Where the joined fold equals the poem's, the mend writes the print's letters. Where it is a confusion pair apart and tier 1's conditions hold on the joined word (it fails the dictionary, the poem's passes, the slots are equal), one proposal joins and writes the poem's letters, as a repair does. Otherwise an offer."

**5. BLOCKING. `crossCheck` and the page's counts assume one token for one.**
- **The index map.** `before[i] = i - inserted` (`poem-join.ts:375-380`), with the comment "a repair replaces one token with one" (`:368`). A mend removes tokens, so every later token's `by` is read from the wrong token. Amendment: "`before` adds (pieces − 1) for each mend before the token. One test: a hand word after a mend is not counted as a fault."
- **The fault count.** Amendment: "A second pass that finds a mend is a fault, counted with the repairs (`:383`)."
- **The receipt.** It reads "{n} syllables filled from your poem" (`i18n.ts:734-735`), with n from `syllables` (`poem-join.svelte.ts:148`; `IntakeViews.svelte:90`). The same number is `#checkSeated`'s `expected` (`:161`). A mend's letters are the print's, so counting it makes the string untrue; not counting it lets the seat check pass with a mended syllable unseated. A join of mends alone would read "0 syllables". Amendment: "The seat check's count includes mended slots; the receipt's does not. What the receipt says for a join of mends alone is Dann's copy ruling, asked before the lane is cut." The brief's "no new string" cannot hold otherwise.
- **The note.** `was` is carried for `'repair'` only (`:153`), and the caret note reads `was !== ''` (`IntakeViews.svelte:92`). The lane says what a mended word's note shows.
- **Overlapping edits.** `applyProposals` assumes edits do not overlap (`:343-354`). A fill whose `afterWord` is a piece inside a mend would. Finding 2's `order` offer prevents it; add one test.

**6. BLOCKING for done-when 2. The reseat does not promise that every syllable keeps its note.**
- The page calls `reseatByDiff` with a word diff (`routes/+page.svelte:2066`). The diff holds matched, removed, and added words only (`text-diff.ts:39-46`). So «те» and «бя» are removed and «тебя» is added: rule 2, then rule 3 (`score/reseat.ts:131-142`).
- Each new slot goes to the note after the anchor (`:276-277`) and is left unseated where that note is taken (`:310-313`). The join's own header records this (`poem-join.svelte.ts:26-29`).
- **So a syllable keeps its note only where** the first piece's note directly follows the previous word's last seat, and the pieces' notes are consecutive. A tie or a melisma before or inside the word leaves a slot unseated, or seats it on an open continuation note.
- `#checkSeated` counts and does not compare notes (`:188-197`), and its failure reverts the whole join (`:195`).
- Amendment to item 4: "Fable's reading: the reseat keeps the notes only for pieces on consecutive notes directly after the previous word. The lane's tests include a mended word with a `melisma` pairing between its pieces, and one with a tied note before it. The check compares event ids before and after, not counts. If either test fails, the lane stops and reports. It does not change `reseat.ts`, whose three rules are Dann's (`score/reseat.ts:4-11`), and proposes the merge rule for the desk to put to him."

**7. NON-BLOCKING. The sites line.** `fillBar` shifts marks by the tokens a fill inserts (`poem-join.svelte.ts:266`); that holds after a mend. `tokenMapReport` already allows several transcribed words to one token, not the reverse (`poem-join-wire.ts:66-69`); a mended token is one word, so it holds. `JoinResult.aligned` is read only inside `poem-join.ts` (`:245`, `:274-275`).

**8. BLOCKING for done-when 1. The two briefs overlap on their evidence, and the order matters.**
- **No file overlap:** brief 1 is `omr/`; brief 2 is `text/` and perhaps `score/`.
- **Order: brief 1 first.** It fixes the reader, keeps the seats, and gives the syllabic roles the Loupe reads.
- **After brief 1, «суеты», «тебя», «покрывала», and «черты» reach LYRICS whole,** if its join test passes them. Brief 2's done-when 1 then has nothing to mend on that scan.
- Amendment to brief 2: "Cut from a base that holds brief 1. Done-when 1 is proved on the LYRICS string quoted in this brief, as a test fixture, and in the app on whatever cut words brief 1 leaves on the scan, each listed."
- Amendment to brief 1's done-when 2: "Count the scan's words with no poem kept, so the join has not run."
- The PDF and the poem have the access problem of review 1, finding 6.

## What I could not establish (review 2)

- Whether «те», «вала», or «ты» are in the dictionary. Findings 1 and 3 turn on it.
- Whether a scan's seats pass `ownedByPoem` (`score/reseat.ts:162-163`, `:194-197`). If they do not, the pieces keep their notes and the joined word is unseated. The repair tier is in use, which suggests they do.
- What `eventIds` holds (tied notes or not), and how `diffWordGrid` matches words. Finding 6 rests on `text-diff.ts:39-46` and `reseat.ts`, not on a run.
- Whether the Loupe shows «бя» as a word's end after a mend.
- What the caret note's string says.
- Whether any piece on the Jurgenson scan is LCS-paired before the gap.