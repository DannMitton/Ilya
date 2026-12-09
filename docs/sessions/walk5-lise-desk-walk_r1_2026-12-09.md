# Walk 5 (Lise): the desk's walk, r1

Walked on 2026-12-09 by Claude in the Browser pane at `http://lise.localhost:5173/` (a fresh origin), with a 375 × 812 phone, in French. The tree was Shane at 8ba45bba (N.288), with only `docs/memory/QUEUE.md` dirty. The song was Rachmaninoff, «Островок» op. 14 no. 2, from `Rachmaninoff - Ostrovok.pdf` (IMSLP #07268). The script is `script-n220-walk5-lise_r2_2026-12-09.md`.

Not walked: the second song («Не пой, красавица»), printing (it opens the system print dialogue), and the gloss correction in the inspector.

## What worked

- Welcome sheet, French throughout, and a PDF through the file input. The read took about 25 s for two pages. Ilya found Balmont's poem on Wikisource and offered it. « Conserver ce poème » worked.
- The loupe on a phone shows the printed bar above the read bar. Moving bar to bar, SYLLABES, CORRECTIONS, Annuler, and Refaire all worked.
- Repairs made: one note was read a step high (bar 4, last sixteenth, C5 to B4), and bar 6 was in the wrong metre (4/4 to 2/4). After those, the lyrics were pasted clean, and 96 of 96 syllables were placed.
- TEXT: IPA and glosses filled in after the lyrics were repaired.
- Two voices, each with a typed range, working zone, and both passaggi: Étudiante A (soprano: C4 to C6, E4 to G5, primo F4, secondo F♯5) and Étudiant B (baritone: A2 to F♯4, D3 to D4, primo B3, secondo E4). INSIGHTS named typed values « tel que vous l’avez indiqué » and default resonances « valeurs par défaut pour une voix type de … », as the script expects.
- « Lire pour votre ambitus » read the treble line an octave down for the baritone. Before that, he got "no key within a tritone", and after it he got a minor third lower.

## Findings, most serious first

1. **A scanned song cannot be transposed.** The scan's MusicXML key carries `<fifths>1</fifths>` with no `<mode>`. `printedKey` (`lib/melody/transposition-ruler.ts:56-58`) returns null without a mode, so the PIÈCE band shows no key line and no « Essayer une autre tonalité ». The key card in CORRECTIONS sets no mode either (`lib/score/key-signature.ts`, `KeySignatureCard.svelte`). INSIGHTS still offers « Une tierce mineure plus bas » that Lise cannot choose. This blocks beat 9 for any scan.
2. **Literal asterisks on INSIGHTS:** « rien ne se situe au-dessus de votre \*secondo\*. » (both voices, on the key-suggestion line).
3. **English "and" in French citations:** « (Joliveau, Smith, and Wolfe 2004, p. 2434; Garnier, Henrich, Smith, and Wolfe 2010, … ) ».
4. **Agent voice in French:** « Veuillez nommer votre profil afin que nous puissions cartographier votre voix … » and « Comment appellerons-nous cette voix? ».
5. **A count disagrees with its list (Étudiant B, as written):** « Trois notes rencontrent la première résonance (fR1) … », but the note below it names bars 1, 2, 4, 5, 7, 10, 11, 15, 16, and 19.
6. **"As written" after an octave read:** with « Lire pour votre ambitus », the unlikely line still says « cette pièce, telle qu’écrite, a peu de chances … », although the page now reads the line an octave down.
7. **English screen-reader text in French:** a picked note reads "F sharp 5" (`.visually-hidden` in the passaggio picker).
8. **Glosses (TEXT):** «засыпает» is glossed « remplir » (the sense is "falls asleep"). «плещут» is glossed « applaudir » ("splash"). «зелёные» and «трав» show transliterations (« zelionyï », « trav ») instead of glosses. «сплетаются» and «долетает» have no gloss.
9. **Small copy:**
   - « 2 s à 2 s » in the vowel table;
   - « votre zone de travail confortable,telle que … » is missing a space after the comma (the chart label);
   - « Retenu jusqu’à ce qu’une voix le soit » (no voice) reads awkwardly;
   - « Choisissez la catégorie que vous utilisez pour vous-même » does not fit a teacher filling it in for a student.
10. **The title placeholder stays on the page:** « Aria ou titre du chant » remained, although the file and the tab title say « Rachmaninoff - Ostrovok ». PIÈCE has no title field filled.
11. **Soprano, as printed:** « Cette tonalité semble vous convenir. Rien dans cette pièce n’est signalé », while 3 % lies above her secondo and four bars are named under « Là où cette pièce rencontre votre voix ». The page leaves it to her to judge, but the two sentences sit side by side.

## The read itself

The reader made two mistakes the desk caught in the score: one wrong pitch (bar 4) and one missed 2/4 (bar 6; it caught the matching 2/4 at bar 12). The desk did not check every bar against the print. In the text, it split and merged words (« зе леные ук. лоны », « мятежныйостро »). The lyrics pasted from the poem fixed the text in one move.

## Second sitting: « Не пой, красавица », after N.289

Walked on the phone (375 × 812), in French, at `http://lise.localhost:5173/`, on the working tree after N.289 (308372f8). The score is IMSLP #99878, the baritone edition in A major, five pages.

### What worked

- The read took about 60 s. Ilya found Pushkin's poem on Wikisource. The pasted lyrics (four stanzas, the first sung again at the end) placed 135 of 136 syllables at first, and 136 of 136 after the repairs below.
- The gloss correction (печальной, « petchalnyï » to « triste ») showed at once in TEXT and was still there after a reload.
- Transposition by interval works on this scan. Étudiant B's « Essayer cette tonalité » opened the ruler at « Un ton plus bas · 1 dièse », and the page header read « Transposition d’un ton vers le bas, au choix de l’interprète. » Étudiante A's suggestion opened it at « Un demi-ton plus bas · 4 bémols ».
- With both students on the same key, INSIGHTS changed with the voice: B (down a tone) saw B2 to E4 inside his range, with 44 % above his primo; A (down a semitone) saw C4 to F5 inside hers, with 95 % above her primo.
- « Imprimer » calls the system print dialogue. The desk stubbed `window.print` so the pane would not block, and the call arrived once.

### Fixed in this sitting

1. **Leaving the inspector mid-edit froze the page.** The desk typed a gloss and then tapped APERÇUS with the caret still in the field. The browser blurs a field it removes, so the "Saved" note's state write ran inside Svelte's teardown. Svelte threw `state_unsafe_mutation`, and after that the page stopped updating: the voice switcher would not open, and INSIGHTS kept pieces of the previous voice. In `lib/components/Field/settle-field.ts`, the settle now runs one microtask later and not at all once the field is destroyed. One test was added, so gate 4 is now 7478 passed, 1 skipped; `~/Downloads/ilya-ship.sh` is updated, with its backup saved beside it. The same steps then ran clean: no console error, and the switcher opened.

### Findings, most serious first

1. **One unplaced note shifts the reprise.** The first note of bar 32 (« мной ») came in with no syllable, so every syllable after it sat one note late through bar 42, and « ний » had no note. Two steps repaired it: « Les syllabes, jusqu’à la fin du texte » ← at bar 32, and then placing « ний. » on the last note by hand. That arrow did not hand the freed last note to « ний »: the note became a continuation of « даль ».
2. **INSIGHTS contradicts itself.** For B down a tone, the page says « Rien dans cette pièce n’est signalé pour votre voix. » and then « Aucune meilleure tonalité : aucune autre tonalité à moins d’un triton n’atténue ces difficultés. », although it names no difficulty. Both voices also get « Rien … n’est signalé » above a section that names fR1 notes. This is finding 11 again, on a second song.
3. **"As written" after a transposition.** For A down a tone, the page says « Ces éléments font que cette pièce, telle qu’écrite, a peu de chances … », under the header « Transposition d’un ton vers le bas ». This is the same pattern as finding 6.
4. **Glosses (TEXT):**
   - « печальной » is glossed with a transliteration, « petchalnyï ».
   - « Грузии » reads « Géorgie, pays du », cut off.
   - The dictionary panel shows the part of speech in English (« adjective ») on the French page.
   - Correcting a gloss changes that occurrence only. The same word in the final stanza kept « petchalnyï » until it was corrected too. The desk did not see the offer « Utiliser pour ce mot dans vos autres chants ».
5. **The loupe's next-bar arrow stopped at bar 33** (the next bar is a bar of rest) while CORRECTIONS was open. Seen once; not retried.
6. **RÉPERTOIRE names Ostrovok « Из мо я смотрит »**, the garbled first read. The name did not follow the repaired lyrics.
7. **The poem card shows the title and the incipit as two near-identical lines:** « Не пой, красавица, при мне… » and « Не пой, красавица, при мне ».

### Fixes after Dann's rulings (2026-12-09 01:17 Toronto)

- **« ces difficultés » under « Rien … n’est signalé ».** When nothing is flagged, the no-better-key line no longer prints (`singer-blocks.ts`). Seen in the app for Étudiant B, down a tone.
- **« telle qu’écrite » after a transposition.** Two new keys, `insights.r2.unlikely.together.inKey` and `.alone.inKey`, read « dans cette tonalité » (the English reads "in this key", following the French). `InsightsPane.svelte` passes `transposed` when the ruler has a page header. Seen in the app for Étudiante A, down a tone.
- **Glosses.** Curated entries for печальный, грузия, зелёный (both spellings), трава, сплетаются, and долетает. The dictionary panel names the part of speech in the page's language: twelve `inspector.pos.*` keys, a DESK DEFAULT owed to Dann. A gloss correction now reaches every place the song sings the word (`withGlossEditEverywhere`, `gloss-edit.ts`). Seen in the app: « Géorgie » and « nom propre ».
- **A second freeze, found while checking.** Switching voices while INSIGHTS is open threw `Cannot read properties of undefined (reading 'block')`: the pages named old block indices for one update. After that the page stopped updating, which explains the mixed header and text seen earlier. Fixed in `InsightsPane.svelte` (`blockAt` draws nothing for an index past the end). Seen in the app: both switches ran with no error, and the header followed the voice.
- **Bar 32, not changed.** The read had « и пре- » as one word, « ипре » (begin and end on two notes), and « до » as another. The pasted poem divides them as « и » and « пре-до ». The seats follow the diff, as ruled on 2026-09-07 (`score/reseat.ts`), and the repaired split landed one note late. The mechanism is NOT TRACED step by step. Changing it would change a ruled rule, so the desk left it for Dann.

Gates on the working tree: web 7482 passed, 1 skipped; dictionary 248; score-parser 986 passed, 5 skipped; blurb 178; integration 159; ratchets OK; svelte-check 0 errors. Gate 4 in `~/Downloads/ilya-ship.sh` now reads 7482 / 1.
