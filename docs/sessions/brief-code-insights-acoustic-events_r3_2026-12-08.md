# Brief: INSIGHTS names the acoustic event that matters for each voice type (r3, 2026-12-08)

r2 takes every amendment in Fable's review (`docs/sessions/review-fable-brief-insights-acoustic-events_r1_2026-12-08.md`), six blocking and nine non-blocking.

r3 takes Dann's ruling of 2026-12-08 15:17 Toronto: **every INSIGHTS cue is an acoustic fact plus a question**, in the register of his example. The men's in-breath cue, ruled at 12:08, is withdrawn by that ruling. See "The cue register" below. Fable reviews the lines for taste before Dann rules them one at a time.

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
   2. the acoustic fact, by voice, in one sentence. When the ringed notes are close vowels, it says why close vowels arrive first (item 3);
   3. the question, and the pointer to the singer's own resources;
   4. the pencil.
   - **The men's in-breath cue (ruled 12:08) is withdrawn** by the 15:17 ruling. It stays in the record as cue support: Miller 1993, pp. 39, 122, and 123.
   - **Every line of the whoop note is in "The cue register" below, ruled.** Build each exactly as quoted there.
   - **For a bass**, §10 says INSIGHTS "states both facts and leaves the judgement to the singer and teacher". The second fact is in "The cue register" below.
5. **The soprano resonance hand-off** (item 2, KEEP, 2026-12-07 21:31): a sustained open vowel between about D5 and F5. Source: Miller 2008, ch. 9, Fig. 9.1.
6. **The mezzo double change** (item 4, KEEP; §15, ruled 2026-12-08 11:54 and 11:55):
   - **the share line joins challenge C2.** For a mezzo, C2's sentence names E♭4 to G4 as where both changes land, shown only when the song's share of sung time in the zone reaches 25%. Whether "reaches" is `>=` or `>` is the desk's choice: `>=`;
   - **named places only for a sustained [i], [u], or [ɨ] in the zone**;
   - every entry and exit is not shown.
   - **Build requirement, from Dann's question** (§15): the 25% lives in one named constant, `MEZZO_ZONE_SHARE_THRESHOLD = 0.25`. Its comment says it is a provisional judgement (Dann, 2026-12-08, from the memo §15), not a sourced value. It gives the reason: in both test songs about a third of a mezzo's sung time fell in E♭4 to G4 (36% and 30%), so 25% flags a song that lives there and passes one that only visits. It names the zone's sources (Bozeman 2022, p. 185; Miller 2008, ch. 11). The same applies to "sustained" and to the ±50 cents band, which already has `CROSSING_TOLERANCE_CENTS`.
   - **Suggested in the memo, not ruled** (§12, item 4): name both source ranges (Bozeman 2022, E♭4 to G4; Miller 2008, C4 to D♭4), and anchor the zone to the singer's own primo passaggio from intake. Step 0 item 6 reports what each does to the page.
7. **The vowel turns for tenor, baritone, and bass** (items 6, 8, and 10, KEEP, 2026-12-07 21:35): 2fo meets fR1. INSIGHTS names only a sustained note or a long climb sitting on the turn, with one fact, one question, and the pencil. The stems in MELODY already show open and close timbre.
8. **The tenor high note on a close vowel** (item 7, KEEP SEPARATE, 2026-12-07 21:36): a note above fR1 for a close vowel. Cited to Howie and Delattre 1962 and marked INFERRED; Miller 1993 is consistent but not citable. A place item 4 fires does not also fire item 8.
9. **C3 gains a leap condition** (item 12, FOLD, 2026-12-07 21:37): a leap that crosses a boundary for its vowel, marked INFERRED (Maxfield et al. 2017, p. 149).
10. **Deferred, not built:** item 13, the song-level vowel setting.

## The cue register (Dann, 2026-12-08 15:17 Toronto)

Dann: Ilya is not trying to be a voice teacher. It offers acoustic voice pedagogy information that prompts discussion between student and teacher, and the singer's own autonomy. How a singer reaches a coordination is the teacher's art. He ruled that every cue is **an acoustic fact plus a question**, and ratified the register of this example: "Here the pitch rises past the vowel's first resonance. What helps you keep the vowel open here? Explore it with your teacher."

**The sources, in two layers.** The questions rest on teacher-researchers Ilya already quotes: Miller, Bozeman, and Howell. Lab studies are the acoustic basis for the facts only. No line names a physical target the sources contradict: Garnier et al. (2010, p. 3778) note that narrowing the pharynx would raise fR1, contrary to "yawning" teaching, so no line asks for more pharyngeal space.

