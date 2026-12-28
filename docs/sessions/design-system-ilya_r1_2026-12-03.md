# Ilya's design system, r1 draft

Written by the desk 2026-12-03 20:3x, during Dann's aesthetic pass. **A DATED DRAFT, not ratified**, under `CONTRACT.md` §5 ("keep design documents as dated drafts until he says they are ready"). It is the done-when of every lane in the pass, the way `catalogue-shared-properties_r1_2026-11-22.md` is for the three documents.

## What Dann asked for, in his words

2026-12-03 19:4x, transcribed as written: *"I want to have an aesthetic  pass over the entire GUI... if you look at this screen shots you can see miultiple font faces and multiple sizes. If this variety is justified by a hierarchy, I cna understand? But I'm not sure all of the typefaces serve an ordered design economy?"* And 20:23: *"Calm Authotiry communicated with standardized elements that still feels warm but communicates authority and heklpfulness."*

## What he ruled, 2026-12-03

1. **Two registers bound by one shared scale**, 19:57, transcribed as written: *"the WYSIWYG is print-true in appearance. The control surfaces are free to adopt a clean, helpful, modern appearance without needing to inherit verbatim traits from the WYSIWYG content."*
2. **The pass goes before plan groups B and E, and before C1's WCAG audit**, 19:52 (*"Exactly right with the reaonibg behind reordering the task list"*).
3. **CHOOSE over FIT on the type ratio**, 20:28: a ratio picked for deliberate effect rather than fitted to what Ilya already has.
4. **The five names keep their capitals.** The desk looked for a sourced case against them at his invitation of 20:26 and could not build an honest one.

## The measured state, 2026-12-03, `apps/web/src`

| what | measured |
|---|---|
| distinct `font-size` values | **81** (54 convert cleanly to px; 27 use em, pt, cqw, clamp, min, max, var, 9 carry `!important`) |
| adjacent gaps of 1px or less, among the 54 | **50 of 53** |
| distinct `border-radius` values | **31** (999px at 28 sites, 4px at 22, 3px at 16, 50% at 14, 12px at 10) |
| spacing declarations / distinct values | **635 / 47** |
| spacing moving more than 1px onto a 4px grid | **215 of 635** |
| `text-transform: uppercase` declarations | **34** |
| distinct `line-height` values | 12, commonest `1` (33), `1.4` (30), `1.35` (16), `1.5` (15), `1.45` (15) |
| face tokens | `app.css:23-25`, three; `:183-184` names `--font-body` serif and `--font-ui` sans, enforced nowhere |
| `body` | `app.css:203-206`: `--font-sans`, `line-height: 1.5`, no size, so the root size is the browser's 16px |
| the page's serif reading text | `BlankState.svelte:90-93`: 14px, line-height 1.45 |

**The finding under all of it: 81 sizes with 50 of 53 gaps at or under a pixel is not a hierarchy and not a set of sizes. It is a continuum, and a continuum carries no hierarchy, because no eye ranks 9.92 against 10.**

## The type scale. RULED ratio, DESK DEFAULT base and rounding

**Minor Third, ratio 1.2, base 16, seven steps.** Dann chose the ratio at 20:28. The base is the desk's: 16 is the browser root the `body` rule already inherits, so `1rem` is the base and the rem arithmetic stays honest, and it raises the page's reading text from 14px, which is an interface size on a print-true document.

Exact steps are 9.26, 11.11, 13.33, 16, 19.2, 23.04, 27.65. **Rounded for use, DESK DEFAULT:**

| step | px | rem | register and role |
|---|---|---|---|
| 7 | 28 | 1.75 | page: document title |
| 6 | 23 | 1.4375 | page: section heading |
| 5 | 19 | 1.1875 | page: subheading · chrome: station title |
| 4 | 16 | 1 | page: reading text · chrome: primary control text |
| 3 | 13 | 0.8125 | page: caption, metadata line · chrome: body and label, the workhorse |
| 2 | 11 | 0.6875 | page: fine print · chrome: small label |
| 1 | 9 | 0.5625 | **RESERVED, see below** |

Rounding moves each step by at most 0.35px from the exact ratio and keeps 28 exactly where Ilya's largest already sits. Measured against the exact scale, 11 of the 54 move by more than a pixel, mean 0.72px, max 2.06px.

### What collapses onto each step

- **9.26**: 7.2, 8.0, 9.0, 9.5, 9.6, 9.92, 10.0
- **11.11**: 10.4, 10.5, 10.88, 11.0, 11.0, 11.2, 11.5, 11.52, 12.0, 12.0
- **13.33**: 12.48, 12.5, 12.8, 13.0, 13.0, 13.5, 13.6, 14.0, 14.0, 14.08, 14.4
- **16.0**: 14.72, 15.0, 15.0, 15.2, 16.0, 16.0, 16.8, 17.0, 17.0
- **19.2**: 17.6, 18.0, 18.4, 18.7, 19.0, 19.0, 19.2
- **23.04**: 21.6, 22.0, 22.0, 22.4, 24.0, 24.0, 25.0
- **27.65**: 25.6, 28.0, 28.0

### Step 1 is reserved and the desk recommends dropping it. DESK DEFAULT, his to overrule

Step 1 exists only because Ilya carries sub-10px text, including 7.2px. Nothing defends 7.2px type, and C1's audit would raise it. **Dropping step 1 raises its seven occupants to 11, a move of 1.1 to 3.9px, and the scale becomes six steps.** NOT ESTABLISHED: which seven sites they are and whether any is a legitimate micro-label.

## The two registers

| | the page | the chrome |
|---|---|---|
| what it is | a printed document a singer reads and prints | an appliance she operates |
| face | Source Serif 4 (`--font-body`, `app.css:183`) | Source Sans 3 (`--font-ui`, `:184`) |
| steps used | 7, 6, 5, 4, 3, 2 | 5, 4, 3, 2 |
| reading text | step 4, 16px | step 3, 13px |
| surface | `--paper-cream #F0EBE0` (`app.css:78`) | **NOT the paper cream. See the finding.** |

