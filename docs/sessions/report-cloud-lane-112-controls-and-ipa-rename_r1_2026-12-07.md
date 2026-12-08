# Report: cloud lane 112, CONTROLS, « LES COMMANDES », and the IPA row, r1, 2026-12-07

Brief: `brief-code-controls-and-ipa-rename_r5_2026-12-07.md`, with Fable's review of r4 (`review-fable-brief-controls-and-ipa-rename-r4_r1_2026-12-07.md`). Both are placed under `docs/sessions/` on this branch.

**Base:** `Shane` at `2c1fd864`. **Branch:** `cloud-lane-112` (also `claude/project-thread-ac283s`). No pull request; `Shane` and `main` untouched. The head commit is named in the thread reply that delivers this report, because a report cannot name the commit that contains it.

**Verdict: built as briefed, every done-when met.** Two things go past the brief's letter, each named below: six phone specs that named the pull or the row by name, and one cell note in `interface-text.md`.

## 1. Gates

Measured on the base in a separate worktree (fresh `pnpm install --frozen-lockfile`), then on the lane.

| gate | base `2c1fd864` | lane |
|---|---|---|
| 3, `svelte-check` | 0 errors, 12 warnings, 5 files | 0 errors, 12 warnings, 5 files |
| 4, web unit | 7277 passed, 5 skipped (7282) | **7293 passed, 5 skipped (7298)**, +16 |
| 5, score-parser | 916 passed, 5 skipped (921) | 916 passed, 5 skipped (921) |
| ratchets | OK, 950 files | OK, 950 files; same seven "can be lowered" notices as the base |

