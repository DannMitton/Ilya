# Review: brief-code-controls-and-ipa-rename_r3_2026-12-02.md

Reviewer: Fable, as a subagent of N.255, 2026-12-02.
Read on `Shane` at `8a50a784`, brief md5 `84b9589c2d5860324b1308b060620ee5` confirmed.
Nothing was written and no git write was made.
Transcribed into this file by Claude from Fable's return memo, verbatim.

**Verdict in one line: DO NOT SEND.** The scoping question has a yes answer, so the two lanes can ship apart. The brief fails on other grounds: an owner quotation that exists in no file, a ruled French sentence altered and still labelled RULED, French drafts that contradict the brief's own step 1b, sixteen GUIDE French sites with no draft, and e2e tests that break outside the gates the brief names.

---

## 1. Citations

61 checked (59 located citations plus 2 owner quotations given without a file).

- **Correct: 57**
- **Drifted: 2** (blocking)
- **Wrong: 1**
- **Non-existent: 1** (blocking)

**Drifted**
- `i18n.ts:1567` (brief line 213). Line 1567 is a comment ("Row 95: the same courtesy message..."). The string is at **`i18n.ts:1570`**, `upload.banner.noLyricsScan`. The citation was copied from `OPEN.md:4065`, which carries the same stale number. The quoted French also differs from the tree: the brief has « les commandes SYLLABES de la loupe », the tree has « à l'aide **des** commandes SYLLABES de la loupe ».
- `plan-desk-road-to-the-walk_r2_2026-12-02.md:54` (brief line 17). Line 54 is the second line of item A1. A2 is at **`:55-56`**.

**Wrong**
- Brief lines 173-175: "Dann ruled on 2026-12-02 00:27 that every picture a colleague sees comes from one frozen build in one pass ... (rule 2)". In the plan, rule 2 (`:17-22`) is "Images come after the last looks", and that one is Dann's at 00:27. "Every picture a colleague sees comes from one frozen build, in one pass" is **rule 3** (`:23-25`), and the plan attributes it to nobody. The brief puts rule 3's words in Dann's mouth.

**Non-existent**
- The 21:05 quotation, brief lines 225-226: *"YEs to: \"Open CONTROLS and look for the geminate toggle, under NOTATION.\" :)"*. See section 6.

**Correct, with notes**
- `i18n.ts` 124, 125, 139, 237, 253, 256, 317, 339, 463, 2069, 2070, 2077-2080, 2719: all correct.
- `names.ts` 13-18, 26-30, 68-69, 267-276, 268, 269, 271-274: all correct. Seventeen records, in the order the brief lists.
- `Drawer.svelte:436`, `:908`; `CorrectionSurface.svelte:401`; `NotationFields.svelte:116`: all correct.
- `LearnContent.svelte` 997, 2003, 2019, 2051, 3029, 3038, 4013, 4029: all correct. **The list is one line short.** The brief says "13 occurrences across 9 lines" and names 8. The ninth is **`:4061`** ("Ilya's notation toggles, in the DRAWER"), the English twin of `:2051`. The audit has it. The count 13 (7 DRAWER, 6 TIROIR) is right.
- `GuideContent.svelte` 424, 425, 430, 434, 114, 115, 120: all correct.
- `OPEN.md:4924`, `OPEN.md:4063-4065`, `interface-text.md` 21, 24, 32, 42, section 8 (`:92`), `ARCHITECTURE.md:185`, `SCHEDULE.md:45`, `CONTRACT.md:155`, `INBOX.md` (found at `:1090`), audit rows 1 and 8: all correct.
- `QUEUE` row 171 exists (`QUEUE.md:369`) but reads **CLOSED 2026-11-09, "folded into the Guide rewrite N.84"**. The brief cites it as the rewrite's live row. The pointer is stale; the live home is N.84.
- The `OPEN.md:4924` quotation adds bold to its last sentence. The tree has none there.
- The `ARCHITECTURE.md:185` and `interface-text.md:24` quotations drop the backticks the tree carries.

