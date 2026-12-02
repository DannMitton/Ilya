# Fable review: brief-code-carried-word-place-counts-folds_r1_2026-12-01

Brief md5 `b5212668` (full: `b521266817e8528d9049a2b35d3080d3`). Every code line below was read in this run with `git show ab6d62a7:<path>`. Nothing was run: no test, no gate, no build.

## Verdict

**SEND WITH AMENDMENTS.** Three blocking, all in the brief's own text. The fault is real on the lines, the fix site is the right one, and the guard reasoning holds. As written, though, step 1 can pass with the fault on the page, and step 2's fix cannot reach step 1's test.

## Blocking amendments

### B1. Step 1's test never passes through the fix site (brief, "Step 1", third sentence; "Step 2", first sentence)

The brief sends the test "through `writeLyrics`, `markCarriedWords`, and `lyricsOf`", in the shape of `carried-words-ingest.test.ts:225-257`. Those tests hand the page's own `at` and `given: seated.words.length` straight to `markCarriedWords` (`carried-words-ingest.test.ts:238`, `:254`). They never call `applyUnderlay`. Step 2 puts the fix in `underlay-song.ts:122-129`, inside `applyUnderlay`. So a test built as step 1 says fails before the fix and fails after it. Code then has two ways out, both bad: move the fix somewhere the brief did not review, or weight `at` by hand inside the test, which makes done-when 2 pass with production unchanged.

Production has one path: `applyUnderlay` at `homr-reader.ts:410`, then `markCarriedWords` at `homr-reader.ts:427`. The test takes the same path.

**Amend step 1 to read:** `seatPage` result (with `ms` added, as `pageOf` does at `carried-words-ingest.test.ts:183`; `seatPage` returns `Omit<UnderlayPage, 'ms'>`, `underlay-page.ts:242`) into `applyUnderlay([xml], [page])`, then `markCarriedWords(applied.xmls[0] or its join, applied.carried)`, then `lyricsOf`. The helper `through` at `carried-words-ingest.test.ts:190-195` is the model. `song([], n)` has one part, so `pianoAlonePages` returns false for it (`join-pages.ts:421-425`). Whether `joinPages` accepts a single `song([], n)` page is NOT ESTABLISHED; skipping the join for one page is fine.

### B2. Step 1 does not pin the layout, and two of three natural layouts pass as built (brief, "Step 1", "plus a later token the reader leaves out")

Traced on `vowel-resolver.ts:349-353` with the fold at word index j:

- Left-out word directly after the folded pair (`at` = j+1): placed after the pair. **Correct as built.**
- Folded pair is the last seated word, left-out word after it: placed last by `:354`. **Correct as built.**
- At least one seated word between the pair and the left-out word (`at` >= j+2): one word early. **This is the only failing shape.**

"A later token" permits all three. A test of the first or second shape passes on `ab6d62a7`, the brief then says STOP and MERGE, and the fault ships. There is a third way to a false pass: if the clitic call does not take (the seam sees a different string), «в» is dropped by `assertVowelPerNote` (`underlay-page.ts:345`), no no-break space is written, and the carried word lands correctly with no fold exercised.

**Amend step 1 to require, before the placement assertion:**

1. `seated.stats.clitics.folded` is 1 (as `underlay-page.test.ts:225` pins).
2. The seated words' texts are exactly the folded pair with U+00A0 inside, then at least one more word (as `underlay-page.test.ts:224` pins «в мир»).
3. `seated.carried` holds one word whose `at` is 2 or more.

Then assert the full text, not membership: for seated «в мир», «дом», «ты» with «ах» left out between «дом» and «ты», expect `в мир дом ах ты`. By my trace the as-built result is `в мир ах дом ты`. The clitic seam to copy is `underlay-page.test.ts:219`. Whether `seatTokens` leaves out the token I intend in any given box layout is NOT ESTABLISHED; precondition 3 settles it at run time.

### B3. Step 2's wording omits folds on earlier pages (brief, "Step 2", "the no-break spaces standing in the page's words before it")

`underlay-song.ts:127` computes `given + c.at`, and `given` is the raw sum of earlier pages' `words.length` (`:128`). The brief weights by folds "in the page's words before it" and says to leave `given` raw. Read literally, a fold on page 1 still pulls a page 2 carried word one word early, and a one-page test stays green.

**Amend step 2 to read:** the weight is every no-break space in every word that stands before the carried word in the song, earlier pages included. Keep two running numbers: `given` raw for the guard, and a second, weighted offset for `at`. Pages skipped at `underlay-song.ts:126` add to neither. **Add to done-when:** a two-page test, fold on page 1, left-out word on page 2 with a seated word before it, in the shape of `carried-words-ingest.test.ts:197-204`.

## Answers to the six questions

