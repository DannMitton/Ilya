# Brief: INSIGHTS names the acoustic event that matters for each voice type (r1, 2026-12-08)

For a cloud lane. Base: `origin/Shane` at the lane's start (1c30eaab or later). Branch: the lane's own `cloud-lane-N`. No pull request, and no commit to `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## Why

Dann asked on 2026-12-05 whether the fo and fR1 crossing he knows from the low male voice is the event that matters for every voice type. The research thread answered: no. The event differs by voice type, in kind as well as in pitch. Dann then ruled every candidate observation, one at a time, on 2026-12-07 and 2026-12-08.

**The source of every ruling below** is the memo `insights-research/memo-thread-acoustic-events-by-voice-type_r1_2026-12-07.md` in the project files (§9 to §16), with its source check `insights-research/check-miller-ttv-item-7-and-yawn-cue_r1_2026-12-08.md`. The desk copies both into `docs/sessions/` beside this brief before the lane starts. Read the memo before Step 0. Where this brief and the memo disagree, the memo's ruled text wins: stop and report the disagreement.

## What is ruled (quoted or summarized from the memo, with Dann's times in Toronto)

1. **Mark the change, not the state** (§10, 2026-12-06 20:56, "for now"). INSIGHTS points out where the singer's normal relationship between fo and fR1 changes, not every note where it holds.
2. **The bands stay internal** (§9 ruling 1, "B"). INSIGHTS never names "open", "close", or "whoop" timbre to the singer.
3. **The squircle (the red ring in MELODY) marks fo reaching fR1 for every voice type** (§11, 2026-12-07 21:27). The code already does this (`packages/score-parser/src/overlay-engine.ts:131` and `:173`; `apps/web/src/lib/melody/MarkupPane.svelte:408`). Nothing to build for the ring.
4. **The whoop note** (§9 shape; §12 items 1, 3, and 5 fold into it). For a note where the ring is drawn, INSIGHTS writes one note per place, in four steps:
   1. name the place (bar, beat, syllable, vowel; consecutive notes grouped), pointing to the ringed notes rather than restating them;
   2. one sentence on what happens: the note sits at or above the pitch where this vowel naturally resonates, so the vowel brightens and opens and the word carries less of its own colour. When the ringed notes are close vowels, the sentence says why close vowels arrive first (item 3);
   3. one positive cue, by voice:
      - trebles: "Let the mouth open as the line rises." (§9, sourced to Joliveau et al. 2004, p. 2435, and Garnier et al. 2010, p. 3771; wording the research thread's);
      - men: **"Maintain the open throat of a quiet in-breath as you sing through the note."** (§14, ruled 2026-12-08 12:08, replacing the yawn cue; Miller 1993, pp. 39, 122, and 123). One cue for tenor, baritone, and bass;
   4. the pencil: "Mark these notes in your score."
   Ranking among places may use Smith and Wolfe's threshold (fo about 100 to 200 Hz above the vowel's normal fR1, 2009, p. EL197).
5. **The soprano resonance hand-off** (item 2, KEEP, 2026-12-07 21:31): a sustained open vowel between about D5 and F5. Source: Miller 2008, ch. 9, Fig. 9.1.
6. **The mezzo double change** (item 4, KEEP; §15, ruled 2026-12-08 11:54 and 11:55):
   - **the share line joins challenge C2.** For a mezzo, C2's sentence names E♭4 to G4 as where both changes land, shown only when at least 25% of the song's sung time is in the zone;
   - **named places only for a sustained [i], [u], or [ɨ] in the zone**;
   - every entry and exit is not shown;
   - name both source ranges: Bozeman 2022, p. 185 (E♭4 to G4) and Miller 2008, ch. 11 (C4 to D♭4).
   - **Build requirement, Dann's own** (§15): the 25% lives in one named constant, `MEZZO_ZONE_SHARE_THRESHOLD = 0.25`, whose comment says it is a provisional judgment (Dann, 2026-12-08, from the memo §15), not a sourced value; gives the reason (in both test songs about a third of a mezzo's sung time fell in E♭4 to G4, 36% and 30%, so 25% flags a song that lives there and passes one that only visits); and names both sources. The same applies to "sustained" (a dotted quarter or longer) and to the ±50 cents band, which already has `CROSSING_TOLERANCE_CENTS`.
7. **The vowel turns for tenor, baritone, and bass** (items 6, 8, and 10, KEEP, 2026-12-07 21:35): 2fo meets fR1. INSIGHTS names only a sustained note or a long climb sitting on the turn, with one positive cue and the pencil. The stems in MELODY already show open and close timbre.
8. **The tenor high note on a close vowel** (item 7, KEEP SEPARATE, 2026-12-07 21:36): a note above fR1 for [i], [u], [e], or [o]. Cited to Howie and Delattre 1962 and marked INFERRED; Miller 1993 is consistent but not citable.
9. **C3 gains a leap condition** (item 12, FOLD, 2026-12-07 21:37): a leap that crosses a boundary for its vowel, marked INFERRED (Maxfield et al. 2017, p. 149).
10. **Deferred, not built:** item 13, the song-level vowel setting after Smith and Wolfe's γ.

## What exists today (read by the desk 2026-12-08 on `Shane` at 1c30eaab, clean tree)

- `apps/web/src/lib/insights/comments.ts` computes three note comments: comment 1 `sustained`, comment 2 `turning` (open vowels; a non-treble form on the turning pitch fR1 ÷ 2, and a treble form within 100 cents under fR1 near a passaggio edge), and comment 3 `closedU` (non-treble [u] within a minor third under fR1). Thresholds live in `COMMENT_DEFAULTS`.
- **Treble comments are computed but never shown.** `InsightsPane.svelte:226` filters `!c.treble`, because the treble wording was not ruled (`comments.ts`, `noteComments`' header).
- `isTreble` (`comments.ts`) reads the typed secondo against B4 (`trebleSecondoMidi: 71`), because when it was written "Ilya asks no voice type". **That premise is out of date:** the VOICE pane has a voice type row, and `InsightsPane.svelte:100` and `:167` already receive `voiceType`.
- Comment 2's non-treble form is close to ruled item 7 (the vowel turns); comment 3 is close to the men's whoop note on [u].
- C2 and C3 are rows of the challenge list draft (`~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/draft-challenge-list_r2_2026-10-14.md`, Part 1). The lane cannot read that file. The desk states what it needs: **C2** is "time spent in and above the passaggi, by vowel, stated as a share of the song's sung time"; **C3** is "large leaps across a passaggio", a minor sixth or more (`COMMENT_DEFAULTS.leapSemitones` is 8). Step 0 finds how much of each is built.

## Step 0: audit and stop

Read, then report before building anything:

1. Where C2 and C3 are built today, if at all: the functions, the strings, and where INSIGHTS prints them.
2. For each ruled item 4 to 9, what already computes it and what is new. Map item 7 against comment 2's non-treble form, and the men's whoop note against comment 3, condition by condition.
3. How the pane would learn the voice type for this work (`voiceType?.voiceType`), and what happens with no voice type chosen. The desk default is in Step 1.
4. Run the memo's §13 song test on the base, with the same two fixtures, keys, and definitions, so the counts after the build compare against a base the lane measured itself.

Post the audit as `docs/sessions/report-cloud-lane-N-insights-acoustic-events_step0.md` on the branch, push, and **stop**. The desk answers before Step 1.

## Step 1 onward: the build (subject to the desk's answer to Step 0)

**Voice type decides the landmarks.** DESK DEFAULT, Dann's to overrule: soprano and mezzo-soprano take items 4 (treble cue), 5, and 6; contralto takes 6; countertenor is treated as a treble for item 4's cue and takes nothing else; tenor takes 4 (men's cue), 7, and 8; baritone, bass-baritone, and bass take 4 (men's cue) and 7. With no voice type, or "not sure", fall back to `isTreble` for the cue and show none of items 5, 6, or 8. The memo names no countertenor or contralto rows: say so in the report.

**Build each item as a function in `apps/web/src/lib/insights/`**, beside `comments.ts`, with its thresholds in one named constant each and its source in a comment (page numbers, as the engine does). New files, not growth in `insights.ts` or `InsightsPane.svelte` (`InsightsPane.svelte` is at 651 of a 668 ceiling).

**The whoop note** reads the same `crossing` test the ring uses: import `CROSSING_TOLERANCE_CENTS`, do not copy it. One note per place; consecutive ringed notes are one place.

**Treble comments become visible** only through the new items. Comments 1, 2, and 3 stay as they are for trebles (hidden) unless Step 0 shows a ruled item replaces one; then say which and stop for the desk.

**Copy.** Every English sentence that is not quoted above is a DESK DRAFT for Dann; every French string is the desk's DRAFT, NOT RULED, with that comment beside it. House style: Canadian spelling, no em dashes, agentless, positive and action-led, "sustain" never "hold". The cues above are ruled in English: copy them exactly.

**Item 13 is not built.**

## Done when

1. Each of items 4 to 9 has a unit test that fires on a constructed case and stays silent on a near miss, for the voice types it belongs to and for one it does not.
2. `MEZZO_ZONE_SHARE_THRESHOLD`, the sustained length, and every other number are named constants with source or JUDGEMENT comments, and a test reads each constant rather than its literal.
3. The memo's §13 song test, re-run after the build, reports per song and voice: places named by each item. Compare with the base counts from Step 0. The whoop note must name places, not notes: in Tchaikovsky op. 38 no. 3 for a soprano, about 5 places, not 64 notes.
4. The ruled cues appear exactly as quoted, in a test.
5. A one-verse song with no voice type renders INSIGHTS byte-identically to the base: test it on the strophic byte baseline's one-verse fixtures.
6. Gates 3, 4, and 5 and the ratchets pass; report the before and after lines. Playwright: the INSIGHTS files, desktop and phone.
7. Pictures: INSIGHTS for a soprano, a mezzo, a tenor, and a bass, on the Tchaikovsky fixture, in English and French, desktop.

## Not in this lane

Item 13; any change to MELODY's ring; any change to the key search; the GUIDE's description of INSIGHTS (a later row once the copy is ruled).
