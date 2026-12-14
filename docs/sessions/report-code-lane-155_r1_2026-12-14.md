# Lane 155: nonsense glosses, traced and measured (r1, 2026-12-14)

Base: Shane e5c2eb4c (N.313, live). Dictionary hash 5fce3b9e. No data changed in this lane.

Method: every word of the 327-poem library (32,549 occurrences, 9,880 distinct words) went through the app's own path (`processText`, real dictionary, gloss tier, homographs, singer supplement, clitics), in English and French (`apps/web/src/lib/gloss-quality.dump.test.ts`). The whole dictionary (943,106 forms) went through `formatGlossWithSource` directly (`scripts/gloss-quality/whole.ts`): the same function the page uses, without the supplement and clitic layers. Dann's text was run through the same path and reproduces his two screenshots word for word.

Tags: **Checked** means measured or read by me. **Estimate** means a hand-judged sample scaled up.

## 1. The six glosses in Dann's screenshots

| Word on page | EN printed | FR printed | Source | Class |
|---|---|---|---|---|
| тиха, тих | quiet, still | tikhiï | Short `f` of тихий, from the March data: the French Wiktionnaire row for the surname Тихий ("Tikhiï"), keyed by spelling. June's capitalisation fix (46a220e0) lowercased it, so lane 149's name filter, which looks for a capital letter, never saw it. | B |
| ту | that | celui-là | Form of тот; FR is the lemma's. Not nonsense as a word, but see below. | A |
| ман | mana | tentation, leurre | Entry ман, lemma мана. Both languages wrong for this poem. | A |
| ти | T, t | T Ⓣ | Letter-name entry ти (the letter T), machine-translated by lane 149/150. | A |
| ха | The Cyrillic | lettre kha Ⓣ | Letter-name entry ха (the letter Х). EN is a truncation of "The Cyrillic letter Х". | A |

**Checked.** Four of the six are not gloss errors at all: the text reached *Ilya* as separate words, «ту ман» and «ти ха», which are the syllables of туман (fog) and тиха (quiet). The first «тиха» in the same text arrived joined (its IPA shows a typed syllable break), so the text held hyphens in some places and spaces in others. No dictionary can gloss half a word, and the English is equally wrong there ("mana", "T, t", "The Cyrillic"). **Not checked:** how the text was entered (typed, pasted, or from a score).

## 2. The classes, measured

### A. Syllable fragments glossed as words (ту ман, ти ха)
- Cause: the split text, not the data. Letter-name entries make it look worse: about 45 two- and three-letter headwords are names of letters (ти, ха, би, ди, ку, бэ, тэ, че, ща, эль...), and they collide with sung syllables. Their EN is often a truncation ("The Cyrillic", "The name of the").
- Repertoire: 0 occurrences (the poem texts hold whole words). **Checked.** It appears only in texts like Dann's.

### B. Transliterations and name captures printed as French (тихий « tikhiï »)
- Cause: French Wiktionnaire rows keyed by spelling carry a surname, river, or given name onto a common word. Lane 149's filter (A0n) needs a capital letter; June lowercased most of them.
- Repertoire: 230 occurrences, 117 distinct words flagged. I read all 117: about 9 in 10 are junk (соловей « soloveï », славный « slavnyï », золотой « zolotoï », певец « pevets », ясный « yasnyï », дал « daL », мая « maïa, prénom féminin », луга « louga, fleuve », греков « grekov »). The rest are real French (урна « urne », Нева « Néva »). **Checked.**
- Whole dictionary, common-word entries only: 1,538 forms of 174 lemmas flagged. A 50-row sample read by eye: about 4 in 5 junk (понедельник « ponedelnikov », барсук « barsouk », пивовар « pivovar », рыжий « ryjiï »). **Estimate.**
- English: no case of this kind found. The English detector's hits are cognates (angel, tsar).

### C. A spelling shared by two words, and French took the other one (вина « culpabilité »)
- Cause: the same spelling is a form of two lemmas (вина = guilt, or genitive of вино = wine). The English took one, the French row (keyed by spelling) took the other.
- Detector: the form's French shares no word with its own lemma's French, while its English equals the lemma's English. Repertoire, after removing pronoun and possessive agreement (ma/mon is correct French): 255 distinct forms, 460 occurrences. A 40-form sample read by eye: 8 clearly wrong (вина « culpabilité », пал « incendie », дна « matrice », гас « brimeur », ложа « loge », панов « panov », plus labels « pluriel passé », « tomber/devenir »), 5 ambiguous, 27 fine (often a better French synonym). So about 20% clearly wrong, about 50 forms in the repertoire. **Estimate.** Others seen: божья « maladie », зениц « élève » (pupil of the eye), алой « aloès », ласка « belette ».
- English has its own cases of the same class: поле "floor" (25 occurrences; should be field), горе "mountain" (30; often grief), жаль "to sting", раб "female slave", муки "flour". **Checked** (read).
- Whole dictionary: 3,598 forms flagged; a 40-row sample suggests about 4 in 10 wrong. **Estimate.**

### D. A wrong or awkward sense on the word itself, both languages
- 200 random occurrences from the repertoire, judged by me (`lane-155/sample-200-occurrences-verdicts.tsv`):
  - French: 8 wrong (4%), 8 awkward or truncated (4%).
  - English: 4 wrong (2%), 7 awkward or truncated (3.5%).
- Scaled to 31,469 French occurrences: roughly 1,300 wrong French glosses on the page (95% range about 2% to 8%). **Estimate**, small sample.
- Lane 149 already drafted a 437-row sense-disagreement list (`docs/sessions/lane-149-sense-disagreements_2026-12-14.tsv`). It was never applied or ruled.

### E. Truncation leftovers, both languages
- « Russie dans un », « à la maison . Pour », « aider. Note », « alors, en ce »; "endearing form of", "Used in place of a", "to know: to be". A trailing-word detector flags EN 223 and FR 258 distinct repertoire words, but most are legitimate ("to be", « au-dessus de »). Precision not measured. **Not checked** as a count.

## 3. Proposed fixes, one per class

| Class | Fix | Size | Who decides |
|---|---|---|---|
| A | Letter-name entries never print under a lowercase word in running text, both languages: blank instead. | about 45 headwords | Mechanic (reversible). |
| A | Ask how Dann's text was entered; if a path splits syllables with spaces, fix that path. Optionally, offer to join two neighbours that make a dictionary word (ту + ман = туман). | unknown | Join offer is new UI: Dann. |
| B | Extend lane 149's name filter to lowercase transliterations and river/name captures; blank them and refill through lane 150's committed prompt (Ⓣ). | about 170 lemmas, 1,540 forms | Mechanic (reversible). |
| C | Per-form bilingual review of the 255 flagged repertoire forms (EN and FR together), fixes written as curated glosses or data patches. A blanket "use the lemma's French" rule would break the correct ones. | 255 forms | Dann rules a sample (taste). |
| D | Bilingual sense pass over the repertoire's 3,359 headwords, starting from lane 149's 437-row list, both languages. | 3,359 headwords | Dann rules a sample (taste). |
| E | Fold into D: the same pass cuts dangling truncations. | in D | Mechanic. |

Recommended order: B and the A mechanic first (mechanical, fast, measured before and after), then C and D as one bilingual pass with a sample for Dann. Whole-dictionary C and D are out of reach by hand; the repertoire comes first.
