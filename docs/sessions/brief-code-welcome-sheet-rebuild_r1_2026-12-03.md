# Code brief: rebuild the welcome sheet to the design ratified 2026-12-03

r1, written by the desk 2026-12-03 23:1x, on Dann's instruction of 23:05, transcribed as written: *"Please make the newly ratified welcome splash pages functional and code them properly. replace the current Splah page with the ones we developed tongiht. Please proceed."*

**NOT ESTABLISHED beats a complete invented answer.**

## 1. What this is for, before any code

A singer opens Ilya for the first time. The welcome sheet is the only thing she sees. It has to tell her three things and nothing else: what Ilya is, that Ilya can be wrong and she must check with her teacher, and who made it and under what licence. Dann's own report of the sheet that ships today, 2026-12-03 21:00, transcribed as written: *"that welcome sheet is a mess and can use some streamlining... We want Calm Authority fromt he beginning and instead we have a disordered traffic jam."*

The sheet he ratified carries 80 words where today's carries 148, no plate, no motion, no station labels, and nothing boxed. **This brief replaces the sheet. It does not redesign it.** Every string and every measurement below is ratified or is marked as the desk's.

## 2. The ratified source, and it is the only one

Artifact `1ae95bce-dad5-4efd-9b61-d0ebb2cee673`, version `1796356885-6dd2`, `https://claude.ai/artifact/4Kk6BjfBqCGkeviBR4BQx2`.

- **Board C, `project/C-OffsetBlock.dc.html`: the English sheet.** Ratified by Dann 2026-12-03 22:56 and again at 22:58, transcribed as written: *"the way it loks now is perfect, the line adjustment you made is ideal, just waht I asked for"*.
- **Board D, `project/D-French.dc.html`: the French sheet.** Ratified 23:04, transcribed as written: *"It's perfect. I ratify both."*

**Read both boards before writing anything.** They are HTML with inline styles at a fixed 760 by 560. They are the specification for content, colour, type, and arrangement at desktop width, and nothing else. The twenty-six rulings behind them, each with the measurement under it, are in `docs/sessions/design-system-ilya_r1_2026-12-03.md`. Read that file too; it names which parts of the drawing are true to Ilya's own code and which one part is the desk's invention.

## 3. What the sheet must hold, top to bottom

1. **The vowel-space detail**, bleeding off the top left corner. Section 5 below gives it in full.
2. **The language pill**, top right, outlined capsule. Its word is the autonym from `languageSwitch` (`src/lib/language-switch.ts:20-23`) and is never translated: English page says Français, French page says English. It calls the page's one `handleLanguageChange`, as today. Do not add a second control or a second copy of the rule; `src/lib/language-switch.test.ts:14` reads this component and must keep passing.
3. **The wordmark** `Ilya`, flush right, 48 px over 54 px, ink `#1a1612`, Source Sans 3 regular. Not the serif: Dann ruled the sheet speaks the chrome's language, 2026-12-03 21:38.
4. **The tagline**, flush right, 16 px over 24 px, `#6A655F`.
5. **The caution**, flush right, 16 px over 24 px, ink `#1a1612`, in a measure of 380 px, with a hard break between its two sentences.
6. **The foot**: a 1 px hairline `#C4D3C1` across the full measure, then two paragraphs, justified, 11 px over 17 px, `#6A655F`. The credit first, the Canada and licence paragraph under it, and **the Canada paragraph is the lowest text on the sheet** (Dann 22:43).
7. **Begin**, a filled capsule, bottom right, sitting where it sits today on the sheet's own foot line. Dann 22:43, transcribed as written: *"The Begin button remains where it is, undisturbed"*. The foot text stops clear of it rather than wrapping around it.

Nothing on the sheet is boxed. A box means Ilya is speaking, and that shape is reserved for inside the app (Dann 2026-12-03 20:58).

## 4. The strings

**Keys that stay unchanged**, both languages, no edit: `welcome.title`, `welcome.lead`, `calib.welcome.beginButton`.

**Keys that change or arrive.** Every French value below is Dann's, ratified 23:04, and is copied from board D; do not retype it from this brief if the board and this brief ever disagree, because the board is the ratified thing.

| key | en | fr |
|---|---|---|
| `welcome.caution` | `Confirm everything with your teacher or coach.` | `Vérifiez tout auprès de votre professeure ou professeur, ou de votre coach.` |
| `welcome.credit` | the credit sentence, with three links: `dannmitton.com`, Grayson's dissertation handle, and Dann's own handle | as board D sets it |
| `welcome.madeIn` | `Made with love in Canada, in English and French.` | `Fait avec cœur au Canada, en anglais et en français.` |
| `welcome.licenceShort` | see the desk's change below | see the desk's change below |

