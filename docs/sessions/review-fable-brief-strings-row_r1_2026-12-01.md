# Fable review: `brief-code-strings-row_r1_2026-12-01.md`

Brief md5 `a929d39d3fdfeddfee2b82d717c00d34`. Code read by `git show e94e95ce:<path>`; the working tree was not read. Read-only: nothing committed, pushed, built, or run.

## Verdict

**SEND WITH AMENDMENTS.** Four blocking, all to the brief's text or the record, none to the design. The six "now" values and all ten line numbers are right at `e94e95ce`.

## Blocking amendments

### B1. Two Playwright pins hold "Reading the page" and the brief's search missed them

- `apps/web/e2e/heic-offline.test.ts:77`: `page.getByText(/Ilya is reading the notes off your page|Reading the page/)`
- `apps/web/e2e/heic-reader-path.test.ts:16`: `const WAIT = /Ilya is reading the notes off your page|Reading the page/;`, used at `:52` and `:72`.

The brief's section "The search this brief ran" covered `apps/web/src` alone and reports nothing. `git grep` over the whole tree at `e94e95ce` (less `docs`) finds these two. This is the case `OPEN.md:5507` records for the print zoom pair: a Playwright pin, outside the ship's gates. `CONTRACT.md:83` (item 11a) has the text and its pin change together.

**Amend:** name both files in step 1, change `Reading the page` to `Reading the print` in each regex, and widen the search section to `apps` and `packages`. NOT ESTABLISHED: whether either test fails with the pin stale; `heic-reader-path.test.ts:72` classifies a status the regex does not match as "left the wait".

### B2. The brief's opening claim and step 2's attribution overstate the record

Lines whose wording is the desk's, not his:

1. **`storage.none`, both languages.** Brief: "will not survive closing this tab" / « ne survivra pas à la fermeture de cet onglet ». `OPEN.md:5474-5476` gives the two storage lines "when you close this tab" and « lorsque vous fermerez cet onglet » and nothing else. A grep of `docs` at `e94e95ce` for "closing this tab" and « fermeture de cet onglet » returns nothing. The brief's sentence "The replacement wording is his, recorded at `OPEN.md`" is false for this string.
2. **All four step 2 wordings, as to authorship.** His words at `OPEN.md:5470-5472` are "I choose Option a". The wording sits in the desk's paragraph that follows. The text of Option a as put to him is in no file under `docs` at `e94e95ce`. He chose it; "is his" claims authorship. The same holds for "that is part of his ruling" on the tense.
3. **Step 1's two sentences.** His ruling at `OPEN.md:5434` is "Yes, as you recommend", on the term. « S'il s'agit d'une image de l'imprimé » and « Lecture de l'imprimé… » are in no record. The first is also more than a substitution: "a page" becomes "the print" and « de page » becomes « de l'imprimé », so the determiner changed in both languages.
4. **"all ratified 2026-12-01 19:06"** for `loupe.apertureResize`. `OPEN.md` under LANE A'S FOUR DRAFTS says it "was not put to him at all", and `i18n.ts:750` still lists its choices as open and his.

**Amend:** reword the header and step 2 to "term ruled, sentence the desk's" where that is the case, and strike item 4's claim. Under `CONTRACT.md:217` (section 7, first rule) and `:83` (11a, last sentence), the three unseen French values (`intake.pdf.noText`, `upload.status.readingPage`, `storage.none`) reach the tree as marked drafts and go to him in one table. That is a table, not a question, so it stays inside his "without making too big of a deal".

### B3. The ratified text for figure 25 has no home in the record

`STATE.md:25` records that the caption and both alt texts were ruled at 22:18. No file under `docs` at `e94e95ce` holds the words: grep for « sans vie dramatique », «Жестокосердой», and "22:18" finds no such entry. **NOT ESTABLISHED: that the brief's caption and two alt texts are the text he ratified.** `README.md:94` says a brief is not a ruling's home.

**Amend (the desk's act, not Code's):** home the three texts and his words in `OPEN.md`, copied by grep from the session, before the brief goes; cite that line in step 3.

### B4. The done-when passes with faults in place

- The brief writes every French apostrophe as U+0027 and contains zero U+2019, while its constraints require U+2019. In `i18n.ts` a pasted U+0027 breaks the single-quoted string, so it is caught. In `GuideContent.svelte` it is not, and the caption carries five (« jusqu'à », « l'entrée », « l'impression », « d'une », « l'autre »). The French Guide is already mixed.
- No item greps for the old text, so B1 passes unseen.

**Amend the done-when:** (a) `git grep` for the ten old fragments over `apps` and `packages` returns nothing; (b) `grep -c закалённому GuideContent.svelte` is 0; (c) `:182`, `:183`, and the six French values hold no U+0027.

## What was confirmed

- **Six strings:** `i18n.ts:1011`, `:1162`, `:1201`, `:1203`, `:1623`, `:1666` hold what the "now" column says.
- **Gate 4:** sound. `scan.test.ts:39` and `notices.test.ts:94`, `:159`, `:192`, `:202`, `:208` pin keys, never text.
- **Tense:** « seront perdues lorsque vous fermerez » is correct; the future follows « lorsque » under a future main clause.
- **« Lecture de l'imprimé… »** is a clean substitution and reads as French. **« une image de l'imprimé »** is grammatical; the definite article presumes a term the singer has not met at intake. « d'un imprimé » is the alternative. His, as French.
- **Figure 25:** `:493` teaches the custom gloss, `:183` teaches «ё». Grep for «ё» finds `:182`, `:183`, and `:492` (alt only), so the lesson is French alone. The image (md5 `0af4201b`) shows «Жестокосердой», "translation here :)" under it, the field open, "Maximum 20 characters". «закалённому» is not in it.
- **Parity:** the French caption carries all five English sentences in the same register (« Cliquez » matches `:206`). Content and register agree.

## Non-blocking

1. The brief says to leave every "the paper" alone, yet its alt texts change "on the paper" to "on the page" at `:492` and « sur le papier » to « sur la page » at `:182`. Say so, or Code may halt. `:493` keeps "the paper" twice beside the new alt.
2. « gloses personnelles » in the caption against « gloses personnalisées » at `:109` for the same English "custom glosses". The French alt drops "custom". His, as French.
3. The census behind step 1 missed strings that call the scan a page: `:1163` ("off your page", shown immediately before "Reading the print…", order at `scan.test.ts:39`), `:914`, `:925`, `:1177`. Desk's to place; not a case to bring him.
4. `:1011` writes its apostrophes as `’` escapes; keep the line's style.
5. « onglet » and "tab" also name Ilya's own tabs (`i18n.ts:2560`, `GuideContent.svelte:178`). Recorded, not raised.
6. English `:493` says the field "will appear on the paper"; the French carries the same slip faithfully.

## Not established

- The text of Option a as put to him on 2026-11-30.
- That the figure 25 texts in the brief are the ratified texts (B3).
- Whether the two Playwright tests fail or pass stale.
- Whether any singer misreads the storage lines (the brief says so itself).

Terms coined in this review: none.
