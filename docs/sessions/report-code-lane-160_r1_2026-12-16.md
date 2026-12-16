# Lane 160: restore ё in common words (r1, 2026-12-16)

Base: Shane 9db640c7 (N.318). Head: cloud-lane-160 f4b6f5c4 (same commit on claude/project-thread-1j79ip). Node 24.22.1, pnpm 10.

Tags: **Checked** = measured in this lane. **Not checked** = not measured.

## The problem (Checked)

The dictionary lists 676 е-spellings of ё-words with stress −1 (unknown): еще, черный, зеленый, береза, идет, елка, ее, мое, легкий, and more. `lookupStress` found that entry first, so ё-restoration never ran. The singer saw the word unstressed, with VERIFY and [ɛ]/[e] in place of [o].

## The method: how a duplicate is told from a homograph (Checked)

The signal is in the data: **stress −1**. An entry with stress −1 cannot place the stress, so it cannot be the reading Ilya should prefer when the ё-spelling is listed with a stress.

- I took every pair in the dictionary where a ё-key's е-spelling is also a key (3,395 pairs).
- 676 have stress −1 on the е-entry and a stress on the ё-entry. I read all 676 by hand: every one is a dotless spelling of the same word. 646 carry the same English gloss; the other 30 differ only in wording (ее "her" / её "I", diminutives, phrases). None is a distinct word.
- The other 2,719 е-entries carry a stress. These include the true homographs (все/всё, небо/нёбо, совершенный/совершённый, берет/берёт, осел/осёл). They are left exactly as before.

I tested two wider rules (matching lemma, matching gloss) and rejected both: все and всё share lemma (весь) and gloss ("all"), so no data field separates them. Only stress −1 is safe.

## The fix

- New `packages/phonology/src/yo-restoration.ts` (`isStresslessEntry`, `findYoSpelling`). `engine.ts` `lookupStress` now: an exact entry with stress −1 yields to the first single-ё spelling the dictionary lists with a stress; otherwise everything runs as before. `engine.ts` shrinks by 15 lines; ratchet ceiling 1941 to 1926.
- `pipeline.ts`, one line: when the singer switches a restored ё back to е with the letter-row ⟨ё⟩, the word no longer carries the restored-ё mark (it did before for any restored word; now 676 more words can reach it).
- No data rebuild. No new wording.

## Measured on the 327 library poems (Checked)

Full table: `ipa-diff-327-poems_lane160.tsv` (beside this file); raw dumps `base.tsv`, `head.tsv`.

- **116 word tokens restored** (34 distinct words, 73 poems). Each goes from no stress and VERIFY to a stressed ё reading: мое → моё [mɑ ˈjo] (20), ее → её (18), еще → ещё [ji ˈʃʲʃʲo] (17), поет, легкий, путем, зовет, твое, свое, нее, землей, бьется, утомленный, раздается, идет, веселый, шепот, черный, зеленый, звездами, колес, намек, and others.
- **No IPA changes anywhere else.** все (84 tokens), небо, слезы, звезды, далеко, and every other word keep their output.
- 182 tokens change only an internal field (`yoAlternateForm`, which no screen reads): a native ё word such as ещё no longer lists the non-word еще as its alternative.

## Tests (Checked)

- `packages/phonology/tests/yo-restoration.test.ts` (12): the rule on a small dictionary.
- `apps/web/src/lib/yo-restoration.test.ts` (14), with the real compact dictionary: еще, черный, зеленый, береза, идет, елка restore with the right IPA; Еще keeps its capital; все, всё, небо, нёбо, совершенный stay; the letter-row toggle switches ещё back to еще; the data holds exactly 676 such spellings.
- `rhyme-reading.pipeline.test.ts`: one test pinned the old bug (далекий unrestored). It now pins далекий restored to далёкий (rhyme matches) and the toggle switching it back.

Gates on Node 24: web 7689 passed, 6 skipped; score-parser 1004, 5 skipped; phonology 754; dictionary 299; blurb 198; integration 187; check 0 errors, 3 warnings; ratchets OK. Playwright chromium: 401 passed, 2 skipped, 1 failed: loupe-appliance.test.ts:99 (window height at open, a timing check). It passed 3 of 3 when rerun alone; in the suite run the fit had already settled before the first reading (settledAfterMs 10,239). It touches the Loupe, not text lookup. Not run on base for comparison.

## Not fixed: a bigger class, needs a ruling (Checked, measured)

Many е-entries that DO carry a stress are still dotless spellings: шел, днем, мед, лед, клен, звезд, жжет, гнет, лег, вишневый, шелковые, погружен, пятерней, полет (in poems this is полёт, but the dictionary's полет is "weeds", from полоть). The data cannot separate these from true homographs: monosyllables get stress 0 automatically, and lemma and gloss fail on все/всё. In the 327 poems, words of this kind (stressed е-entry with a ё partner, homographs included) make 86 distinct words and 368 tokens; все alone is 84.

Choices for Dann: (a) a reviewed word list of the commonest song words, decided word by word (I can draft the 86 corpus words sorted into "dotless spelling", "true homograph", and "context decides"); (b) leave for 2027b; (c) fold into the Grayson pass. Recommendation: (a) for the corpus words before freeze, since шёл, днём, мёд, лёд, звёзд are common in song texts.

## Not checked

- Desk verification on the iMac (live build).
- The card on screen after a restoration (the ё mark, the letter-row switch) was checked through the pipeline only. No Playwright spec looks at a restored word's card.
- Phone Playwright project not run.