The 16 new tests: `i18n.test.ts` 2, `names.test.ts` 3, `retired-names.test.ts` 5, `insights/ratified-lines.test.ts` 5, and `names-table.test.ts` 1 (the new `ipa` row's own cell check).

**Named tests (done-when 3):** `names.test.ts`, `names-table.test.ts`, `retired-names.test.ts`, `i18n-index.test.ts`, `i18n.test.ts`, and `ratified-lines.test.ts`: 6 files, 173 tests, all passed. **Key count: 1,376 before, 1,375 after; `notation.` 16 to 15.**

**Mutation check:** with the base's LEARN and GUIDE put back over the lane's, `retired-names.test.ts` fails 3 tests (LEARN en, LEARN fr, the new GUIDE guard). So the guards are live.

**Playwright (done-when 8), `--project=chromium`:** `core-loop`, `typed-hyphens`, `calibrate-new`: **62 passed, 0 failed** (14.5 min).

**Playwright, `--project=phone`, the six phone specs this lane edited:** 22 passed, 4 failed. **The same 4 fail on the base**, measured the same way: `input-views:134`, `phrase-ends:26`, `relining:70`, `relining:95`. Each fails after the pull is pressed (a views-line copy, a seat count, a line count), so none is this lane's.

**Overlap with lane 113:** both lanes move the key count at `i18n.ts:19` (this lane removes `notation.heading`; 113 adds `calib.insights.lede`). Whichever merges second takes `origin/Shane`, sets the count to the merged figure, and re-runs the i18n tests.

## 2. Strings (`i18n.ts`)

| key | line found | before EN / FR | after EN / FR |
|---|---|---|---|
| `drawer.pull` | 237 | DRAWER / TIROIR | CONTROLS / LES COMMANDES |
| `drawer.collapse` | 124 | Collapse drawer / Réduire le tiroir | Collapse controls / Réduire les commandes (DESK DEFAULT) |
| `drawer.expand` | 125 | Expand drawer / Ouvrir le tiroir | Expand controls / Ouvrir les commandes (DESK DEFAULT) |
| `cosmetic.heading` | 317 | NOTATION / NOTATION | IPA / API |
| `notation.heading` | 339 | NOTATION / NOTATION | removed |

`a11y.drawer`, `drawer.paper`, and `a11y.paper` are untouched. **`drawer.expand` is drawn nowhere** in `apps/web/src` (grep, this lane); renamed, not removed. The three comments the brief named (`:126-131`, `:455-456`, `:469-474`) are rewritten to say what is true now, and `cosmetic.heading` gains a comment citing the IPA ruling.

## 3. Names record, guards, and tables

- `names.ts`: drawer `gender` `'m'` to `'f.pl'`; retired gains `\bDRAWER\b` (en) and `\bTIROIR\b` (fr). New record `ipa` directly after `drawer`: `nameKey: 'cosmetic.heading'`, `gender: 'm'`, identifier `NotationFields`, retired `\bNOTATION\b` for en and fr.
- `retired-names.test.ts`: `OWED_TO_ADVICE_LANE` (the six `placeholder.line.*` keys of `i18n.ts:2095-2106` now), excused from the two drawer patterns only, with its length pinned at 6, a test that each key exists and still trips a drawer pattern in each language, and a comment that the advice-lines lane deletes it. The GUIDE guard of brief section 6 reads the GUIDE, comments stripped, for the drawer's name in any case, `\bcommutateurs?\b`, and `\bNotation\b`, with the `Notation preferences` heading excepted by its text; it passes at zero, and a self-test plants each pattern.
- `ARCHITECTURE.md`, Names: drawer row CONTROLS / LES COMMANDES with the two patterns added; new `ipa` row after it. **Its retired cell reads `\bNOTATION\b`, `\bNOTATION\b`**: the test builds the cell from the record, which carries one pattern per language. Correct, if odd to the eye.
- `interface-text.md`: `:24` CONTROLS, LES COMMANDES, `f. pl.`; `:32` IPA, API, `m.`; `:38`, `:46`, `:50` reworded off DRAWER; `:42` loses only the `a11y.drawer` clause and now reads "It needs one ruling." **Past the brief's letter:** the `:24` capitals cell now reads "yes (Dann 22:12; the name ruled 2026-11-18)". Desk to keep or strike.
- `grep -c "DRAWER"` on `interface-text.md`: **0**. `grep -c "a11y.drawer"`: 1 to **0**. `grep -c "Vos syllabes"`: 1 to **1**.

## 4. LEARN (`LearnContent.svelte`), every changed line

Every site was at the line the brief named.

| line | before | after |
|---|---|---|
| 997 | « Dans le panneau du TIROIR, sous NOTATION, » | « Dans le panneau des COMMANDES, sous API, » |
| 997 | « sous la pile de mots dans le TIROIR » | « sous la pile de mots dans LES COMMANDES » |
| 2003 | the paragraph « Les contrôles d’Ilya. ... » | the ratified paragraph, « Le basculeur de géminées. ... », words from `OPEN.md`, markup and ’ from the file, `&#160;` before the colon |
| 2019 | « Ouvrez le TIROIR et repérez les contrôles de géminées. » | « Ouvrez LES COMMANDES et repérez le basculeur de géminées, sous API. » |
| 2051 | « dans le TIROIR » | « dans LES COMMANDES » |
| 3029 | "under the Word Stack in the DRAWER" | "under the Word Stack in CONTROLS" |
| 3038 | "On the DRAWER panel under NOTATION, toggle" | "In CONTROLS, under IPA, toggle" |
| 3038 | "under the Word Stack in the DRAWER" | "under the Word Stack in CONTROLS" |
| 4013 | the paragraph "Ilya’s controls. ..." | the ratified twin, "The geminate toggle. ..." |
| 4029 | "Open the DRAWER and look for the geminate controls." | "Open CONTROLS and look for the geminate toggle, under IPA." |
| 4061 | "in the DRAWER" | "in CONTROLS" |

**The `:4013` correction, DESK DEFAULT, his to overrule:** the record reads "in the API section of CONTROLS"; the lane wrote "in the IPA section of CONTROLS", because English says IPA.

## 5. GUIDE (`GuideContent.svelte`)

**French:** the sixteen rows of the brief's table, typed as written, at the lines the brief named, plus ruling 5 at `:121` alt, `:122` (the ratified sentence), `:200`, and `:202` (twice). `:117`'s space before the colon stays U+00A0.

**English, for the desk's review before the merge.** Every after-string beside its before:

| line | before | after |
|---|---|---|
| 370 | "offered in the Drawer's Analysis Word Stack" | "offered in the Analysis Word Stack in CONTROLS" |
| 399 | "entered from the profile summary in the drawer:" | "entered from the profile summary in CONTROLS:" |
| 428 alt | "Ilya opens with the Drawer extended on the left ..., showing three Drawer sections and four navigation tabs." | "Ilya opens with CONTROLS extended on the left ..., showing three sections and four navigation tabs." |
| 429 | "opens with the Drawer on the left" | "opens with CONTROLS on the left" |
| 429 | "Metadata, Analysis, and Notation." | "Metadata, Analysis, and IPA." |
| 434 | "every label in the Drawer." | "every label in CONTROLS." |
| 438 alt | "The Drawer collapsed to its handle, giving" | "CONTROLS, collapsed to their handle, giving" |
| 439 | "The Drawer Handle is the semicircle" | "The handle is the semicircle" |
| 439 | "Click it to collapse the Drawer, giving" | "Click it to collapse CONTROLS, giving" |
| 445 alt | "visible in the Drawer." | "visible in CONTROLS." |
| 446 | "The table of contents appears in the Drawer." | "The table of contents appears in CONTROLS." |
| 457 alt | "The Metadata section of the Drawer with" | "The Metadata section of CONTROLS with" |
| 479 alt | "the Analysis section of the Drawer showing" | "the Analysis section of CONTROLS showing" |
| 480 | "appears in the Analysis section of the Drawer." | "appears in the Analysis section of CONTROLS." |
| 480 | "The Drawer Word Stack offers control" | "The Word Stack offers control" |
| 512 | "The Notation section of the Drawer contains seven toggles." | "The IPA section of CONTROLS contains seven toggles." |
| 599 | "the Drawer architecture with its sage lip and proportional sections" | "the architecture of CONTROLS, with their sage lip and proportional sections" |

No sentence needed more than the brief allowed, so nothing stopped the lane.

**Captions and alt text changed** (each describes a picture that still shows DRAWER, owed to the frozen-build capture pass): French `:116` alt, `:117`, `:121` alt, `:122`, `:126` alt, `:127`, `:133` alt, `:134`, `:145` alt, `:167` alt, `:168`; English `:428` alt, `:429`, `:434`, `:438` alt, `:439`, `:445` alt, `:446`, `:457` alt, `:479` alt, `:480`.

## 6. Pins (done-when 5)

`insights/ratified-lines.test.ts`, new block "lane 112": LEARN's four French sites of rulings 1 and 2, the whole `:2003` paragraph, the whole `:4013` English, the GUIDE `:122` sentence, and GUIDE rows 3 (with row 4), 5, 7, 8, and 16, plus a guard that no « LES COMMANDES » is followed by a singular « déployé », « organisé », or « replié ».

## 7. End-to-end specs

**As briefed:** `core-loop.test.ts:164`, `:354`, and `typed-hyphens.test.ts:18` call `expandStation(page, 'IPA')`; `helpers.ts:54` reads `/^ipa$/i`, with its comments at `:41-47` and `:53` updated; `calibrate-new.test.ts:25` reads `/^(controls|les commandes)$/i`, anchored; `core-loop.test.ts:162-163` comment updated.

**Past the brief's list, found by its instruction to read every hit.** The phone project (`e2e-phone/`) named the pull or the row in six specs, which would have broken: `voice-stations.test.ts` (`/^notation$/i` three times, the test's title and comments), and `phrase-ends:33`, `text-witness:26` and `:160`, `relining:41`, `input-views:34` and `:141`, `gloss-offer:22` (`/drawer/i` or `/tiroir|drawer/i` on the pull). Each now reads `/^ipa$/i` or `/^(controls|les commandes)$/i`. Results are in section 1.