**What binds them is the shared scale, not the colour.** Established from NN/g's Gestalt proximity article, read in full 2026-12-03: proximity can overpower competing visual cues such as similarity of colour or shape, and is one of the most important grouping principles. Its limit, stated because the source states it: NN/g describes no quantitative test of that comparison and gives no measurements or ratios.

**Source Serif 4 and Source Sans 3 are one superfamily, which is a stronger binder than colour and Ilya already owns it.** Material 3 makes the same move for a different reason: it sets a brand typeface for the larger styles to focus on expression and a plain typeface for the smaller ones to focus on readability. Ilya's cut, page against chrome, is the cleaner one, because large-against-small is a proxy for a distinction and page-against-chrome is the distinction.

## The cream finding

`app.css:79` sets `--paper-light: #F5F1E8`. The `frontend-design` skill's calibration list names, as the first trait current AI-generated design clusters around, a warm cream background near `#F4F1EA` with a high-contrast serif display. Channel by channel `--paper-light` is 1, 0, and 2 away from it, and Ilya's display face is a serif. Two of that trait's three legs; the third, a terracotta accent near `#D97757`, Ilya does not have.

**The resolution is not to change the paper.** On the page the cream is earned: it is paper, simulated for a print-true document, which is a reason. In the chrome it is inherited, and inheritance is what makes a colour read as a default rather than a decision. **The cream stays on the page and leaves the control surfaces.** This is Dann's own two-register ruling arriving from an unexpected direction, and it is the most visible single change available in the pass.

## Spacing. PROPOSED here; built 2026-12-26 as ten steps, 2 4 8 12 16 20 24 32 40 48 (`app.css`, held by `spacing-scale.test.ts`)

Carbon ships thirteen tokens: 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160px, built on multiples of two, four, and eight with no fixed ratio. On grouping it says elements placed near each other are seen as related, more space weakens that perceived relationship, space can mark off groups without dividers, and extra space around an element raises its perceived importance. **It gives no token pairs for within a group versus between groups, and neither does any other major system the desk read.** The rule everyone quotes, that space between groups exceeds space within them, is stated nowhere numerically.

**Ilya against a 4px grid: 215 of 635 declarations move by more than a pixel.** The off-grid pile has one cause, rem values that are not quarter-rem: 0.3rem gives 4.8, 0.35rem gives 5.6, 0.4rem gives 6.4, 0.6rem gives 9.6, 0.7rem gives 11.2, 0.9rem gives 14.4.

**So the two halves of this pass are not alike, and the desk had assumed they were.** Type is a near-free rename. Spacing is not: a third of its declarations move visibly, and spacing is the cue that carries grouping, which the research calls the strongest one. **The expensive half is the important half.** Type goes as one mechanical lane with a tight done-when and no taste in it. Spacing goes screen by screen with a look at each, because every one of those 215 is a judgement about what belongs with what, and Dann's eye is the instrument there.

## Open, and named

- **The button form.** 31 radii with 999px at 28 sites and 4px at 22, so capsules and squircles are mixed with no rule. Dann's own question, 19:4x: one form for the whole app, or one for system controls and one for document verbs. NOT ANSWERED.
- **The squircle's meaning.** It is tethered to "Ilya is speaking". If the button form takes a different shape, the squircle is freed back to that one meaning. PROPOSED.
- **Line-height.** 12 values, no system. The `frontend-design` skill: serif body takes more line-height than sans, and line lengths stay under 80 characters with serif allowed slightly longer. Ilya's line lengths are NOT MEASURED.
- **One accent per screen.** Dann raised 60/30/10 at 20:16. It cannot transfer as written because Ilya's station hues are identifiers, not accents, and a hue that means "you are in VOICE" cannot also mean "look here first". PROPOSED, not researched: the ratio applies if the accent is spent on one thing per screen and never on an identifier.
- **The eyebrow labels.** `InsightsShares.svelte:98-106` sets 0.65rem, uppercase, `letter-spacing: 0.12em`, tertiary ink, weight 600. The skill names a tracked-out all-caps eyebrow above every heading as template chrome. **A second fault in the same lines:** `:39` makes the label an `h4` and `:41` makes the actual question a `legend`, so the decorative label is the document's heading. That one reaches C1 as well.
- **The five names' capitals are KEPT, and their mechanism is a defect.** `i18n.ts:210`, `:228`, `:232` hold `'TEXT'`, `'MELODY'`, `'INSIGHTS'` as literal capitals, and 43 string values begin in capitals. Capitals applied with `text-transform` keep the original text for screen readers; typed capitals are received as typed, and some screen readers in some configurations spell a short run of capitals letter by letter. WCAG has no guideline on all-caps, so this is quality and not compliance. **The repair keeps the look exactly: store the names mixed case, set the capitals in CSS.** Scope: the chrome, where the name labels a control. In the Guide's and Learn's prose the names stay as Dann typed them. NOT ESTABLISHED: whether any screen reader actually spells these six words.

## Sources, with what each established and what it did not

| source | read | established | did not establish |
|---|---|---|---|
| NN/g, "Gestalt Principle of Proximity" | in full, 2026-12-03 | proximity groups, and can overpower colour and shape | any number; it carries no measurements or ratios, and no cited studies |
| Faraday, "Visually Critiquing Web Pages" (DePaul) | in full, 2026-12-03 | the entry-point order: motion, size, images, colour, text style, position; position is the last variable and only a tiebreaker; Yarbus's eye tracking for size | nothing about spacing values |
| Material 3, type scale tokens | in full in the browser, 2026-12-03 | Major Second 1.125 from base 14; 15 styles in five groups; "no single product will use all the styles"; "avoid small differences"; brand face for large styles, plain face for small | nothing about Ilya |
| Carbon, spacing overview | in full, 2026-12-03 | the thirteen tokens; built on multiples of 2, 4, 8; the grouping mechanism | within-group versus between-group token pairs |
| `frontend-design` skill | in full, 2026-12-03 | the AI-tell calibration list; Bringhurst as the authority for the page register; line length under 80; serif takes more line-height | nothing measured about Ilya |
| Tinker, all-caps reading speed | NOT READ IN FULL | nothing; the 13 to 20 per cent figure reaches the desk through a secondary source only | whether it applies to short proper names rather than running text |