**1. Citations at `ab6d62a7`.** All code citations hold: `underlay-clitics.ts:128` and `:60`; `underlay-words.ts:160`, `:162`; `underlay-song.ts:122-129`, `:127-128`; `carried-words.ts:66-68`, `:79`; `vowel-resolver.ts:338-342`, `:345-355`, `:352`; `underlay-page.ts:110-114`; `carried-words-ingest.test.ts:151-175`, `:169`, `:225-257`; `CONTRACT.md` §4 (line 155, the every-site rule) and §0.1 (line 38). The NBSP grep result holds (non-test hits: `underlay-clitics.ts:11` a comment, `:60`, `:128`). One `countLyricWords` definition, `carried-words.ts:66`. `+page.svelte` is 5,533 lines and `scripts/ratchets.json:8` says 5533; `types.ts` is 1,000 lines.

Mismatches, none blocking:

- The brief: "`Shane` has moved since the lane was cut and now carries the merge of `cloud-lane-94` as well." In this clone `66ada33d` is not an ancestor of `Shane` at `b7fa1b45`; their merge base is `0ab7d1fd`. Either the remote has moved past `b7fa1b45` or the sentence is wrong. NOT ESTABLISHED which.
- The sites list omits `underlay-words.ts:148` and `:183`, which push a held word's `at` (set at `:160`), and `ingest.ts:185`, which carries `at` from the field to the score unchanged.

**2. The trace holds.** `в мир` is one unit (`underlay-clitics.ts:128`), one word (`underlay-words.ts:171`, `:176`), so the left-out word after «дом» gets `at` 2 (`:162`) and `given` is 2 (`underlay-song.ts:128`). `countLyricWords` returns 2 (`carried-words.ts:67`), the guard at `:79` passes. At arrival `before` is 2 after the pair (`vowel-resolver.ts:352`), so `2 <= 2` at `:350` places the carried word before «дом».

The link the brief left open is closed: `writeLyrics` writes the space unescaped (`underlay-words.ts:199-200`, `:208`), the parser reads lyric text with `textOf` (`musicxml-parser.ts:885-886`), and `textOf` is `.trim()` alone (`:119-120`), which keeps an inner U+00A0. The test parser's text nodes are not collapsed either (`mini-dom.ts`, `addText`).

What the trace misses: B2's two shapes that are correct as built, and B3's earlier pages.

**3. Step 1 can be written,** and it exercises the reader's fold, since `seatPage` calls `seams.clitics` at `underlay-page.ts:337` and `foldClitics` at `:338`. The arrival fuses only a vowelless whole word on its own note (`vowelless-fold.ts:188-194`), and the reader writes none (`underlay-page.ts:345`), so no arrival fuse can stand in for the reader's. It holds only with B1 and B2.

**4. The fix site is right.** `applyUnderlay` is the one place the song-level number is made and the one production producer. Weighting `at` and leaving `given` raw keeps the guard working: `given` and `countLyricWords` both count a fused pair once. The half at `:169` stays right: an arrival-fused pair was two words in the written text, counted twice on both sides. The reader cannot be the fix site, because in `raw` a reader fold and an arrival fuse look the same.

**5. Done-when as written can pass with the fault intact,** by B1, B2, or B3. With the three amendments, item 2 can no longer pass with the fault on the production path.

**6. No step narrows the lane.** One loss stays outside this brief and is worth a line in it: a left-out unit that itself holds a fold (U+00A0 inside) fails `isCarriable` (`carried-words.ts:101`) and never reaches her Lyrics (`ingest.ts:183`).

## Non-blocking amendments

- **N1.** After the fix, four comments state the old meaning of `at`: `carried-words.ts:11-15`, `underlay-song.ts:67-68` and `:122`, `vowel-resolver.ts:338-342`. Ask Code to correct them and say so in done-when 4. `underlay-words.ts:42-43` stays true (page level, raw).
- **N2.** Add a case with two folds before the carried word, and one with an enclitic fold, since the brief claims "one word earlier again for every fold".
- **N3.** The STOP branch says "the lane is MERGE as it stands". That call is the desk's and Dann's; Code reports and stops.
- **N4.** Lane 93 is unmerged, so no kept reading holds a field with the old meaning. If any was kept from a build of `ab6d62a7`, it would be read one way and written another. NOT ESTABLISHED whether one exists.

## What I could not establish

- Anything by execution. The fault and the as-built text `в мир ах дом ты` are traces.
- Whether «Средь шумнаго бала случайно,» as read has a fold with a seated word and then a left-out word after it.
- Whether the arrival's undrawn syllables (`vowelless-fold.ts:350`) can remove a whole word and so move a later carried word the other way.
- Whether `Shane` on the remote holds lane 94.

## Terms

"Reader fold" and "arrival fuse" are my coinages from the as-built review. The rest are the brief's or the tree's.
