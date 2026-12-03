# Delta review: brief-code-advice-lines-name-their-section_r2_2026-12-03.md

**Verdict: SEND WITH AMENDMENTS.** Two new blocking, both one-sentence repairs. Five of the six original blockers are CLOSED and one is PARTLY CLOSED. Nine non-blocking.

Reviewer: Fable 5.2, 2026-12-03. Brief md5 `68233115b16f5d62f1ef368e9811f4d8`, confirmed. Review answered: md5 `ec6da5ef05c98d41cbc5e7c255aee692`, confirmed. r1's md5 begins `87b6e568`, confirmed. Tree: branch `Shane` at `100163da`, read by `git --no-optional-locks log`. Read-only run: nothing staged, nothing committed, no gate run. Every path and line below was opened in this run.

Terms: "pin" and "census" are adopted from the r1 review. `OWED_TO_ADVICE_LANE` is adopted from the rename review, which coined it (`review-fable-brief-controls-and-ipa-rename-r3_r1_2026-12-02.md:76`). Nothing coined here.

## New blocking amendments

**NB1. The key list r2 tells the lane to empty arrives with a test, and r2's gate-4 delta leaves no room for it.** r2 `:123-125` fixes gate 4 at exactly plus one and says "no other movement is accepted"; done-when 3 (r2 `:196`) repeats it. r2 `:173-174` tells the lane to empty the key list beside `EXEMPT_KEYS` if the rename landed it. The recommendation r2 relies on is "a new constant beside `EXEMPT_KEYS` holding the six `placeholder.line.*` keys, a test pinning its length at 6", with the advice lane's done-when "the list is empty and deleted" (rename review `:76`). A lane that empties the list turns that length pin red; a lane that deletes or rewrites the pin moves gate 4 by something other than plus one and stops on r2's own rule. This is the path r2's corrected sequence makes the expected one. The brief has to say what happens to the list's own test and what count follows, and say "empty" or "empty and delete". The list does not exist at `100163da` (`retired-names.test.ts:39-44` holds `EXEMPT_KEYS` alone), so its final shape is NOT ESTABLISHED until the rename brief is rewritten.

**NB2. Section 7 misstates the cost of the one choice it puts to Dann, and its stated remedy breaks step 5.** r2 `:146-147`: if he prefers `from` / « depuis », "it is a second anchored replacement in the same six strings". Two of those six are `placeholder.line.markup.belowCore` and `.belowCoreOne` (`i18n.ts:2079`, `:2080`). Changing them and leaving `i18n.ts:2072` and `:2073` at "in VOICE" makes the pairs differ by the pointer again, which is the difference step 5 (r2 `:120-123`) asserts away, and which `lane68-strings.test.ts:16-19` would hold through one builder. The real cost of `from` is either eight strings, two of them ratified 2026-11-20 00:33 (`INBOX.md:931`), or a split between the pages. Related: r2 `:139` says "Step 1 asks him nothing" and `:141` confines the choice to step 2, yet the worked example at `OPEN.md:4101` is "MELODY's third line reads \"...anytime through the DRAWER on the left\"", a clause all six strings carry (`i18n.ts:2069`, `:2070`, `:2077`, `:2078`, `:2079`, `:2080`). Which MELODY string the example means is NOT ESTABLISHED from that line. The brief has to state the cost truthfully, so the ruling is not made on a wrong price.

## A. The six original blockers

**B1 (done-when 1 unreachable). CLOSED.** r2 `:110-114`: the `where` default is removed and `:18`, `:19` pass the pointer explicitly. Tree: the defaults are at `lane68-strings.test.ts:10` and `:11`; the only calls are at `:16`, `:17`, `:18`, `:19`. A grep of `apps/web/src` for the two phrases returns 16 lines today: `i18n.ts:2069`, `:2070`, `:2077`, `:2078`, `:2079`, `:2080`; `placeholder-line.test.ts:34`, `:39`, `:44`, `:49`, `:54`, `:59`, `:64`, `:69`; `lane68-strings.test.ts:10`, `:11`. Steps 1 to 4 change every one, so done-when 1 is reachable as a case-sensitive grep. See N7 on case.