---

# RULED 2026-12-03, 20:28 to 20:50, and the lane plan

## What Dann ruled after r1 was written

5. **CHOOSE, ratio 1.2 (Minor Third)**, 20:28, over FIT at 1.125.
6. **Two button forms, shape tied to function**, 20:35 and 20:37, transcribed as written: *"I feel like we can associate the shapes with their functions. The user may never ever consciously register the differecne but we will pout it there anyway"*; then *"OK so chips versus actions. / two"*.
7. **Integer values throughout, carried in rem**, 20:44 and 20:45: every size, line-height, spacing and radius is an integer px at a 16px root, declared in rem so a reader's own font-size setting still works, with the integer in the token's name and its comment. A decimal appears only where a measurement forces one and carries a comment saying what forced it. The stave, the music face and the IPA face are that exception: they sit by metrics, not on a grid.
8. **DROP the step below 11px**, 20:49. The scale is six steps.

## THE TYPE SCALE, ruled

Minor Third, ratio 1.2, base 16, **six steps**. Integer px at a 16px root, declared in rem.

| token | px | rem | page register | chrome register |
|---|---|---|---|---|
| `--text-6` | 28 | 1.75 | document title | |
| `--text-5` | 23 | 1.4375 | section heading | |
| `--text-4` | 19 | 1.1875 | subheading | station title |
| `--text-3` | 16 | 1 | reading text | primary control text |
| `--text-2` | 13 | 0.8125 | caption, metadata | body and label, the workhorse |
| `--text-1` | 11 | 0.6875 | fine print | small label |

**Line-height pairs, integers at the same root.** The page's body is 16 over 28, which is the ratio 1.75 the Guide already renders (measured on the rendered page, 2026-12-03: 16.8 over 29.4 across 62 paragraphs, 74 to 78 characters a line in a 624px measure). The chrome's body is 16 over 24. Each register declares its own line-height for a shared size; that is what two registers means in practice.

**The dropped step raises seven sites**, the lowest being `+page.svelte:4759`, `.gt-col-sub` at `0.45rem`. **`gt` is the glyph table in LEARN** (`LearnContent.svelte:208-213`: Cyrillic majuscule and minuscule in serif, serif italic, and sans), which is why Noto Serif and Noto Sans ship. It is singer-facing. **If the table cannot hold 11px, the table's layout changes, not the type.**

## THE SHAPE VOCABULARY, ruled

| shape | radius | means |
|---|---|---|
| square | `0` | the page, and anything that prints |
| chip | `6px` | a value you can change |
| squircle | `12px` | Ilya is speaking. Never a control |
| capsule | `999px` | an action: press it and something happens |
| circle | `50%` | one of a set to choose, and the dot as a node |

The capsule is Dann's N.108 ruling of 2026-09-03 (`RootPanel.svelte:202-206`). **The squircle stops being a button anywhere it currently is one.** Measured: 18 of 27 button rules are already the capsule; the nine departures are three chip families at 12px, 10px, and 10px, a 22px vowel button, and a 4px, 3px, 8px and 50%.

## THE CHROME SURFACE, DESK DEFAULT

`--drawer-bg: #FAF8F5` (`app.css`, "UI Background — drawer, panels") is the chrome's surface and stays. The paper cream does not enter the chrome. **Measured drift to repair: in `lib/components/Drawer/`, `var(--paper-cream)` appears 5 times, `var(--drawer-bg)` twice, and a hard-coded `#faf8f4` 3 times**, the last being the token misspelled by one unit in the blue channel.

## THE LANES, in order

Dependencies are real only where named; everything else floats.

- **L1. The type scale.** Six tokens with their line-height pairs, all 54 sizes mapped onto them, the 27 non-rem/px values converted, step 1's seven sites raised, `!important` removed where the scale makes it unnecessary. Mechanical, no taste. **Done when:** no `font-size` in `apps/web/src` is outside the six tokens except the metrics exception, each exception carrying its comment. **Blocks L4 and L7.**
- **L2. The shape vocabulary.** The 31 radii assigned site by site by reading each one; `999px`/`9999px` and `12px`/`0.75rem` unified; the squircle removed from any control. **Done when:** no `border-radius` is outside the five, each exception commented.
- **L3. The chrome surface.** The eight drifted sites in the Drawer move onto `--drawer-bg`. **Done when:** `var(--paper-cream)` appears zero times under `lib/components/Drawer/`.
- **L4. Spacing.** Screen by screen, with a look at each, because each of the 215 declarations that move is a judgement about what belongs with what. **Dann's eye is the instrument.** Not a mechanical lane and must not be briefed as one.
- **L5. The labels.** The 34 `text-transform: uppercase` declarations minus the ruled five names. Includes the heading-structure fault at `InsightsShares.svelte:39` and `:41`, where the decorative label is an `h4` and the real question is a `legend`. **Overlaps C1.**
- **L6. The five names' mechanism.** `i18n.ts:210`, `:228`, `:232` and the other 40 literal-capital values move to mixed case with the capitals set in CSS, in the chrome only. The Guide's and Learn's prose keeps them as typed. **The look does not change.**
- **L7. The splash screen.** Dann's own report of 2026-12-03: *"cluttered and reads as less expensive and less professional"*. Design work, his taste, after L1.

## Where it sits

Before plan groups B and E, and before C1, ratified by Dann 2026-12-03 19:52. `../sessions/plan-desk-road-to-the-walk_r2_2026-12-02.md` is the guiding document; this pass enters it as a new group.

