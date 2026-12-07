# Code brief: CONTROLS, « LES COMMANDES », and the IPA row, r4, 2026-12-07

**r3 (2026-12-02) is superseded and kept.** Fable's review of r3 said DO NOT SEND, with twelve blocking and twelve non-blocking amendments (`review-fable-brief-controls-and-ipa-rename-r3_r1_2026-12-02.md`, "Amendments that make an r4 sendable"). Three of the blockers needed Dann's French; he ruled all of it on 2026-12-03 between 13:09 and 14:39 (`docs/memory/OPEN.md`, "A2's FRENCH, RULED IN ONE SITTING", rulings 1 to 5). r4 applies all twenty-four amendments and those rulings. Each is marked **(A n)** where it lands.

**Base:** `Shane` at `2c1fd864`. Every line number below was read on that commit, 2026-12-07. Lines have moved since r3; the lane finds each site by its text and reports the line it found.

For a cloud lane on its own `cloud-lane-N` branch, cut by Dann. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

---

## 1. What this is for, and the two rulings it carries

A singer reads DRAWER (« TIROIR ») on the surface that holds every control; a screen reader says « Commandes » for the same surface (`i18n.ts:253`, `a11y.drawer`, ratified 2026-08-23). Dann ruled the visible name on 2026-11-18, 23:41 and 23:55 (`OPEN.md:4063-4065`): **CONTROLS and « LES COMMANDES »**, one name on every device. And `OPEN.md:4924`, ruled 2026-11-25 01:54: the row that was NOTATION becomes **IPA, « API »**, and it rides with this lane. **(A 2)** The record quotes his words for both; this brief quotes no sentence of his that is not filed.

**Serves:** group A item A2's rename half (`plan-desk-road-to-the-walk_r2_2026-12-02.md:55-56`) **(A 1)**. The advice-lines half (`brief-code-advice-lines-name-their-section_r3_2026-12-03.md`) runs after this lane.

**DESK DEFAULT: identifiers stay (A 22).** `Drawer.svelte`, `components/Drawer/`, the key `drawer.pull`, the record id `drawer`, `NotationFields.svelte`, and the key `cosmetic.heading` keep their names. Dann's condition at `OPEN.md:4067`, "make sure the entire code is updated", is read as every word a singer or a reader of the records meets, not every identifier. A code rename is its own lane if he wants it.

## 2. Strings

| key | line | today EN | today FR | after EN | after FR |
|---|---|---|---|---|---|
| `drawer.pull` | `i18n.ts:237` | `DRAWER` | `TIROIR` | `CONTROLS` | `LES COMMANDES` |
| `drawer.collapse` | `:124` | `Collapse drawer` | `Réduire le tiroir` | `Collapse controls` | `Réduire les commandes` |
| `drawer.expand` | `:125` | `Expand drawer` | `Ouvrir le tiroir` | `Expand controls` | `Ouvrir les commandes` |
| `cosmetic.heading` | `:317` | `NOTATION` | `NOTATION` | `IPA` | `API` |

`a11y.drawer` (`:253`) keeps "Controls" / « Commandes »: a landmark name takes no article. `drawer.paper` and `a11y.paper` are untouched.

**`notation.heading` (`:339`) is dead in tracked source (A 17).** `cosmetic.heading` is drawn at `NotationFields.svelte:116`; `notation.heading` is drawn nowhere (grep of `apps/web/src`, 2026-12-07). The guard (`i18n-index.test.ts`) forces either removal or an `EXEMPT_KEYS` entry. **DESK DEFAULT: remove it.** Removal moves the key count at `i18n.ts:19` (1,376 today) and the `notation.` prefix count at `:56` (16 today); update both and state the new figures. **`drawer.expand` (A 18):** its only draw site the desk found is none (`CorrectionSurface.svelte:502` draws `drawer.collapse`). Rename it with the others and record in the report that it looks dead; do not remove it in this lane.

