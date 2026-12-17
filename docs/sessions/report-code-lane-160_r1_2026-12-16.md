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

## Step 2: Wiktionary's "alternative spelling" marks (Dann said yes, 2026-12-16 05:24 UTC). Checked

Source: Dann's kaikki.org Russian file (`~/Downloads/kaikki.org-dictionary-Russian.jsonl`, 810 MB, sha256 5ee11f76…), the same English Wiktionary data the dictionary build reads. The build kept glosses but threw away Wiktionary's `alt_of` mark.

- 768 е-headwords are marked "alternative spelling of" their ё-word. In 680 of them, every sense of every entry is that mark: the е-spelling is only a dotless spelling (мед, шел, днем, клен, звезд, лед, жжет). In 88, Wiktionary also gives a sense of its own, so they are real words and stay as printed: все ("everyone"), небо, слезы ("of a tear"), звезды, сестры, ведро ("bucket"), берет ("beret"), полет ("weeds", from полоть), чем, сел.
- One exclusion by hand: се. English Wiktionary lists it only as a spelling of сё ("this"), but in verse се is also the Church Slavonic "behold". So the list holds 679.
- New `scripts/extract-yo-alternative-spellings.py` writes `packages/phonology/src/yo-alternative-spellings.ts`. I ran it on the Mac; its output matches the committed file byte for byte (sha256 9440f159…). Rule: an entry yields to its ё-spelling when its stress is −1, or the word or its lemma is on the list (so шелковые follows шелковый).
- New in the dictionary: 48 headwords and 171 of their forms.
- 327 poems (`ipa-diff-327-poems_lane160_r2.tsv`): 21 more tokens fixed, nothing else moved: днём (4), клён (3), шёл (3), жжёт (2), шёлковые, шёлковая, шёлковой, шёлкова, вишнёвый, вишнёвая, звёзд, гнёт, молодёжь. шелковые also had the stress on the wrong syllable before.
- Gates on Node 24 after step 2: web 7702 passed, 6 skipped; phonology 758; others unchanged; check 0 errors; ratchets OK. Playwright: core-loop, poem-library, and french-gloss-sigil, 44 passed. The full suite was not rerun after step 2 (Not checked).
- Still by context, as Dann put it, a question for a coach: the 88 real-word pairs. Ilya keeps the printed spelling and the letter-row ⟨ё⟩ switches it.

## Not checked

- Desk verification on the iMac (live build).
- The card on screen after a restoration (the ё mark, the letter-row switch) was checked through the pipeline only. No Playwright spec looks at a restored word's card.
- Phone Playwright project not run.