---

# RULED 2026-12-03, 20:56 to 21:17: the box, the welcome sheet, and the mark

## 9. APPARATUS IS NOT BOXED AT ALL. Ruled by Dann 20:58

Transcribed as written: *"No, I don't belive the apparatus texts need a shape. Can they appear without a shape? Is that in iteself a signal that is helpful to the user?"* **So the vocabulary loses a shape rather than gaining one. A box means Ilya is speaking. Everything else is unboxed and grouped by space.** Grounded in Carbon's spacing overview, read 2026-12-03: space can mark off groups of associated information without dividers.

**Desk clause, marked as the desk's:** a floating control surface may carry a surface colour and a shadow rather than an outline where it must separate itself from the page. No radius, no border, nothing mistakable for Ilya speaking. The transposition ruler already has such a surface (`rgba(250, 248, 243, 0.97)`, recorded in `loupe.ts`'s three-sharps account).

**Consequence:** L2 shrinks. Most of the 31 radii resolve to no shape rather than to one of five.

## 10. THE SQUIRCLE'S TEST, in his words. Ruled 20:56

*"JKust text where it is reasonable to take it as Ilya speaking insstructively or helkpfully"*. Measured the same minute: of 14 sites carrying the squircle's radius, roughly four are Ilya speaking (`InsightsPane.svelte:621`, `BlankState.svelte:84`, `OutsideNote.svelte:56`, `WelcomeSheet.svelte:337`) and ten are apparatus. `OutsideNote.svelte` already has the grammar right without being told: its box is the squircle at `:56` and its button the capsule at `:82`.

**Open to a look, not a grep:** `CalibrationWizard.svelte:1068` and `:1105`, the ritual's two panels, which are either apparatus she operates or Ilya guiding her.

## 11. RADIUS IN PX, AN EXCEPTION TO RULING 7. Desk default, argued and not slipped past him

Type and spacing in rem so they answer to a reader's own font-size setting. **Radius in px**, because a corner is an affordance rather than content and the vocabulary rests on 6 against 12 being told apart at a glance. Material declares corner radius in density-independent pixels and Carbon in px, while both give type and spacing in rem. **Measured cause:** all 14 squircles compute to 12px today, ten written `12px` and four `0.75rem`; nothing sets a font size on `html` or `:root`, so they agree at a 16px root and diverge at any other, which is exactly the reader ruling 7 protects.

## THE WELCOME SHEET

**Dann's report, 21:00, transcribed as written:** *"that welcome sheet is a mess and can use some streamlining... We want Calm Authority fromt he beginning and instead we have a disordered traffic jam."* And his taste, stated: *"I love deliberate assymetry and Scandinavian colour blocking as visual languages for grpahic design."*

**THE DIAGNOSIS, from Faraday's ordering.** The sheet carries ten elements: tagline, fallibility warning, the bundle paragraph, the plate, three document names, the method credit, the biography, the licence paragraph, the language toggle, and Begin. **Faraday puts images third for the eye's entry point and text fifth, and position last. With ten elements and nothing dominant, there is nowhere for the eye to go.** Dann, 21:07: *"This articulates my instinct in asking for this work"*. **So the content cut comes before any drawing. Rearranging ten things yields a tidier traffic jam.**

**Why colour blocking fits here and nowhere else in Ilya:** the station hues mean place, and a singer on the welcome sheet is not in any station yet. It is the only screen where the hues identify nothing and are free to be fields.

### Ruled on the sheet

- **21:11, the five labels: none.** Reversed from "label all five" at 21:09. *"Let's let the colours abstract their meaning and allow progressive discovery to build the semiotic associations"*. **The condition is met and was checked:** `HeaderBar.svelte:79`, `:84`, `:89` set `--tab-jewel` from the jewel tokens, so the destinations wear the same colours. **Gap the desk is carrying:** some surfaces reach for the ink variant instead (`InsightsPane.svelte:489`, `--rose-ink`).
- **21:11, "Made with love in Canada, in English and French" stays at the bottom** as a statement of character, and leaves the fine print it is currently set with. Measured: the footer renders 12.5px, line-height 18.75, Source Sans 3, `--ink-tertiary`, the only sans text in a serif sheet.
- **The licence: one line and a link to the Guide's Licences and Acknowledgments, DESK RECOMMENDATION, not yet ruled.** Argued down: an aperture scroll (a scrollbar on a splash, a scroll inside a scroll on a phone) and an accordion (fragments the bottom edge where Begin lives). **NOT ESTABLISHED and not the desk's to settle: whether that paragraph is doing legal work.** The GPL family requires an interactive program that displays Appropriate Legal Notices to keep displaying them. **This joins the `NOTICES.md` thread so the wording is decided once, for the welcome sheet, `NOTICES.md` and the Guide together.**

### MEASURED: the stripes do not separate, and no arrangement fixes it

Adjacent-band contrast as the plate draws them (sage, lavender, rose, slate, cobalt): **1.08, 1.00, 1.54, 1.43**. Lavender `#6C4D8C` and rose `#7C4E59` have relative luminances of 0.1039 and 0.1046.

**Dann asked whether a less saturated tier would separate better. It does not. Lavender and rose sit at 1.00:1 in EVERY tier: jewel, base, head, desk and wash.** The two families were built to the same lightness at every step. **And reordering barely helps: the best of all 120 orders leaves a worst adjacent pair at 1.08:1 for the jewels and 1.03:1 for the head tier**, because five of the hues are deliberate peers in lightness.

**So the only fix is separation by space, which is Dann's own earlier proposal.** Separated, each shape carries 8:1 to 17:1 against the sheet and no two need differ from each other. One consequence if a lighter tier is used anyway: white on the head tier is 1.56:1 at worst and dark ink on it is 9.55:1, so the letter flips from cream to ink.

### THE MARK, and a gap found by opening the file

