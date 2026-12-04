# Code brief: rebuild the welcome sheet to the design ratified 2026-12-03

**r3, 2026-12-03 23:3x. r1 (md5 `52e1d97e`) and r2 (md5 `21714014`) are superseded and must not be built.** Fable's review of r1 returned BLOCK with six blockers and fifteen amendments (`review-fable-brief-welcome-rebuild_r1_2026-12-03.md`); its delta review of r2 returned SEND WITH AMENDMENTS with no blockers and eight amendments (`review-fable-brief-welcome-rebuild_r2-delta_2026-12-03.md`), and stated that r3 may go to Code without a further review once those eight are applied. All twenty-three are applied here. Written on Dann's instruction of 23:05, transcribed as written: *"Please make the newly ratified welcome splash pages functional and code them properly. replace the current Splah page with the ones we developed tongiht. Please proceed."*

**NOT ESTABLISHED beats a complete invented answer.**

**Every path in this brief is from the repository root. Component and test paths begin `apps/web/`; records begin `docs/`.** r1 wrote `src/lib/...`, which does not exist at the root.

## 1. What this is for, before any code

A singer opens Ilya for the first time. The welcome sheet is the only thing she sees. It has to tell her three things and nothing else: what Ilya is, that Ilya can be wrong and she must check with her teacher, and who made it and under what licence. Dann's own report of the sheet that ships today, 2026-12-03 21:00, transcribed as written: *"that welcome sheet is a mess and can use some streamlining... We want Calm Authority fromt he beginning and instead we have a disordered traffic jam."*

The sheet he ratified carries 80 words where today's carries 148, no plate, no motion, no station labels, and nothing boxed. **This brief replaces the sheet. It does not redesign it.**

## 2. The ratified source, and it is in the tree

**Read these two files first. They are the specification.**

- `docs/sessions/welcome-sheet/ilya-welcome-2026-12-03-en.html`, md5 `3a6e7a24b43c78ff2dc3b325f5ba561e`
- `docs/sessions/welcome-sheet/ilya-welcome-2026-12-03-fr.html`, md5 `02215e6adefcd60f6b6114b1ba9b1c1e`

They are the two ratified artboards, byte for byte from artifact `1ae95bce-dad5-4efd-9b61-d0ebb2cee673` version `1796356885-6dd2`, filed into the tree on 2026-12-03 23:1x so this lane does not depend on opening an artifact. Each is one 760 by 560 block with inline styles. **Where this brief and those files disagree about content, colour, type, or arrangement, the files win**, except on the two points section 4 and section 8 mark as the desk's.

**PRECONDITION, and this lane cannot start without it.** As of 2026-12-03 23:3x those two files, this brief, and both reviews are untracked, and the design file is modified. A cloud clone cannot read an uncommitted file. **Dann commits and pushes first, and the branch is cut from that commit.** Code reports the commit it cloned.

Dann ratified the English at 22:56 and again at 22:58 (*"the way it loks now is perfect, the line adjustment you made is ideal, just waht I asked for"*) and the French at 23:04 (*"It's perfect. I ratify both."*).

The twenty-six rulings behind them, each with its measurement, are in `docs/sessions/design-system-ilya_r1_2026-12-03.md`. **Read it.** It names which parts of the drawing are true to Ilya's code and the one part that is the desk's invention.

## 3. What the sheet holds, top to bottom

Colours are named as tokens. Do not write the hex: `--ink-primary` is `#1a1612`, `--ink-tertiary` is `#6A655F`, `--sage-head` is `#C4D3C1` (`apps/web/src/app.css:28`, `:30`, `:44`).