**B2 (step 4 forbade the test done-when required). CLOSED.** r2 `:120-126` names the file (`lane68-strings.test.ts`), one new `it`, both pairs, and the count. Tree: the file's `describe` at `lane68-strings.test.ts:25-32` takes one more `it` beside the loop. NB1 is a separate collision with the count, not a failure of this fix.

**B3 (straight apostrophe in the proposed French). CLOSED.** r2 `:104-108` takes the second remedy the review offered: no display string to paste, the swap alone is the instruction. Tree: the clause to replace, « depuis le TIROIR de gauche », occurs once in each of `i18n.ts:2069`, `:2070`, `:2077`, `:2078`, `:2079`, `:2080`, and neither it nor « dans VOIX » holds an apostrophe. Residue in r2's own prose: see section D.

**B4 (wrong ratification, undisclosed competing wording). CLOSED.** r2 `:48-54` cites `INBOX.md:931`; r2 `:142-145` names `OPEN.md:4101` and says which governs and why. Tree: `INBOX.md:931` reads "2026-11-20 00:33 Dann RATIFIED ... *\"Ratified\"*", names the two keys, gives both endings, and lists the three keys « dans VOIX » is adopted from, as r2 says. `OPEN.md:4101` reads "...anytime from VOICE" and « ... à tout moment depuis VOIX ». Two defects sit inside the closing text: NB2, and N3 below.

**B5 (sequencing). PARTLY CLOSED.** The order is stated correctly at r2 `:8-14`. Tree: `INBOX.md:1090` reads "DESK DEFAULT taken, his to overrule: A2's two halves swap order, the rename first and the advice lines second" and "Cost measured 2026-12-02 on `8a50a784`"; `STATE.md:72` reads "the rename ships ahead of the advice lines; Fable recommends a new key list beside `EXEMPT_KEYS` that the advice lane later empties", and records the rename as parked on Dann's French with three blockers, as r2 `:16-18` says. What is not carried through: the review's B5 also said that with the rename first "every line number and literal this brief cites is measured against a tree that will have moved". r2 `:20` dates its reads to `100163da` and r2 `:131-132` tells the lane to confirm baselines at its own base, but r2 `:123-124` still prints absolute counts (`7123` to `7124`) that the rename will have moved, no sentence says keys govern over line numbers, and the key-list half collides with the count (NB1). One nuance: `STATE.md:72` records that the rename ships ahead, and the reason for the swap is in `INBOX.md:1090` ("because the measure below shows..."); r2 `:11` attributes the "why" to `STATE.md:72`.

**B6 (Guide captions unnamed). CLOSED.** r2 `:159-169` names them and rules them out of this lane, to the rename lane and plan item B2. Tree: `GuideContent.svelte:114`, `:115`, `:124`, `:125` hold « Tiroir » and `:424`, `:425`, `:434`, `:435` hold "Drawer"; all eight are `alt` text or `figcaption`. The figure r2 attaches is wrong; see section B.

## B. What r2 added

**Step 3 (defaults removed). Holds.** `INS_EN` and `INS_FR` appear in one file only, at `lane68-strings.test.ts:10`, `:11`, `:16`, `:17`, `:18`, `:19` (grep of `apps`, `packages`, `scripts` for both names). They are `const`, not exported. The only other file naming lane 68's test is `lane67-strings.test.ts:9`, in a comment. There is no third call site, so making `where` required and passing it at `:18` and `:19` cannot break the build.

**Step 5 (one assertion). Writable for both pairs, and one `it` moves the count by one.** Raw source bytes, compared in this run: `i18n.ts:2079` becomes `i18n.ts:2072` exactly after the key name, `hollow or `, the escaped « évidés ou » with its trailing space, and the two pointer clauses are swapped; `:2080` against `:2073` the same. Each of `hollow or ` and the French insert occurs once in `:2079` and once in `:2080`. So the pairs differ only in the ways r2 `:99-100` claims. Two small notes: the French insert is written as escapes in `:2079` and `:2080` (no literal « évidés » on those lines) and as literal letters in `:2077` and `:2078`, which does not affect an assertion on decoded strings; and r2 `:122` gives the English insert with its trailing space and the French without. The baseline `7123 passed | 1 skipped (7124)` is recorded at `STATE.md:7`; whether it holds at `100163da` or at the lane's base is in the last section.