**Ilya has three marks today:** `[Ilya]` in Latin brackets in the header, «Илья» across five bands on the welcome plate, and **«ё» as the app, tab and home-screen icon**.

**The icon files were never regenerated from the plate.** `apps/web/static/icons/` and `favicon.png` were last touched by `49acfaba`, 2026-03-05, "Add PWA manifest, service worker, icons, and install prompt". All five carry «ё». The plate exists only as `WelcomePlate.svelte` and `welcome-plate.ts`; nothing exports it, and `apps/web/scripts/` holds no icon-generation script. **Dann believed the update had shipped; the design exists and the PNGs do not carry it.**

**Desk recommendation, against Dann's proposal of «И» and for «ё»:** (1) «ё» is already the mark, so «И» makes a fourth rather than consolidating three into one; (2) «ё» carries Ilya's own subject, taught twice in LEARN at `LearnContent.svelte:754` ("Repérer le ⟨ё⟩ manquant") and `:889` ("⟨ё⟩ est toujours accentué"), appearing 76 times in that file, where «И» teaches only the first letter of a name printed in Latin beside it; (3) Dann's own backward-N objection lands on «И» and not on «ё», which has no Latin lookalike. **Cost, stated: «Илья» shows a singer the name's Cyrillic spelling, which the Guide can carry in a line.** NOT RULED.

## L8. The icon lane, new

Whichever mark wins is generated into `favicon.png`, `icon-192`, `icon-512`, `icon-512-maskable` and `apple-touch-icon`. **Nothing in the repository does that today.** Its own lane, because it rides on no other.

---

# RULED 2026-12-03, 21:26 to 21:39: the welcome sheet becomes a poster

## 12. DOMINANCE COMES FROM COLOUR, NOT SIZE. Ruled 21:26

The sheet already attempts dominance by size at 2.02:1 (headline 34px against body 16.8px, measured on the rendered page) and does not achieve it. A field is the device that makes one element first regardless of what surrounds it.

## 13. THE SHEET SPEAKS THE CHROME'S LANGUAGE. Ruled 21:38

Source Sans 3, poster register, not the page's serif. **Consequence:** with the paragraph cut the sheet is entirely sans and nothing on it is boxed, so the squircle stays reserved for where Ilya speaks inside the app.

## 14. THE 83-WORD PARAGRAPH LEAVES THE SHEET. Ruled 21:38

Transcribed as written: *"the 83-word paragraph does not stay on this sheet"*.

**MEASURED, and it is what decided it.** The sheet carries 148 words, of which 83, **56 per cent**, are that one paragraph. Dann's own two references (a Bern exhibition poster, cream and deep forest green; a blue-and-white Swiss study) carry about sixty and about eight words respectively, almost none of it continuous prose. **No arrangement of an 83-word paragraph looks like either. The copy was the constraint, not the layout.**

**The split, a desk draft that stands unless he objects.** Stays: "Ilya can make mistakes." and "Confirm anything Ilya tells you with your teacher or coach before you rely on it." Moves to the Guide's How Ilya Works: the four-module sentence, "Any of these steps can go wrong", and his early-consultation framing.

**The sheet is now 80 words against 148. Consequence he was told: the credit line is now the longest text on it at 33 words.**

## THE THIRD-PARTY ROUND, 2026-12-03 21:31 to 21:35

Dann asked for a prompt to take to ChatGPT and supplied two poster references afterward. **The prompt the desk wrote still named «ё» as the mark; see the correction below.**

**Its one idea worth adopting, and it is better than the desk's:** make the warning the visual event rather than the product description. The headline says what Ilya is; the warning says what the singer owes herself.

**Three faults.** It set headline and warning both at 28/34, which is a tie rather than a hierarchy. It said the fields were fine "subject to a final contrast check" and ran none. And its board is reference pulls, cited to kimi.ai, dribbble.com and vgs-sg.ch, not designs made for Ilya. **Its section 4 told him to retain all supplied copy and specifically not to cut the four modules, which is why none of its directions could resemble the posters he then sent.**

**What the Bern poster gives, structurally:** one flat field with a hard geometric edge against a near-white ground, an empty middle, and three columns of short labels over figures divided by hairlines at the foot. That strip is the answer to the sheet's footer: credit, then Canada and licence, then Français and Begin. **Its palette is already Ilya's: cream against deep forest green is `--paper-cream #F0EBE0` against `--sage-jewel #45693C`.**

## CORRECTED ERROR, 2026-12-03 21:31, under rule 5

**The desk took the shipped PNG as Ilya's mark and argued from it against Dann's proposal of «И».** `apps/web/static/icons/icon-512.png`, opened twice this session, is «ё» cream on sage. **Dann, 21:31: *"the ë is inaccurate: We use the Cyrillic-i, И"*.** So the mark is «И», the first letter of «Илья», and the desk's case for «ё» rested on a nine-month-old file rather than on the design.

**This makes L8 worse, not better.** The five icon files do not carry a stale version of the mark; they carry a different letter. Until that lane runs, the mark on a singer's home screen, in her tab, and on an install is wrong.

## The three desk studies, and why they failed

`https://claude.ai/artifact/4Kk6BjfBqCGkeviBR4BQx2`, three artboards varying only where the colour field sits. **Dann, 21:31: *"No, these are all still too busy."*** The desk had cut eleven elements and kept a six-line paragraph, a three-line credit, a two-line footer and five colour chips, then called the sheet quiet. **The cut had not gone far enough, and the word count is why.**

## 15. THE WORKING MODEL IS SETTLED. Ruled 21:52 to 21:56

**The layout Dann specified, 21:52, transcribed as written:** *"Lets try an adaptation of the first one with the ë. Replace a floating Francais button in the top left. under it, flush right, in largest point sixe: Ilya. Under that, the necessary text. Top left, how about an abstrqacted detail of the vowel space chart that has our colour story? Canadian flag, not just a maple leaf please. Hyperlinked text"*. Corrected 21:53: *"top roight for the Francasi button sorry"*.

