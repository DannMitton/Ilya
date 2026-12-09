# N.220 walk 5, Lise: choose and check repertoire for two students. Script r2 (2026-12-09)

A script, not yet a storyboard: it says what Lise does and what she should find. The desk walks it in the app before Dann does, and every beat that the desk has not yet seen on screen is marked NOT YET SEEN. r2 applies Fable's review (`review-fable-walk5-lise-script_r1_2026-12-09.md`) findings 3 to 15; its two BLOCK findings are under "Open for Dann". Sources: `OPEN.md`, N.220, "The five walks", item 5 (the walk's purpose, ruled 2026-11-24 23:12, and its amendments of 2026-12-08 01:00 and 02:28); Dann's scenario in the project chat, 2026-12-08 21:56 to 22:07 Toronto, relayed by the coordinator.

## Who Lise is, and what she wants

Lise is a francophone university professor of applied voice with a studio of fifteen. Graduate students find and run their own repertoire in Ilya. Lise uses it to choose Russian art songs for third- and fourth-year undergraduates who can handle Russian. She works on her phone, in French from start to finish.

She finds candidate songs on songhelix.com, lieder.net, and Google. She takes a public-domain score from IMSLP as a PDF and gives it to Ilya. She reads a song in this order (Dann):

1. the text, transcribed and translated;
2. the range;
3. where the passaggi fall;
4. the melody's character.

For each song and each student she decides one of three things: assign it as it is, assign it transposed, or set it aside. **Ilya never decides for her.** It gives evidence: the range, the share of the singing above the passaggio, the vowels that recur and where they sit, and pointers to specific bars. She judges. A recurring vowel may be a reason to assign a song, not only a warning.

She may take Ilya's full output for each song away with her. She may also read Coffin, Kimball, or Ord beside it. Ilya does not quote their labels.

## What the walk tests

- **The gate (ruled 2026-11-24 23:12): the repair path completes.** An IMSLP scan is read imperfectly, and Lise brings what Ilya got wrong back to the page with the Loupe, Syllables, and Corrections, end to end, on a phone, in French. Whether that was hard or slow is for the colleagues to report, not this walk.
- **Ilya's scope, as Dann set it tonight.** Ilya does not restate what an educator sees at a glance: coloratura, long legato lines, mood, a narrative or confessional voice. It brings the vocal and acoustic evidence she cannot see on the page, and it points to bars. Choosing songs for a recital group is out of scope: Ilya works one song at a time.
- **No verdict.** No sentence Lise reads says a song will not work, or does not suit, a student. Every judgement is hers.

## The song and the students

