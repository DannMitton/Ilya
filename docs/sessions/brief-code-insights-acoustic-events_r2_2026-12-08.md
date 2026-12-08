# Brief: INSIGHTS names the acoustic event that matters for each voice type (r2, 2026-12-08)

r2 takes every amendment in Fable's review (`docs/sessions/review-fable-brief-insights-acoustic-events_r1_2026-12-08.md`), six blocking and nine non-blocking.

For a cloud lane. **Base: `origin/Shane` at the commit that adds this brief, the memo, and the Miller check to `docs/sessions/` (after 1c30eaab).** If any of the three is missing, stop. Branch: the lane's own `cloud-lane-N`. No pull request, and no commit to `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## Why

Dann asked on 2026-12-05 whether the fo and fR1 crossing he knows from the low male voice is the event that matters for every voice type. The research thread answered: no. The event differs by voice type, in kind as well as in pitch. Dann then ruled every candidate observation, one at a time, on 2026-12-07 and 2026-12-08.

**The source of every ruling below** is `docs/sessions/memo-thread-acoustic-events-by-voice-type_r1_2026-12-07.md` (§9 to §16), with its source check `docs/sessions/check-miller-ttv-item-7-and-yawn-cue_r1_2026-12-08.md`. Read the memo before Step 0. Where this brief and the memo disagree, the memo's ruled text wins: stop and report the disagreement.

## What is ruled (with Dann's times in Toronto)

