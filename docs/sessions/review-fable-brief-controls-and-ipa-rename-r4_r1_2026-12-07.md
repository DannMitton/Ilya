# Review: brief-code-controls-and-ipa-rename_r4_2026-12-07.md

Reviewer: Fable, as a subagent, 2026-12-07.
Read on `Shane` at `2c1fd864`. The working tree held two untracked files, both under `docs/sessions/` (this brief and `brief-code-a9-insights-by-verse_r1_2026-12-07.md`); nothing under `apps/` was dirty.
No git write was made. This file is the only file written. No test, build, or Playwright run was made: every claim about a test is read from its source.

**Verdict: SEND WITH AMENDMENTS.** Four are blocking, and each is a desk edit to the brief, with nothing owed to Dann. The French in the brief matches his rulings 1 to 5 wherever the brief writes it out. The desk defaults are sound.

---

## 1. Blocking amendments

**B1. `OWED_TO_ADVICE_LANE` holds six keys, not four.** Section 3 names four keys and says the constant holds "exactly those keys", with its length pinned. The tree has six `i18n.ts` values that say "the DRAWER on the left" / « le TIROIR de gauche »:

- `placeholder.line.many` (`i18n.ts:2092`), `.one` (`:2093`), `.markup.many` (`:2100`), `.markup.one` (`:2101`): the four the brief names.
- `placeholder.line.markup.belowCore` (`:2102`) and `.markup.belowCoreOne` (`:2103`): missing. Each ends "anytime through the DRAWER on the left." / « depuis le TIROIR de gauche. »

With four keys, the i18n check fails on the other two in both languages, and done-when 4 cannot pass as written. The advice-lines brief already expects six (`brief-code-advice-lines-name-their-section_r3_2026-12-03.md:68-73`, `:135`). Name all six, pin the length at 6, and drop "the lane counts them for itself" as the fallback: a pinned list and a self-counted list cannot both be the instruction.

**B2. The GUIDE's sixteen French after-strings are not written anywhere.** Ruling 3 says "ratified as a table", and `OPEN.md` records only the summary: the five agreements, the `:127` cut, and API at two sites. The table is in no file (grep of `docs/` for « déployées » and « repliées à leur poignée » finds only the summary, this brief, and my r3 review). The brief repeats the summary, so the lane composes the other ten sites itself. That is the second half of r3's amendment 5, not applied: "State that no GUIDE French reaches the tree unruled."

Write the sixteen after-strings into section 6 as a table, as section 5 does for LEARN, by ruling 2's two shapes: « le Tiroir » becomes « LES COMMANDES », « du Tiroir » and « du tiroir » become « des COMMANDES ». Add the sentence that the lane types no French that is not in the brief. Then pin what the ruling records: « déployées », « sont organisées », « repliées à leur poignée », « leur liseré », « leurs sections », and « La poignée est le demi-cercle ». Done-when 5 pins only the `:122` sentence today, so a lane could write « LES COMMANDES déployé » and pass every gate.

**B3. The GUIDE's English: the guard at zero and "not invented" contradict each other at four sites.** Section 6 says a sentence that needs more than the name and its agreement is "flagged there, not invented". Done-when 6 requires zero `Drawer` in the GUIDE. Four sites are not a name swap:

- `:370` "in the Drawer's Analysis Word Stack": a possessive.
- `:428` alt, "showing three Drawer sections": attributive.
- `:480` "The Drawer Word Stack offers control": attributive.
- `:599` "the Drawer architecture with its sage lip and proportional sections": attributive, with agreement.

The lane must either invent these or fail the guard. Write the four after-strings in the brief as DESK DEFAULT. The French twins give the shape: `:428` « affichant trois sections », `:480` « La Pile de mots offre », so "showing three sections" and "The Word Stack offers control"; `:370` "in the Analysis Word Stack in CONTROLS"; `:599` "the architecture of CONTROLS, with their sage lip and proportional sections".

**B4. Six citations do not hold at `2c1fd864`, under a header that says every line number was read on that commit.**

