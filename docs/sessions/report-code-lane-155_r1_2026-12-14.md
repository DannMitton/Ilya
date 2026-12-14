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

## 4. Step 1 built (r1 addendum, same day)

Coordinator's go-ahead (19:00 UTC): both mechanical fixes, and a name filter a lowercased name cannot slip past.

**Fix A, letter names.** `isLetterNameGloss` (`packages/dictionary/src/gloss.ts`): where the English names a letter ("T, t", "The Cyrillic letter Х", "The tenth letter", "Name of the letter"), the page prints nothing in either language. A truncated "the name of the…" is judged by the full gloss, so Эривань keeps « Erevan ». 195 dictionary forms are affected. The word card still shows the dictionary entry. Tests: `packages/dictionary/tests/letter-name-gloss.test.ts`.

**Fix B, step A0t** in `scripts/french-gloss-fill-transform.mjs`. A French sense or short gloss is a capture when its first item is the Russian word spelled out (French or English scheme), it is not a French word (WikDict's French vocabulary, committed as `scripts/french-gloss-fill/fr-vocab-wikdict.txt`, plus the machine French already in the data), it carries no French accent, and it ends in ï or matches the transliteration to one letter; or when the sense says it names a person or place (« prénom », « affluent », « louga, fleuve »). A cognate is spared when the French is as close to the English as to the transliteration (urne, tsar). An entry whose English is capitalised (May, Greek) is judged only by the stricter test: an inflected form spelled out (греков « grekov »). Names in their own right are never touched.
- 912 forms of 256 lemmas changed: 400 French full glosses lost their leading capture senses, 894 short glosses were blanked. A2 then refilled the short gloss from the remaining French where there was one (rossignol, doré, libre, chanteur). An A2 short taken from machine French now carries the machine flag (ясный « clair Ⓣ »). A2 keeps a whole sense up to 24 letters rather than cutting it to a dangling « relatif à la ».
- The 67 headwords left with no French were machine-translated with the committed prompt (`1d58149589f4`) in one fresh-context batch, `candidates/c1-lane155-batch-1.*`, every line read by me. They carry Ⓣ.
- The transform now repeats its steps until the payload stops changing (at most four rounds). One run from Shane's data reaches the fixed point; a second run writes nothing. Checked.
- Known cost: about ten real French loanwords were caught and are now machine French with Ⓣ (allô, pianino, kaput, scotch, barine, khalat).

**Measured on the 327 poems, through the app's path:**

| | Before | After |
|---|---|---|
| FR transliteration flags | 230 occurrences, 117 words | 39 occurrences, 27 words (mostly names, which are right; about 5 junk left: боле « bola », новгородские, тверской, москали) |
| FR blank where EN prints | 3 | 3 (unchanged: слободке, б) |
| Letter-name glosses on the page | ти « T », ха « lettre kha » (Dann's text); г « gramme » | none |

Dictionary hash 5fce3b9e to d2d58582; compact core a2128d39, gloss 02adf64b. Screenshots of Dann's text, EN and FR: `lane-155/lane155-en.png`, `lane155-fr.png`.

**Gates:** apps/web 7,640 passed, 6 skipped; dictionary 294; phonology 471; score-parser 1,004 + 5 skipped; blurb 180; integration 182; svelte-check 0 errors, 3 warnings; ratchets OK; `dict:compact:check` current; Playwright french-gloss-sigil and gloss-reuse 5 of 5. Full Playwright not run.

## 5. Step 2 built: shared spellings and wrong senses (r1 addendum, same day)

Two rulings from Dann, both by decision card on 2026-12-14:
- 19:38 UTC: when one spelling is two common words, the page prints ONE gloss, the reading poems most likely mean; the word card lists the other.
- 19:50 UTC: where that reading has another stress, the stress and the gloss switch together.

**Review.** The step 1 dump flagged 374 forms (EN and FR naming different words, a part of speech that does not match the form, a truncated or partitive gloss); 306 remained after the words already curated. Three fresh-context batches drafted verdicts with the prompt in `scripts/gloss-quality/step2/prompt.md`; I read every line, checked context lines in the poems for doubtful ones, and corrected several (бился, даром, замер, чудной). 15 context-specific single-occurrence fixes were skipped, and рву was dropped (the repertoire uses it once as "I pick" and once as "ditch").

**Form glosses.** `packages/dictionary/src/curated-form-glosses.ts` (new, 187 forms, EN and FR, each line commented with the fault it fixes). Unlike `CURATED_GLOSSES`, a key matches only its own form, never other forms through their lemma, so пал cannot spill onto палить. When the singer picks a homograph's stress, the pipeline passes `formCurated = false` and the gloss follows the reading they chose. Tests: `packages/dictionary/tests/curated-form-glosses.test.ts`.

**Homograph defaults.** `scripts/homograph-defaults.mjs` (new) moves the likelier reading to element 0 of `homographs.json` for 7 words, and rewrites their shard and gloss-tier lines from it. The French was already the likelier reading's (the French row is keyed by spelling); the English and the stress were the rare reading's. The demoted reading keeps its full English and gains a reviewed French short gloss, so the card shows it in both languages. Idempotent; run it after the transform whenever the transform is rerun.

| Word | Before | After | Places |
|---|---|---|---|
| горе | горе́ mountain | го́ре grief, sorrow / peine, chagrin | 30 |
| дорогой | доро́гой road | дорого́й dear, precious / cher, précieux | 6 (2 of them mean "by road": the singer taps to choose) |
| мало | мало́ little, small | ма́ло little, few / peu | 4 |
| кружка | кружка́ circle | кру́жка mug, tankard / chope, tasse | 2 |
| сорока | сорока́ forty | соро́ка magpie / pie | 2 |
| ворон | воро́н crow | во́рон raven / corbeau | 2 |
| село | се́ло sat down | село́ village / village, bourg | 1 |

**Measured on the 327 poems, through the app's path** (every change listed in `lane-155/step2-changes_2026-12-14.tsv`): 434 occurrences of 220 word-and-stress pairs now print a different gloss; 47 of them also print a different stress (the table above). Examples: поле "field" (was "floor", 25 places), лет « ans » (was « d'années », 20), вина « vin » (was « culpabilité »), леса « forêt, bois » (was « ligne de pêche »), жаль "sorry, pity" (was "to sting").

Dictionary hash d2d58582 to 20ff943c; compact core 70cf5a44, gloss c14fe032; hash re-pinned in the same 16 files. `rhyme-reading.test.ts` line 115 now states the stress the singer sets (доро́гой), since the default is no longer that reading.

**Gates:** apps/web 7,639 passed + 1 failed, 6 skipped; the failure was the rhyme fixture above, re-run alone after the fix: 25 of 25. Dictionary 299; phonology 471; score-parser 1,004 + 5 skipped; blurb 180; integration 187; svelte-check 0 errors, 3 warnings; ratchets OK; `dict:compact:check` current; Playwright french-gloss-sigil and gloss-reuse 5 of 5. Full Playwright not run. Nothing merged; not verified on the iMac.

**Merge recipe addition:** after rerunning `french-gloss-fill-transform.mjs` on a rebase, run `node scripts/homograph-defaults.mjs`, then `pnpm dict:compact`, the `.gitignore` whitelist, and the hash pins.

## 6. Desk check follow-up: «по горе» (same day)

The desk verified da586c45 and found 3 library lines the stress switch made worse: «Вот время: по горе теперь идёт она» (the hill), and «Снежной тяжёлой дорогой», «И пренебрег труда спасительной дорогой» (by road).

**Built (coordinator's call, 20:12 UTC):** `apps/web/src/lib/context-reading.ts`. горе after по, к, or ко prints горе́ "mountain" / « montagne », with its stress and IPA. This is grammar-backed: the dative of го́ре is горю, so «по горе» can only mean the hill. «на горе» is left alone, because «на го́ре» (to one's sorrow) is real. The rule runs after the singer's overrides and only touches a dictionary stress, so a singer's tap still wins. Measured on the 327 poems: exactly 1 occurrence changes (poem 7a89ecf87f). Tests: `context-reading.pipeline.test.ts` (3). pipeline.ts stays at 875 lines.

**Left for the singer:** the 2 дорогой lines. A context heuristic (a feminine adjective in -ой, with no noun following) would fix them but could misfire («с милой дорогой») into a new sung error. The singer taps to choose доро́гой.

**2027b idea, not built:** per-poem readings. The poems file would carry readings keyed by line and word, and a song opened from the library would start with them set. This needs its own provenance source and EN/FR legend wording for Dann ("Manual entry" would be untrue), plus a poems-file hash change.

**Gates:** apps/web 7,643 passed, 6 skipped; integration 187; svelte-check 0 errors, 3 warnings; ratchets OK. Packages and data are unchanged since section 5's run. Full Playwright not run.
