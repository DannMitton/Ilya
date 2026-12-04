# Delta review: lane 105's tie-break, before merge (Fable, r1, 2026-12-04)

Filed by the desk 2026-12-04 as returned by Fable (subagent). Subject: lane 105's commit `6c5afaa7` (branch `claude/project-thread-ghasm5`), its report `report-cloud-lane-105-long-dash-joins-the-word_r1_2026-12-04.md`, and the desk's proposal to break a tie toward fewer pieces for the long-dash call. **DESK RULING 2026-12-04 19:1x: adopted as amended below; sent to lane 105 through the coordinator.**

**Verdict: SEND WITH AMENDMENTS.** The fewer-pieces tie-break is sound for the long-dash call. It needs one precise wording and one log field.

## Findings

1. **What the amendment does.** INFERENCE from `underlay-fallback.ts:48-51`. A joined word's known letters are never fewer than its pieces' sum, so with fewer pieces on a tie, a run joins whenever its concatenation is a word `isWord` accepts. Today's tie-break was the only thing keeping two real words apart.
2. **The code does not tell a syllable dash from a word dash by geometry.** SOURCED `underlay-tokens.ts:54`: any wide hyphen-only box is a long dash. `gapBefore`, `gapAfter`, and `mid` are written (`underlay-dash-join.ts:121-123`) and read by nothing. A poetic dash between two lower-case words with no punctuation before it passes (a) to (c) and then joins if the concatenation is a word.
3. **The cost is wider than the four listed pairs.** INFERENCE: the «не» + word class («немой», «немного», «недалеко», «некогда»); «народ», «зачем», «отчего», «поэтому», «явор». One-letter pieces already join today («итак», «вдруг», «вместе») because a piece under `MIN_LETTERS = 2` counts for nothing (`underlay-language.ts:48`), so the hazard is not new in kind. Each needs a between-word dash with no comma before and no capital after. JUDGEMENT: rare, and covered by Dann's 18:15 ruling (a wrong join is an anomaly the singer cures with a space in LYRICS). No case found where fewer pieces is worse inside one word.
4. **Three segments: «тихая» wins.** SOURCED arithmetic over `:44-53`: «ти|ха|я» 4, «тиха|я» 4, «ти|хая» 5 in two pieces, «тихая» 5 in one. Both dashes join; the dynamic programme stays optimal.
5. **Gap guard: for later.** JUDGEMENT. Lamm's syllable-dash gaps run 15 to 50 px with no between-word sample. Keep the log and mark joins made only by the tie-break.
6. **«надеж» is known by ё-restoration.** SOURCED `engine.ts:736-755`; «надёж» is a dictionary key; `isWord` reaches it via `isKnownWord` (`pipeline.ts:229`). INFERENCE: ties are commoner than the report's key check implies, which favours the amendment.

## Amendment text for the lane

1. `sewByDictionary` gains a fourth parameter, `tie: 'more' | 'fewer' = 'more'`. With `'fewer'`, on equal known letters the sewing with fewer pieces wins. The default and `fallbackRow`'s calls do not change. Rewrite the doc comment to state both.
2. `dashJoins` calls it with `'fewer'`. In the header of `underlay-dash-join.ts`, state the consequence plainly: a run joins wherever its joined segments are a word the dictionary holds, including where every segment is itself a word («по» + «том»). Say that the print's long dash is the witness, and that the singer's cure is a space in LYRICS (Dann, 2026-12-04 18:15). Tag it DESK RULING.
3. `DashEntry` gains `tie: boolean`: true where the dash joins and the segments on both sides of it are each known words of two letters or more. `dashLines` prints `join (tie)` for those. The gaps and `mid` stay in the log; nothing reads them yet.
4. Tests on `seatPage`: «пес|ня» → «песня», with `tie` true; «Ти|ха|я» → «тихая», both dashes joined; «не|подвижный» → «неподвижный»; «надеж|да» → «надежда»; one cost pinned on purpose: «по|том» → «потом», with `tie` true, and a comment naming the ruling; and one on `sewByDictionary` alone, showing that the default still returns «пес», «ня».
5. Stamp: `underlay@7` has not shipped, so keep it and amend its sentence.
6. Rerun the Lamm scan. Report every changed word, and whether the seats and the vowel-per-note results are still identical.