**It is built as `project/C-OffsetBlock.dc.html` in artifact `1ae95bce-dad5-4efd-9b61-d0ebb2cee673`, `https://claude.ai/artifact/4Kk6BjfBqCGkeviBR4BQx2`, and he ruled it in at 21:55: *"The third one is our working model."*** The real Canadian flag is the one already in the tree, read from `../../apps/web/src/lib/components/Welcome/WelcomeSheet.svelte:202-206`, `viewBox="0 0 9600 4800"`.

**THE TITLE TAKES THE SANS, not the serif. Ruled 21:55:** *"for the title ILya I like the font from the middel example"*. **MEASURED, this session:** the middle artboard `project/B-LeftPanel.dc.html` sets "Ilya can make mistakes." at `font-size: 40px; line-height: 46px; color: #1a1612` with **no `font-family` of its own**, so it inherits the artboard container's `'Source Sans 3', system-ui, sans-serif`. The font he chose is therefore **Source Sans 3, regular 400, upright**. C-OffsetBlock had it in Source Serif 4 italic; the family and the italic are struck and the 48px size is kept, DESK DEFAULT, published as version `1796353138-6977`.

**This is a finding about the two registers, not only about one word.** Section 7 of this file put the page in the serif and the control surfaces in the sans. **He has now chosen the sans for the largest word on the welcome sheet**, which is consistent with his own 21:4x ruling that the welcome sheet is not the page and may speak the chrome's language. **The serif's remaining job on this sheet is NOT ESTABLISHED and is the next desk's first design question.**

## CORRECTED ERROR, 2026-12-03 21:54, under rule 5

**The desk hollered the caution line.** Dann: *"lol I don't want to holle r the caution line. You are emphasizing it oo much"*. **Mine:** the desk adopted ChatGPT's one good idea, make the warning the visual event, and ran it past what he had asked for, setting "Ilya" at 48px and "can make mistakes." at 28px as one two-size sentence. **The repair, published before he ruled the model in:** the wordmark alone takes the display size, the tagline takes the step below, and the caution runs at body size as one merged sentence.

## 16. THE VOWEL-SPACE DETAIL IS REFUSED AS DRAWN. Ruled 21:56

Transcribed as written: *"The top left vowel perimeter reads like nonsense so let's try ofr an actual attractive detail of the real vowel space chart.,,"*. He sent a screenshot of the real chart with it: the F2/F1 grid labelled 2200 down to 700 across and 300 down to 900, eleven plotted vowels with their IPA glyphs, the purple perimeter joining `i e ɛ a ɑ o u`, and the translucent dispersion ellipses behind.

**What the desk drew was five invented ellipses and an invented polyline that resembled the chart without being it. That is the fault: it carries the colour story and no information.** The replacement is a detail of the real chart, cropped and enlarged, keeping real axes or real glyphs or both. **NOT ESTABLISHED: which crop, and whether the detail may carry its axis numbers at this size.** The chart's own source in the tree is not yet read; that read is the next desk's, before it draws anything.

## 17. THE CAUTION IS ELEVEN WORDS. Ruled 21:59

Transcribed as written: *"Let's shorten the text to / "Ilya can make mistakes. Confirm everything with your teacher or coach.""*.

**This supersedes section 14's split**, which had kept "Confirm anything Ilya tells you with your teacher or coach before you rely on it." at 33 words with "Ilya can make mistakes." in front of it. **The sheet's running text is now eleven words.** Published as version `1796353173-ad10`.

**Consequence, and it is the next desk's to settle:** the credit line is now by a wide margin the longest text on the sheet, and the French must be drafted to the same eleven-word discipline. Neither is done.

## 18. THE CAUTION HUGS THE RIGHT MARGIN. Ruled 22:00

Transcribed as written: *"What about flush right for the caution text too? Can it hugh the right margin?"*.

**It can, and it does.** The caution's own `text-align: left` and its 348px width are struck; it now inherits the right column's `text-align: right` at 340px, so the three elements of the column, wordmark, tagline and caution, share one right edge and rag to the left. Published as version `1796353252-644c`. **Looked at by the desk at 22:01 before he saw it**, per `ENVIRONMENT.md`'s rule: it sets as two lines with a short second line, which gives the column a staircase rather than a block.

**The right edge is now the sheet's only alignment event on that side, and it is carrying the whole hierarchy.** That is the thing to protect when the French is drafted, because French runs 1.13 to 1.17 times the English by word (`SCHEDULE.md`, the 2026-12-01 audit) and a third line would flatten the staircase.

## 19. THE FLAG SITS IN THE TEXT, NOT BESIDE IT. Ruled 22:01

Transcribed as written: *"Can the Canadian flag be aligned inot the body of text so that it observed the left argin of its column?"*.

**It can.** The middle foot column was a flex row, flag then paragraph, so the paragraph's left edge sat 30px inside the column and the flag hung outside the text block. The row is struck; **the flag is now an inline `<svg>` at the head of the first line**, `display: inline-block; vertical-align: -1px; margin-right: 5px`, so the column's left margin runs through the flag and the three lines below align to it. Published as version `1796353336-9faf`, looked at by the desk at 22:02.

**The principle this settles, and it reaches past this sheet:** a small mark that belongs to a sentence is set in the sentence, not in a column of its own. **It is the same ruling as the apparatus one of earlier this evening**, that a thing needs a container only when the container says something. **A lane auditing the GUI's icon-and-label pairs against this is not briefed.**

## 20. THE DISSERTATION TITLE DOES NOT BREAK. Ruled 22:02

Transcribed as written: *"Can my disswertation title not break across lines?"*.

**`white-space: nowrap` on the anchor carrying *Sung Russian for the Low Male Voice Classical Singer*.** MEASURED by looking: it sets whole on the credit's third line with no overflow of the column, and the credit stays three lines. Published as version `1796353390-b2e3`.

