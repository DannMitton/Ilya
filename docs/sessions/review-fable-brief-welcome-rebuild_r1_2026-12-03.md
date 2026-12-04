# Fable's review of `brief-code-welcome-sheet-rebuild_r1` (md5 `52e1d97e`, 134 lines)

Returned 2026-12-03 23:2x, under `CONTRACT.md` §1 item 19. Transcribed into the tree by the desk; the memo is Fable's words, lightly reflowed and not reworded. **Cost: 185k tokens against the desk's quote of 120k**, 23 tool uses, 252 seconds.

## 1. Verdict

**BLOCK.** The brief sends Code unratified French, omits a ratified element (the flag), and rests on a source that is not in the tree, so Code would build narrow or stop.

## 2. Blockers

1. **The brief ships French that Dann has not seen.** Brief line 52 writes a new French licence line, while line 38 says every French value is "Dann's, ratified 23:04". `CONTRACT.md:107` (item 11a): French changes reach the tree as marked drafts he rules on. Board D's ratified line carries no copyright (`design-system-ilya_r1_2026-12-03.md:373-379`). Put the line to Dann first.
2. **The brief drops the Canadian flag.** Dann ruled it in three times (`design-system…:271`, `:307`, `:353`: real flag, inline, after "French."). Brief section 3 item 6 never names it, and section 6 neither keeps nor deletes the shipped `{#snippet flag()}` at `WelcomeSheet.svelte:200-208`. Code would guess.
3. **The brief's ratified source is not in the tree.** `design-system…:390` says so. The English credit string exists in no file I could read, and brief line 43 gives it only as a description. Whether a Code session can open that artifact is NOT ESTABLISHED. The desk files both boards under `docs/sessions/welcome-sheet/` first, and the brief names path and md5.
4. **Every code path in the brief is wrong at the root.** `src/lib/…` and `e2e/…` do not exist there; all live under `apps/web/`. The brief mixes them with `docs/…` paths that are root-relative.
5. **Section 9 omits `apps/web/e2e-phone/welcome-sheet.test.ts`.** All three of its tests fail on the rebuild: plate width 76 and `.stations` (`:22-24`), `.foot` width and `.sheet .body` scroll (`:27-36`), `.fines.m` and the old licence text (`:41-43`).
6. **The brief gives no rule for a window shorter than the sheet.** The board is 560 tall; at 1280 by 600 the scrim leaves 552 (`WelcomeSheet.svelte:224`, `:231`, `:237`: 24 px padding, `max-height: 100%`, `overflow: hidden`). With `.body` gone, the brief leaves Begin clipped or unreachable.

## 3. Amendments

1. **Section 4, call (a): it does not hold as argued.** `LICENSE:91-96` defines Appropriate Legal Notices as copyright notice, no-warranty statement, conveying permission, and how to view the licence; the brief's line supplies two of four, so the brief's line does not achieve what it cites. `LICENSE:218-221` binds people conveying modified versions, and the full notice stays in the Guide (`GuideContent.svelte:296`, `:606`, verified). The design file itself says this is "not the desk's to settle" (`:207`), and `STATE.md` lists the NOTICES wording as his. Replace with one question to Dann: board text as ratified, or with the copyright. Cost unmeasured: four more words on an 11 px line that ruling 24 sets one sentence per line; add "the licence sentence sets on one line at 1280 by 800, both languages, measured". The gnu.org link holds as a DESK DEFAULT: I confirmed no `gnu.org` link in `apps/web/src`. Limit: I am not a lawyer.
2. **Section 5, call (b): holds.** No voice exists at first visit and the crop is one profile. Add: file the generating script or the SVG's md5; date the "true to the tree" comment to commit `022ceccb`; add a unit test that each fill hex in the SVG equals its `--zone-*` token in `app.css:166-172`; name the font for any IPA glyph in the SVG. **Correct the cite: margins are `plausibility.ts:124-127` and `:170-172`; `:85-88` is `BAND_SOURCES`.** The design file carries the same error at `:335`.
3. **Section 3 item 5:** state that the caution is `welcome.lead`, a break, then `welcome.caution`, and whether `<em>Ilya</em>` in `welcome.lead` renders italic.
4. **Section 3:** name the heading. Recommend `welcome.title` stays `h1#welcome-title` and the dialog's label, so `e2e/welcome-sheet.test.ts:15-17`, `:25`, `:120-132` hold; say what element the wordmark is and that "Ilya" is a literal, as `HeaderBar.svelte:52` has it.
5. **Section 3 item 7:** "where it sits today" reads as the shipped `.foot` bar (`WelcomeSheet.svelte:372-380`, with its own border). Replace with ruling 23's numbers: Begin at right 40 px, bottom 36 px; foot text stops 150 px clear.
6. **Section 3:** state sheet width (shipped 880, board 760), corner radius (shipped 16 px; ruling 9 says no radius), and that `--float-shadow` stays (`welcome-sheet.test.ts:15-20` pins it). Use tokens: `#1a1612` is `--ink-primary`, `#6A655F` is `--ink-tertiary`, `#C4D3C1` is `--sage-head` (`app.css:28`, `:30`, `:44`). Add the link underline, `#C4D3C1` at 2 px offset (`design-system…:367`).
7. **Section 4:** "three links: `dannmitton.com`" is ambiguous between link text and target; the ratified French credit shows no such text. Say whether the `welcome.body` key is deleted from `i18n.ts` after the move. Update `i18n.ts:92` (count 8) and `:2680-2686`.
8. **Section 6:** "repoint both tests" names a test the same section deletes (`welcome-motion.test.ts`). One test remains. Say `ilya-welcome-draft-17.html` stays: `welcome-sheet.test.ts:11`, `:28-29` read it for the leave timings.
9. **Section 6:** `_to_delete/` inside the repository blocks the ship (`ENVIRONMENT.md:3097-3106`). Name the cloud clone only.
10. **Section 7, focus.** Landing on the dialog is right. Cost to a screen-reader singer: she hears only the role and the title, not the caution. Add `aria-describedby` pointing at the caution. Cost to a keyboard singer: no visible focus at open (`outline: none`, `:238`), and Tab passes the pill and every link before Begin; Shift+Tab reaches Begin in one (`:112-114`). Make the sheet the scroll container so the focused element is the one keys scroll (blocker 6). Done-when: at 1280 by 600 and 844 by 390, End brings Begin into the viewport; at 1280 by 800, `scrollHeight` equals `clientHeight`.
11. **Section 9.2:** name the exceptions to board equality: `welcome.licenceShort` if changed, and `target="_blank"`, as the present test does at `welcome-strings.test.ts:75-78`.
12. **Section 9.4:** also failing and unnamed: `:42`, `:133`, `:135`, `:168-169`, and the whole `:213-248` block.
13. **Section 9.5:** a description. Replace with e2e assertions on `getComputedStyle` for each size and colour, and on bounding-box order.
14. **Section 9.6:** `git grep` across the repository hits `docs/`. Scope to `-- apps packages` and expect zero.
15. **Section 8:** "smaller scale" and "reads as the same picture" are descriptions; give a number or mark it as his to rule on at the walk.