1. **Mark the change, not the state** (§10, 2026-12-06 20:56, "for now"). INSIGHTS points out where the singer's normal relationship between fo and fR1 changes, not every note where it holds.
2. **The bands stay internal** (§9 ruling 1, "B"). INSIGHTS never names "open", "close", or "whoop" timbre to the singer.
3. **The ring in MELODY marks fo reaching fR1 for every voice type** (§11, 2026-12-07 21:27). The code already does this (`packages/score-parser/src/overlay-engine.ts:131` and `:173`; `apps/web/src/lib/melody/MarkupPane.svelte:408`). Nothing to build for the ring.
4. **The whoop note** (§12 items 1, 3, and 5 fold into it; the shape is §9's). For a ringed note, INSIGHTS writes one note per place:
   1. name the place (bar, beat, syllable, vowel; consecutive ringed notes are one place), pointing to the marked notes rather than restating them;
   2. one sentence on what happens. When the ringed notes are close vowels, it says why close vowels arrive first (item 3);
   3. one positive cue, by voice;
   4. the pencil.
   - **The men's cue is RULED** (§14, 2026-12-08 12:08, replacing the yawn cue; Miller 1993, pp. 39, 122, and 123): **"Maintain the open throat of a quiet in-breath as you sing through the note."** One cue for tenor, baritone, and bass. The memo gives it for close vowels (§9); for men the ring is nearly always a close vowel, so write no open-vowel case into a test.
   - **The treble cue, the pencil line, and sentence 2: see "Awaiting Dann" below.** Until he rules, build them exactly as quoted there and mark each `DRAFT, NOT RULED` in a comment.
   - **For a bass**, §10 says INSIGHTS "states both facts and leaves the judgement to the singer and teacher". §14 gives the second fact: "This note also sits near the top of your range." It has no cause attached. Not ruled as wording: build it, mark it DRAFT.
5. **The soprano resonance hand-off** (item 2, KEEP, 2026-12-07 21:31): a sustained open vowel between about D5 and F5. Source: Miller 2008, ch. 9, Fig. 9.1.
6. **The mezzo double change** (item 4, KEEP; §15, ruled 2026-12-08 11:54 and 11:55):
   - **the share line joins challenge C2.** For a mezzo, C2's sentence names E♭4 to G4 as where both changes land, shown only when the song's share of sung time in the zone reaches 25%. Whether "reaches" is `>=` or `>` is the desk's choice: `>=`;
   - **named places only for a sustained [i], [u], or [ɨ] in the zone**;
   - every entry and exit is not shown.
   - **Build requirement, from Dann's question** (§15): the 25% lives in one named constant, `MEZZO_ZONE_SHARE_THRESHOLD = 0.25`. Its comment says it is a provisional judgement (Dann, 2026-12-08, from the memo §15), not a sourced value. It gives the reason: in both test songs about a third of a mezzo's sung time fell in E♭4 to G4 (36% and 30%), so 25% flags a song that lives there and passes one that only visits. It names the zone's sources (Bozeman 2022, p. 185; Miller 2008, ch. 11). The same applies to "sustained" and to the ±50 cents band, which already has `CROSSING_TOLERANCE_CENTS`.
   - **Suggested in the memo, not ruled** (§12, item 4): name both source ranges (Bozeman 2022, E♭4 to G4; Miller 2008, C4 to D♭4), and anchor the zone to the singer's own primo passaggio from intake. Step 0 item 6 reports what each does to the page.
7. **The vowel turns for tenor, baritone, and bass** (items 6, 8, and 10, KEEP, 2026-12-07 21:35): 2fo meets fR1. INSIGHTS names only a sustained note or a long climb sitting on the turn, with one positive cue and the pencil. The stems in MELODY already show open and close timbre.
8. **The tenor high note on a close vowel** (item 7, KEEP SEPARATE, 2026-12-07 21:36): a note above fR1 for a close vowel. Cited to Howie and Delattre 1962 and marked INFERRED; Miller 1993 is consistent but not citable. A place item 4 fires does not also fire item 8.
9. **C3 gains a leap condition** (item 12, FOLD, 2026-12-07 21:37): a leap that crosses a boundary for its vowel, marked INFERRED (Maxfield et al. 2017, p. 149).
10. **Deferred, not built:** item 13, the song-level vowel setting.

## Awaiting Dann (the desk asks him; build as drafts until he rules)

The memo's §9 heads the whoop shape "Proposed shape for whoop, for Dann's ruling". Only the men's cue has a dated ruling. Three strings are therefore drafts:

- the treble cue: "Let the mouth open as the line rises." **Cue sources (teacher-researchers, per Dann 2026-12-08 15:13 Toronto: cues rest on Miller, Bozeman, and Howell, framed as suggestions a student can take to their teacher):** Miller 1986, *The Structure of Singing*, p. 74 ("Opening the mouth for ascending pitch answers the need to match frequencies"); Bozeman 2017, "Studio Metaphors for Acoustic Pedagogy", *VoicePrints*, p. 4 (for women, opening starts from the pitch of each vowel's first formant, to maintain and track whoop timbre); Howell 2025, *Hearing Singing*, p. 206 (open the mouth or spread the lips to track fR1, keeping the tongue in place). **Acoustic basis only (lab research):** Joliveau et al. 2004, p. 2434 (the memo says p. 2435); Garnier et al. 2010, pp. 3771 and 3777. Neither supports a larger pharynx: Garnier et al. (p. 3778) note that narrowing the pharynx would raise fR1, contrary to "yawning" teaching.
- the pencil: "Mark these notes in your score.";
- sentence 2, two drafts: for trebles, "This note sits at or above the pitch where this vowel naturally resonates, so the vowel brightens and opens, and the word carries less of its own colour." For men (§14's suggestion), "The sound may turn rounder and hootier here."

If the desk relays Dann's ruling during the lane, take it then.

## What exists today (read by the desk and checked by Fable on `Shane` at 1c30eaab)

- `apps/web/src/lib/insights/comments.ts` computes three note comments, all on a `held` note or the top of a phrase:
  - comment 1 `sustained`;
  - comment 2 `turning`, on `OPEN_VOWELS` (`comments.ts:80`: ɑ, a, ɛ, ʌ). The non-treble form fires at or above the turning pitch (fR1 ÷ 2), inside a window around the secondo (`:243` to `:245`). The treble form fires from 100 cents under fR1 upward, with no upper bound (`:235`), and with no typed passaggi on the resonance alone (`:236`);
  - comment 3 `closedU`: [u] from a minor third under fR1 upward, only when `treble === false` exactly (`:251` and `:252`), so it is silent with no typed secondo.
- Thresholds live in `COMMENT_DEFAULTS` (`comments.ts:35`), including `budget: 5` ("Dann accepted five, 2026-09-24 23:06") and `leapSemitones: 8`. One comment per note however many rules fire (`:306`, Dann 2026-09-25 02:44). Comments answer to the Q6 topics (`TOPIC_OF`, `:199`) and print in three registers by Q7 (`registerFor`, `:106`).
- **Treble comments are computed but never shown.** `InsightsPane.svelte:226` filters `!c.treble`; `comments.ts:307` says "the treble wording is not ruled".
- `isTreble` (`comments.ts:111`) reads the typed secondo against B4 (`trebleSecondoMidi: 71`), because "Ilya asks no voice type" (`:68`). It returns `undefined` with no typed secondo. That premise is out of date: the VOICE pane has a voice type row, and `InsightsPane.svelte:100` and `:167` receive `voiceType`. The ids are `TIER1` in `apps/web/src/lib/voice/voiceTypes.ts:19`.
- **INSIGHTS names whoop today, against ruling 2:** `i18n.ts:2173` `comment.working.consequence.resonance` ("tends toward *whoop* timbre on its own") and `:2175` `comment.working.consequence.closedU` ("keeping it closed tends toward *whoop* timbre"). MELODY describes the same ringed note at `:2369` `watch.line.crossing` ("toward a whoop"; "full and heady"). Not changed by this lane: see Step 0 item 7.
- **C2 partly exists:** `insights.ts:151` `PassaggioZones`, the singer's own passaggi as shares of phonation time, read by `shareAboveSecondo` and `shareAtOrAbovePrimo` in `singer-page.ts`. By zone, not by vowel. **C3** is "large leaps across a passaggio", a minor sixth or more, in the challenge list draft (not in the repository).
- **The GUIDE** calls the ring "a red rounded box" and says "INSIGHTS describes each one" (`GuideContent.svelte:407`).
- `InsightsPane.svelte` is 651 lines against a ceiling of 668 (`scripts/ratchets.json:18`).

## Step 0: audit, propose, and stop

Report, then stop before building anything:

1. Where C2 and C3 are built today: the functions, the strings, and where INSIGHTS prints them.
2. For each ruled item 4 to 9, what already computes it and what is new. Map item 7 against comment 2's non-treble form, and the men's whoop note against comment 3, condition by condition. **For each of these terms, propose a definition, the constant or set it reuses, and its counts on the two fixtures:** open vowels and close vowels (the memo's §13 sets differ from `OPEN_VOWELS` and `CLOSE_VOWELS`; [ɔ] is outside Grayson's inventory); "sustained" (DESK DEFAULT: `NoteCondition.held`, `packages/score-parser/src/conditions.ts:94`, with the memo's dotted quarter used only to reproduce §13); "on the turn"; "a long climb"; and item 8's "high note", which as worded describes the state and must be reworded as the change.
3. How the new items read the voice type, and the counts of test profiles that the voice type and `isTreble` would class differently.
4. **The base counts.** The memo's §13 harness is not in the repository. Rebuild it from §13's method line, commit it under `tools/` or beside the report, and run it on the base with `apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml` (or whichever Sunless fixture has 96 sung notes; say which) and `tchaikovsky-op38-3-voice.musicxml`, transposed as §13 says. If your counts differ from §13's table, report both and do not tune to match.
5. **Placement and budget. Propose, with these DESK DEFAULTS as the starting point:**
   - (a) where on the page the new notes print, and their order against comments 1 to 3. Default: in the comments list, in performance order;
   - (b) whether they count against `budget`. Default: the whoop note is outside the budget, because the GUIDE says INSIGHTS describes each ring; the other items are inside it;
   - (c) for men, whether the whoop note replaces comment 3 and item 7 replaces comment 2's non-treble form. Default: no place carries two cues. Where both fire, one note prints with the ruled cue. Give the count of notes in the two fixtures that would carry both;
   - (d) whether a Q6 topic hides each new item, and which Q7 register it prints in. Default: the whoop note answers to no topic, as comment 3 does; the rest follow the topic their nearest comment uses.
6. C2's sentence for a mezzo with typed passaggi and for one without, with the fixed zone and with the zone anchored to her typed primo. Say whether the fixed zone and the typed primo can disagree on the page.
7. Every singer-facing string in INSIGHTS and MELODY that names open, close, or whoop timbre, or describes the fo and fR1 crossing. Do not change them; the desk rules which change.
8. **The INSIGHTS baseline.** No INSIGHTS byte baseline exists; the strophic byte baseline hashes MELODY. Write a test that hashes the INSIGHTS blocks (`singer-blocks.ts`, the list the pane paginates) for each one-verse fixture with (a) no voice type and no samples, and (b) a bass placeholder profile. Commit the hashes taken on the base.

Post `docs/sessions/report-cloud-lane-N-insights-acoustic-events_step0_r1_2026-12-08.md` on the branch, push, and **stop**. The desk answers before Step 1.

## Step 1 onward: the build (subject to the desk's answer to Step 0)

**Voice type decides the landmarks for the new items.** DESK DEFAULT, Dann's to overrule. One row per `TIER1` id:

| Voice type | Item 4 cue | Items it takes | Note |
|---|---|---|---|
| soprano | treble | 4, 5 | |
| mezzo-soprano | treble | 4, 5, 6 | item 5 for a mezzo: DESK DEFAULT, wider than the ruled voice |
| contralto | treble | 4, 6 | item 6 for a contralto: DESK DEFAULT, supported by the memo's §3 ("mezzos and altos") |
| countertenor | treble | 4 | no row in the memo |
| tenor | men's | 4, 7, 8 | |
| baritone | men's | 4, 7 | |
| bass-baritone | men's | 4, 7 | no row in the memo; follows baritone and bass |
| bass | men's, plus the second fact | 4, 7 | |
| not sure, or none | from `isTreble`; when that is `undefined`, no cue | 4 only | the whoop note prints steps 1, 2, and 4 |

When a voice type is declared, it decides treble or not for the new items. Comments 1 to 3 keep `isTreble` in this lane.

**Build each item as a function in `apps/web/src/lib/insights/`**, beside `comments.ts`, with its thresholds in one named constant each and its source in a comment with page numbers. New files, not growth in `insights.ts` or `InsightsPane.svelte`.

**The whoop note** reads the same `crossing` test the ring uses: import `CROSSING_TOLERANCE_CENTS`, do not copy it. One note per place; consecutive ringed notes are one place. Order is performance order. If there are more places than the page can carry, propose a ranking and stop.

**Treble comments 1 to 3 stay hidden** unless the desk's Step 0 answer says otherwise.

**Copy.** Every English sentence not quoted as ruled above is a DESK DRAFT for Dann. The men's cue is ruled: copy it exactly. The pointer to the ring uses the GUIDE's word: "the red rounded boxes in MELODY", with "the ringed notes" offered as the alternative in the report. **French:** draft French prints, marked `DRAFT, NOT RULED` in the string table, so Dann can read it in the pictures. It does not use `frenchOwed` (`comment-text.ts:65`). Dann rules it before the merge. House style: Canadian spelling, no em dashes, agentless, positive and action-led, "sustain" never "hold", and "judgement".

**Item 13 is not built.**

## Done when

1. Each of items 4 to 9 has a unit test that fires on a constructed case and stays silent on a near miss, for the voice types it belongs to and for one it does not.
2. `MEZZO_ZONE_SHARE_THRESHOLD`, the sustained test, and every other number are named constants with source or JUDGEMENT comments, and a test reads each constant rather than its literal.
3. The §13 harness, re-run after the build, reports per song and voice the places named by each item, before and after the budget, against the base counts from Step 0. The whoop note names places, not notes: in Tchaikovsky op. 38 no. 3 for a soprano, about 5 places, not 64 notes.
4. The men's cue appears exactly as quoted, in a test. The three drafts appear exactly as quoted in "Awaiting Dann", in a test that the desk updates when he rules.
5. The INSIGHTS baseline from Step 0 item 8: case (a) is byte-identical after the build. For case (b), the only differences are the new items; list each. MELODY's strophic byte baseline and `strophic-melody-unchanged.test.ts` pass untouched.
6. Gates 3, 4, and 5 and the ratchets pass; report the before and after lines. Playwright, desktop and phone: `apps/web/e2e/insights-page.test.ts`, `insights-key-lines.test.ts`, `insights-links.test.ts`, `insights-no-score.test.ts`, `apps/web/e2e-phone/insights-label.test.ts`, and `insights-links.test.ts`. Two desktop failures exist on the base (`insights-key-lines:780`, `insights-page:224`); report them as base failures, not new ones.
7. Pictures: INSIGHTS for a soprano, a mezzo, a tenor, and a bass, on the Tchaikovsky fixture in the key §13 uses for each, in English and French, desktop.

## Not in this lane

Item 13; any change to MELODY's ring or to `watch.line.crossing`; the `comment.*` strings that name whoop, unless the desk's Step 0 answer adds them; the key search; the GUIDE (a later row once the copy is ruled).