1. **The vowel-space detail**, bleeding off the top left. Section 5.
2. **The language pill**, top right, outlined capsule, `--sage-head` border. Its word is the autonym from `languageSwitch` (`apps/web/src/lib/language-switch.ts:20-23`) and is never translated. It calls the page's one `handleLanguageChange`, as today. No second control and no second copy of the rule: `apps/web/src/lib/language-switch.test.ts:14` reads this component.
3. **The wordmark `Ilya`**, flush right, 48 px over 54 px, `--ink-primary`, Source Sans 3 regular, not the serif (Dann 21:38). **It is a literal, not a string**, as `HeaderBar.svelte:52` has it.
4. **The tagline**, `welcome.title`, flush right, 16 px over 24 px, `--ink-tertiary`. **Keep it as `h1 id="welcome-title"` and keep it as the dialog's `aria-labelledby`**, so `apps/web/e2e/welcome-sheet.test.ts:15-17`, `:25`, and `:120-132` hold.
5. **The caution**, flush right, 16 px over 24 px, `--ink-primary`, in a 380 px measure. It is two strings with a hard break between them: `welcome.lead`, which renders `<em>Ilya</em>` italic as it does today, then `welcome.caution`. The only hard break is between the sentences. The French second sentence wraps inside the 380 px measure, as the board sets it, and that is correct.
6. **The foot**: a 1 px `--sage-head` hairline across the full measure, then two paragraphs, justified, 11 px over 17 px, `--ink-tertiary`.
   - First, the credit, `welcome.credit`, with its links.
   - Second, the Canada and licence paragraph. **Each sentence on its own line** (Dann 22:55). **The flag of Canada sits inline at the end of the first sentence, after "French." and "français."**, 22 by 11 px, `vertical-align: -1px`, `margin-left: 6px`, `role="img" aria-label="Canada"` (Dann 22:55, and his ruling of 22:01 that a small mark belonging to a sentence is set in the sentence). **Reuse the existing `{#snippet flag()}` at `apps/web/src/lib/components/Welcome/WelcomeSheet.svelte:200-208`.** Do not redraw it and do not delete it.
   - **The Canada paragraph is the lowest text on the sheet** (Dann 22:43).
7. **Begin**, `calib.welcome.beginButton`, a filled capsule, `--sage-jewel` ground with `--paper-cream` text, **at `right: 40px; bottom: 36px` of the sheet** (Dann 22:43: *"The Begin button remains where it is, undisturbed"*). **The foot's text block stops 150 px clear of it** rather than wrapping around it. It is not inside the shipped `.foot` bar, which goes.
8. **Links** underline in `--sage-head` at a 2 px offset.

**The ratified values the list above does not repeat.** Read them off the English board; line numbers are that file's. Sheet 760 by 560 (`:17`). Pill: 13 px, `--sage-jewel` text on `--drawer-bg`, 1 px `--sage-head` border, padding 10 by 18, at top 34 right 40 (`:36`). Text block: top 104, right 40, 420 wide; the tagline 6 px under the wordmark; the caution 26 px under the tagline, 380 wide (`:38-41`). Foot: left and right 40, bottom 36, 18 px under the hairline, 10 px between the two paragraphs (`:44-46`). Begin: 16 px, weight 600, padding 13 by 32 (`:49`). Links `--sage-ink`, hover `--ink-primary` (`:14`).

**The elements, because the boards are a mockup and their markup is not the component's.** The board draws Begin as `<a href="#begin">` and the wordmark as a `<p>`. **In the component, Begin and the pill stay `<button type="button">` and the pill keeps its class `pill`**, because `apps/web/e2e/welcome-sheet.test.ts:36`, `:62`, and `:116` find them by role and class. The wordmark stays a `<p>`; the tagline is the `h1`.

**The sheet itself.** Width `min(100%, 760px)`, which is the board's width and narrower than the shipped 880. **No corner radius**: Dann ruled on 2026-12-03 20:58 that nothing on this sheet is boxed. **Keep `box-shadow: var(--float-shadow)`**, which `apps/web/src/lib/components/Welcome/welcome-sheet.test.ts:15-23` pins. Ground `--drawer-bg`, as today.

## 4. The strings