**Comments that go false (A 20):** `i18n.ts:126-131` (says `drawer.pull` carries DRAWER), `:455-456` (« tiroir » adopted from `drawer.collapse`), `:469-474` (`Tiroir` stays what `drawer.collapse` calls the drawer). Rewrite each to say what is true after the lane.

## 3. The names table

The drawer's record, `names.ts:266-276`:
- `gender: 'm'` (`:269`) becomes `'f.pl'`: « LES COMMANDES » is feminine plural.
- `retired` gains `\bDRAWER\b` (`bare`, `en`) and `\bTIROIR\b` (`bare`, `fr`), each with a `why` in the neighbours' shape. Both are safe as bare patterns: `\b` and case-sensitivity pass "Drawer.svelte" in prose and lowercase "drawer" (the review measured every surface, section 3).

**A new record for the IPA row (it has none today).** `nameKey: 'cosmetic.heading'`, `gender: 'm'` (A 16: « API » is « alphabet phonétique international », masculine; `LearnContent.svelte:682` writes « l'API vous est familier »; DESK DEFAULT under `OPEN.md` A2 ruling section, "« API » is masculine"), identifiers `NotationFields`, and `retired` carrying `\bNOTATION\b` for `en` and `fr`.

**Scoping the new patterns off the advice strings (A 6). DESK DEFAULT, replacing r3's step 0 question.** Four `i18n.ts` values the advice-lines lane rewrites still say "the DRAWER on the left" / « le TIROIR de gauche »: `placeholder.line.many`, `.one`, `.markup.many`, `.markup.one` (`i18n.ts:2092`, `:2093`, `:2100`, `:2101`; the lane counts them for itself and lists every key it finds). Add a constant `OWED_TO_ADVICE_LANE` beside `EXEMPT_KEYS` in `retired-names.test.ts`, holding exactly those keys, filtered out of the i18n check for the **new drawer patterns only**, with a test pinning its length and a comment saying the advice-lines lane deletes it. **`retired-names.test.ts` is a file this lane edits.**

## 4. The two documentation tables (A 19)

- `ARCHITECTURE.md:185`, the drawer row: EN CONTROLS, FR LES COMMANDES, retired words gain `DRAWER`, `TIROIR`. Add a row for the IPA record in record order.
- `docs/house-style/interface-text.md:24`: CONTROLS, LES COMMANDES, gender **`f. pl.`** (the neighbours' form, `:21`).
- `interface-text.md:32` is **edited, not added**: IPA, API, gender `m.` (was `f.`).
- `interface-text.md:42` (A 9): **strike only the `a11y.drawer` clause.** The storage-messages clause ("syllable placements" / « Vos syllabes ») is an open French question and stays. Reword "Each needs one ruling" for the one item left.
- `interface-text.md:38`, `:46`, `:50` still say DRAWER: update them (A 22).

## 5. LEARN: every site, written out (A 4, A 10, A 11)

**French, every string RULED by Dann 2026-12-03:**

| line | today | after |
|---|---|---|
| `:997` | « Dans le panneau du TIROIR, sous NOTATION » | « Dans le panneau des COMMANDES, sous API » (ruling 1) |
| `:997` | « sous la pile de mots dans le TIROIR » | « sous la pile de mots dans LES COMMANDES » |
| `:2003` | the whole paragraph | the ratified paragraph, `OPEN.md` A2 section, "THE RATIFIED PARAGRAPH" (ruling 4), copied character for character |
| `:2019` | « Ouvrez le TIROIR et repérez les contrôles de géminées. » | « Ouvrez LES COMMANDES et repérez le basculeur de géminées, sous API. » (A 3: derived from his 2026-12-02 21:04 ratification, which named NOTATION, and his 2026-11-25 01:54 ruling; ruling 1 of 2026-12-03 makes it API) |
| `:2051` | « Les sélecteurs de notation d'Ilya, dans le TIROIR » | « Les sélecteurs de notation d'Ilya, dans LES COMMANDES » |

**English, DESK DEFAULT under the 2026-11-18 ruling: the name is CONTROLS, in capitals, with no article, as every sibling station is written ("in INSIGHTS").**

| line | today | after |
|---|---|---|
| `:3029` | "under the Word Stack in the DRAWER" | "under the Word Stack in CONTROLS" |
| `:3038` | "On the DRAWER panel under NOTATION, toggle global reconstitution on" | "In CONTROLS, under IPA, toggle global reconstitution on" |
| `:3038` | "under the Word Stack in the DRAWER" | "under the Word Stack in CONTROLS" |
| `:4013` | the whole paragraph | the ratified English twin, `OPEN.md` A2 section, "AND ITS ENGLISH TWIN" (ruling 4), **with one correction: the record reads "in the API section of CONTROLS"; English says IPA, so the lane writes "in the IPA section of CONTROLS".** Report the correction. |
| `:4029` | "Open the DRAWER and look for the geminate controls." | "Open CONTROLS and look for the geminate toggle, under IPA." |
| `:4061` | "Ilya's notation toggles, in the DRAWER, make" | "Ilya's notation toggles, in CONTROLS, make" |

## 6. The GUIDE (A 5, A 12)

**French, RULED as a table (ruling 3, 13:14).** Sixteen sites (15 « Tiroir », 1 « tiroir »); today at `GuideContent.svelte:59`, `:87`, `:116`, `:117` (twice), `:122`, `:126`, `:127` (twice), `:133`, `:134`, `:145`, `:167`, `:168`, `:200`, `:287` (the ruling cited them two lines earlier). The capitals follow the five names: « LES COMMANDES ». The agreements the ruling records, which are not article swaps: « déployé » to « déployées » and « est organisé » to « sont organisées » (`:116`, `:117`); « replié à sa poignée » to « repliées à leur poignée » (`:126`); « son liseré ... ses sections » to « leur liseré ... leurs sections » (`:287`); `:127` becomes « La poignée est le demi-cercle ... », dropping « du Tiroir ». `:117` and `:200` also take « API » for the section name.

**« basculeur » everywhere (ruling 5, 13:26).** The five « commutateur » sites (`:121`, `:122`, `:200` and twice at `:202`; the lane finds each) become « basculeur » with agreement; `:122` becomes, RATIFIED 14:39: « Le basculeur de langue, en haut à droite, met l'intégralité de l'interface en anglais ou en français. »

**English, DESK DEFAULT, the rule of section 5:** "the Drawer" becomes CONTROLS with no article, and the sentence's agreement follows a plural name ("CONTROLS, collapsed to their handle"). Sites today: `:370`, `:428` (twice), `:429`, `:434`, `:438`, `:439` (twice), `:445`, `:446`, `:457`, `:479`, `:480` (twice), `:512`, `:599`, and lowercase `:399`. "The Drawer Handle" becomes "the handle" (as the French drops « du Tiroir »). **The report lists every English after-string beside its before**, and the desk reviews that list before the merge; any sentence that needs more than the name and its agreement is flagged there, not invented.

**The station named as a section becomes IPA / « API »:** `:117`, `:200`, `:429`, `:512` ("The Notation section of the Drawer" becomes "The IPA section of CONTROLS"). **Excluded, with the reason (A 12):** the heading "Notation preferences" (`:510`) and `toc.guide.walk-notation` (`i18n.ts:2587`, « Les préférences de notation »): they name the topic, preferences about notation, not the station, and "notation" there is the ordinary word. **Also left to the GUIDE rewrite (B2), named so they are not rediscovered:** « le Papier » at `:127` before this lane's edit, and "Metadata" / « Métadonnées » and "Transcription tab" at `:117` and `:429`.

**Captions and alt text** whose words change describe pictures that still show DRAWER. Accepted: every GUIDE figure is owed to the frozen-build capture pass (`plan-desk-road-to-the-walk_r2`, rule 2). The report lists every caption and alt string changed.

**A guard for the GUIDE now (A 8).** Add a test in `retired-names.test.ts` that reads the GUIDE source, comments stripped, for `\b(DRAWER|Drawer|drawer|TIROIR|Tiroir|tiroir)\b` and `\bNotation section\b|\bsection Notation\b` and expects zero, with the `:510` heading and the toc key outside its reach. This does not wait for row 171.

## 7. End-to-end specs outside the eight gates (A 7)

- `apps/web/e2e/core-loop.test.ts:164` and `:354`, `typed-hyphens.test.ts:18`: `expandStation(page, 'Notation')` becomes `'IPA'`.
- `apps/web/e2e/helpers.ts:54`: `/^notation$/i` becomes `/^ipa$/i` (it opens ANALYSIS first); update the comment at `:41-47`.
- `apps/web/e2e/calibrate-new.test.ts:25`: `/drawer|tiroir/i` becomes `/controls|commandes/i`.
- Read every other `e2e/` hit of `Notation`, `drawer`, `tiroir` and say which are names of the station and which are CSS classes or prose (`.drawer` at `:466` is a class and stays).

## 8. Done when (A 8, A 24)

0. **Before the first edit,** the lane measures gates 3, 4, and 5 on its base and reports them as the baseline.
1. A test asserts all six values of section 2's first three rows as literals (`en` and `fr`), citing `OPEN.md:4065`, as `i18n.test.ts:28` does for `a11y.drawer`; and `cosmetic.heading` equal to `IPA` and `API`.
2. Tests assert the drawer record's `gender === 'f.pl'` and the IPA record's `gender === 'm'`, and a plant: each new pattern matches its retired word (`DRAWER`, `TIROIR`, `NOTATION` in both languages).
3. `names.test.ts`, `names-table.test.ts`, `retired-names.test.ts`, and `i18n-index.test.ts` pass, with figures; the key count before and after.
4. `OWED_TO_ADVICE_LANE` exists, its length is pinned, and the i18n check passes with it.
5. Each ratified French sentence (section 5's five rows, the `:2003` paragraph, the GUIDE `:122` sentence) is pinned in `apps/web/src/lib/insights/ratified-lines.test.ts`, where the tree keeps ratified passages, and the `:4013` English with it.
6. The new GUIDE guard of section 6 passes at zero.
7. `grep -c "a11y.drawer" docs/house-style/interface-text.md` drops by exactly one, and `grep -c "Vos syllabes" docs/house-style/interface-text.md` is unchanged.
8. The three Playwright specs (`core-loop`, `typed-hyphens`, `calibrate-new`) pass, run by the lane, with figures.
9. Gates 3, 4, and 5 and the ratchets pass, errors and warnings at the step 0 baseline.
10. Pictures, desktop and phone, English and French: CONTROLS open, the IPA row expanded; LEARN at the geminate paragraph; the GUIDE at the IPA section.
11. A report, `docs/sessions/report-cloud-lane-N-controls-and-ipa-rename_r1_2026-12-07.md`: every changed line before and after (the GUIDE English as a table for the desk), the captions changed, the `:4013` correction, `drawer.expand`'s status, and what was not measured.

## 9. Corrections to r3 carried for the record

Step 3b's rule attribution is plan rule 2 on pictures, not rule 3 (A 13). Row 171 is closed; the rewrite is N.84 (A 14). The GUIDE carries thirty-one, not none (A 15). The audit's 26 counted pattern hits per line, not words (A 21). `names-table.test.ts` skips table rows with no record by design (`:13-16`, `:83`), so the IPA row passed without a record (A 21). The added bold in r3's quotation of `OPEN.md:4924` is gone (A 23). No computed number changes (`CONTRACT.md:155`).