**Every question cites a teacher-researcher** (Dann, 15:37): "it is unwise for Ilya to seem to generate pedagogical interventions. Citing them saves culpability and stimulates exploration of the literature." No question prints without a short citation to a teacher-researcher; a line with no such source is not built. Miller, Bozeman, and Howell are today's sources, not a closed set (Dann, 15:39): later extractions (Chapman, Vennard, Sundberg, Doscher, Nair, and others, per `~/Documents/Voice Pedagogy Library/Insights Research/extraction-priorities_r1_2026-09-25.md`) add to it, so the code takes any work in `$lib/sources.ts`, with no list of authors in code.

**Room for refinement** (Dann, 15:17): reviewers of the release will have strong opinions on this wording. Every line lives in the `i18n.ts` string table, one key per line, with no wording in code, so a later revision touches strings and tests only. Good enough now beats perfect later.

**Every English line below is RULED** (Dann, 2026-12-08 15:23 to 15:40 Toronto, one at a time). Build each exactly as quoted. French is drafted by the lane, marked `DRAFT, NOT RULED`, and ruled by Dann before the merge.

| Where | Fact | Question | Cue support | Acoustic basis |
|---|---|---|---|---|
| Item 4, treble (**RULED**, Dann 2026-12-08 15:23 Toronto) | "Here the pitch reaches the vowel's first resonance." | "What helps the vowel open as the pitch rises?" | Miller 1986, *The Structure of Singing*, p. 74; Bozeman 2017, "Studio Metaphors for Acoustic Pedagogy", *VoicePrints*, p. 4; Howell 2025, *Hearing Singing*, p. 206 | Joliveau et al. 2004, p. 2434; Garnier et al. 2010, pp. 3771 and 3777 |
| Item 4, men (**RULED**, Dann 2026-12-08 15:24 Toronto, with his parenthetical) | "Here the pitch reaches the vowel's first resonance, and the sound tends to grow rounder (a “hooty” quality)." | "What helps the vowel keep its own colour here?" | Bozeman 2017, *VoicePrints*, pp. 4 and 5 (men open close vowels before fR1); Bozeman 2010, pp. 292 and 293; Miller 1993, pp. 39, 122, and 123 | Bozeman 2022, pp. 184 and 185 |
| Item 4, bass, second fact (**RULED**, Dann 2026-12-08 15:25 Toronto) | "This note also sits near the top of your range." | none (the whoop note's question covers it) | memo §10 and §14 | none |
| Item 4, close vowels, the "why first" clause (**RULED**, Dann 2026-12-08 15:27 Toronto) | "For close vowels such as [i] and [u], this point comes at a lower pitch than for open vowels." (once per section, not per place) | | Bozeman 2017, *VoicePrints*, p. 4 | Henrich et al. 2011, §III.C |
| Item 5, soprano hand-off (**RULED**, Dann 2026-12-08 15:28 Toronto) | "Here the sustained vowel sits where the strongest part of the tone passes from the vowel's second resonance to its first." | "What helps the tone stay even through the change?" | Miller 2008, ch. 9, Fig. 9.1 | Miller 2008, ch. 9 |
| Item 6, mezzo, C2's sentence (**RULED**, Dann 2026-12-08 15:30 Toronto) | "In this song, about {share} of your sung time falls between E♭4 and G4, where your register changes and the colour of your vowels changes too." | "What helps you move through this zone with ease?" | Bozeman 2022, p. 185; Miller 2008, ch. 11 | Bozeman 2022, p. 185 |
| Item 6, mezzo, a named place (**RULED**, Dann 2026-12-08 15:35 Toronto) | "Here a sustained {vowel} sits where your register changes and the pitch reaches the vowel's first resonance." (a place that prints this does not also print item 4) | (as the C2 sentence) | as above | as above |
| Item 7, the colour change (**RULED**, Dann 2026-12-08 15:36 Toronto) | "Here the octave above the sung pitch reaches the vowel's first resonance, and the vowel's colour tends to darken." | "What helps the colour change smoothly?" | Bozeman 2017, *VoicePrints*, pp. 4 and 5; Bozeman 2022, pp. 184 and 185 | Bozeman 2022 |
| Item 8, tenor (**RULED**, Dann 2026-12-08 15:37 Toronto) | "Here a close vowel sits above its first resonance, where vowels become harder to tell apart." | "What helps the word stay clear?" | Miller 1993, *Training Tenor Voices*, pp. 42, 45 to 47, and 48 (close vowels modify toward a more open neighbour as a tenor rises; Miller's reason is timbre balance) | Howie and Delattre 1962 |
| Item 9, C3 leap (**RULED**, Dann 2026-12-08 15:39 Toronto) | "This leap crosses a resonance change for the vowel." | "What helps the vowel carry across the leap?" | Bozeman 2010, p. 295 (exercises that leap above a point of turning; men); Bozeman 2017, *VoicePrints*, p. 5 (upward leaps as a place where the pharyngeal sense can collapse). | Maxfield et al. 2017, p. 149 |

**The pointer to the singer's resources.** Dann's example ends "Explore it with your teacher." He also said teachers and coaches are only two of a singer's resources. **RULED** (Dann 2026-12-08 15:40 Toronto): "Explore these questions in your practice and with your teacher." It prints once per page section, not on every note.

**The citation prints with the line** (Dann, 15:28: helpful "as long as the source citation accompanies it"). Each fact and question shows its cue support and acoustic basis from the table, in the form INSIGHTS already uses: the "trail of breadcrumbs" ruled 2026-09-25 (`PRODUCT.md`; `apps/web/src/lib/insights/comment-sources.ts`). The line carries a short citation (author, short title, year, page) from `shortCitation`; Further reading carries the full reference and a short quotation once per work; a printed INSIGHTS ends with "Sources cited". New works and rows go in `$lib/sources.ts` and `comment-sources.ts`, every value read from the source, never supplied. Step 0 lists the rows and works it must add. Dann, 15:30: "We leave a trail of breadcrumbs but we don't pester with citations." The singer must never be confused about how to find the texts; **Consolidate like passages** (Dann, 15:31): identical facts and identical citations are merged, to save paper and because "the repeated blurbs and citations felt too machined. We want a warmer register that is still clear and navigable." So where several places would print the same fact and question, INSIGHTS prints them once and names every place under it ("bars 14 to 16, on *любовь*; bar 22, on *ты*"), with one short citation. This follows what INSIGHTS already does: Further reading is one consolidated list (`further-reading.ts:4`), and a closer that would repeat is dropped (`comment-text.ts:217`). Step 0 shows the page for the Tchaikovsky soprano case before and after consolidation, and counts the short citations on it.

**The pencil. RULED** (Dann 2026-12-08 15:40 Toronto): "Mark these notes in your score.", and for a one-note place, "Mark this note in your score." Once per section.

**Words.** "Resonance", never "formant". "First resonance" is glossed in the GUIDE, not per note. Every question starts "What helps".

**Fable's taste review** (2026-12-08, recorded in this brief): the register is right; r3 takes its fixes ("reaches", not "rises past", since the ring marks fo at fR1; no "formant"; no "turn", which a musician reads as an ornament; item 9's question was an instruction; "keep the vowel open" read as a timbre word against ruling 2).

**French.** Drafts follow Dann's English rulings; marked `DRAFT, NOT RULED`.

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

**Copy.** Copy the ruled lines in "The cue register" exactly. Any other English sentence the build needs is a DESK DRAFT for Dann. The pointer to the ring uses the GUIDE's word: "the red rounded boxes in MELODY", with "the ringed notes" offered as the alternative in the report. **French:** draft French prints, marked `DRAFT, NOT RULED` in the string table, so Dann can read it in the pictures. It does not use `frenchOwed` (`comment-text.ts:65`). Dann rules it before the merge. House style: Canadian spelling, no em dashes, agentless, fact then question, "sustain" never "hold", and "judgement".

**Item 13 is not built.**

## Done when

1. Each of items 4 to 9 has a unit test that fires on a constructed case and stays silent on a near miss, for the voice types it belongs to and for one it does not.
2. `MEZZO_ZONE_SHARE_THRESHOLD`, the sustained test, and every other number are named constants with source or JUDGEMENT comments, and a test reads each constant rather than its literal.
3. The §13 harness, re-run after the build, reports per song and voice the places named by each item, before and after the budget, against the base counts from Step 0. The whoop note names places, not notes: in Tchaikovsky op. 38 no. 3 for a soprano, about 5 places, not 64 notes.
4. Every line in "The cue register" appears exactly as quoted, in a test.
5. The INSIGHTS baseline from Step 0 item 8: case (a) is byte-identical after the build. For case (b), the only differences are the new items; list each. MELODY's strophic byte baseline and `strophic-melody-unchanged.test.ts` pass untouched.
6. Gates 3, 4, and 5 and the ratchets pass; report the before and after lines. Playwright, desktop and phone: `apps/web/e2e/insights-page.test.ts`, `insights-key-lines.test.ts`, `insights-links.test.ts`, `insights-no-score.test.ts`, `apps/web/e2e-phone/insights-label.test.ts`, and `insights-links.test.ts`. Two desktop failures exist on the base (`insights-key-lines:780`, `insights-page:224`); report them as base failures, not new ones.
7. Pictures: INSIGHTS for a soprano, a mezzo, a tenor, and a bass, on the Tchaikovsky fixture in the key §13 uses for each, in English and French, desktop.

## Not in this lane

Item 13; any change to MELODY's ring or to `watch.line.crossing`; the `comment.*` strings that name whoop, unless the desk's Step 0 answer adds them; the key search; the GUIDE (a later row once the copy is ruled).