**`welcome.madeIn` gains a full stop** in both languages. It had none; the ratified sheet sets it as a sentence of its own on its own line. Change the string and its pin in `src/lib/welcome-strings.test.ts` in the same step.

**THE DESK'S ONE CHANGE TO THE RATIFIED TEXT, and the reason, under `CONTRACT.md` §1 item 11a.** Board C's licence line reads `Free and open source under the GNU Affero General Public License, version 3.` The sheet that ships today displays `© 2026 Dann Mitton`, which Dann ruled into both languages on 2026-11-15 13:20, and dropping it changes what the program displays about its own licence. So the shipped line carries the copyright:

- en: `Free and open source, © 2026 Dann Mitton, under the GNU Affero General Public License, version 3.`
- fr: `Gratuit et à code ouvert, © 2026 Dann Mitton, selon les termes de la licence publique générale GNU Affero, version 3.`

The no-break space before the numeral is ` `, as `welcome.licence` already sets it. **The licence name is a link to `https://www.gnu.org/licenses/agpl-3.0.html`**, `target="_blank" rel="noopener"`, which is the desk's: the Guide is not reachable by anchor from a modal, and the app links nowhere else for the licence text. The full notice, copyright and the name-and-icon carve-out included, already lives in the Guide in both languages (`GuideContent.svelte:296` and `:606`) and is untouched.

**Keys that leave the sheet.** `welcome.band`, `welcome.method`, `welcome.maker`, `welcome.licence`. Delete the first three outright: the band word is gone with the head, and the method and maker lines are folded into `welcome.credit`. **Do not delete `welcome.licence`**: it is the full notice and the Guide's own paragraphs are its twins; leave the key in place with a comment naming this brief, or delete it only if a grep shows no reader. Report which you did.

**`welcome.body`, the 83-word paragraph, MOVES. It is not deleted.** Dann ruled it off the sheet on 2026-12-03 21:38, transcribed as written: *"the 83-word paragraph does not stay on this sheet"*, and ruled its destination the same minute: the Guide's How Ilya Works. **Move the ratified text whole, both languages, into `GuideContent.svelte` under `<h2 id="guide-how">` and its French twin.** This is ratified prose moving house, so no new French is written and none is drafted: take the English from `welcome.body`'s `en` and the French from its `fr`, strip the `<strong>` wrapper on its last clause if the Guide's own paragraphs carry none, and keep every `<em>` and every link. Place it as the section's first paragraph unless a line read of the section shows a better seat, and say which you chose and why.

## 5. The vowel-space detail

**It is a true crop of Ilya's own vowel-space chart, drawn from the chart's own numbers. It is not an illustration and it is not to be redrawn by eye.** An invented version was refused by Dann on 2026-12-03 21:56.

Board C holds it as a finished `<svg>`. **Ship that SVG as it stands**, copied from the board, with these constraints:

- Keep every coordinate, radius, fill, `fill-opacity`, and `mix-blend-mode: multiply` exactly as the board has them.
- Keep `aria-hidden="true"`. The sheet's meaning does not depend on it.
- **The last leg of the dashed line is the desk's invention, not the hull**, and `design-system-ilya_r1_2026-12-03.md` ruling 25 records why. Carry a comment in the component saying so, so a later reader does not take the whole line for measured data.
- The rest of the drawing is true to the tree, and the component's comment names its sources: zone colours `app.css:166-172` and `:52`; fill opacities `ChartLayers.svelte:60`; the equal widths from `FR2_HALF_SPAN_SEMITONES`, `voice/chart/zones.ts:41`; bands `voice/engine/plausibility.ts:75-82`; margins `:85-88` and `:170-172`; the fR2 template `voice/engine/stand-ins.ts:46`; the projection `voice/chart/geometry.ts:139-141`.

**Do not compute the chart at runtime.** The sheet is shown before any voice exists, the drawing is one fixed crop of one profile, and a runtime computation would make a first-visit screen depend on the voice engine. If you believe the SVG should instead be generated at build time, say so in your report and do not do it.

## 6. What is deleted

- `src/lib/components/Welcome/WelcomePlate.svelte`, `welcome-plate.ts`, `welcome-plate.test.ts`.
- `src/lib/components/Welcome/welcome-motion.ts`, `welcome-motion.test.ts`.
- The station list, the head band, the scrolling `.body` region, and the duplicated `.fines` block from `WelcomeSheet.svelte`.

**A grep across `src` and `e2e` on 2026-12-03 found the plate and the motion are read only inside `src/lib/components/Welcome/`.** Run that grep yourself before deleting and report what it returned. **The bridge refuses `rm`**: if you are working through it, move a file into `_to_delete/` and say so; in a cloud clone, delete normally.

**The leaving animation stays.** `LEAVE_MS` 260 and `SHEET_LEAVE_MS` 180 live in `welcome-motion.ts` and are pinned by `welcome-sheet.test.ts:26-38` and by the prototype. Moving them: put the two constants in a new `welcome-leave.ts` beside the component, keep the names, and repoint both tests. Do not change the numbers.