**Left as they are, and why:** `.drawer`, `.drawer-pull`, `.drawer-content`, and `aside.drawer` are CSS classes; `DRAWER` in `welcome-sheet.test.ts:218` is a colour constant; "Drawer" in comments and test titles elsewhere is prose about the component. `sections.test.ts` says NOTATION in three test names (`:502`, `:546`, `:574`): unit-test prose, not a station name read from the screen; left for a later sweep.

## 8. Pictures (done-when 10)

In `docs/sessions/report-cloud-lane-112-controls-and-ipa-rename_r1_2026-12-07/` and `/mnt/project-files/lane-112/`, at 2x, English and French, desktop 1440 by 900 and phone 390 by 844:

- `1-pull-closed-{en,fr}-phone.png`: the phone pull reads CONTROLS / LES COMMANDES. « LES COMMANDES » fits the pull with room.
- `2-controls-ipa-open-{en,fr}-{desktop,phone}.png`: ANALYSIS open, the IPA / API row expanded with its seven toggles.
- `3-learn-geminates-{en,fr}-{desktop,phone}.png`: LEARN at the geminate paragraph.
- `4-guide-ipa-section-{en,fr}-{desktop,phone}.png`: the GUIDE at "The IPA section of CONTROLS" / « La section API des COMMANDES ».

**Seen in the pictures, for the desk:** on the desk layout the word CONTROLS is drawn nowhere. The pull exists only on the phone (`Drawer.svelte:895`, `{#if isMobile}`), so on a desktop the name reaches a singer through LEARN and the GUIDE alone, and a screen reader hears « Commandes » / "Controls" from `a11y.drawer`. That was equally true of DRAWER before this lane. Raised, not changed.

## 9. What was not measured, and what was left

- **No test reads the gender cells** of `interface-text.md` (`f. pl.` and `m.`); they were checked by eye.
- **The full Playwright suite was not run**: only the three desktop specs the brief names and the six phone specs this lane edited.
- **Left as they were, out of scope, named so they are not rediscovered:** the em dashes at `LearnContent.svelte:997` (« — l’écart ») and `:3038` ("— the departure"); GUIDE `:439` still says "The Handle's colour" with a capital H beside the new "The handle is" (plan item B2); « le Papier » at GUIDE `:127`, and "Metadata" / « Métadonnées » and "Transcription tab" at `:117` and `:429` (B2, as the brief says); the comment at `i18n.ts:233-236`, which says the pull carries no visible word, was already untrue before this lane, and `:438`'s comment "The DRAWER carries the count".
- **The record still says "API section"** in its English twin at `OPEN.md` ruling 4; the desk notes the correction there.