**Unchanged, no edit:** `welcome.title`, `welcome.lead`, `calib.welcome.beginButton`.

**Changed or new.** Take every value from the two files in section 2. The French is Dann's, ratified 23:04; do not reword it, and do not translate anything yourself.

| key | what it is |
|---|---|
| `welcome.caution` | the caution's second sentence, en and fr |
| `welcome.credit` | the credit sentence, en and fr, with its three links |
| `welcome.madeIn` | gains a full stop in both languages; it had none and the sheet sets it as a sentence |
| `welcome.licenceShort` | the licence sentence, en and fr |

**`welcome.credit` carries three links**, each `target="_blank" rel="noopener"`: `https://dannmitton.com` on the words "Dann Mitton", `https://hdl.handle.net/1773/20548` on Grayson's title, and `https://hdl.handle.net/1807/100864` on Dann's own title. The two titles are `<em>`. **Dann's title carries `white-space: nowrap`** so it does not break (his ruling of 22:02); section 8 says when that is dropped.

**`welcome.licenceShort` ships the board's text as ratified, and the copyright does NOT come back into it. This reverses r1.** r1 added `© 2026 Dann Mitton` to the line on a licence-compliance argument. **That argument does not hold**: `LICENSE:91-96` defines Appropriate Legal Notices as four things together, a copyright notice, a no-warranty statement, a statement that licensees may convey the work, and how to view the licence, and r1's line supplied one of the four. **The desk wrote in r2 that the Guide carries all four parts. That is false, and the desk checked it only after Fable's delta review.** `GuideContent.svelte:296` and `:606` carry the copyright notice and the licence name. A grep of `apps/web/src` for a no-warranty statement returns no file. **Whether Ilya displays Appropriate Legal Notices at all is open on the `NOTICES.md` thread** (`design-system-ilya_r1_2026-12-03.md:207`), and this lane does not settle it. Adding words to a line Dann ratified two hours ago, in French he has not seen, would also have broken `CONTRACT.md` §7. **So the sheet's line is the signpost and the Guide is the notice.** Caught by Fable's review, not by the desk.

**FOR DANN'S WALK, one line, because it is a change he should see rather than discover:** the sheet that ships today displays `© 2026 Dann Mitton` on the first screen by his ruling of 2026-11-15 13:20 (`apps/web/src/lib/welcome-strings.test.ts:7-9`), and the rebuild takes it off the first screen. The Guide keeps it.

**The licence name is a link to `https://www.gnu.org/licenses/agpl-3.0.html`**, `target="_blank" rel="noopener"`. DESK DEFAULT: the board's `#licences` is a mockup placeholder, the Guide is not reachable by anchor from a modal, and a grep of `apps/web/src` finds no `gnu.org` link anywhere today.

**Keys that leave:** `welcome.band`, `welcome.method`, `welcome.maker`. Delete all three; the band word goes with the head, and the method and maker lines are folded into `welcome.credit`.

**`welcome.licence` stays in `i18n.ts`** as the full notice, even with no reader on the sheet, and carries a comment naming this brief. Report whether any other file reads it.

**`welcome.body`, the 83-word paragraph, MOVES. It is not deleted.** Dann ruled it off the sheet at 21:38 (*"the 83-word paragraph does not stay on this sheet"*) and ruled its destination the same minute: the Guide's How Ilya Works. **Move the ratified text whole, both languages, into `GuideContent.svelte` under `<h2 id="guide-how">` and its French twin.** This is ratified prose moving house: take the English from `welcome.body`'s `en` and the French from its `fr`, verbatim, keeping every `<em>` and every link. No new French is written. Strip the `<strong>` wrapper on its last clause only if the Guide's own paragraphs carry none. Place it as the section's first paragraph unless a line read shows a better seat, and say which you chose. **Then delete the key from `i18n.ts`**, since the Guide holds the text as markup.

**Update `i18n.ts:92`**, whose comment counts the `welcome.` keys as 8, and the block comment at `:2680-2686`.

