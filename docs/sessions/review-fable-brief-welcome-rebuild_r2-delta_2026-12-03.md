# Fable's delta review of `brief-code-welcome-sheet-rebuild_r2` (md5 `21714014`, 159 lines)

Returned 2026-12-03 23:3x. Transcribed into the tree by the desk; the memo is Fable's words, lightly reflowed and not reworded. **Cost: 148k tokens against the desk's quote of 90k**, 12 tool uses, 233 seconds. This was the second pass on this brief; the first is `review-fable-brief-welcome-rebuild_r1_2026-12-03.md`.

## 1. Verdict

**SEND WITH AMENDMENTS.** r2 closes five of my six blockers and matches the boards on every value it names, but r2 states one false fact about the Guide, leaves the phone layout and four new instructions without a buildable rule or a measurement, and rests on files that are not yet committed.

**r3 may go to Code without a further review** once amendments 1 to 8 are applied. Amendment 7 needs one desk choice, marked DESK DEFAULT.

## 2. Blockers

None in r2's text. Amendment 1 is a precondition of sending.

## 3. Amendments

1. **Line 22, precondition.** `git status` at `022ceccb` shows both boards, r2, and my review untracked, and the design file modified. r2 line 99 says the lane runs in a cloud clone, which cannot read them. Add the commit hash that carries the boards; Dann commits and pushes first.
2. **Section 4, line 61.** The desk wrote "The full notice, all four parts, already lives in the Guide". That is false, and the desk's section 6 account repeats it as my reading. `grep -ri "warranty\|garantie" apps/web/src` returns no file; `GuideContent.svelte:296` and `:606` carry the copyright and the licence name only. Replace with: "The Guide carries the copyright notice and the licence name. No file in `apps/web/src` carries a no-warranty or conveying statement. Whether Ilya displays Appropriate Legal Notices is open on the `NOTICES.md` thread (design file `:207`); this lane does not settle it." **The reversal itself holds**: the line is his ratified text, and `LICENSE:218-221` binds people conveying modified versions. Add one line for the walk: the shipped sheet carries "© 2026 Dann Mitton" by his ruling of 2026-11-15 13:20 (`welcome-strings.test.ts:7-9`), and the rebuild removes it from the first screen. Limit: I am not a lawyer.
3. **Section 3, ratified values r2 does not name** (English board lines): sheet height 560 (`:17`); pill 13 px, `--sage-jewel` text, `--drawer-bg` ground, padding 10 by 18, top 34, right 40 (`:36`); text block top 104, right 40, 420 wide, tagline 6 px under the wordmark, caution 26 px under the tagline (`:38-41`); foot left and right 40, bottom 36, 18 px under the hairline, 10 px between paragraphs (`:44-46`); Begin 16 px, weight 600, padding 13 by 32 (`:49`); link colour `--sage-ink`, hover `--ink-primary` (`:14`). Say Begin and the pill stay `<button type="button">` and the pill keeps class `pill`: the board's Begin is `<a href="#begin">`, and `e2e/welcome-sheet.test.ts:36`, `:62`, `:116` find them by role and class. The wordmark is a `<p>`.
4. **Section 3 item 5.** Replace "never inside one" with "the only hard break is between the sentences; the French second sentence wraps inside 380 px, as the board has it."
5. **Section 5, the unit test is not buildable as written.** The SVG's fills include `none` (`:27`) and `#1a1612` (`:31-33`), and no ellipse names its token. Replace with: "the set of ellipse fills equals `--zone-personal` (resolved through `--lavender-jewel`, `app.css:52`), `--zone-open-e`, `--zone-dark-a`, `--zone-o`, `--zone-u`; each circle fill is `--lavender-jewel`; each `#FAF8F5` stroke is `--drawer-bg`; each text fill is `--ink-primary`." Say section 3's "do not write the hex" exempts the SVG. Name the md5's bytes: lines 19-34 of either board, `5a4fef2b2a0666e8599e385adca7ec8b`, identical in both, with a unit test that the component's SVG equals them after whitespace is normalized. Font: all three `<text>` carry no family and inherit Source Sans 3 (`:17`); name `var(--font-sans)`, and Code reports whether the shipped face holds U+0251 and U+028C.
6. **Section 7, focus ring.** It is new and visible on a sheet ruled unboxed, yet r2 files it under "kept". Mark it DESK DEFAULT, specify `.sheet:focus-visible` with the ring at `WelcomeSheet.svelte:415-420`, and say the screenshots show it.
7. **Section 8.** "The same factor" is ambiguous. Replace with: s = sheet width ÷ 760; width 571s, left −115s, top −95s. "One column" names no layout: at 390 the sheet is 342 wide, and 40 px margins plus the 150 px clearance leave 112 px for the foot. State that the clearance goes below 700, the side margin, and where Begin sits. I recommend above the hairline, flush right, so ruling 23's "lowest text" holds. Cap the 420 and 380 px widths at 100%.
8. **Section 9, measurements r2 lacks.** (a) 1280 by 600: Begin in the viewport at open; 9.5 deletes `:213-248`, the only short-window test, and adds none. (b) `activeElement` is the dialog; `aria-describedby` resolves to the caution in both languages; outline style is not `none`; Tab visits pill, three credit links, licence link, Begin. (c) Detail width ÷ sheet width is 0.751 ± 0.005 at 1280 and 390. (d) 9.7 says "eight elements" but item 8 is a style; name pill, wordmark, tagline, caution, hairline, credit, Canada paragraph, Begin, at 1280 by 800, with Begin at right 40, bottom 36. (e) 9.2 exceptions also need `rel`, the attribute carrying nowrap, and the flag between two strings. (f) Move the one-line licence measurement from section 11 into section 9. (g) Name the screenshot files.