**This is a brittle fix and the next desk owns it.** The title fits because the column is about 312px at 11px in this layout; **it will overflow the moment the foot row's proportions change, the French credit is drafted (French runs 1.13 to 1.17 times the English), or the sheet is drawn at a phone width.** The durable form is either a credit column sized to the title or the title on a line of its own by construction. **NOT ESTABLISHED: which.**

---

# RULED 2026-12-03, 22:05 to 22:56: the vowel-space detail and the foot

## CORRECTED ERROR, 2026-12-03 22:3x, under rule 5

**I built the corner graphic on a chart frame I invented.** The first real-geometry draft used a frame of 900 by 620, which is nowhere in the tree. **The printed sheet's frame is 720 by 360** (`../../apps/web/src/lib/voice/chart/VowelSpaceSheet.svelte:46-48`: `const W = 720`, `const H = $derived(forPrint ? 360 : 420)`), read 2026-12-03 22:3x. At my proportions the zone ovals came out roughly 1.4 times taller for their width than Ilya draws them, so they read as circles where the real chart draws wide flat ellipses. **Fable flagged the symptom and could not name the cause, because it had not seen the chart code; I had not read the frame.** Rebuilt at 720 by 360, the ovals are the shapes Dann's own printout shows, which is also the "flatter" he asked for.

## 21. THE DETAIL IS A TRUE CROP OF THE CHART. Dann 22:08

Transcribed as written: *"We want to replace the abstracted voiwel space graphic in the top left with something closer to the attached image without the grid. Can you rrender these kinds of shapes to represent a flatter graphic that is appealing and converys CAlm Authority?"* He sent a crop of the real chart with it, showing [ɨ], [ʌ], [a], [ɑ], and [o] with their dispersion ellipses, the dashed outline, and the IPA glyphs.

**MEASURED AND BUILT from the tree, every element with its line.** Zone colours `app.css:166-172` and `:52`. Fill opacities 0.24 for a Bozeman zone and 0.30 for a personal zone on the guard's window, `ChartLayers.svelte:60`. `mix-blend-mode: multiply`, `:111`. Every oval the same width, because `FR2_HALF_SPAN_SEMITONES` is one constant 2.5 (`zones.ts:41`); heights differ because each is that vowel's own fR1 window. Bands `plausibility.ts:75-82`, margins `:124-127` and `:170-172`, personal centres `derivations.ts:20-26`, fR2 template `stand-ins.ts:46`, view and projection `geometry.ts:38-85` and `:139-141`, hull `:144-159`. **The crop is chart units x 300 to 640, y 100 to 350, drawn at 1.68, offset left -115 and top -95.** No grid and no axis numbers, on his instruction.

**TWO POSITIVE CONTROLS, taken before anything was drawn:** the [ɨ] placeholder computes to 443.6 Hz fR1 and 1101.3 Hz fR2 against the 444 and the derived value his sheet prints, and the hull's six vertices reproduce the print's outline (i, u, o, ɑ, a, ɛ). The bucket is therefore `bass`, which is an inference from the agreement of numbers and not a read of the call site.

## 22. HIS [o] AND [u] SIT OUTSIDE THEIR OWN ZONES, AND NOTHING IS WRONG WITH THE READINGS. His question, 22:10 and 22:11

Transcribed as written: *"When I think of it, why is dark-a floating without an ovid area to stands on? Is there somethign wrong with my values I entered?"*, corrected by him a minute later: *"O and U are the ones not grounded on oviod, my mistake. Why is this happening?"*

**MEASURED from `Vowel_Sopace_Print.pdf` and the constants above, bass bucket.** Every fR1 is inside its window. On fR2, from each zone's centre: i -0.16, e -0.88, ɛ -0.90, ɑ +0.82, **o +3.27, u +3.90** semitones, against a half span of 2.5. **So [o] is outside by 0.77 of a semitone and [u] by 1.40**, and both in the same direction: he sings them darker than the template expects. The template is his own Mitton (2020) Table 5.3, and a zone's fR2 centre is the template with nothing sung, by ruling 5 of N.199, so the zone cannot slide under its own dot. Both readings also fall below Bozeman's floor for second resonances, F5 at 698.46 Hz: [o] by 0.36 of a semitone, [u] by 1.46. **Whether the readings are mis-extracted or the voice is that dark is NOT ESTABLISHED.** The 2.5 half span is the desk's placeholder and says so on his sheet, so a dot outside its oval is as likely the oval being too narrow.

## THIS CHANGES A5, AND THE PLAN RESTS ON THE OLDER PROFILE

`../sessions/memo-sonnet-readings-against-zones_r1_2026-12-03.md` concluded that zero of eight sung readings trip, closest [u] at 2.35 semitones. **It measured [u] at 702 Hz fR2 and eight readings. His print of tonight has nine readings and [u] at 642.** On tonight's numbers two trip. **A5's "the no-tolerance rule does not fire on his own voice" rests on a profile his own printout no longer matches, and A5 is marked UNBLOCKED on that memo.** Which profile the memo measured is NOT ESTABLISHED.

## 23. THE FOOT LOSES ITS COLUMNS. Ruled 22:43

Transcribed as written: *"Is it possible to eliminate the columns at the bottom ans present them as two fully justified paragraphs? The Made in Canada would be the lowest text on the splash page"*. And, a minute later: *"The Begin button remains where it is, undisturbed"*. Built: the hairline still runs full width; two justified paragraphs under it, credit then Canada; Begin absolutely placed at right 40, bottom 36, with the text block stopping 150 px clear of it rather than wrapping.

## 24. EACH SENTENCE OF THE CANADA LINE ON ITS OWN LINE. Ruled 22:55

Transcribed as written: *"since the second paragprah wraps to two lines anyway, let's put easch sentence on its own line. Move the Canadian fglag to the end of the first sentence adjacent to the word Canada"*. **Read by the desk as the end of the first sentence, after "French.", since "Canada" is not that sentence's last word; his to flip.** Consequence stated to him: a forced break leaves both lines unstretched, so that paragraph now rags right while the credit above it justifies to both edges.