## 5. The vowel-space detail

**It is a true crop of Ilya's own chart, drawn from the chart's own numbers. It is not an illustration and it is not to be redrawn by eye.** An invented version was refused by Dann at 21:56.

The English file holds it as a finished `<svg>`. **Ship that SVG as it stands**, with these constraints.

- Keep every coordinate, radius, fill, `fill-opacity`, and `mix-blend-mode: multiply` exactly.
- Keep `aria-hidden="true"`.
- **Do not compute the chart at runtime.** No voice exists at first visit, the drawing is one fixed crop of one profile, and a runtime computation would make a first-visit screen depend on the voice engine. If you believe it should be generated at build time instead, say so in your report and do not do it.
- **Record the SVG's own md5 in the component's comment**, so a later reader can tell whether it has drifted from the ratified board.
- **The last leg of the dashed line is the desk's invention, not the hull.** `design-system-ilya_r1_2026-12-03.md` ruling 25 records why. Say so in the component's comment, so no later reader takes the whole line for measured data.
- The comment names the rest of the drawing's sources and **dates them to the commit it was read at**: zone colours `app.css:166-172` and `:52`; fill opacities `voice/chart/ChartLayers.svelte:60`; the equal widths from `FR2_HALF_SPAN_SEMITONES`, `voice/chart/zones.ts:41`; bands `voice/engine/plausibility.ts:75-82`; **margins `voice/engine/plausibility.ts:124-127` and `:170-172`** (r1 cited `:85-88`, which is `BAND_SOURCES`; the error is corrected in the design file too); the fR2 template `voice/engine/stand-ins.ts:46`; the projection `voice/chart/geometry.ts:139-141`.
- **The SVG is lines 19 to 34 of either board, identical in both, md5 `5a4fef2b2a0666e8599e385adca7ec8b`.** Add a unit test that the component's SVG equals those bytes once whitespace is normalized.
- **Add a unit test on the colours**, written against the sets rather than per element, because the SVG also carries `none` and `--ink-primary`: the set of ellipse fills equals `--zone-personal` (which resolves through `--lavender-jewel`, `app.css:52`), `--zone-open-e`, `--zone-dark-a`, `--zone-o`, and `--zone-u`; every circle fill is `--lavender-jewel`; every `#FAF8F5` stroke is `--drawer-bg`; every text fill is `--ink-primary`. A retune of the palette then cannot leave the sheet behind.
- **Section 3's "do not write the hex" does not bind the SVG**, whose values are copied bytes.
- **The three `<text>` elements carry no `font-family` and inherit Source Sans 3 from the board.** Give them `var(--font-sans)` in the component, and **report whether the shipped face covers U+0251 and U+028C**, the two IPA glyphs in the drawing.

## 6. What is deleted

- `apps/web/src/lib/components/Welcome/WelcomePlate.svelte`, `welcome-plate.ts`, `welcome-plate.test.ts`.
- `apps/web/src/lib/components/Welcome/welcome-motion.ts`, `welcome-motion.test.ts`.
- From `WelcomeSheet.svelte`: the station list, the head band, the scrolling `.body` region, the `.foot` bar, and the duplicated `.fines.m` block.
- **The `{#snippet flag()}` STAYS.** Section 3 item 6.

A `git grep` on 2026-12-03 found the plate and the motion read only inside `apps/web/src/lib/components/Welcome/`. Run it yourself and report what it returned.

**The leaving animation stays.** `LEAVE_MS` 260 and `SHEET_LEAVE_MS` 180 live in `welcome-motion.ts`. Move the two constants into a new `welcome-leave.ts` beside the component, keep the names and the values, and repoint `welcome-sheet.test.ts`, which is **the one test left reading them** once `welcome-motion.test.ts` is deleted. **`docs/sessions/welcome-sheet/ilya-welcome-draft-17.html` stays in the tree**: `welcome-sheet.test.ts:11` and `:28-29` read it for those timings.