## 4. Status of r1's items

**Blockers.** 1 closed (line 61, by reversal). 2 closed (39, 93). 3 closed in the working tree (19-20, md5s verified); open on origin, amendment 1. 4 closed (7). 5 closed (137). 6 partly closed: rule at 113 and 126, no measurement.

**Amendments.** 1 applied differently; holds, less the false sentence. 2 applied; test and md5 underspecified; commit hash not named. 3 applied. 4 applied, wordmark element unnamed. 5 to 9 applied. 10 applied, done-whens omitted. 11 applied, incomplete. 12 to 14 applied. 15 applied for the scale; "one column" remains a description.

## 5. What Fable checked

r2 1-159. The filed r1 review 1-56. Both boards 1-59, and their diff. Design file 207, 319-321, 335, 351, 373-380, 390. `LICENSE` 86-97, 212-223. `GuideContent.svelte` 294-297, 605-607, headings, licence-section links. `WelcomeSheet.svelte` 1-330, 392-423. `i18n.ts` 88-94, 2680-2694. `welcome-strings.test.ts` 1-86, `welcome-sheet.test.ts` 1-39, `language-switch.test.ts` 1-20, `e2e/welcome-sheet.test.ts` 1-248, `e2e-phone/welcome-sheet.test.ts` 1-53. `app.css` 23-80, 148-173, 228-240. **Every hex on the boards matches the token r2 names.**

## 6. What Fable could not establish

- Whether Dann meant the copyright to leave the first screen.
- Whether the app ships a Source Sans 3 italic for `<em>Ilya</em>`; the boards load none.
- The pill's hover state; the boards draw none.
- Whether the Guide's tests accept the moved paragraph. No gate was run.
- Line counts for the foot at any width; its fit estimates at 600 and 390 are arithmetic, not renders.
- Whether `cloud-lane-104` is free.

## 7. What the desk did with it, 2026-12-03 23:3x

**All eight amendments are applied in r3** (`brief-code-welcome-sheet-rebuild_r3_2026-12-03.md`, md5 `751ac0a190a8be3cc4dad9b87bddf7aa`, 176 lines).

**Amendment 2 is a desk error of the kind the alpha rule exists to stop, and it is the second time in one evening on the same paragraph.** The desk wrote in r2, and said to Dann in the thread, that the Guide carries all four parts of the AGPL's Appropriate Legal Notices. It carries two. **MEASURED after the delta review, not before it:** `grep -ril "warranty\|garantie"` over `apps/web/src` returns no file. The desk had read `GuideContent.svelte:296` and `:606` and generalized from them without reading for the other two parts, which is `CONTRACT.md` §0.4's rule, a sentence outrunning its measurement. The reversal it was used to justify stands on other grounds and is unaffected.

**Amendment 7's desk choice:** on a phone Begin moves above the hairline, flush right, as Fable recommended, so the Canada paragraph stays the lowest text. DESK DEFAULT, Dann's to overrule at the walk.