## 4. What Fable checked

Brief 1-134. Design file 1-390. `apps/web/src/lib/components/Welcome/`: `WelcomeSheet.svelte` 1-491, `welcome-sheet.test.ts` 1-39, `welcome-motion.ts` 1-78, `welcome-motion.test.ts` 1-59. `apps/web/e2e/welcome-sheet.test.ts` 1-248, `e2e-phone/welcome-sheet.test.ts` 1-53, `playwright.config.ts` 1-60. `welcome-strings.test.ts` 1-86, `language-switch.ts` 1-23 and its test 1-20, `welcome-seen.ts` 1-44, `i18n.ts` 85-95 and 2676-2694. `GuideContent.svelte` 17-34, 286-300, 326-342, 600-610. Chart cites: `app.css` 50-53 and 164-173, `ChartLayers.svelte` 58-61 and 110-112, `zones.ts` 39-42, `plausibility.ts` 74-89 and 116-127 and 169-173, `stand-ins.ts` 44-47, `geometry.ts` 137-142, `VoiceTypeFirst.svelte` 78-84; all correct except the margins cite. `CONTRACT.md` 107 and 177-197. `ENVIRONMENT.md` 151, 1066, 1361, 3097-3106. `LICENSE` 88-96 and 214-222. A `git grep` for plate and motion readers outside `Welcome/`: none, confirming section 6.

## 5. What Fable could not establish

- Anything about boards C and D beyond the brief's section 3 and the design file: the English credit, the board's ground colour (multiply depends on it), the pill and Begin styling, whether the flag and the IPA glyphs are in the SVG.
- Whether a Code session can open the artifact.
- Whether the lengthened licence line fits one line in either language.
- Whether the Guide's tests (`retired-names`, `french-italics`, `ratified-lines`, `guide-licences`) accept the moved paragraph; it read their headers only.
- Whether `cloud-lane-104` exists; the branch list shows 100 to 103 on origin.
- No gate was run; the VM cannot run them.
- `welcome-plate.ts`, `welcome-plate.test.ts`, `WelcomePlate.svelte`, and `welcome-seen.test.ts` were not read.

## 6. What the desk did with it, 2026-12-03 23:2x

**All six blockers and all fifteen amendments are applied in r2** (`brief-code-welcome-sheet-rebuild_r2_2026-12-03.md`, md5 `217140149725a956ede4416f30c34b3f`, 159 lines), except where the desk resolved a point rather than passing it on:

- **Blocker 1 and amendment 1: the desk reversed r1's own change instead of putting a question to Dann.** r2 ships the licence line as he ratified it, with no copyright added. Fable's reading of `LICENSE:91-96` is the reason: r1's line supplied one of the four parts the AGPL names, so it did not achieve what r1 cited it for. This removes the French question entirely. **CORRECTED 2026-12-03 23:3x, under rule 5:** this paragraph first said the Guide carries all four parts. It carries two, the copyright notice and the licence name. A grep of `apps/web/src` for a no-warranty statement returns no file. Caught by Fable's delta review of r2, not by the desk.
- **Blocker 3: both boards are now in the tree**, filed 23:1x as `welcome-sheet/ilya-welcome-2026-12-03-en.html` (md5 `3a6e7a24`) and `-fr.html` (md5 `02215e6a`), and r2 names them as the specification.
- **Amendment 2's citation correction is applied in r2 and in the design file**, which carried the same error.