**The sequencing section. Correct on the order and on the measurement.** See B5. `INBOX.md:1090` carries the 20:15 ask, the DESK DEFAULT, and "Cost measured 2026-12-02 on `8a50a784`". r2 states all three correctly.

**Section 7. The two wordings are where r2 says; the cost sentence is wrong.** `i18n.ts:2072` ends "You can add new fry samples anytime in VOICE." and its French « ... à tout moment dans VOIX. ». `OPEN.md:4101` gives "...anytime from VOICE" and « ... à tout moment depuis VOIX ». `INBOX.md:931` says what r2 says, with one exception (N3). r2 `:141` calls both forms "ratified"; `OPEN.md:4101` labels its own a "Worked example from the walk" under a ruling, so "ratified" for that form is r2's reading, not the record's word. The cost sentence is NB2.

**The GuideContent claim. The correction is right in substance; the figure 28 is a line count, not an occurrence count.**

| file | case-insensitive occurrences | lines holding one | `Drawer`/`Tiroir` | `DRAWER`/`TIROIR` | `drawer`/`tiroir` |
|---|---|---|---|---|---|
| `GuideContent.svelte` | 33 | 28 | 31 (16 + 15) | 0 | 2 (`:57`, `:395`) |
| `LearnContent.svelte` | 13 | 9 | 0 | 13 (7 + 6) | 0 |

- r2 `:160` says "28 case-insensitive occurrences". The tree holds 33 on 28 lines. Five lines hold two: `GuideContent.svelte:115`, `:125`, `:424`, `:435`, `:476`.
- r2 `:165` says `LearnContent.svelte` "has nine, which this session confirms". Nine is the line count (`:997`, `:2003`, `:2019`, `:2051`, `:3029`, `:3038`, `:4013`, `:4029`, `:4061`); the occurrences are 13. `INBOX.md:1090` says "nine occurrences", so the record's word is off in the same way.
- `INBOX.md:1090`'s "`GuideContent.svelte` has none" is true of the capitals (0) and false of the word a singer reads, so r2 is right that a lane trusting it would leave the Guide's captions.
- The correction is already in the rename lane's hands: the rename brief r3 has "Step 3b, the GUIDE's thirty-one occurrences" (`brief-code-controls-and-ipa-rename_r3_2026-12-02.md:154`), the rename review orders "Remove step 0's \"`GuideContent.svelte` carries none\"" (rename review `:204`), and `STATE.md:72` records "sixteen GUIDE French sites". r2 `:159` presents it as news the rename lane needs. Thirty-one matches the capitalized count above.
- All eight listed lines hold the words (quoted under B6). `:425` holds "Fit" and "the WYSIWYG Paper"; `:115` and `:425` list Metadata, Analysis and Notation (« Métadonnées, Analyse et Notation » at `:115`), as r2 `:166-168` says.

## C. New faults r2 introduced

Blocking: NB1 and NB2 above.

Non-blocking:

**N1. The figure 28.** Section B. Say "28 lines, 33 occurrences", or drop the figure and cite the rename brief's own count.

**N2. "« qui en dépendent »" holds no apostrophe.** r2 `:105-106` lists it among words holding U+2019. No line of the six has an apostrophe there; `i18n.ts:2069` and `:2077` hold one apostrophe each (« jusqu’à »), `:2070` and `:2078` two (adding « l’échantillonniez »).

**N3. `INBOX.md:931` does not say the MELODY twins ride in the next wording lane.** r2 `:52-53`. The line says of the INSIGHTS change "It rides in the wording lane, NOT in lane 75". The sentence about the twins is in commit `594de275`'s body: "Those two keys only; the MELODY twins keep their wording." "This is that lane" rests on a sentence the cited line does not hold.

**N4. Keys, not line numbers, and deltas, not absolute counts.** B5. The lane runs on a tree the rename has edited; the rename review notes that removing `notation.heading` moves `i18n.ts` (rename review `:206`). One sentence saying the keys govern, and that `7123` is the count at `100163da` only, closes it.

