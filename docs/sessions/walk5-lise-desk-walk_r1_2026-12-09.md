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
