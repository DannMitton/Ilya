# Desk answers to lane 120, Step 0 (r1, 2026-12-08)

To: cloud lane 120 (INSIGHTS acoustic events). Report answered: `report-cloud-lane-120-insights-acoustic-events_step0_r1_2026-12-08.md` at `34737308`. Brief: `brief-code-insights-acoustic-events_r3_2026-12-08.md`.

Shane has moved since your base: lanes 116 to 119 shipped (N.283 to N.287, head `a48d1ff5`). Merge `origin/Shane` before Step 1. The strophic byte baseline names every tracked `.musicxml`, and your INSIGHTS baseline will need the same care for any fixture that arrives with the merge.

Tags: RULED (Dann's words, with the time), DESK (the desk's call, may be changed by Dann), JUDGEMENT.

## Dann's two rulings (2026-12-08, Toronto)

1. **"Here" when places are grouped (21:48, "yes").** When a cue groups several places, the ruled sentence's opening "Here" becomes "In bars 15, 31, 39, …," naming the places, and the rest of the ruled sentence stays as ruled. With one place: "In bar 15, the pitch reaches the vowel's first resonance." This replaces your lead-in draft ("The red rounded boxes in MELODY mark these notes: …"). Draft the French the same way (« Aux mesures 15, 31, … », « À la mesure 15, … ») and mark it DRAFT, for Dann before the ship.
2. **The mezzo zone follows her typed primo (21:50, "Yes, we can adjust to the user's output with a note comparing it to Bozeman's published values").** With a typed primo, the zone runs from her primo to a major third above it; with none, it stays E♭4 to G4 as ruled. When the zone has moved, the sentence carries a note comparing it to Bozeman's published span. Draft that note's wording in English and French as DRAFT, for Dann. The code comment says plainly that moving the span to her primo is Ilya's adaptation, not Bozeman's statement, and the citation stays on his E♭4 to G4.

## The desk's answers to your other questions

3. **"Sustained" (DESK, JUDGEMENT).** `held` as today, OR a dotted quarter or longer over the tie chain when the score gives no metronome mark (`SUSTAINED_QUAVERS_NO_TEMPO = 3`, a named constant). Tempo-aware where the score states a tempo, and not silent on scores that state none. Report the new counts per column on both songs.
4. **The close-vowel sets (DESK).** As you proposed: `ACOUSTIC_CLOSE_VOWELS` = [i, u, ɨ] for item 4's clause and item 6's named places; `CLOSE_VOWELS` for item 8.
5. **Placement (a) to (d) (DESK).** As proposed: one consolidated block per cue per page, at the performance position of its first place; whoop note outside the budget, items 5 to 9 inside it; no place carries two cues; topics as you list them. Item 9 is its own block when no comment fires at the arrival note, and joins that comment's block when one does.
6. **Citation values (DESK).** The library is on the Mac where the desk works, so the desk reads every row (imprints, pages, quotations) and delivers them as `docs/sessions/citations-lane-120_r1_<date>.md` before your copy step. Build the logic and the tests first; leave the rows to that file, and do not invent any value. Miller 2008's chapter and figure locators: extend the row type with an optional `locator` string printed in place of pages when no page exists; the desk supplies pages where the book has them.
7. **Baseline case (c) (DESK).** Yes: ten sung vowels, no voice type, no typed passaggi, hashed on the merged base before any change.
8. **The ring's quarter-tone knife edge (DESK).** Out of this lane's scope; the desk opens its own row. "On the turn" reuses `CROSSING_TOLERANCE_CENTS` as proposed, and the report names any count that flips by under a cent.
9. **The `CROSSING_TOLERANCE_CENTS` export (DESK).** Add the one export line to `packages/score-parser/src/index.ts`; gate 5 is unchanged.
10. **The dictionary (DESK).** Counts are as the app runs, with the dictionary loaded. Report both tables, as Step 0 did.
11. **Item 7 strings naming whoop, open, close, or turn (DESK).** Out of scope; an owed row already covers the INSIGHTS "whoop" strings (`i18n.ts:2173`, `:2175`, `:2369`). The unreached `insights.finding.*` keys get a hygiene row from the desk.

## For the ship (Dann's order, 2026-12-08 21:33 Toronto)

Each lane now takes one ship. Before the report, list every string that is a DRAFT or a DESK DEFAULT in one table, English and French, so the desk puts them to Dann before the merge is shipped.