**Delete normally. This lane runs in a cloud clone, not through the bridge**, so no `_to_delete/` folder is created; one inside the repository blocks the ship script (`ENVIRONMENT.md:3097-3106`).

## 7. What is kept, and must not regress

- Portaled to `<body>` over a full-viewport scrim at `z-index: 9400`, a `div role="dialog" aria-modal="true"`, never a native `<dialog>` (`ENVIRONMENT.md`, "`app.css:93` BREAKS NATIVE MODALS").
- `.app-shell` goes `inert` while the sheet stands.
- Focus is trapped. **Escape does nothing.**
- `ilya:welcomeSeen` is written by Begin; a returning browser never sees the sheet. **Do not change `welcome-seen.ts` or the key.**
- After Begin, focus lands on a real control in the header, never on the document (`focusFirstControl`).
- The sheet never prints.
- It does not hold the dictionary back.

**Focus at open, and the short window, together.** Today focus lands on `.body` because the text overflowed at 1280 by 600 and no key scrolled it. The new sheet has no `.body`.

- **Land focus on the dialog itself**, and **make the sheet its own scroll container**, so the element that has focus is the element the keys scroll.
- **Give the dialog `aria-describedby` pointing at the caution**, so a screen-reader singer hears the caution at open and not only the title.
- **DESK DEFAULT, and it is new rather than kept:** the sheet carries **a visible focus ring at open**, on `.sheet:focus-visible`, drawn as the app's own ring at `WelcomeSheet.svelte:415-420`. `:238` sets `outline: none` today, which is survivable only because focus lands on text. The screenshots of section 9 show it.
- **Tab order**: pill, then the links in reading order, then Begin. Shift+Tab from the dialog reaches Begin in one.

## 8. The phone and the short window, and this part is the desk's

The boards are 760 by 560 and say nothing about a narrow or short window. **DESK DEFAULT, his to overrule at the walk:**

- **The detail scales with the sheet. Let `s` be the sheet's rendered width divided by 760.** The SVG's width is `571s`, its `left` is `-115s`, and its `top` is `-95s`. One picture at every width, never a different crop.
- **The wordmark, tagline, and caution keep their right edge at every width**, which is what carries the hierarchy. Their 420 px and 380 px measures are capped at 100% of the available width.
- **Below 700 px:** the side margins drop from 40 px to 20 px, the 150 px clearance beside Begin is dropped, and **Begin moves above the hairline, flush right**, so the Canada paragraph is still the lowest text (Dann 22:43). DESK DEFAULT, offered by Fable, his to overrule at the walk. At 390 px the sheet is 342 px wide, and keeping Begin in the foot row would leave 112 px for the foot's text.
- Below 560 px the foot's two paragraphs stop being justified: 11 px justified in a narrow measure opens rivers.
- **Dann's title loses `white-space: nowrap` below the width at which it overflows its measure. Find that width by measuring and report it.** His ruling of 22:02 holds above it. The design file already records the fix as brittle and the durable form as NOT ESTABLISHED.
- **Begin stays reachable without scrolling on a 390 by 844 iPhone** (`apps/web/src/lib/voice/VoiceTypeFirst.svelte:78-84` records that this has bitten before), and **at 1280 by 600**, where the scrim's 24 px padding leaves 552 px for a 560 px sheet.

## 9. Done when

Every one is a measurement.