---

## 2. The facts the lane rests on

**`a11y.drawer` reads Controls / « Commandes », ratified 2026-08-23: ESTABLISHED.** `i18n.ts:253` holds the value; `i18n.ts:463-464` records "ratified 2026-08-23 under N.62 and asserted by `i18n.test.ts` against his own table"; `i18n.test.ts:28` pins it. `i18n.ts:237` holds DRAWER / TIROIR. The app disagrees with itself.

One correction to the brief's section 2. It says the "other two are accessible names" a screen reader meets. `drawer.collapse` has one reader in tracked source, `CorrectionSurface.svelte:498`, the dock variant only. **`drawer.expand` has no reader at all** outside its own definition (`git grep` over the tracked tree, `docs/sessions` excluded). It is a second dead-key candidate the brief did not see.

**No record points at `cosmetic.heading`: ESTABLISHED.** `names.ts` holds seventeen `nameKey` values and none is `cosmetic.heading` or `notation.heading`. `retired-names.test.ts:76-78` builds its patterns from `CONCEPTS[].retired` alone, so the guard cannot see NOTATION. The lane builds a record. Two consequences the brief omits:
- `names-table.test.ts:66-68` requires `ARCHITECTURE.md`'s Names table to hold one row per record **in record order**, so the new row's position follows the record's position.
- `interface-text.md:32` **already has the row**. The brief says "both documentation tables carry the new row". One is a new row; the other is an edit to an existing row, which becomes machine-checked the moment the record exists (`names-table.test.ts:79-83`).

**`notation.heading` is drawn nowhere: I CAN ESTABLISH IT, for the tracked tree.** `git grep -F "notation.heading"` outside `docs/sessions` returns one line, its definition at `i18n.ts:339`, under the comment "Legacy notation keys (kept for backward compatibility)" (`:338`). Five `notation.*` keys are read outside `i18n.ts`, and it is not among them. The only run-time key construction with a variable suffix is `analysis/placeholder-line.ts:78`, which yields `.one` or `.many`. Not run in a browser; read only.

What the brief misses about it:
- **The guard forces the decision.** Once `\bNOTATION\b` is retired on the `i18n` surface, `notation.heading` fails `retired-names.test.ts:151-157` unless it is removed or added to `EXEMPT_KEYS` (`:40-44`). `meta.heading` is the precedent for the exemption ("Unread: the retired section name").
- **The count gate is `i18n-index.test.ts`, not `i18n.ts:2719`.** Removal moves two hand-written figures that test checks: "This file holds 1,361 keys" (`i18n.ts:19`) and `notation. 16` (`i18n.ts:56`).

**The GUIDE count: the brief's 31 plus 2 is right.** `grep -o`: 16 "Drawer", 15 "Tiroir", 1 "drawer" (`:395`), 1 "tiroir" (`:57`), no capitals. The audit's 26 equals the **line** count: 13 lines hold "Drawer" and 13 hold "Tiroir". The brief's explanation ("the difference is the pattern") is unsupported; the difference is lines against occurrences. Whether the audit ran `grep -c` is my inference from the arithmetic, not read from its method.

Both lowercase uses name the surface, not furniture: `:395` "entered from the profile summary in the drawer", `:57` « le bloc de transcription d'analyse du tiroir ». That open item in the brief's section 7 is settled: both move. The GUIDE's job is 33 sites.

**The gender of « API »: masculine, established from the tree's own French.** `LearnContent.svelte:682` reads « l'API vous est familier », a masculine predicate. `interface-text.md:32` records `f.`, as the brief says. The record takes `gender: 'm'` and the table's gender cell takes `m.`. No file records a ruling on it.

---

## 3. The structural question: can the new patterns be scoped off the six advice strings?

**Yes. The two lanes do not have to ship together.** The tree offers two mechanisms and permits a third. None scopes one pattern against one key.