- **The songs (chosen 2026-12-08 in project chat; files on Dann's Mac in `~/Documents/Repertoire & Scores/Scores - vocal/`).** (1) Rachmaninoff, «Островок» op. 14 no. 2, `Rachmaninoff - Ostrovok.pdf`, IMSLP #07268, an old two-page scan: the rough read for the repair gate. (2) Rachmaninoff, «Не пой, красавица, при мне» op. 4 no. 4, `Rachmaninoff - Ne poy krasavitsa (baritone).pdf`, IMSLP #99878, the F♯ minor baritone edition (the original A minor is #455217): a second song for the transposition beats. Typeset IMSLP editions are CC BY: credit the editor wherever the walk shows or prints the file. Shortlist: project library `walk-5/walk5-russian-song-shortlist_r1_2026-12-09.md`.
- **The students**, entered as two voices from declared types, because students do not yet share their own profiles with her:
  - "Étudiante A", soprano, fourth year;
  - "Étudiant B", baritone, third year.
  For each one she types a range and the two passaggi she knows from the studio, in « Décrire votre voix » (`voice/DescribeVoice.svelte:74-97`). Without typed passaggi a declared type gives no zones, so this is how reading order 3 is reached (to confirm with Dann). Expect on the page: typed values marked « tel que vous l’avez indiqué » (`i18n.ts:2063`), and resonances marked « valeurs par défaut pour une voix type de {voiceType} » (`:1937`, `:1939`).
- **The scan.** Cyrillic underlay, from an IMSLP edition, and rough in named ways: the desk lists its defects before the walk (misread pitch, rhythm, syllable, or word) and records whether the spelling is pre-1918.

## The beats

1. **Welcome, in French.** Lise switches to Français on the welcome sheet and taps « Commencer ». She dismisses the install card. Expect: every word on screen is French from here on. NOT YET SEEN on a phone in French.
2. **The score in.** In INPUT she chooses the IMSLP PDF from her phone's Files. Expect: the scan reader runs in the page, and the receipt names the file and says it was read from a scan. NOT YET SEEN with the chosen file.
3. **The repair (the gate).** On MELODY she finds what the reader got wrong: a wrong pitch or rhythm, a missing or extra syllable, a word misread. She fixes each one with the Loupe, Syllables, and Corrections until the page matches the scan. Expect: each fix shows on the page at once, and nothing she fixed reverts when she changes document or reloads. The desk records every defect and its repair. NOT YET SEEN.
4. **The text: IPA and gloss.** On TEXT (« TEXTE ») she reads the IPA above each word and the gloss under it. **What Ilya gives today: a gloss for each word, in French where Wiktionary has one, in English otherwise, marked as such. It gives no line-by-line translation.** Expect: she takes a translation from lieder.net beside Ilya. The walk records this as it is, without excuse or promise. A gloss can be wrong for the sense in the song (seen 2026-12-09 in Sunless: «бьющемся», "beating", glossed "to fight"). She can correct a gloss in the inspector, and the walk does so once.
5. **The two students.** In VOIX she makes the two voices from their declared types, and types a range and two passaggi for each. Expect: each voice starts from its type's default values, named on the page in the words quoted above. NOT YET SEEN in French on a phone.
6. **The range.** Order of work, because Ilya keeps one key per song, not per voice (`library/types.ts:150-164`): Étudiante A as printed first, then Étudiant B. On INSIGHTS (« APERÇUS »), for each student: the song's compass, its tessitura, and how the key sits against the range she typed. NOT YET SEEN with a typed range.
7. **The passaggi, then the vowels.** On INSIGHTS, for each student: (a) the share of the singing at or above each typed passaggio; (b) separately, each vowel's time against that vowel's own turn, which for a declared type rests on placeholder values and is drawn dashed. She reads which vowel takes the most time and in which bars, and the line is neutral: a recurring vowel may be a reason to assign. With lane 120 shipped: the acoustic-event notes, each a fact, a question, and a citation, pointing to bars by number ("In bars …"). Expect: she can find each bar named on INSIGHTS on MELODY, and the mark there agrees.
8. **The melody's character.** Ilya does not describe it; she reads it off the score. Expect: no beat of Ilya's restates it.
9. **Transpose, and compare.** For whichever student the range or passaggi make it a question, she transposes the song and reads INSIGHTS again. Expect: compass, shares, and the bars named all move with the key. The key shown is the one she last chose, whichever voice is active. Key lines name a primo for Étudiant B (baritone) and not for Étudiante A (soprano), by design (`insights/key-suggest.ts:75-78`). What the page says about choosing a key is under "Open for Dann".
10. **Her decision, outside Ilya.** For each student: as it is, transposed (to which key), or set aside. She writes it in her own notes. Expect: she found every number she used on the page, with a bar to check it against.
11. **She takes it away.** She prints TEXT once, and MELODY and INSIGHTS for each student, in French: A as printed, then B after the transposition. Expect: INSIGHTS carries the voice name (`insights/identity.ts:25-27`); the desk records what MELODY's print carries. No print uses a label from Coffin, Kimball, or Ord. NOT YET SEEN.

## What counts as a pass

- (a) Each of the Loupe, Syllables, and Corrections completes at least one repair from the desk's defect list, and every listed defect is repaired or recorded. If a misread word is repaired in « PAROLES » instead (`i18n.ts:1606`), the desk names that surface.
- (b) Each repair survives a reload, a change of document, a change of voice, and a transposition.
- (c) Beats 4 to 7, 9, and 11 complete for both voices, in French.
- (d) Every bar INSIGHTS names can be found on MELODY.
- (e) The verdict lines, worded after Dann's ruling (below).

Also recorded, not failed: every line that speaks to the singer (« votre voix », « vos cours de chant ») where Lise is the teacher.

What is found along the way, flaws, misleading lines, and paradoxes, goes to the review packet's known-issues line with its context (`OPEN.md`, N.220, "What is recorded rather than fixed"). Finding one does not fail the walk.

## Ruled by Dann, 2026-12-08 (Toronto)

- 22:15: the "unlikely" lines keep their judgement, redrafted: "These features make this song an unlikely fit for your voice as written." (and the one-feature twin); French « Ces éléments font que cette pièce, telle qu’écrite, a peu de chances de convenir à votre voix. » "A good fit" stays. So criterion (e) reads: the only judgement lines are these ruled ones.
- 22:18: no "Ilya's recommendation" or "Ilya's pick": the ruler and the dock show the key name alone. Ilya still finds the key with fewer challenges, unsaid. Beat 9 expects the key name alone on that stop.
- 22:20: the ruler's underline on that key stays, unlabelled; GUIDE explains it later.

## Open for Dann (answered above)

- **Verdict lines on INSIGHTS today (Fable BLOCK 1).** « Cette tonalité semble vous convenir. » (`i18n.ts:1901`); « …a peu de chances de reposer avec aisance dans votre voix. » (`:2052`, `:2057`); the heading « Comment cette tonalité vous convient » (`:1900`); « Aucune meilleure tonalité » and « …ou choisir un autre répertoire, vous revient. » (`:2478-2479`).
- **Ilya names a key (Fable BLOCK 2).** « recommandation d’Ilya » on the ruler (`:2423`), and the phone dock's « Choix d’Ilya » chip (`:2447`).

- The song. The desk proposes one when it walks the script; the choice is his to change.
- Whether lane 120's notes are in the walk. The desk's default: walk it after lane 120 ships, so beat 7 sees them.