## 7. What is kept, and must not regress

Everything in the component's own header comment that is not about the plate or the motion. Named so you do not have to infer it:

- Portaled to `<body>` over a full-viewport scrim at `z-index: 9400`, a `div role="dialog" aria-modal="true"`, never a native `<dialog>` (`ENVIRONMENT.md`, "`app.css:93` BREAKS NATIVE MODALS").
- `.app-shell` goes `inert` while the sheet stands.
- Focus is trapped. **Escape does nothing.** The singer must choose Begin.
- `ilya:welcomeSeen` is written by Begin and a returning browser never sees the sheet (`src/lib/welcome-seen.ts`).
- After Begin, focus lands on a real control in the header, never on the document (`focusFirstControl`).
- The sheet never prints.
- It does not hold the dictionary back.
- **Where focus lands when the sheet opens**: today it is `.body`, the scrolling text, because at 1280 by 600 the text overflowed and no key scrolled it. **The new sheet has no scrolling text.** Land focus on the sheet itself and report what you did; `e2e/welcome-sheet.test.ts:213-247` is written against the old scroller and will need rewriting either way.

## 8. The phone, and this part is the desk's

The ratified boards are 760 by 560 and say nothing about a narrow window. **DESK DEFAULT, his to overrule, and the walk is where he rules on it:**

- Below 700 px the sheet is one column. The detail keeps its top-left bleed at a smaller scale, so it reads as the same picture rather than a different one.
- The wordmark, tagline, and caution keep their right edge. That edge is the sheet's hierarchy and it survives the narrowing.
- The foot's two paragraphs stop being justified below 560 px, because 11 px justified in a narrow measure opens rivers.
- **The dissertation title's `white-space: nowrap` is dropped below the width at which it overflows its measure.** Dann ruled the title does not break on 2026-12-03 22:02, and the design file already records that the fix is brittle and that the durable form is NOT ESTABLISHED. Find the width by measuring, not by guessing, and report it.
- Begin stays reachable without scrolling on a 390 by 844 iPhone. `src/lib/voice/VoiceTypeFirst.svelte:82` records that this has bitten before.

## 9. Done when

Every one of these is a measurement, not a description.

1. `pnpm check` is clean, and `pnpm test` passes with no test skipped that was not skipped before. Report both figures against the baseline in `STATE.md`'s floor paragraph.
2. `src/lib/welcome-strings.test.ts` passes, rewritten to the new key set, and still proves every string against a ratified source. **Its current source of truth is two prototype HTML files under `docs/sessions/welcome-sheet/`. Those prototypes are superseded.** Point the test at the two ratified boards instead, copied into `docs/sessions/welcome-sheet/` as `ilya-welcome-2026-12-03-en.html` and `-fr.html`, byte for byte from the artifact. Report their md5s.
3. `src/lib/language-switch.test.ts` passes unchanged.
4. `e2e/welcome-sheet.test.ts` passes, with the plate and station-label tests removed and a test added that the sheet shows the caution, the credit, the Canada line, the licence line, and Begin, in both languages.
5. A screenshot of the shipped sheet at 1280 by 800 and at 390 by 844, in both languages, four pictures, filed in `docs/sessions/`. **A pixel comparison against board C is not the test**; the test is that every element of section 3 is present, in that order, with the type sizes and colours of section 3.
6. `git grep -n "WelcomePlate\|welcome-plate\|welcome-motion"` returns only what section 6 leaves standing.
7. The 83-word paragraph appears in the Guide, both languages, and `welcome.body` has no reader on the sheet.

## 10. Constraints

- **No agent commits and no agent stages** (`CONTRACT.md` §4). Dann merges.
- One branch, `cloud-lane-104`, cut by Dann from the tip. Never `Shane`, never `main`. No pull request.
- Do not touch `src/lib/voice/chart/`. The detail is a copied SVG, not a call into the chart.
- Do not change `welcome-seen.ts` or the `ilya:welcomeSeen` key.
- House style for every comment and every string you write: Canadian spelling, Oxford comma, no em dashes, sentence case headings, no `simply`, `just`, `easy`, or `straightforward`, no exclamation marks.

## 11. What you could not establish

Write this section in your report, and leave it in even if it is empty. Name every place you inferred rather than read, every file you could not open, and every number you took from this brief rather than from the tree. **NOT ESTABLISHED beats a complete invented answer.**

The desk's own open items, so you do not spend time closing them:

- Whether the Guide's How Ilya Works is the right seat for the moved paragraph, as against a new subsection. Dann ruled the destination, not the position.
- The width at which the dissertation title must be allowed to break. Section 8.
- Whether `welcome.licence` has any reader left once the sheet stops using it. Section 4.