1. **By surface, built in.** `RetiredWord.surfaces` (`names.ts:44-45`), honoured by `readsOn` (`retired-names.test.ts:80`) on the i18n, LEARN, and legend tests (`:152`, `:165`, `:115`). A pattern with `surfaces: ['learn', 'legend']` is never read on `i18n.ts`. **Cost:** the whole of `i18n.ts` loses the guard for that word, including `drawer.pull`.
2. **By key, in the test file.** `EXEMPT_KEYS` (`retired-names.test.ts:40-44`) is filtered out at `:154`. A key listed there is exempt from **every** pattern, not one. **Cost:** its stated meaning is "Unread ... Not drawn", and the six advice keys are drawn, so adding them there makes the comment false.
3. **By the pattern itself.** A `kind: 'phrase'` pattern has no shape rule (`names.test.ts:24-27` constrains `bare` only), so a lookahead such as `DRAWER(?! on the left)` and `TIROIR(?! de gauche)` passes all six strings (all six read "the DRAWER on the left" and « le TIROIR de gauche »). **Cost:** it is a trick that hides the reason in a regex.

**Recommendation: by key, in a second list of its own.** A new constant beside `EXEMPT_KEYS` holding the six `placeholder.line.*` keys, a test pinning its length at 6, and a comment saying the advice-lines lane deletes it. `OWED_TO_ADVICE_LANE` is a name I coined for it. That keeps `i18n.ts` guarded everywhere else, and the advice lane's done-when becomes "the list is empty and deleted". This is reversible, so the brief can state it as a DESK DEFAULT and drop step 0's stop condition.

**What this costs the brief:** `retired-names.test.ts` becomes a file the lane edits, and the brief names it nowhere as such.

Step 0's other two questions, answered from the tree:
- **A bare pattern against a word inside another word:** `\b` stops it. The test's own control passes "Fitzgerald, Profit" (`retired-names.test.ts:131`). Patterns are case-sensitive with the `u` flag (`:77`).
- **Is `\bDRAWER\b` safe?** On the surfaces the guard reads, yes. `i18n.ts` values: `:237` and the six advice strings, nothing else. LEARN: the 7 known. Legend (`README.md`, `CONTRIBUTING.md`, `AGENTS.md`, `ARCHITECTURE.md`): one line, `ARCHITECTURE.md:185`, whose cell the lane changes. `\bTIROIR\b` is the same. `\bNOTATION\b`: `i18n.ts:317` and `:339` only, LEARN's 4, legend 0.

**One hole the brief's section 3 claims is closed.** "Anything the lane missed fails a gate" is false for capitals-only patterns. They cannot see `drawer.collapse` or `drawer.expand` (lowercase "drawer", « tiroir »), any title-case "Drawer" / « Tiroir », or anything in the GUIDE.

---

## 4. What would ship broken

**A. Three Playwright specs break, and the brief's gates cannot see them. Blocking.**
- `apps/web/e2e/core-loop.test.ts:164` and `:354`, and `typed-hyphens.test.ts:18`, call `expandStation(page, 'Notation')`. The helper (`e2e/helpers.ts:59`) finds a button named `^Notation$`, case-insensitive. After the rename the button reads IPA.
- `e2e/helpers.ts:54` special-cases `/^notation$/i` to open ANALYSIS first.
- `e2e/calibrate-new.test.ts:25` clicks the pull by `{ name: /drawer|tiroir/i }` under 1400 px. After the rename it reads CONTROLS.
- `ENVIRONMENT.md:6440`: "Eight gates, and Playwright is not among them." The brief runs gates 3, 4, and 5.

**B. Done-whens that a defective build passes**