## 25. THE DASHED LINE IS TANGENT AT THE GREEN ARC'S BLEED. Ruled 22:55, AND ITS LAST LEG IS THE DESK'S INVENTION

Transcribed as written: *"I don't tlike the dashed line leading nowhere. Can you tighten the angle so that i is tangent to the spot where the arc of the green ovoid meets the bleed?"*

**MEASURED: no crop can do this honestly.** The hull's exit and the [o] zone's right arc meet only where the artboard's top edge sits at chart y 197.6, and at that crop the green ovoid is a sliver rather than a field. At the ruled crop the hull exits 34.7 chart units, about 58 px, to the right of the arc.

**So the drawn line is now the true hull from [i] through [ɛ], [a], and [ɑ], and a last leg that is mine**, running from [ɑ] to the point where the [o] zone's right arc crosses the artboard's top edge, computed in the build rather than eyeballed. **The [o] and [u] vertices leave the visible path.** Marked here under `CONTRACT.md` §0: a drawing of a shipped surface is a claim about the code, and anything not read is marked on its face as the desk's invention. **This is the one element of the detail that is not the chart.**

## FABLE'S CRITIQUE, 2026-12-03 22:38

SHIP WITH CHANGES. Its three ranked changes: enlarge the field, hang the foot columns from the hairline, and collapse the type scale with the caution broken at the sentence. **Change 1's premise was the invented frame and was overtaken by the correction above. Change 2 was overtaken by his ruling 23. Change 3 was applied in full**: tagline to 16 px in `#6A655F`, caution to 16 px in ink `#1a1612` at 380 px with a break after "mistakes.", and link underlines in `#C4D3C1` at a 2 px offset. **It named the right spine as the sheet's authority**, Français, wordmark, tagline, caution, and Begin all ending on one edge, and asked that it not be touched. **Cost: 96k tokens against the 35k the desk quoted**, reported to him as one fact.

## RATIFIED 22:56

*"I love this. Ratified."*, said of version `1796356509-ece1`, which carried everything above except ruling 25. **Ruling 25 published after it as `1796356628-167a`, and he ratified that version too at 22:58**, transcribed as written: *"the way it loks now is perfect, the line adjustment you made is ideal, just waht I asked for"*. **So the working model stands ratified at `1796356628-167a`, the desk's last leg included.**

## 26. THE FRENCH OF THE WELCOME SHEET. Drafted 2026-12-03 23:0x, RATIFIED by Dann 23:04

His words, transcribed as written: *"It's perfect. I ratify both."*, said of version `1796356885-6dd2`, board C (English) and board D (French).

**ADOPTED from the tree, unchanged:** the tagline « Le russe chanté, simplifié. » (`i18n.ts:2688`); « <em>Ilya</em> peut se tromper. » (`:2689`); « Fait avec cœur au Canada, en anglais et en français » (`:2693`); « Commencer » (`:1295`); and the pill's word, which is an autonym and deliberately not routed through `t()` (`language-switch.ts:9-11`), so the French sheet's pill reads English.

**DRAFTED, each built from the ratified French beside it, and ratified as drawn:**
- The caution's second sentence, compressed from the long form at `:2690`: « Vérifiez tout auprès de votre professeure ou professeur, ou de votre coach. »
- The credit, from `:2691` and `:2692`: « Créé par Dann Mitton, professeur de chant et chercheur, d'après la méthode de Craig Grayson, *Russian Lyric Diction* (Washington, 2012), et ses propres recherches doctorales, *Sung Russian for the Low Male Voice Classical Singer* (Toronto, 2020). »
- The licence, from `:2694`: « Gratuit et à code ouvert selon les termes de la licence publique générale GNU Affero, version 3 », with the tree's own no-break space before the number.

**AGREEMENTS CHECKED against their referents:** « recherches doctorales » feminine plural with its written noun; « professeur de chant et chercheur » masculine singular because it names Dann rather than a role, which is how `:2692` already sets it, so §7's inclusive pair does not apply there; the pair does apply in the caution and is kept, feminine first.

**MEASURED, and it is the cost the pair carries:** the caution sets in THREE lines in French against two in English, at 16 px in a 380 px measure. A shorter wording (« ou coach » for « ou de votre coach ») was drafted and rendered and still sets in three, with only the last line shorter, so the fuller wording was kept. Widening the block to the column's full 420 px does not reach two lines either. **So the French staircase has three steps and the English two.** Dann ratified that rather than taking the neutral wording his ruling of 2026-10-11 00:21 allows.

**THE THREE FLAGGED CHOICES WERE PUT TO HIM AND HE RATIFIED THE BOARD AS DRAWN**, which settles all three for this sheet: three lines rather than the neutral wording, « d'après » rather than « sur », and « ses propres recherches doctorales ». **Whether the second and third extend to A2's other sites is NOT ESTABLISHED and stays A2's to settle**; `STATE.md` lists them there as open.

**CORRECTED 2026-12-03 23:1x, under rule 5:** the margin citation above read `:85-88`, which is `BAND_SOURCES`; the margins are `FLOOR_MARGIN_SEMITONES` and `CEILING_MARGIN_SEMITONES` at `plausibility.ts:124-127`. Caught by Fable's review of the rebuild brief, not by the desk.

**THE TWO BOARDS ARE NOW IN THE TREE**, filed 2026-12-03 23:1x as `../sessions/welcome-sheet/ilya-welcome-2026-12-03-en.html` (md5 `3a6e7a24`) and `-fr.html` (md5 `02215e6a`), byte for byte from artifact version `1796356885-6dd2`, so a Code session that cannot open the artifact can still read what was ratified. Boards C and D are artboards in artifact `1ae95bce-dad5-4efd-9b61-d0ebb2cee673`. The strings above have no key yet, and `WelcomeSheet.svelte` is untouched. Building the ratified sheet is its own lane and is not briefed.
