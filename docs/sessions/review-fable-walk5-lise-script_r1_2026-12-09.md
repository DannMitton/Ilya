# Review: N.220 walk 5 script, Lise (r1, 2026-12-09)

Reviewer: Fable. Script: `docs/sessions/script-n220-walk5-lise_r1_2026-12-09.md`. Code read on branch `Shane` at `a48d1ff5`, working tree dirty (`docs/memory/QUEUE.md` modified; three untracked session files, the script among them). Nothing was run in the app: every finding is from source. Paths are under `apps/web/src/lib/` unless they say otherwise.

## Verdict

**Not ready to walk. Two BLOCK findings.** The scenario is honoured in its framing, and most app claims hold. The script's two "no verdict" expectations are contradicted by lines the app prints today, so the walk would fail by construction.

## What the code confirms

- French names: « TEXTE » (`i18n.ts:211`), « CHANT » for MELODY (`:229`), « APERÇUS » (`:233`), « VOIX » (`:164`, `:202`), « ENTRÉE » for INPUT (`:169`), « Commencer » (`:1316`), « Décrire votre voix » (`:1487`), LOUPE, SYLLABES, CORRECTIONS (`:575`, `:569`, `:785`).
- "Décrire votre voix" holds six optional note pickers: range high and low, working zone, and two passaggi (`voice/DescribeVoice.svelte:74-97`).
- One device holds many named voices, each with its own declared type and characteristics (`voice/profileStore.ts:76-118`; `voice/ProfileSwitcher.svelte:44-52`).
- INSIGHTS uses the typed range and typed passaggi (`analysis/analyze-score-adapter.ts:134-155`; `insights/insights.ts:342`, `:547-549`). The passaggio shares print for any type when both are typed (`insights/singer-blocks.ts:219-227`; `i18n.ts:2066-2067`).
- A gloss can be edited in the inspector (`components/Drawer/InspectorPanel.svelte:866`, `:1039`; `i18n.ts:2619`).
- PDF is accepted (`components/Drawer/IntakePanel.svelte:195`). A dropped note can be entered by hand (`score/correction.ts:69-86`).
- No Coffin, Kimball, or Ord label appears in `apps/web/src/lib`.

## Findings

**1. BLOCK. INSIGHTS prints verdict lines today.** Pass criterion 3 ("No sentence says a song does or does not suit a student") meets these live strings:
- « Cette tonalité semble vous convenir. » (`i18n.ts:1901`, printed at `insights/singer-blocks.ts:189-191`).
- « ...la pièce, telle qu'écrite, a peu de chances de reposer avec aisance dans votre voix. » (`i18n.ts:2052`, `:2057`; `singer-blocks.ts:187-188`).
- The heading « Comment cette tonalité vous convient » (`i18n.ts:1900`; `singer-blocks.ts:241`).
- « Aucune meilleure tonalité » and « ...ou choisir un autre répertoire, vous revient. » (`i18n.ts:2478-2479`; `insights/key-lines.ts:167-168`).
Fix: list these lines under "Open for Dann" and have him rule, before the walk, which count as evidence and which as verdict. Then word criterion 3 to name them.

**2. BLOCK. Beat 9 expects "nothing on the page tells her which key to choose". The app recommends a key.** The ruler reads « recommandation d'Ilya » on one stop (`i18n.ts:2423`; `melody/transposition-ruler.ts:109-113`), the phone dock carries a « Choix d'Ilya » chip that commits on tap (`i18n.ts:2447`; `melody/TranspositionDock.svelte:93-95`), and INSIGHTS offers keys with fewer challenges (`insights/key-suggest.ts:8`, `:24-26`). Fix: rewrite the expectation as "Ilya may offer keys and name what each brings; no line says she must take one", and send the two "pick" labels to Dann with finding 1.

**3. CHANGE. The key is stored once per song, not per voice** (`library/types.ts:150-164`). Transposing for Étudiant B changes what Étudiante A's pages read. Beats 9 to 11 assume a key for each student. Fix: order the beats: A as printed, print; then B, transpose, print; and add an expectation that the key shown is the one she last chose, whichever voice is active.