| step | passes while broken | the measurement that replaces it |
|---|---|---|
| 1 | `drawer.collapse` and `drawer.expand` left as "drawer" / « tiroir ». No pattern or test reads them. | One test asserting string equality for all six values: `drawer.pull`, `drawer.collapse`, `drawer.expand`, each in `en` and `fr`, written as literals with `OPEN.md:4065` cited, as `i18n.test.ts:28` does for `a11y.drawer`. The brief's own test covers one of the six. |
| 1 | `gender` left `'m'`. **No test reads `gender`**: `names.test.ts` checks keys, ids, and patterns; `names-table.test.ts:46-54` compares seven cells and gender is not one; the interface-text check reads the English and French cells only (`:95-99`). | Assert `CONCEPTS.find(c => c.id === 'drawer')?.gender === 'f.pl'`, and `grep -c` the `f. pl.` cell in `interface-text.md:24`'s row = 1. |
| 1b | "The record exists" with `retired: []`. All three tests pass and NOTATION is unguarded. | A plant: the new record's `en` and `fr` patterns each match the string `NOTATION`, asserted in a test, plus `cosmetic.heading` equal to `IPA` and `API` as literals, plus the record's gender asserted. |
| 1b | "The key count is reported." A report is not a gate. | `i18n-index.test.ts` passes with `i18n.ts:19` and `:56` at their new figures, both stated. |
| 2 | The gender column and the struck flag are invisible to `names-table.test.ts`. | The two greps in the row above, and step 3c's below. |
| 3 | "The French matches the ratified table string for string": no instrument is named. | `grep -c -F` of each ratified French sentence in `LearnContent.svelte` = 1, or a pin in `insights/ratified-lines.test.ts`, where the tree keeps ratified passages. |
| 3b | "The count is reported before and after": no target. | `grep -c -i -E '\b(drawer|tiroir)\b'` on `GuideContent.svelte` = 0. Better, a small test in `retired-names.test.ts` holding that regex over the GUIDE, so the lane's count becomes a gate now and does not wait for the rewrite. A zero count does not prove the French agrees; see section 5. |
| 3c | No done-when at all. | `grep -c "a11y.drawer" docs/house-style/interface-text.md` drops by one, **and** `grep -c "Vos syllabes"` stays 1. |
| 4 | "Errors and warnings at baseline": the brief states no baseline figure. | The lane measures gates 3, 4, and 5 on `8a50a784` before its first edit and reports those figures as the baseline. |

**C. Step 3c strikes more than is ruled.** `interface-text.md:42` holds **two** flags on one line: the storage messages ("syllable placements" / « Vos syllabes ») and `a11y.drawer`. The brief and the audit both say the flag "is struck" and the audit says "deletion of `:42`". A lane that deletes the line deletes an open French question nobody has ruled. Only the `a11y.drawer` clause goes, and "Each needs one ruling" is reworded for one item.

**D. The GUIDE's NOTATION is not in the lane.** `GuideContent.svelte:508` "The Notation section of the Drawer contains seven toggles", `:198` « La section Notation du Tiroir contient sept commutateurs », `:506` heading "Notation preferences", `:115` and `:425` listing "Notation" as a section, and `toc.guide.walk-notation` (`i18n.ts:2564`). The brief's own argument for moving the GUIDE's Drawer now (a pull reading CONTROLS beside a GUIDE reading "the Drawer") applies word for word to a row reading IPA beside a GUIDE reading "the Notation section". The audit raised this as unestablished; r3 is silent.

**E. English is not mechanical, in LEARN or the GUIDE.**
- LEARN: all seven sites carry "the": "in the DRAWER" (`:3029`, `:3038`, `:4061`), "On the DRAWER panel" (`:3038`), "of the DRAWER" (`:4013`), "relevant DRAWER entries" (`:4013`), "Open the DRAWER" (`:4029`). A word-for-word swap yields "Open the CONTROLS", while the sentence the brief gives for `:4029` is "Open CONTROLS", and `OPEN.md:4924` writes "every sibling in CONTROLS". The brief owes seven written after-strings.
- The brief misquotes `:4029` as already reading "Open CONTROLS and look for the geminate controls". The tree reads "Open the DRAWER and look for the geminate controls."
- GUIDE: a singular noun becomes a plural one. "The Drawer collapsed to its handle" (`:434`), "The Drawer Handle is the semicircle" (`:435`), "The Drawer Word Stack offers" (`:476`), "the Drawer architecture with its sage lip" (`:595`).
- The brief never says what form the GUIDE takes: "Controls", "the Controls", or "CONTROLS". The lane would guess.