**N5. `i18n.ts` holds the apostrophe as an escape.** r2 `:105` says the surrounding French "holds U+2019". In `i18n.ts:2069-2080` it is the six-character escape, with no literal U+2019 on those lines; the literal character is in the pins (`placeholder-line.test.ts:44`, `:49`, `:64`, `:69`). The instruction is unaffected.

**N6. Step 1 gives two methods.** r2 `:96-99` says to edit the final sentence in place and also to copy the bytes from `:2072` and `:2073`. Both are safe; the anchored swap of step 2 applied to `:2079` and `:2080` is the smaller act and yields the same bytes (measured, section B).

**N7. Done-when 1 does not say case-sensitive.** r2 `:194`. A case-insensitive grep also returns `GuideContent.svelte:425` ("the Drawer on the left"), which r2 rules out of scope, and the comment at `one-action.ts:15`.

**N8. Carried from the r1 review and still open:** r2 `:73-74` still says `paper.blank` (`i18n.ts:1032`) names INPUT; only `:1034` does (old N4). r2 `:72-77` still says four keys and names five (old N5). r2 `:118` still says "nothing else in the file", leaving the header at `placeholder-line.test.ts:3-6` dating the words to 2026-10-11 (old N6).

**N9. "No further Fable review is owed" (r2 `:6`) is overtaken by this review.**

## D. The French

**The instruction is sufficient.** Every character the lane types is ASCII: `in VOICE` and `dans VOIX`. In `i18n.ts` the replaced clause holds no apostrophe on any of the six lines, and the French values of `:2069`, `:2070`, `:2077`, `:2078`, `:2079`, `:2080` hold zero U+0027 today. In `placeholder-line.test.ts:44`, `:49`, `:64`, `:69` the literal U+2019 sits outside the replaced clause. In `lane68-strings.test.ts` the third argument is ASCII. The straight-apostrophe fault can enter only if the lane retypes a sentence, which r2 `:104-105` forbids for step 2. Step 4 (r2 `:116-118`) says "change the clause in each and nothing else" and does not repeat "do not retype"; one clause would make it uniform.

**r2 itself still carries U+0027 in quoted French, three times.** r2 `:105`: « jusqu'à » and « l'échantillonniez », in the sentence that says those words hold U+2019. r2 `:107`: « jusqu'à », in the sentence describing r1's fault. The file holds U+2019 at each (as the escape in `i18n.ts:2069` and `:2070`, as the character in `placeholder-line.test.ts:44` and `:49`). These are mentions, not strings to paste, and the step says so, which is why this is not blocking. r2 holds no U+2019 and no U+00A0 anywhere; its guillemets are set with U+0020, in prose that reaches no string.

No French is proposed in this review.

## What I could not establish

- **The gate baselines at `100163da`, or at the base the lane will have.** `STATE.md:7` records the three figures against an earlier push. I ran no gate. Running gates 3, 4, and 5 at the lane's base settles it.
- **The shape of the key list and its pin.** It exists only as a recommendation (rename review `:76`). The rename brief's next revision settles it.
- **Whether the rename will move the lines r2 cites.** A read of the rename brief's next revision, or of the tree after it lands, settles it.
- **Which MELODY string `OPEN.md:4101`'s "third line" means.** Both families carry the quoted clause. Dann, or a line of the walk's record that names the key, settles it.
- **Whether "Fit" is a retired tab name (r2 `:167`).** `i18n.ts:208-232` shows no `tab.fit` key among the tab keys I read; I did not search the record for its retirement.
- **`CONTRACT.md` §4's computation-sites line (r2 `:134-135`).** A grep of `CONTRACT.md` for "computation sites" returned nothing; I did not read §4 (`CONTRACT.md:177`) through. Reading §4 settles whether the line and its condition exist under another wording.
- **Whether fry sampling sits under the VOICE heading on screen, and whether VOICE is drawn as a link in these lines.** r2 `:183-188` marks both NOT ESTABLISHED and I did not open the running app or the drawing component. They remain open.
- **Whether the new `it` passes.** It is writable against the strings as they would stand after steps 1 to 3; nothing was run.