1. `pnpm check` clean and `pnpm test` passing, both reported against the baseline in `STATE.md`'s floor paragraph, with no test newly skipped.
2. `apps/web/src/lib/welcome-strings.test.ts` passes, rewritten to the new key set, **proving every string against the two files in section 2** rather than against the superseded `draft-17` prototypes. Name its exceptions explicitly, as the present test does at `:75-78`: `target="_blank"` and `rel`, the gnu.org href, the attribute carrying `white-space: nowrap`, and the flag sitting between two strings, none of which the boards carry in the component's form.
3. `apps/web/src/lib/language-switch.test.ts` passes unchanged.
4. `apps/web/src/lib/components/Welcome/welcome-sheet.test.ts` passes, repointed at `welcome-leave.ts`.
5. `apps/web/e2e/welcome-sheet.test.ts` passes. **The plate, motion, and station tests go** (`:163-212`), and **so does the scrolling-text block** (`:213-248`). Lines `:42`, `:133`, `:135`, and `:168-169` also fail today and must be rewritten or removed. Add: the sheet shows the caution, the credit, the Canada line with its flag, the licence line, and Begin, in both languages.
6. `apps/web/e2e-phone/welcome-sheet.test.ts` passes. **All three of its tests fail on the rebuild**: `:24` reads `.stations`, `:27-36` read `.foot` and `.sheet .body`, `:41-43` read `.fines.m` and the old licence text. Rewrite them against the new sheet, keeping their purpose: the sheet fits, Begin is reachable without scrolling, the Canada and licence lines show once, and Begin closes it.
7. **Type and colour are asserted, not described**: an end-to-end assertion on `getComputedStyle` for each of the sizes and colours in section 3, and on the bounding-box order of the eight elements.
8. **Four screenshots** filed in `docs/sessions/` as `welcome-rebuild-<width>x<height>-<en|fr>_2026-12-03.png`: 1280 by 800 and 390 by 844, in both languages.
9. **The short window measured:** at 1280 by 600, Begin is inside the viewport at open, and End brings it into view; at 1280 by 800, the sheet's `scrollHeight` equals its `clientHeight`.
10. **Focus measured:** at open `document.activeElement` is the dialog; its `aria-describedby` resolves to the caution in both languages; its computed `outline-style` is not `none`; Tab visits the pill, the three credit links, the licence link, then Begin.
11. **The detail measured:** its rendered width divided by the sheet's rendered width is 0.751, plus or minus 0.005, at 1280 and at 390.
12. **Order and position measured** at 1280 by 800, by bounding box: pill, wordmark, tagline, caution, hairline, credit, Canada paragraph, Begin, in that order, with Begin at right 40 px and bottom 36 px.
13. **The licence sentence sets on one line at 1280 by 800 in both languages.** Measure it; the French runs longer.
14. `git grep -n "WelcomePlate\|welcome-plate\|welcome-motion" -- apps packages` returns nothing.
15. The 83-word paragraph appears in the Guide in both languages, and `welcome.body` is gone from `i18n.ts`.
16. **The Guide's own tests still pass** with the moved paragraph in place: `retired-names`, `french-italics`, `ratified-lines`, and the guide-licences tests. Name each and its result.

## 10. Constraints

- **No agent commits and no agent stages** (`CONTRACT.md` §4). Dann merges.
- One branch, cut by Dann from the tip. **`cloud-lane-104` is the next free number; origin currently shows 100 to 103.** Never `Shane`, never `main`. No pull request.
- Do not touch `apps/web/src/lib/voice/chart/`. The detail is a copied SVG, not a call into the chart.
- House style for every comment and string you write: Canadian spelling, Oxford comma, no em dashes, sentence case headings, no `simply`, `just`, `easy`, or `straightforward`, no exclamation marks.

## 11. What you could not establish

Write this section in your report and leave it in even if it is empty. Name every place you inferred rather than read, every file you could not open, and every number you took from this brief rather than from the tree. **NOT ESTABLISHED beats a complete invented answer.**

The desk's own open items, so you do not spend time closing them:

- Whether the Guide's How Ilya Works is the right seat for the moved paragraph, as against a new subsection. Dann ruled the destination, not the position.
- The width at which Dann's title must be allowed to break. Section 8.
- Whether the app ships a Source Sans 3 italic for `<em>Ilya</em>`; the boards load none.
- The pill's hover state; the boards draw none.