**F. Comments in `i18n.ts` go false.** `:126-131` ("`drawer.pull` above carries DRAWER and is ratified in both languages"), `:449-450` (« tiroir » adopted from `drawer.collapse`), and `:465-468` ("`Tiroir` stays what `drawer.collapse` calls the drawer in its own sentence"). Not singer-facing, but each will mislead the next reader of the file.

**G. The brief contradicts itself in two places.** Step 0 (line 89) still says "`GuideContent.svelte` carries none", while step 3b says thirty-one. Section 5 quotes Dann ratifying the English at 21:05 and, three lines later, labels the same English a DESK DEFAULT.

---

## 5. The French

**The five drafts' "today" strings all match the tree verbatim** (`LearnContent.svelte:997` twice, `:2003` twice, `:2051`).

**Agreement, each against its referent:**

| site | draft | agreement |
|---|---|---|
| `:997` | « du TIROIR » to « des COMMANDES » | correct: de + les |
| `:997` | « dans le TIROIR » to « dans LES COMMANDES » | correct; « ces intitulés » after it refers to the labels and stays |
| `:2003` | « du TIROIR » to « des COMMANDES » | correct |
| `:2003` | « des entrées pertinentes du TIROIR » to « des COMMANDES » | correct; « pertinentes » agrees with « entrées » |
| `:2051` | « dans le TIROIR, rendent » to « dans LES COMMANDES, rendent » | correct; « rendent » agrees with « Les sélecteurs » |

The agreements hold. Three faults do not concern agreement:

**1. Two drafts keep the word the lane retires. Blocking.** The draft column for `:997` reads « ... des COMMANDES, sous **NOTATION** » and for `:2003` « dans la section **NOTATION** des COMMANDES ». Step 1b retires NOTATION in French, and LEARN is a guarded surface. A build that matches the table "string for string" (step 3's done-when) fails `retired-names.test.ts`, and a build that passes the guard does not match the table. The final French for these two (« sous API », « dans la section API des COMMANDES ») is in no draft Dann has been shown. At `:2003` the same sentence already says « symboles API doublés », so « API » would appear twice in two senses; that is his to weigh.

**2. The sentence labelled RULED is not the sentence he ruled. Blocking.** His words (`walk-dann_r1_2026-12-02.md:167-168`): « Ouvrez LES COMMANDES et repérez le basculeur de géminées, sous **NOTATION**. » The brief's line 228: "**French, RULED:** « ... sous **API**. »" That is the ratified sentence with one word swapped under a different ruling. It is a sound derivation and it is a draft, not a ruling. r1 of this brief carried the sentence as he ruled it (`brief-code-controls-rename_r1_2026-12-02.md:144`).

**3. The GUIDE's French has no drafts, and it is not article-only. Blocking.** Sixteen French sites (15 « Tiroir », 1 « tiroir »). Section 5 says "the change is always the article or the contraction" and "nothing in this lane is owed to him but the five drafts above". Both are false once step 3b is in the lane:
- `:114`, `:115` « le Tiroir **déployé** » needs « déployées ».
- `:115` « Le Tiroir **est organisé** en trois sections » needs « sont organisées ».
- `:124` « Le Tiroir **replié à sa** poignée » needs « repliées à leur poignée ».
- `:285` « l'architecture du Tiroir avec **son** liseré de sauge et **ses** sections » needs « leur » and « leurs ».
- `:125` « La poignée du Tiroir » is itself a retired pattern in `names.ts:273`.

Step 3's rule ("nothing in French reaches the tree until Dann rules them") is written for LEARN and not repeated for the GUIDE, so the lane would write this French itself.

**Two choices the brief does not flag as open:**
- « dans LES COMMANDES » capitalizes the article as part of the name, while « des COMMANDES » absorbs it into the contraction. Both sit in the same paragraph at `:997`. His ratified sentence supports the capital « LES »; the contraction is forced. He has not been shown the two side by side.
- `:2003` keeps « **Les contrôles** d'Ilya. » as its lead-in and « Ces contrôles » later, beside « des COMMANDES » twice. That is the collision his 21:04 ruling removed from `:2019`. The brief records it as a "narrowing" cost and not as a remaining collision. `:4013` has the English twin: "Ilya's controls." beside CONTROLS.

**Glossary source.** « commande » is in Ilya's French at `i18n.ts:1570` (not `:1567`). The OQLF GDT entries were not opened this session: NOT ESTABLISHED by me.

---

## 6. The quotations of the owner

| quotation | copyable from |
|---|---|
| "YEs to IPA/API" | `OPEN.md:4924`, `INBOX.md:1036` |
| "« Ouvrez LES COMMANDES et repérez le basculeur de géminées, sous NOTATION. » is perfection, thank you Claude" | `walk-dann_r1_2026-12-02.md:167-168` |
| **"YEs to: \"Open CONTROLS and look for the geminate toggle, under NOTATION.\" :)"**, 21:05 | **NO FILE.** |

The 21:05 quotation appears only in this brief and in r2 (`:181-182`). `grep` for "geminate toggle, under" and for "21:05" across `docs/` finds no other home. The walk file says the opposite: "The English counterpart at `:4029` is a DESK DEFAULT on the same shape, his to overrule" (`walk-dann_r1_2026-12-02.md:171-172`). This is the case `CONTRACT.md` section 0.0a (`:28`) exists for, and the walk file's own lines 88-90 record the same fault found in the pulse brief today. I do not say it is invented. It is unverifiable from the tree, which the rule forbids. Either his words are filed first, or the quotation leaves the brief and the English stays a desk default.

The rule 3 attribution (section 1, "Wrong") is a paraphrase and not a quotation, and it has the same defect.

---

## Verdict

**DO NOT SEND.**

The scoping answer is yes, so the brief is right that the rename can ship ahead of the advice lines. It is wrong about its size a third time. The GUIDE's French is sixteen undrafted sites with verb, participle, and possessive agreement; the GUIDE's NOTATION is unaddressed; three e2e specs break outside the gates. Three of the blockers need Dann's ruling on French before any lane can finish, so amending in place and sending is not available.

### Amendments that make an r4 sendable

**Blocking**

1. Fix the two drifted citations: `i18n.ts:1567` to `:1570` (and the quoted French to « des commandes »); plan `:54` to `:55-56`.
2. Remove the 21:05 quotation, or file his words in `walk-dann_r1` and cite the line. Then make the English at `:4029` one thing: ratified or desk default.
3. Relabel « ... sous API. » as a marked draft derived from his 21:04 ruling and his 2026-11-25 ruling. Quote the ruled sentence as ruled.
4. Rewrite the `:997` and `:2003` draft rows to their final state with NOTATION gone, and bring those to Dann as drafts.
5. Draft the GUIDE's sixteen French sites for Dann's ruling, or take the GUIDE's French out of this lane and say so. State that no GUIDE French reaches the tree unruled.
6. Replace step 0's open question with the scoping decision as a DESK DEFAULT (section 3), and name `retired-names.test.ts` as a file the lane edits.
7. Name the e2e sites (`core-loop.test.ts:164`, `:354`; `typed-hyphens.test.ts:18`; `helpers.ts:54`; `calibrate-new.test.ts:25`) and add a done-when that runs those three specs, since Playwright is outside the eight gates.
8. Replace the done-whens in section 4B's table: six-value string equality, gender assertions, the NOTATION plant, the GUIDE zero-count as a test, and step 3c's two greps.
9. Narrow step 3c and step 2 to the `a11y.drawer` clause of `interface-text.md:42`. The storage-messages flag stays.
10. Write the seven English LEARN after-strings, settling "the", and state the GUIDE's form of the name in both languages.
11. Add `LearnContent.svelte:4061` to the list of lines.
12. Bring the GUIDE's NOTATION sites (`:115`, `:198`, `:425`, `:506`, `:508`, `toc.guide.walk-notation`) into the lane or exclude them by name with the reason.

**Non-blocking**

13. Correct the rule 2 / rule 3 attribution in step 3b.
14. Point the rewrite at N.84; QUEUE row 171 is closed.
15. Remove step 0's "`GuideContent.svelte` carries none".
16. State the record's gender for « API » as `m`, citing `LearnContent.svelte:682`, and move `interface-text.md:32`'s cell from `f.` to `m.`. Drop it from the open list.
17. State that `notation.heading` is dead in tracked source, that the guard forces removal or an `EXEMPT_KEYS` entry, and that removal moves `i18n.ts:19` (1,361) and `:56` (16) under `i18n-index.test.ts`.
18. Record `drawer.expand` as a second dead-key candidate. Its rename is harmless; its existence is a finding.
19. Say that the interface-text row at `:32` is edited, not added, and that the ARCHITECTURE row's position follows record order.
20. Update the `i18n.ts` comments at `:126-131`, `:449-450`, `:465-468`.
21. Correct the explanation of the audit's 26 (lines, not pattern), and close the two section 7 items the tree answers: the GUIDE's lowercase pair, and `names-table.test.ts` (`:13-16`, `:83`: rows with no record are skipped, by design).
22. State as a DESK DEFAULT that identifiers stay (`Drawer.svelte`, `components/Drawer/`, the key `drawer.pull`, record id `drawer`). Dann's condition at `OPEN.md:4067` reads "make sure the entire code is updated", and the brief narrows that to on-screen words without saying so. Also outside the lane as written: `interface-text.md:38`, `:46`, `:50`, which still say DRAWER.
23. Remove the added bold from the `OPEN.md:4924` quotation.
24. Have the lane measure gates 3, 4, and 5 on `8a50a784` before its first edit.

---

## What I could not establish

- **Whether Dann said the 21:05 words.** They are in no file. Only he or the thread can settle it.
- **Whether `notation.heading` and `drawer.expand` are dead at run time.** Read from tracked source only; no build or browser was run. Untracked source files were not searched beyond `git status`, which shows none under `apps/`.
- **How the audit reached 26.** The line count fits; its method is not written in the audit.
- **Any test result.** No test, `svelte-check`, or Playwright run was made. Every claim that a test "passes" or "fails" is read from the test's source.
- **The baseline figures for gates 3, 4, and 5 at `8a50a784`.** The brief gives none and I ran none.
- **The OQLF GDT entries** cited as the glossary source. Not opened.
- **Whether « sous API » or « sous l'API » is the right French** after a station label, and whether « API » twice in `:2003` reads well. French, and his.
- **What a screen reader speaks today** on the drawer. Read, never heard, as the brief says of itself.
- **The other five of the eleven advice lines** (`OPEN.md:4057`). Six carry the retired words in `i18n.ts` values; whether the remaining five carry a form the new patterns would catch was checked only by the capitals grep, which finds none.
- **Whether CI runs Playwright on this branch.** `ENVIRONMENT.md:6440` says Playwright "stays in CI"; the CI configuration was not opened.

One item fits `ENVIRONMENT.md`, learned from `names-table.test.ts` and `names.test.ts` this session: **no test reads the `gender` field in `names.ts` or the gender column in `interface-text.md`**.