| brief cites | tree at HEAD |
|---|---|
| `OPEN.md:4063-4065` (the name ruling; also done-when 1's `OPEN.md:4065`) | `:4087-4089`. Line 4063 is the device-dependent advice rule. |
| `OPEN.md:4924` (IPA, « API ») | `:4985`. Line 4924 is the tempo control's hint. |
| `OPEN.md:4067` ("make sure the entire code is updated") | `:4091` |
| `plan-desk-road-to-the-walk_r2_2026-12-02.md:55-56` (A2) | `:58-59`. Line 55 is item A1. |
| `CONTRACT.md:155` (the same-number clause) | `:179`. Line 155 is tether 4. |
| plan "rule 2" for the frozen-build capture pass (section 6, and section 9's note on A 13) | The frozen build in one pass is **rule 3** (`:23-25`). Rule 2 (`:17-22`) is "Images come after the last looks", Dann's. Cite rule 3 for the frozen build, or both. Section 9 states A 13 backwards. |

Done-when 1 tells the lane to cite `OPEN.md:4065` in a test, so the wrong number would reach the tree. Fix the six, or cite `OPEN.md` by section heading as the brief already does for the A2 rulings.

## 2. Non-blocking amendments

5. **The new IPA record has no `id` and no position.** `names-table.test.ts:66` requires the ARCHITECTURE rows to equal `CONCEPTS.map((c) => c.id)` in order. Name the id (for example `ipa`) and say where it sits (after `drawer` would do).
6. **The guard that forces `notation.heading` out is `retired-names.test.ts`**, through the new `\bNOTATION\b` pattern and `EXEMPT_KEYS`, which lives there. `i18n-index.test.ts` forces only the two counts. State the figures: 1,376 to 1,375 and `notation.` 16 to 15.
7. **"Copied character for character" needs its markup rule.** The record's paragraph is a hard-wrapped blockquote with `**` bold and straight apostrophes. `LearnContent.svelte:2003` and `:4013` use `<strong>` and the typographic apostrophe (« d’Ilya », "Ilya’s"). Say: the words are the record's, the markup and apostrophes are the file's, one line. Done-when 5 pins a literal, so the literal must be settled.
8. **Label the `:4013` correction DESK DEFAULT, his to overrule**, and have the desk note it in `OPEN.md` so the record and the tree agree. See section 4.
9. **Make ruling 5 testable:** add « commutateur » at zero to the new GUIDE guard. Today only `:122` is pinned and four other sites are not.
10. **Widen the GUIDE guard's station pattern.** `\bNotation section\b|\bsection Notation\b` misses `:117` (« Métadonnées, Analyse et Notation ») and `:429` ("Metadata, Analysis, and Notation"), both in the lane. Capitalized `Notation` occurs in the GUIDE at `:117`, `:200`, `:429`, `:510`, and `:512` only, so `\bNotation\b` with the `:510` heading excepted by its text covers all four.
11. **Add a done-when for section 4's prose:** `grep -c "DRAWER" docs/house-style/interface-text.md` is 0 (today 5 lines: `:24`, `:38`, `:42`, `:46`, `:50`). No test reads the gender cells; say so in "what was not measured".
12. **Keep `OWED_TO_ADVICE_LANE` from going stale:** a test that each owed key still trips a drawer pattern, as `EXEMPT_KEYS` has its "still exist" test.
13. **`calibrate-new.test.ts:25`:** `/controls|commandes/i` with `.first()` also matches "Collapse controls" (`drawer.collapse`, drawn as an aria-label at `CorrectionSurface.svelte:502`). Anchor it: `/^(controls|les commandes)$/i`.
14. **Small comment sites:** `helpers.ts:53` (the comment sits outside the cited `:41-47`) and `core-loop.test.ts:162-163` say "Notation".
15. **Section 9's "thirty-one":** the GUIDE at HEAD carries 34 (16 French, 18 English), which is what section 6's own lists add to.
16. **« Réduire les commandes » and « Ouvrir les commandes »** are French no ruling names. They are a noun swap in an aria-label, and `drawer.expand` is drawn nowhere. Label them DESK DEFAULT, his to overrule.
17. **Parity, for the desk's eye only:** `:997` keeps « Dans le panneau des COMMANDES » (ruled) while `:3038` drops "panel" ("In CONTROLS, under IPA"). The English is a desk default and reads well; say the difference is chosen.

## 3. The twenty-four amendments of r3

| A | state in r4 |
|---|---|
| 1 | Applied as written, but the plan line has moved again (B4). The `i18n.ts:1567` citation is gone from the brief. |
| 2, 3, 4 | Applied. Ruling 1 now rules « sous API ». |
| 5 | **Half applied** (B2). |
| 6 | Applied, with the wrong key count (B1). |
| 7 | Applied. All five e2e sites verified at their lines. |
| 8 | Applied; gaps at amendments 9 to 11 above. |
| 9 | Applied. `grep -c "a11y.drawer"` is 1 today and `"Vos syllabes"` is 1, so done-when 7 is testable. |
| 10 | Applied for LEARN; the GUIDE's form is stated, four sites short (B3). |
| 11, 12 | Applied. |
| 13 | **Misapplied** (B4, last row). |
| 14, 15 | Applied (count: amendment 15 above). |
| 16 | Applied. `LearnContent.svelte:682` reads « l'API vous est familier ». |
| 17 | Applied; guard misnamed (amendment 6). 1,376 and 16 verified at `i18n.ts:19` and `:56`. |
| 18 | Applied. `drawer.expand` has no draw site in `apps/web/src`. |
| 19 | Applied; id and position missing (amendment 5). |
| 20 | Applied. `:126-131`, `:455-456`, `:469-474` verified. |
| 21, 22, 23, 24 | Applied. `OPEN.md:4067` drifted (B4). |

## 4. The desk defaults

- **CONTROLS with no article.** Sound. It follows "in INSIGHTS", and plural agreement has one precedent in the tree ("LYRICS are").
- **Identifiers stay.** Sound and reversible; the narrowing of his condition is stated. Add "his to overrule".
- **`notation.heading` removed.** Sound. No `.svelte` or `.ts` file under `apps/web/src` reads it, no key is built from a `notation.` template, and no test names it.
- **`OWED_TO_ADVICE_LANE` scoped to the new drawer patterns.** Sound once it holds six. The legend surface is clean: `ARCHITECTURE.md:185` is the only hit of the three new patterns in the four legend files, and it is the row the lane edits.
- **"Notation preferences" excluded.** Sound. `:510` and `toc.guide.walk-notation` (`i18n.ts:2587`) name the topic. No bare pattern reaches them: `\bNOTATION\b` is case-sensitive.
- **`:4013`, API to IPA.** Sound. The English screen says IPA (`cosmetic.heading`, ruled 2026-11-25 01:54); "the API section" would name a section an English reader cannot find, which his ruling of 2026-11-29 forbids. Ruling 1 was about the French.

## 5. The French, against the record

`:997` (both strings), `:2019`, `:2051`, the `:2003` paragraph by reference, the `:122` GUIDE sentence, the five agreements, the `:127` cut, API at `:117` and `:200`, and « basculeur » at `:121`, `:122`, `:200`, and `:202` twice: all match rulings 1 to 5. The sixteen site lines are the ruling's lines plus two, as the brief says, and the per-line counts match the tree. Nothing in the brief contradicts a ruling. What is missing is B2.

## 6. Done-whens

0 to 4, 6 to 9, and 11 are testable as written once B1 and B4 are fixed. 5 is testable once amendment 7 settles the literal and B2 adds the GUIDE pins. 10 (pictures) is a deliverable, not a test; it names four language and device combinations and three views, which is checkable by count.

## What I could not establish

- Any test result, and the gate 3, 4, and 5 baselines.
- Whether the table Dann saw at 13:14 survives outside the thread. If the desk has it, B2 is a paste.
- Whether `notation.heading` and `drawer.expand` are dead at run time; read from source only.
- Whether the parity gate reads LEARN's "panel" difference (amendment 17).