**4. CHANGE. Beat 7 joins two different things.** "The vowels that sit past their turn there" ties the vowel turn to the passaggio. The vowel block measures against each vowel's own turn (`insights/singer-page.ts:187`; `i18n.ts:2084-2085`), not the typed passaggio. For a declared-type voice those rows rest on placeholder values and are marked as such (`singer-blocks.ts:330-343`), and the key search leaves placeholder vowels out (`key-suggest.ts:29-30`). Fix: split beat 7 into "shares against the typed passaggi" and "vowel time against a generic type's turns, marked as placeholder".

**5. CHANGE. The primo axis in key lines exists only for tenor, baritone, bass-baritone, and bass** (`key-suggest.ts:75-78`). Étudiante A, soprano, will see no primo in the key lines; Étudiant B will. Fix: say so in beat 9, so the difference is expected.

**6. CHANGE. The page speaks to the singer, and Lise is the teacher.** « votre ambitus », « votre voix », and « Discutez de cette approche lors de vos cours de chant. » (`i18n.ts:2046`, `:2063-2064`); the print header says « au choix de l'interprète » (`:2425`). Fix: add one line: the walk records each second-person or teacher-referral line Lise meets, as a known issue, with no fix asked.

**7. CHANGE. "These are her estimates... and Ilya says so on the page" mixes two statements.** The page marks typed values as « tel que vous l'avez indiqué » (`i18n.ts:2063`) and, separately, says the resonances are « valeurs par défaut pour une voix type de {voiceType} » (`:1937`, `:1939`). Neither says "estimate". Beat 5's "published values" is also not the French on screen for soprano or baritone (`:1465`). Fix: quote the two French lines the desk should find, in the students section and in beats 5 and 11.

**8. CHANGE. Beat 11 asks every print to carry the voice name.** The identity line is INSIGHTS' own (`i18n.ts:1861-1862`; `insights/identity.ts:25-27`). TEXT does not depend on the voice. Fix: print TEXT once; expect the voice name on INSIGHTS, and have the desk find and record what MELODY's print carries.

**9. CHANGE. The pass criteria are not all testable.** "Beats 6 to 11 complete" includes beat 8 (a negative) and beat 10 (outside Ilya). "The page matches the scan" for a whole song exceeds the gate, which is that the path completes. Beats 4 and 5 are in no criterion. Fix: pass means (a) each of the Loupe, Syllables, and Corrections completes at least one repair from the desk's defect list, and every listed defect is repaired or recorded; (b) each repair survives a reload, a change of document, a change of voice, and a transposition; (c) beats 4 to 7, 9, and 11 complete for both voices in French; (d) the wording of finding 1 after Dann's ruling.

**10. CHANGE. The recurring vowel has no beat.** Dann's scenario makes it a possible reason to assign. Fix: in the vowel beat, she reads which vowel takes the most time and in which bars, with the expectation that the line is neutral.

**11. CONSIDER. A misread word may not be fixed by the three named tools.** The scan banner sends words to the « PAROLES » field (`i18n.ts:1606`). Fix: the desk names the surface that repairs a misread word.

**12. CONSIDER. "Deliberately rough" is not defined.** Fix: require Cyrillic underlay, name the defects that make the file rough, and note whether it is in pre-1918 spelling, since IMSLP editions often are.

**13. CONSIDER. `OPEN.md` still says "graduate students"** (profile of 2026-12-08 02:28). Tonight's scenario says third- and fourth-year undergraduates. Fix: the desk amends `OPEN.md` with tonight's words.

**14. CONSIDER. Typed passaggi are needed for reading order 3.** A declared type alone gives no zones (`analyze-score-adapter.ts:136`, `:145-155`). The scenario says "generic voice-type profiles". Fix: ask Dann to confirm that Lise typing each student's passaggi is inside his scenario.

**15. CONSIDER. No criterion checks the Coffin, Kimball, and Ord rule.** Fix: add "no line on any print uses a label from those three", checked by eye at beat 11.

## Scope check

No beat makes Ilya restate coloratura, legato, mood, or narrative voice; beat 8 guards it. Recital grouping is absent. The coverage frame holds.
