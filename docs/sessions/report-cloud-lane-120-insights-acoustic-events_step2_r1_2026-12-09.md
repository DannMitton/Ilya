# Report: cloud lane 120, Step 2, citations and the desk's answers (r1, 2026-12-09)

Brief r3 with the desk's four answers to Step 1, Dann's two citation rulings (2026-12-09), and the desk's file `docs/sessions/citations-lane-120_r1_2026-12-09.md`. Branch `cloud-lane-120`. No pull request. The keys `insights.r2.unlikely.together`, `insights.r2.unlikely.alone`, `key.ruler.readoutPick`, and `key.dock.pick` were not touched.

## The outcome

All 15 citation slots are filled from the desk's file. Every event line now prints its short citation. Further reading lists each work once, with the page and the quotation under the bars that cite it. The mezzo share line moved into "Where this piece meets your voice". The French pointer reads « professeure ou professeur ».

## 1. Citations

- New works in `WORKS` (`apps/web/src/lib/sources.ts`), as the file gives them: `bozeman2010`, `bozeman2017`, `bozeman2022`, `miller1993`, `miller2008`, `joliveau2004`, `garnier2010`, `henrich2011`, and `maxfield2017`. NOT READ fields stay `null`. `bozeman2017` has the year 2017 and an empty volume. `maxfield2017` prints "Maxfield, Lynn".
- `howell2025` takes the title page's subtitle and ISBN (file, C). The test in `sources.test.ts` that pinned the old French notice now expects the new one.
- `OWED` (`sources.ts`) drops "Bozeman 2010": it is now registered, as `sources.test.ts` requires.
- An empty volume no longer prints a double space (English) or an empty field (French).
- 23 rows were added to `ROWS` (`comment-sources.ts`). They use the library's csv ids where the file gives one, and `L120-` ids otherwise. Quotations are verbatim.
- The slots (`acoustic-event-sources.ts`) cite only rows the file reads "yes" for that line's claim:

| Line | Cites |
|---|---|
| Item 4, treble fact | Joliveau 2004, p. 2434; Garnier 2010, pp. 3771 and 3777 |
| Item 4, treble question | Miller 1986, p. 74; Bozeman 2017, p. 4; Howell 2025, p. 206 |
| Item 4, men's fact | Bozeman 2022, p. 184 |
| Item 4, men's question | Bozeman 2017, p. 4; Bozeman 2010, pp. 292 and 293 |
| Item 4, close vowels | Bozeman 2017, p. 5; Henrich 2011, pp. 1030 to 1031 |
| Item 5, fact | D. G. Miller 2008, ch. 9 (a locator) |
| Item 5, question | D. G. Miller 2008, p. 71 (Fig. 9.1) |
| Item 6, fact | Bozeman 2022, p. 185 |
| Item 6, question | Bozeman 2022, p. 185; D. G. Miller 2008, pp. 90 and 92 |
| Item 7, fact | Bozeman 2022, p. 184 |
| Item 7, question | Bozeman 2017, p. 5; Bozeman 2022, p. 184 |
| Item 8, fact | D. G. Miller 2008, p. 70 (Dann's ruling) |
| Item 8, question | R. Miller 1993, pp. 42 and 45 to 47 (Dann's ruling; p. 48 dropped) |
| Item 9, fact | Maxfield 2017, p. 149 |
| Item 9, question | Bozeman 2010, p. 295, alone (Dann's ruling) |

- The tests check that every slot's rows exist and that every row's work is in `WORKS`. They also check Dann's two rulings, that Garnier p. 3778 is cited nowhere, and that Henrich 2011 is cited only for the [u] line.

Where the lane chose among the file's rows (desk, please confirm):

1. **Men's fact.** It cites Bozeman 2022, p. 184 only. That page's "yes" row is the treble zone, not this claim. Bozeman 2010, p. 295 ("a 'hootier' resonance") fits the men's fact more closely, but the brief does not name it, so the lane left it out.
2. **Men's question.** R. Miller 1993, pp. 122 and 123, read "no", and p. 39 is not in the file, so Miller 1993 is not cited here.
3. **Close-vowel clause.** It cites Bozeman 2017, p. 5, which the file marks "yes" for this claim. Page 4 reads "partly".
4. **Item 5.** The file reads no page for ch. 9 and gives no "yes" or "no" for the hand-off claim. The fact prints the locator "ch. 9". The question cites p. 71, where Fig. 9.1 is printed.
5. **Item 6's question.** It cites D. G. Miller 2008, pp. 90 and 92, the file's rows in place of "ch. 11". Miller places the mezzo's change at C4 to D♭4, below Bozeman's E♭4 to G4.
6. **Item 8's fact.** Howie and Delattre 1962 is no longer cited, by Dann's ruling, so it is not registered.

## 2. The mezzo share line

The share line prints inside "Where this piece meets your voice":

- **With a mezzo place:** it opens the first place's note as its own paragraph and carries the question, so the place does not repeat it.
- **With no place:** it prints alone, first in the section, and takes one budget slot.
- **When a Q6 topic is set to no:** that topic hides it, as it hides item 6's places.

Further reading labels the stand-alone line's topic "This song:" (« Cette mélodie : »), a new DESK DRAFT key. The i18n total is now 1,409 keys.

Dann's ruling of 2026-12-08 11:55 put the share line in C2 ("joins C2"). This move is the desk's answer, so Dann may want to confirm it.

## 3. The French pointer

The French pointer now reads « Explorez ces questions dans votre travail personnel et avec votre professeure ou professeur. »

## 4. The ±50-cent edge

There is no change in this lane. The quarter-tone knife edge is a known owed row, and it comes from the placeholder fR1 values. The Step 1 counts stand: on Tchaikovsky, 26 of the soprano's notes sit within one cent of the ring's edge, and 22 of the tenor's within one cent of "on the turn".

## Two other changes

- **Citation placement.** A statement takes its citation before its full stop, as the note comments do ("… a lower pitch than for open vowels (Bozeman, …, p. 5)."). A question keeps its question mark and takes the citation after it. DESK DEFAULT.
- **Nested quotation marks.** A quotation inside a Further reading quotation now sets in single marks in English (Henrich's ‘who’d’). French keeps “ ” inside « ».

## The Playwright change

The longer Further reading now breaks the notes block across pages 2 and 3 for `insights-links`' fixture. A split block draws in full on each page, clipped (`InsightsPane.svelte`, the `part` snippet), so its links are in the page twice.

The spec now takes the last copy, which is the one the reader sees. The print test checks that every copy is hidden in print.

This is not new behaviour. Any split block with a control has always had a clipped copy that stays focusable and in the accessibility tree. It is worth a QUEUE row for the desk: the clipped copy could be `inert`.

## Gates

- Gate 3: 0 errors, 12 warnings.
- Gate 4: 7473 passed, 5 skipped, in 396 files.
- Gate 5: not re-run. No package file changed since Step 1 (score-parser 986 passed, 5 skipped).
- Ratchets: OK.
- Baseline: retaken. All (a) hashes held, and the same 24 (b) and 24 (c) keys move against the base, each by added blocks only (`event` blocks, and Further reading where none was). The diff is `report-cloud-lane-120-insights-acoustic-events_step2_r1_2026-12-09/baseline-diff_step2.txt`.
- Playwright, desktop (`insights-page`, `insights-key-lines`, `insights-links`, `insights-no-score`): 53 passed, 7 failed on the first run. Five were the `insights-links` split-block cases above, now 14 of 14 passed. Two are the base failures (`insights-key-lines:780`, `insights-page:224`).
- Playwright, phone (`insights-label`, `insights-links`): 9 passed.

## Pictures

The pictures are in project files, `lane-120/pics-step2/` (not in the repo). They show Tchaikovsky 38/3 in the §13 keys for soprano, mezzo, tenor, and bass, in English and French, on desktop.

## A matter of taste for Dann

The citations are now complete, but they are heavy. A whoop note for a soprano carries three parentheses with six works. The longest title, Maxfield 2017's, runs four lines on the page. Dann's ruling asks for "breadcrumbs, not pestering".

Two options, neither built:

1. Cut short titles at the colon, as the `Work` interface says they should be (`sources.ts`, "Cut at the colon"). The desk's file gives Joliveau's and Henrich's short titles with their subtitles. Maxfield's has no colon, so it would need a ruled short form.
2. Print author and year in the text and leave the title to Further reading. That departs from the comments' existing form.

## Every DRAFT and DESK DEFAULT string

All English and French as they stand. "Ruled" means Dann's English; every French is DRAFT unless noted.

| Key | English | French | Status |
|---|---|---|---|
| `insights.event.whoop.bass.fact.many` | These notes also sit near the top of your range. | Ces notes se situent aussi près du sommet de votre étendue. | DESK DRAFT (ruled line, plural) |
| `insights.event.mezzo.moved` | This span starts at your own primo passaggio; the span Bozeman publishes is {low} to {high}. | Cette zone part de votre propre *primo passaggio*; la zone que publie Bozeman va de {low} à {high}. | DESK DRAFT |
| `insights.event.leap.lead.one` | In bar {bars}, the leap crosses a resonance change for the vowel. | À la mesure {bars}, le saut franchit un changement de résonance pour la voyelle. | DESK DRAFT (ruled line, placed) |
| `insights.event.leap.lead.many` | In bars {bars}, each leap crosses a resonance change for its vowel. | Aux mesures {bars}, chaque saut franchit un changement de résonance pour sa voyelle. | DESK DRAFT |
| `insights.event.barRange` | {a} to {b} | {a} à {b} | DESK DRAFT |
| `insights.event.readingTopic.one` | Bar {bars}: | Mesure {bars} : | DESK DRAFT |
| `insights.event.readingTopic.many` | Bars {bars}: | Mesures {bars} : | DESK DRAFT |
| `insights.event.readingTopic.song` | This song: | Cette mélodie : | DESK DRAFT (new in Step 2) |
| `placeholder.event.many` | This finding rests on placeholder values for {vowels}. To replace them with your own values, sample these vowels in vocal fry. | Ce constat repose sur des valeurs par défaut pour les voyelles {vowels}. Pour obtenir vos propres valeurs, échantillonnez ces voyelles en friture vocale. | DESK DRAFT |
| `placeholder.event.many.generic` | This finding rests on placeholder values for {vowels}. | Ce constat repose sur des valeurs par défaut pour les voyelles {vowels}. | DESK DRAFT |
| `insights.event.whoop.treble.fact` | Here the pitch reaches the vowel's first resonance. (ruled) | Ici, la hauteur atteint la première résonance de la voyelle. | French DRAFT |
| `insights.event.whoop.treble.question` | What helps the vowel open as the pitch rises? (ruled) | Qu’est-ce qui aide la voyelle à s’ouvrir à mesure que la hauteur monte? | French DRAFT |
| `insights.event.whoop.men.fact` | Here the pitch reaches the vowel's first resonance, and the sound tends to grow rounder (a “hooty” quality). (ruled) | Ici, la hauteur atteint la première résonance de la voyelle, et le son tend à s’arrondir (une sonorité « hululante »). | French DRAFT |
| `insights.event.whoop.men.question` | What helps the vowel keep its own colour here? (ruled) | Qu’est-ce qui aide la voyelle à garder ici sa propre couleur? | French DRAFT |
| `insights.event.whoop.bass.fact` | This note also sits near the top of your range. (ruled) | Cette note se situe aussi près du sommet de votre étendue. | French DRAFT |
| `insights.event.whoop.close` | For close vowels such as [i] and [u], this point comes at a lower pitch than for open vowels. (ruled) | Pour les voyelles fermées comme [i] et [u], ce point survient à une hauteur plus grave que pour les voyelles ouvertes. | French DRAFT |
| `insights.event.handoff.fact` | Here the sustained vowel sits where the strongest part of the tone passes from the vowel's second resonance to its first. (ruled) | Ici, la voyelle soutenue se situe là où la partie la plus puissante du son passe de la deuxième résonance de la voyelle à la première. | French DRAFT |
| `insights.event.handoff.question` | What helps the tone stay even through the change? (ruled) | Qu’est-ce qui aide le son à rester égal à travers ce changement? | French DRAFT |
| `insights.event.mezzo.share` | In this song, about {share} of your sung time falls between {low} and {high}, where your register changes and the colour of your vowels changes too. (ruled) | Dans cette mélodie, environ {share} de votre temps chanté se situe entre {low} et {high}, là où votre registre change et où la couleur de vos voyelles change aussi. | French DRAFT |
| `insights.event.mezzo.question` | What helps you move through this zone with ease? (ruled) | Qu’est-ce qui vous aide à traverser cette zone avec aisance? | French DRAFT |
| `insights.event.mezzo.place` | Here a sustained {vowel} sits where your register changes and the pitch reaches the vowel's first resonance. (ruled) | Ici, un {vowel} soutenu se situe là où votre registre change et où la hauteur atteint la première résonance de la voyelle. | French DRAFT |
| `insights.event.colour.fact` | Here the octave above the sung pitch reaches the vowel's first resonance, and the vowel's colour tends to darken. (ruled) | Ici, l’octave au-dessus de la hauteur chantée atteint la première résonance de la voyelle, et la couleur de la voyelle tend à s’assombrir. | French DRAFT |
| `insights.event.colour.question` | What helps the colour change smoothly? (ruled) | Qu’est-ce qui aide la couleur à changer en douceur? | French DRAFT |
| `insights.event.tenorClose.fact` | Here a close vowel sits above its first resonance, where vowels become harder to tell apart. (ruled) | Ici, une voyelle fermée se situe au-dessus de sa première résonance, là où les voyelles deviennent plus difficiles à distinguer. | French DRAFT |
| `insights.event.tenorClose.question` | What helps the word stay clear? (ruled) | Qu’est-ce qui aide le mot à rester clair? | French DRAFT |
| `insights.event.leap.fact` | This leap crosses a resonance change for the vowel. (ruled) | Ce saut franchit un changement de résonance pour la voyelle. | French DRAFT |
| `insights.event.leap.question` | What helps the vowel carry across the leap? (ruled) | Qu’est-ce qui aide la voyelle à porter à travers le saut? | French DRAFT |
| `insights.event.pointer` | Explore these questions in your practice and with your teacher. (ruled) | Explorez ces questions dans votre travail personnel et avec votre professeure ou professeur. | French DRAFT (changed in Step 2) |
| `insights.event.pencil.many` | Mark these notes in your score. (ruled) | Marquez ces notes dans votre partition. | French DRAFT |
| `insights.event.pencil.one` | Mark this note in your score. (ruled) | Marquez cette note dans votre partition. | French DRAFT |
| `insights.event.lead.one` | In bar {bars}, (ruled 21:48) | À la mesure {bars}, | French from Dann's message |
| `insights.event.lead.many` | In bars {bars}, (ruled 21:48) | Aux mesures {bars}, | French from Dann's message |

DESK DEFAULTS in behaviour:

1. The voice-type table: item 5 also applies to a mezzo, and item 6 also to a contralto. The countertenor and bass-baritone rows follow by analogy.
2. Item 9 applies to every voice type, including "not sure".
3. Item 4 for "not sure" with no typed secondo prints the treble fact and no question.
4. Event notes never go behind "more", and the whoop note sits outside the budget.
5. The mezzo share line sits in the section, as answer 2 sets out above. It overrides Dann's "joins C2", so Dann may want to confirm it.
6. A statement takes its citation before the full stop, and a question takes it after the question mark.
7. The ruled English keeps a straight apostrophe in "vowel's", as the brief gives it. The page sets curly apostrophes elsewhere.
8. The lane chose among the file's rows in six places, listed under section 1.
