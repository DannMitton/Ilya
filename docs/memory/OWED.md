# OWED — the standing debts and the unsettled questions

**Split out of `STATE.md` on 2026-09-20, on Dann's ruling.** `STATE.md` had reached
1,141 lines against its own 600-line tripwire, and the tripwire's premise had stopped
holding: what was left was not material that had failed to move to `LOG.md`, it was
long-lived OPEN material that cannot move, because nothing in it has closed.

**The division of labour.** `STATE.md` holds the session's state: the one thing, the
tracker, the schema and the fixture. **This file holds what is open and not moving:**
what the desk owes, what Dann owes, what has never been settled, and the retired
register's live rows.

**NOT part of the opening read.** Open it when one of its items comes up, when Dann
asks what is outstanding, or when the one thing closes and the next is being chosen.

**Nothing here was reworded in the move.** Every section is verbatim from `STATE.md`.

---

## OWED, RULED BUT NOT YET DONE

- **FROM THE 2026-09-23 NIGHT, N.123 PART 1. Held by the desk, none of them a question for Dann yet.**
  - **The worst case overflows page one by 107 px:** French, both tessitura qualifiers, one finding left (`../sessions/memo-code-tessituragram-fit_r1_2026-09-23.md`). No real score produces it; built by injection.
  - **The clef for a voice far from the song:** a soprano reading Sunless 6 sits on ledger lines well below the stave. And **a tenor gets plain treble**, never treble-8vb (`chooseClefForSpan`, `clef-select.ts:76`).
  - **Two findings on one pitch, and an enharmonic name such as "A♯3 / B♭3", are unit-tested but never seen rendered.** No fixture has either.
  - **MNX's octave convention under a treble-8vb clef is NOT ESTABLISHED.** `ccb790c` changed the rule for MusicXML only (`vocal-octave.ts`).
  - **Score markup on the treble-8vb songs changed in `ccb790c` and only Code has seen it.**
  - **The desk owes a transcription:** the leap rulings in `../sessions/method-leaps_r1_2026-09-22.md` addenda 3 to 8 were to go into `PRODUCT.md` "at the next close if still standing". The 03:55 close did not do it.

- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: both save fixes are in the tree, `document.svelte.ts:328-335`, per `../sessions/audit-briefs-B_r1_2026-09-30.md` row 22]** **READ 2026-09-25 by the desk: no same-tick race, but an await gap at `document.svelte.ts:303-312` can lose an edit. Brief `../sessions/brief-code-two-save-fixes_r1_2026-09-25.md`, fix 2, not run. `../sessions/memo-desk-code-reading_r1_2026-09-25.md` §4. The row as it stood:** **`#onRemoteWrite`'s GUARD IS THE ONE ROW THE SWEEP DID NOT VERIFY TO ITS OWN STANDARD.**
  `document.svelte.ts:300-312` applies another tab's record to the open document, guarded by
  `this.#scheduler.isPending()` at `:303` (`library.ts:483`). **The Sonnet sweep of 2026-09-21
  read it as guarded and said plainly that it could not rule out a same-tick race**, where a
  remote tab's write lands over an unsaved local edit whose `schedule()` has not yet run. **NOT
  ESTABLISHED**, and it is the kind of race that costs a singer work silently.

- **RETIRE `refreshPairings`, `stressAcutedCyrillic`'s OWN LOOKUP, `ownedByPoem`, AND RE-SEAT
  RULES 1 AND 2.** `../sessions/memo-n160b-the-approach_r1_2026-09-21.md` retires the first two
  at step 1 and `ownedByPoem` at step 5. **The desk held all of them back, DESK DEFAULT**, so
  that neither the first singer-visible change (N.159) nor the first write to a singer's stored
  work (N.160 step 3) carried a refactor beside it. **They are owed as their own commit**, and
  nothing else waits on them.
- **TRACED 2026-09-25 by the desk, reading only:** `keepSurvivingGlosses` always assigns new maps (`routes/+page.svelte:2927-2941`), which schedules a save. Brief `../sessions/brief-code-two-save-fixes_r1_2026-09-25.md`, fix 1, not run. `../sessions/memo-desk-code-reading_r1_2026-09-25.md` §3. **The row as it stood:** **SOMETHING WRITES `updatedAt` ABOUT SEVEN SECONDS AFTER EVERY LOAD**, with the record
  otherwise field-for-field identical. **Found by Code 2026-09-21**, which proved N.160's heal
  is not the cause by building a control without it and seeing the same stamp. **Untraced.**
  Code's own lead, not yet followed: `transcribeText`'s call to `keepSurvivingGlosses()` may be
  reassigning `doc.glossOverrides` and triggering the autosave.
- **DANN'S STRESS ACUTES SWITCH CHANGED STATE UNOBSERVED.** `ilya:showStressDiacritics` read
  `true` at 04:00 on 2026-09-21, verified by the desk after its walk, and `false` at 15:50.
  **The desk did not touch it in between. NOT ESTABLISHED**, and left as it was found.

- **ANSWERED 2026-09-25 by the desk, reading only: both consumers already read the corrected line, through `correctedScore` (`routes/+page.svelte:1474-1490`, passed at `:5040` and `:5070`). No fix is needed; the duplication stays a tidiness item. `../sessions/memo-desk-code-reading_r1_2026-09-25.md` §2. The row as it stood:** **N.128'S TWO OTHER CONSUMERS. Carried out of the narrative 2026-09-13 and
  SHARPENED; the question is now a single one.** Both `sustain.ts:61-84` and
  `watchlist.ts:229-244` hold **the same duplicated `activeTempoAt`**, which
  compares `ev.rhythmicPosition.fraction` against each tempo marking's position.
  That is the field N.128 found stale. **What is newly established, read
  2026-09-13:** N.128's fix at `correction.ts:358-435` is not a beam-key patch.
  It is a line-wide pass that recomputes the onset of every event whose
  predecessors' durations changed and returns a new event carrying the corrected
  `rhythmicPosition` (`:431`). **So the whole question is which side of that pass
  these two read from.** If they consume the corrected line they are already
  right; if they consume the reader's events they are still wrong. The desk did
  not find the call chain and stopped rather than guess: **NOT ESTABLISHED.**
  Whoever picks this up answers one question, not three. **The duplication is its
  own small finding:** the same function lives in `packages/score-parser` and in
  `apps/web`, so a fix to one does not reach the other.
- **`columnAdvance` reserves no room for the turning layer**, and N.106
  widens what a turning unit can occupy on the right. Nothing crowds on
  Without Sun song 1. Closing it means teaching the layout pass an
  analysis-layer measurement; it belongs with N.103's spacing work. Source:
  `docs/sessions/memo-n106-turning-right_r1_2026-09-02.md`, NOT ESTABLISHED.
- **THREE RESIDUES OF N.104's LOUPE FIX. None is a regression, all three predate
  it, and all three want numbers.** (1) `loupe-ink.ts:201` (moved out of `Loupe.svelte`) still bounds
  `pageMetrics`' head on `[data-hit]`, which is a different question from the
  head's crop: bringing it onto `MUSIC_MARK` makes system 1's tacet measure a
  candidate measure and resizes the loupe's window on every system of the page.
  (2) `loupe-ink.ts:155` (moved out of `Loupe.svelte`) skips a whole system from the page's ink survey when it
  carries no notes, so a system of nothing but a tacet run draws a numeral the
  survey never sees. **Cannot bite on this document**, where every system with a
  run also carries notes. (3) **`MUSIC_MARK` is pinned by no test.**
  `headBound`'s arithmetic is pinned eight ways; the selector is not, because
  `apps/web`'s vitest has no DOM environment. Source:
  `docs/sessions/memo-n104-loupe-head_r1_2026-08-29.md` §4 and §9.

- **TWO DOCUMENTS FROM 2026-08-17/18 LIVE IN PROJECT KNOWLEDGE, NOT HERE.**
  Nothing else in this folder names them and a session that does not read this
  line will never find them.
  - `claude/gould-beams-delta-pp16-25_2026-08-18.md` — Gould rules 245 to 284,
    Ground Rules pp. 16 to 25, closing v7's gaps item 1 beam pages. **Two
    independent readings, cross-checked.** One flat contradiction on p. 18's
    three-beam rule is recorded UNRESOLVED; do not implement three-beam outer
    placement from it. Four diagram numerals remain unverified.
  - `claude/ruling-semantic-stems-vs-gould-priors_2026-08-18.md` — **Dann's
    ruling: an engraving convention is a PRIOR, not a law.** His Appendices
    assign stem direction a semantic function, stems up for close timbre and
    stems down for open. A Gould prior may bound a DIMENSION; it may not decide
    a MEANING; where a score carries a legend, the legend outranks Gould.
    **This is a constraint on N.59 tier 3, not on tier 2.**
- **Trace `stem_dir`'s consumers in the reader.** `beams.py:304-324` computes
  it and `:350` carries it into the note record. **Whether any stage treats it
  as evidence is NOT ESTABLISHED.** If one does, it is a defect against Dann's
  own scores, which a photograph of Ilya's own output would expose.
  `beams.py:143` reads "S5: one rule, both directions, no directional term",
  read out of a grep and not in context; confirm it.
- **`staff-renderer.ts`'s `positionalUp` now has its citation.** v7 records that
  the helper's beamed-group stem direction is an inference derived from a chord
  rule. Gould p. 24 states it for beams directly, confirmed by both readers:
  the note furthest from the centre of the stave dictates the group's stem
  direction. **Apply the citation the next time that file is touched.**
- **The Gould re-shoot, four spots, would settle every open number.** p. 18's
  three-beam paragraph, and the small diagram numerals on pp. 16, 19, and 21.
- **Step 5's export, single-song half.** Established 2026-08-16: exporting one
  song and restoring a one-song binder into an emptied library both work without
  the list. It is the only thing that would give the chimera warning a detour
  instead of a stop sign. **Dann's ruling: deferred, recorded as owed against
  step 5, NOT folded into 4a.**
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: `apps/web/package.json` has no `bits-ui` (grep count 0, read 22:38)]** **Remove `bits-ui` from `apps/web/package.json`.** Ruled 2026-08-16: native
  `<dialog>` + `showModal()` is the answer for the delete confirmation AND the
  fingerprint prompt, not bits-ui. **Dann's ruling on timing: not in step 4's
  commit.** It costs zero bytes while nothing imports it, so removing it is
  hygiene, not weight, and it is a lockfile operation. **Do it clean, on its own.**
  Measured before the ruling: one `AlertDialog` cost **+18.7 KB gzipped**
  (392,547 to 411,292), against Fable's ~8 KB budget for all of N.67.

### New from N.153's close, 2026-09-21. Four, none blocking the beta

1. **`core-loop.test.ts` fails before anything this session touched it.** It waits
   for `.status-ok`, which was removed from `IntakePanel.svelte:225`, so all 21
   tests time out. **No gate catches this, because `ilya-ship.sh` does not run
   Playwright.** Found by Code while confirming stage 5 regressed nothing; it
   verified the failure on the untouched `chromium` project. **The debt is two
   things: the selector, and a gate that would have caught it.**
   **The selector half is PAID 2026-09-26** (Code, uncommitted at the time of writing: `apps/web/e2e/core-loop.test.ts`, `apps/web/playwright.config.ts` at 1440x900; 22 passed, 1 skipped, 1 failed, the failure being item 2). **Still owed: the gate**, since `ilya-ship.sh` still does not run Playwright.
2. **The new phone scan exits non-zero on one violation, so its gate is red.**
   Rule 5a, m. 17: a caret stands 2.90 px right of the middle of its space,
   because `closingBarline` returns the final double bar's OUTER edge
   (`loupe.ts:732`) and the placement uses that as the boundary. On a single
   barline the two edges differ by about 0.28 px, which is why every other measure
   passes. **Whether the space ends at the thin line facing the measure is
   unsettled, and Code changed nothing.** A permanently red acceptance test trains
   everyone to ignore it, so this is worth settling before the scan is relied on.
3. **NOT ESTABLISHED: why m. 7's `minGap` is 69.65 where stage 3b recorded
   69.33.** The other 16 measures match stage 3b exactly.
4. **Nineteen gaps after a rest read "before the first entry".** The selection
   itself is correct; only the wording is wrong. Code flagged it and left it alone.

### New from Code's report of 2026-09-26 evening. Engine defects, found while building the я reconstitution rule

1. **A second ё in a word sends a Cyrillic letter out as IPA.** Stress locks to the first ё (`engine.ts:1127-1135`); the second has no unstressed branch and falls through `return vowel;` (`:1245`). трёхколёсный comes out `ˈtrʲox kʌ lʲёs nɨj`; with reconstitution on, every later vowel slides one place. 32 dictionary words have two ё, 31 misaligned. **Code's line numbers, not re-read by the desk.** Needs Dann's ruling on how the unstressed ё of a compound is read; Grayson's page not yet found.
2. **Reflexive -ся without т comes out soft**: учился `u ˈtʃʲiɫ sʲɑ`, моюся `ˈmo ju sʲɪ`. Code reads Grayson pp. 281 to 282 and 284 as saying the reflexive -ся is always hard. **RULED 2026-10-12 20:33: Dann defers to Grayson** (*"for Item 2 I defer to Grayson"*, said of item 3; the desk applies it here too, because the same passage answers it, DESK DEFAULT, his to overrule). Grayson, read by the desk 2026-10-12 in `~/Downloads/Grayson - 2012 - Russian Lyric Diction.pdf`: p. 284, "whenever the combination -ся is specifically a reflexive particle, it is read as /sɑ/ or /sʌ/, in Russian lyric diction (from the Old Muscovite tradition)"; p. 282, "when singing Russian, the ending -ся is read as /sʌ/, based upon Old Muscovite tradition". So учился and моюся take a hard /s/. QUEUE row 91.
3. **Reflexive -ться and -тся carry no vowel entry**, so reconstitution never sees their [ʌ] (`engine.ts:321-324`, `:569-573`, `:1618-1640`, per Code). Grayson's p. 128 chart has no reflexive row. Whether it reconstitutes to [ɑ] is Dann's to rule; a yes means the engine logs the vowel separately. **RULED 2026-10-12 20:33: Dann defers to Grayson** (*"I defer to Grayson"*). Grayson, read by the desk 2026-10-12: p. 109 lists я "only when part of the reflexive verbal ending (suffix) -ться or -тся" under [ʌ], and says "the allophone [ʌ] is a reduced /ɑ/" and "it is perfectly acceptable for the singer to modify the vowel back toward /ɑ/"; p. 128, Section 8, "[ʌ] reverts to /ɑ/". Joining the two pages is the desk's reading, not one sentence of Grayson's: the reflexive's [ʌ] reconstitutes to [ɑ]. QUEUE row 91.

### N.155's RESIDUE, and a ruling nested where it will be lost. 2026-09-22

**N.155 closed 2026-09-20**, shipped `b53a6df` and walked. **Its spec was archived
2026-09-22 and these four are what could not go with it.**

1. **Whether a melisma extender crossing a system break wants the same hyphen treatment.**
   NOT ESTABLISHED, and never put to Dann.
2. **At a stave size under about 7 the line-end hyphen would meet the barline.** Not a
   defect yet; no song has been drawn that small.
3. **A last syllable that opens a melisma gets its hyphen mid-melisma.** Same status.
4. **Gould rules 26 to 40 remain unread and the book is not on this machine.** **No rule of
   Gould's is cited for the line-end hyphen in either direction**, so the shipped design
   rests on published practice the desk described rather than on a cited authority.

**The horizontal position is settled by the walk, not by a separate ruling.**
`LINE_END_HYPHEN_OFFSET_PX` holds it as one value and Dann walked and passed it. The spec
had marked it *"Dann's eye"* and unruled; his walk is the ratification.

### AND A RULING IS NESTED WHERE IT WILL BE LOST. Found 2026-09-22

**Dann's ruling of 2026-09-14, *"I don't want Ilya dropping hyphens"*, lives at
`OPEN.md:1396`, inside N.141's 804-line spec**, as a quoted block belonging to N.129.
N.129 itself closed 2026-09-20 and its own spec is gone. **So the day N.141 closes, that
ruling goes into the archive with it**, which is the fault this whole triage exists to
repair, one level down.

**It wants a home in `PRODUCT.md` before N.141 closes.** Not done here, because N.141 is
open and nothing is urgent about it; recorded so the next close cannot miss it.

### EVERY WALK HAS BEEN ON ONE VOICE, AND IT MAY BE THE LEAST COMMON ONE. 2026-09-22

**Dann, 2026-09-22, on reading St-Pierre's grid:** *"Karine is a soprano and her treble-voice
concerns may be different than my low-male-voice concerns. But they are nevertheless
relevant since I suspect mostly sopranos will be using Ilya. (Sopranoes are the most common
voice type)"* **Recorded as his suspicion, which is what he called it, not as an
established fact.**

**THE DESIGN IS NOT THE PROBLEM.** Ilya is voice-type-agnostic by his ruling of 2026-09-16,
*"a declared voice type plays NO part in choosing values, because fach is bound up with
identity"*, and the code honours it: `profileStore.ts:95` keeps `voiceType` optional and
`analyze.ts:78` (and `:125`) takes it as `_voiceType`, unused. **A soprano gets her own measured formants
and her own typed range.** This is a deliberate departure from St-Pierre, whose high and low
tessitura are defined per voice type against McKinney's ideal ranges, **and Ilya's is the
better instrument for it.**

**THE EVIDENCE IS THE PROBLEM.** Every walk, fixture and measured number in this record is
**Dann's own low male voice and his own repertoire**: Mussorgsky's Without Sun, Kabalevsky's
Shakespeare sonnets, the Lamm scan. **Nothing has ever been walked on a treble voice or on
treble repertoire.**

**What that leaves NOT ESTABLISHED**, and none of it is a defect until someone looks:

- Whether the passaggio crossing findings read sensibly for a voice whose passaggi sit an
  octave higher.
- Whether the compass and tessitura bands draw legibly for a part sitting mostly above the
  stave.
- Whether the calibration wizard's vowel capture behaves on a treble voice at all, the
  formant work having been tuned against one bass-baritone.

**The cheap version is one walk:** a treble profile and one piece of treble repertoire,
through the same path. **Not numbered, and Dann has not ruled it in.**

### THE N.146 WALK FINDINGS, 2026-09-17. NINE ARE LIVE AND WERE BURIED IN A CLOSED SPEC

**Moved here 2026-09-22, verbatim in substance, from `OPEN.md` §N.146 before that spec was
archived.** N.146 itself closed 2026-09-17. **Its walk findings did not**, and they sat
inside a closed item where nothing in the read order counted them. **Four are things a
singer sees.**

1. **The Lamm scan PNG draws as nonsense.** 1290 x 2796 at staff spacing 10.0 px: 4 systems,
   57 notes, 0 rests, 7 measures, and **the meter signatures do not agree with the barlines
   in any measure** (4/4 over about fifteen quarters; 1/4 over six or seven; 4/8 over seven
   and nine). Dann: *"The notation is nonsense"*. **NOT ESTABLISHED: whether this is worse
   than before N.146**, which did not change the read path. The desk chose a
   phone-screenshot-sized file; Code's 400 dpi raster of the same scan measured s = 30.0.
2. **"Put it in this song" makes a new song.** On the has-met-this-music dialog, choosing it
   produced `Untitled, 2026-09-17 (2)` at the top of Repertoire, **although the dialog says
   the file goes in the song you are in.** Seen on screen; cause NOT ESTABLISHED.
3. **A text PDF's words land in a new song, not the song holding the score.** Walk 3 dropped
   `Repertoire_assignment_rubric.pdf` while a song held a score; the words made
   `Repertoire Evaluation Guide: use` instead, **although the input field's hint reads "Drop
   the other kind here"**. NOT ESTABLISHED whether it predates N.146.
4. **NUMBERED N.163 ON 2026-09-22 and no longer a loose debt. A FALSE WORD IS SHOWN TO A
   SINGER.** The OCR read line 6's «То» as «Го» (the page shows
   a stem with a bar across both sides; the reading has the bar on the right only), and
   Transcription then drew it as `'go` with the gloss "go". **This is OCR, not N.146's
   routing**, and it is the shape of fault the freeze rule's false-statement test exists for.
6. **A 23-page PDF takes 97.2 s behind one static label, and eleven pages go unread.** Pages
   4, 8, 12, 14, 16, 18, 19, 20, 21, 22 and 23. The label is `upload.status.readingPage`
   (`i18n.ts:1014`), shown while `probeFile` reads page 1
   (`probeFile` is at `ScoreUploader.svelte:709`, called at `:546`); pages render at 400 dpi (`page-pdf.ts:52`).
   **N.146's own part passed:** it chose "score", as ruled. NOT ESTABLISHED whether the wait
   predates N.146.
7. **NUMBERED N.164 ON 2026-09-22 and no longer a loose debt. Insights states two things at
   once that cannot both hold.** On walk 6's read: compass
   **A3 to F♯6** (implausible for a sung line in this song; the reader read the top staff in
   17 systems by its own receipt), reference range "Not typed" on all three rows, then
   *"Without the range you typed, this page cannot say whether this key suits you."*
   **followed by "Nothing in this piece is flagged for your voice."** Also a tall empty
   region at the top of the Insights box. **All three NOT ESTABLISHED as faults until the
   code is read**, and all three are candidates for the freeze rule's false-statement test.
8. **The cause of the "not recognised as a score" message on a normal JPEG stays NOT
   ESTABLISHED.** Walk 5 later PASSED on a real Finder drag in Incognito, and Code could not
   reproduce it and built nothing. Two untested leads are in
   `../sessions/memo-n146-step2c-unrecognised-photo_r1_2026-09-17.md`.
10. **New song needs two clicks.** Seen twice by Dann 2026-09-17, in his everyday profile and
    in Incognito: the first click only moves focus onto the button.
11. **A fresh profile opens with a song already listed**, `Untitled, 2026-09-17`, carrying
    **Rename and no Delete**, before any click. Every drawer section except Input opened
    collapsed.
12. **Delete's confirmation reads as an error message.** Dann read the warning that deletion
    cannot be undone as an error and left both songs undeleted. **Code's memo also records
    that New song closes the Input section.**

**Finding 5 is CLOSED and is not carried:** the OCR garble produced Dann's ruling of
2026-09-17 that Ilya refuses a reading that is mostly not Russian words, built as N.146
steps 2 and 2b and shipped in `fe4d2c7` and `6e98057`.

**NONE OF THESE IS NUMBERED.** Per `CONTRACT.md` §3.1 nothing enters the tracker unless Dann
rules it in, so they stand here until he does.

### THE WAITING LINE CAN COME UP IN ENGLISH FOR A FRENCH SINGER. Found by Code 2026-09-22

**OBSERVED, and this part is solid:** in the browser pane the drawer was in French, its
toggle offering « English », **and the page reader's waiting line came up in English and
stayed English for the whole wait.**

**CODE'S READING of the mechanism, not established by the desk:** the line's text is fixed
once from the `language` value in play at that moment (`ScoreUploader.svelte:134` at Code's reading; the tree now draws the line at `:978` through `readingWait.line(language)`) and is
never re-translated, **so a restore that begins before the stored language has loaded stays
in English for the entire wait.** The desk has not read `:530` or `:556` in context to
confirm how the value is held.

**IT IS NOT NEW AND IT IS NOT THE STRING CHANGE.** It predates 2026-09-22's replacement of
`upload.status.preparingReader`.

**And Dann's own screen disagrees with the pane:** his screenshot of 2026-09-22 showed
« Préparation du lecteur de page » in French on the alias. **So the timing differs between
the pane and his Chrome**, and whether he ever sees the English is NOT ESTABLISHED. Code's
words: *"That could show up on his walk."*

~~**DESK RECOMMENDATION, unruled: this rides with N.131 rather than taking a number.**~~
**WITHDRAWN THE SAME DAY, 2026-09-22, after Dann stated the principle now in `PRODUCT.md`
§"Both languages, start to finish".** His point: *"Some can, some can't."*

~~**REVISED DESK RECOMMENDATION, still unruled: number it.**~~ **RULED IN BY DANN
2026-09-22. THIS IS NOW N.167 and is no longer a loose debt.** Spec in `OPEN.md`, tracker
row in `STATE.md`. The account above stands as the finding's history.

### TWO CODE COMMENTS STILL PROMISE THE READER RUNS ONCE. Found by Code 2026-09-22

**No singer sees either**, which is why they were left alone.

- `engine/score-reader.ts:35` quotes *"Preparing the score reader. This will only happen
  once."* **No i18n key carries that sentence any more.**
- `engine/page-reader.ts:37` says *"the first-load copy is shown once."* **That holds within
  one page session, and N.166 breaks it across reloads.**

The old sentence is also quoted in `STATE.md`, in N.165's brief, and in
`../sessions/memo-n108-intake_r1_2026-09-03.md`. **Those are records of what was true then
and are correct as history.** The two code comments are not.

### New from N.165's fix, 2026-09-22. Two, neither blocking

1. **NOT ESTABLISHED: whether the selection ring closes on a partly-lyric page.** Code's fix
   leaves room below the ring when **any** system on the page carries no underlay. **The
   case it did not find or test is a page WITH lyrics where the held measure has no
   syllables.** Its words: *"I did not find or test that case."*
2. **N.166's cost for a long PDF is an estimate, not a measurement.** 61.3 s was measured on
   a one-page PDF in a hidden pane with the tone lift applied. **Dann's 23-page figure of
   about 97.2 s per reload is extrapolated from it.**

### New from the bookkeeping audit, 2026-09-21. THE RECORDS OVERSTATE AND UNDERSTATE AT ONCE

**Found when Dann asked how close the open work was, and the honest answer was that the
records could not say.** Four of the five faults are repaired; **this row is the fifth and
it is the one that needs care rather than speed.**

1. **THREE CLOSED ITEMS' SPECS WERE STILL IN `OPEN.md` ON 2026-09-21; none of the three has a heading there now.**
   N.146 (39 lines), N.147 (24), N.155 (61). **Each carries rulings that would land in
   `../sessions/LOG.md`, which `README.md` says is not authoritative.** This is the exact
   failure of 2026-09-20, when six of Dann's rulings went into the archive in one pass.
   **Before any of the three moves, each ruling needs a home:**
   - **N.146:** *"A PAGE WITH A POEM ABOVE THE MUSIC IS A SCORE"*, ruled 2026-09-16, is
     product-level and belongs in `PRODUCT.md`. So does the autodetect principle behind it:
     *"can we make it so that Ilya autodetects content? I want to remove this cognitive
     burden from the user."* **And two of its walk findings are LIVE, not closed:** New
     song needs two clicks (seen twice by Dann 2026-09-17, in both his everyday profile and
     Incognito), and Delete's confirmation reads as an error message, which left him not
     deleting two songs. **Those two are defects and belong here in `OWED.md`, not in an
     archive.**
   - **N.147:** five ruled defaults of 2026-09-17, including the IPA placement. Item-level,
     but they bind the loupe and need a home before the spec goes.
   - **N.155:** Dann ruled option A in at 14:07 on 2026-09-20, and the horizontal position
     of the hyphen is recorded as *"Dann's eye"* and unruled.
2. **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: transcribed, `PRODUCT.md` §N.151, 2026-09-22]** **N.151's FOUR PRODUCT-LEVEL RULINGS OF 2026-09-17 ARE NOT IN `PRODUCT.md`:** WYSIWYG
   (*"if it appears on Ilya's page, it can be printed"*), no stopping rule for the singer
   (*"they should be able to intentionally break a score or even recompose one"*), the
   edited score returning as an edited copy with the singer's own tempo counted, and
   deliberate destruction only. **They sit inside one item's spec and govern the whole
   app.**
3. **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: all now closed or done, `SCHEDULE.md` week 1]** **FOUR OF `SCHEDULE.md` WEEK 1'S FIVE BOXES WERE NEVER STARTED. ESTABLISHED 2026-09-22.**
   Week 1 ended 2026-09-20. **N.92's caret reach did ship**, over six commits 2026-09-17 to
   2026-09-18, and N.153 then made it usable on a phone; its box is now ticked. **The other
   four have no memo, no brief, no `LOG.md` block and no tracker row:** N.142 step 2, the
   nine CHECK rows, UNSETTLED-6's per-format walk, and starting the two design rows.
   **Searched 2026-09-22** across `docs/memory/*.md`, `docs/sessions/` filenames and
   `LOG.md`; the only N.142 artefacts are for step 1, shipped `c868540` 2026-09-16.
   **So week 1 delivered one box of five, and four items have been carried silently for two
   weeks.** They are not late work; they are unstarted work that the schedule shows as
   pending and nothing else counts.

### New from the N.132 and N.154 closes, 2026-09-21. Five, none blocking the beta

1. **THE RECEIPTS WANT ONE SHARED TAG COLUMN, AND THE FIX SHIPPED TONIGHT IS THE CHEAP
   ONE.** `.intake-receipt .tag` is now `min-width: 62px` with `flex: none`, which can
   never collide again, **but the two receipts line up only while every tag fits inside
   62 px.** Code's control forced Verdana and the tag grew to 62.58 px, pushing the
   filename 0.58 px right of the poem receipt's. **The durable fix is one grid column
   sized to the widest tag across both receipts**, which needs a markup change because the
   two receipts are sibling divs. Do it whenever the drawer is next opened.
2. **NOT ESTABLISHED: whether « PARTITION » fits 62 px in Consolas or in Android's generic
   monospace.** Measured only against Menlo, at 61.38 px with 0.61 px spare. `min-width`
   makes a miss harmless rather than impossible, so this is a tidiness debt, not a defect.
3. **At a 390 px viewport the poem receipt's line gets no room at all.** Found by Code
   2026-09-21 while checking the tag fix; **it predates that fix and is unchanged by it.**
   The count, the `from score` tag and the two buttons take the whole row, so "1 lines" is
   squeezed to 0 px. Same cure as row 1.
4. **The poem receipt reads "1 lines" and « 1 lignes ».** `intake.lines` has no singular
   form. **Recorded in `INBOX.md` on 2026-09-16 and still live five days later**, which is
   the same way the « PARTITION » collision survived: an inbox note nothing tracks.
5. **The reader banner opens "Read from a picture" for a PDF as well as a picture.**
   `ingest.ts:66` gives both intakes `upload.banner.reader`, and the drawer prints
   "Format: PDF → MusicXML" two lines above it. **Seen by Dann on screen 2026-09-21.** It
   is an N.154 row rather than anything tonight's ships broke.

**And one that is N.162's, not a debt:** a caret's hit centre sits 15.6 to 21.4 px
from the nearest note's, and `nearestTarget` pools both. **NOT ESTABLISHED: whether
clause 13's "its neighbour" covers any tap target or only the next caret**, which
decides whether N.162 is a defect against a ruling or a new ruling Dann owes.

### New from 2026-10-05, the second thread. Carried from `STATE.md` at its close

**Dann geared the project down that morning and is weighing whether to go on (`STATE.md`). Nothing here is raised with him until he takes the work up again, and then one at a time.**

**Waiting on Dann.**

- What he sees when Ilya reads the Tchaikovsky PDF with the newer build on his iMac (the walk of `QUEUE.md` rows 29 and 30).
- Which model sits at the desk (`OPEN.md`, "N.178 AND THE SCAN READER", item 23).
- The Guide's credit sentence said nothing of the changed copy. It does now: `apps/web/src/lib/components/Reading/GuideContent.svelte:574` (English) and `:295` (French) say Ilya uses a copy of homr-web changed to read with homr's newer model (since `0976735d`, 2026-10-05, N.178).
- The French of the Guide's credits as built on 2026-10-04, a proposal he has not reacted to.
- What he sees for the collapsed rests (step 1b of 2026-10-04).
- `~/Downloads/tch-op38-3-from-scan_modern.musicxml` dropped on Ilya.
- The desk's refinement of his rule of 2026-10-04 20:06, put to him and not answered: a value or a visible doubt, never a forced guess.

**Owed by the desk.**

- The appraisal's parts 2 to 5, in the chat (carried from the close of 2026-10-05 02:15).
- The record of July and October on homr, given to him plainly every time the subject returns (`../sessions/memo-desk-july-and-october-on-homr_r1_2026-10-04.md`; his question of 2026-10-04 21:59).
- The wait message made true for a slow device (`upload.status.preparingReader`), before the scan reader reaches singers. The reader has not been tried on a phone.
- An attribution note for the two frequency data files held out of the repository (`apps/web/test-results/_desk-hold/freq-prototype-2026-10-04/`; CC BY-SA and CC BY sources).
- The Tchaikovsky file as printed, in the old spelling, walked on Ilya. A citation carried from the note of 2026-10-05 01:00 and not reopened at this close: `apps/web/src/lib/score/vowel-resolver.ts:157` (`CYRILLIC_VOWEL`) now counts ѣ, і, and ѵ as vowels (`e3e2c33`, QUEUE row 25).
- The desk's word of 2026-10-04 that it does the training work itself, on a scripted run, if training becomes necessary. Set aside with the reader's accuracy work.

**Unsettled, found on 2026-10-05. None is a question for Dann yet.**

- The truth file holds E where the page and the reading have E sharp (*Sunless* 5, reading bar 60; `../sessions/report-opus-the-checks-measured_r1_2026-10-05.md`).
- The scorer forgives an octave shift of 12 on *Sunless* 1, 5, and 6. Whether those pages print an 8 under the clef is NOT ESTABLISHED, and it decides the octave that Ilya draws.
- homr sets a metre's top number from the page's median bar length and never reads it (the same report, section 4b).
- After a retry, the WebAssembly recognizer is kept for the session, even where both paths found no music (`apps/web/src/lib/omr/homr-reader.ts`).
- The port's `tools/gen-manifest.mjs` lists only the older model files; running it would drop the `465` records. The port does not test for `shader-f16` (`third_party/homr-web/src/models/backend.ts:114-124`, `:231`); Ilya's guard does.
- Whether Vercel's build accepts the packed port and 213 MB of models fetched at build.
- Whether `QUEUE.md` row 32's partial build is whole (`~/Downloads/_desk-2026-10-05/small-systems_partial_r1_2026-10-05.tgz`).

## RULINGS DANN OWES. Ask one at a time, at the right moment

- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: placed in `SCHEDULE.md` weeks 3 to 6]** **2026-09-24: where N.168, N.169 and N.170 sit against the five weeks to 2026-10-30.** The buffer is spent; `SCHEDULE.md` places none of the three. Raised by the desk at 19:10.

### ADDED AT THE CLOSE OF 2026-09-22. Five, and the first two block N.130

1. **`insights.finding.passaggio`, `i18n.ts:1656`. PARKED AT DANN'S OWN WORD, mid-walk.** The whole
   question is preserved in `../sessions/insights-french-as-built_r3_2026-09-22.md`: **is
   Ilya's "turning" the vowel's or the register's?** It decides between
   « le changement de registre », « changement de timbre », and no noun at all. **The
   semicolon's French spacing rides along with whatever he rules.** This is B1 row 10 of
   N.130 and the walk stopped on it.

2. **SETTLED 2026-09-30 21:30.** Dann ratified the English "Ilya reads your compatibility from these three measurements." and the desk's French « Ilya évalue votre compatibilité à partir de ces trois relevés. » (« relevés », not « mesures », which also means a bar). Brief: `../sessions/brief-code-seat-missing-rulings_r1_2026-09-30.md`. The original entry follows.
   **`fit.heading`. The English moved and the French did not, and a third problem appeared.**
   Dann ruled the English to **"Ilya reads your compatibility from these three
   measurements"**. The French still reads « La correspondance, terme par terme », which
   mirrored the *old* English and now mirrors nothing. **AND:** the new English introduces
   **"compatibility"** where `tab.fit`, every `insights.fit.*` key and "Repertoire fit score"
   all say **"fit"**. **One term per concept is house style.** The desk raised this
   consequence on 2026-09-22 and **Dann did not answer it.** Two ways out: carry
   "compatibility" everywhere, or bring the heading back to "fit". **His.**

3. **Does the 2026-09-22 ruling become tether 23?** *"Prioritize the needs of the user rather
   than the needs of the programmer or the code. There is always a way to accomplish an
   objective with the code."* Transcribed to `PRODUCT.md` §"THE CODE IS NOT A CONSTRAINT ON
   THE PRODUCT", **but it is a rule about how the desk reasons, which is `CONTRACT.md`'s
   subject.** Ask at the open of the next thread; it is one word of answer.

4. **Performance length: in or out?** The strongest finding of the St-Pierre research.
   Her census calls it one of the four *least* common annotations across forty-two guides and
   the omission *"surprising"*. **Ilya can give it per singer, which no printed guide can.**
   Full case in `../sessions/proposal-st-pierre-elements-for-ilya_r2_2026-09-22.md`
   §"PERFORMANCE LENGTH". **Nothing enters the tracker until he rules it in.**

5. **Dynamics, re-opened.** Refused in the r1 proposal partly because `ParsedScore` carries
   no dynamics. **The 2026-09-22 ruling struck that reason.** It is now a question of worth
   against a parser build, not a question of possibility. **Not ruled either way.**

### THE OLDER ROWS FOLLOW


- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: built, `i18n.ts:384`, per `../sessions/audit-rulings_r1_2026-09-30.md` table D]** **RULED 2026-09-16, BUILD OWED: « placement recommencé » / "placement started
  over"**, in `../sessions/spec-loupe-french_r1_2026-09-14.md`. ~~**THE UNDO SENTENCE FOR "START PLACEMENT OVER". Dann's to rule, English and
  French, then one line in Code.**~~ Carried out of the 2026-09-10 walk narrative
  on 2026-09-13 before that narrative moved to `../sessions/LOG.md` block 12.
  **Confirmed live against the tree 2026-09-13:** the button exists
  (`i18n.ts:1328`, `station.startOver`, en "Start placement over", fr
  « Recommencer le placement »), it is drawn at `IntakePanel.svelte:554`, and
  **no `loupe.undo.*` clause fits it.** The clause list at `i18n.ts:377-392` and
  `:470-472` holds `deleted`, `dotOn`, `dotDouble`, `dotOff`, `lyrics`,
  `restored`, `placed`, `melisma`, `melismaOff`, `entered`, `rest` and `tie`,
  and none of them says that a whole placement was started over.
- **SUPERSEDED 2026-09-16: THESE THREE ARE RULED, NOT OWED.** Dann ruled all
  three on 2026-09-14 (« syllabe placée », « mélisme défini », « mélisme
  effacé »), with `loupe.redo` « Refaire\u00a0: %s », `loupe.melisma`,
  `loupe.lyric.melisma` and `calib.common.retake`, in
  `../sessions/spec-loupe-french_r1_2026-09-14.md`. **What is owed is the BUILD:
  the tree still carries English in all of those slots (`i18n.ts:387-392`,
  `:419`, `:422`, read 2026-09-16).** The desk offered them to him again on
  2026-09-16 before tether 16 caught it. `loupe.beat` and `loupe.beatPulse`
  were RULED 2026-09-16 (« temps %b », « temps %b, division %p »), same spec.
  **The loupe's French was fully ruled and wholly unbuilt on 2026-09-16. It is built now** (`i18n.ts:450`, `:451`, `:467`, `:468`, `:489`, `:490`, `:535`, `:541`).
  ~~**THREE FRENCH STRINGS ARE ENGLISH, found 2026-09-13 while checking the clause
  list above.** `i18n.ts:388` `loupe.undo.placed` reads fr 'syllable placed';
  `:391` `loupe.undo.melisma` reads fr 'melisma set'; `:392`
  `loupe.undo.melismaOff` reads fr 'melisma cleared'. **A singer in French mode
  is shown English in the loupe's undo line.** French is Dann's; nothing is
  coined here.~~
- **THE RELEASE DATE, RULED BY DANN 2026-09-16: FRIDAY 2026-10-30.** The desk
  proposed it as the far end of the 2026-09-13 estimate; his words: *"By
  Hallowe'en? Sounds good."* **It is a target that the scope gives way to, not
  a wall:** what does not fit by the date goes to FLAGGED or LATER. The dialogue
  that produced it continues below, one question at a time. The sort of the
  inventory into IN, FLAGGED and LATER is still owed.
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: the sort is done, `../sessions/sort-release_r1_2026-09-16.md`:3]** **SORT RULINGS, 2026-09-16** (proposal `../sessions/sort-release_r1_2026-09-16.md`): **N.94 IN**, and its place is ruled: *"it belongs in the Score Markup section between Corrections and Voice."* (supersedes the 2026-09-13 note placing it in a `Melody` band station). **N.131 IN**, whole. **N.123 IN** (his word, over the desk's LATER), restated 2026-09-16: *"we absolutely need to have this visual. Non-negotiable."* **The visual, in his words 2026-09-16:** *"'this visual' means the range and the tessituragram with passaggio zone indicated."* So **N.127 increment 2 (the compass stave: the piece's range against the singer's) is IN**, and N.123's tessituragram carries the passaggio zone shaded (already in its spec as "the singer's turning points shaded"). **N.85 IN, N.86 IN, N.87 LATER** (his words: *"this is fine as you have marked them"*); **N.88: Dann's own optional afternoon task, probably 2026-10-29** (his words: *"if I feel like it"*). **THE SORT IS DONE 2026-09-16 AND THE FREEZE RULE IS IN FORCE.** IN: 24 rows, listed in `../sessions/sort-release_r1_2026-09-16.md`. **SIZED 2026-09-16, DESK INFERENCE on Dann's request:** `../sessions/estimate-release_r1_2026-09-16.md`. About 45 to 75 build cycles needed against about 100 available at the week's pace: **achievable if the freeze holds, the three design rows (N.94, N.123, N.84) start early, and the pace holds.** DESK DEFAULT checkpoint: **Friday 2026-10-09**, DROPPED by the desk 2026-10-09 01:10 (`SCHEDULE-archive.md:152`); a design row not in Code by then was to move to LATER and the date to stand. **THE SCHEDULE: `SCHEDULE.md`, written 2026-09-16, starts 2026-09-17.** INBOX-37 (the loupe tap) is numbered **N.147**, DESK DEFAULT number.
- ~~**FOR THE SORT: START PLACEMENT OVER CANNOT BE UNDONE.**~~ **FIXED BY N.144, `ceeb214`.** Established by
  Code 2026-09-16 (`memo-loupe-french-build_r1_2026-09-16.md`):
  `handleStartPlacementOver` never calls `pushUndo`, yet it rebuilds every
  placement. A singer who presses it by mistake loses their hand placements.
  **DESK READING: that is lost work, so it meets the freeze rule's exception.**
  The undo clause is ruled and built as a key, unwired.
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: counted zero, closed 2026-09-24, `SCHEDULE.md` week 1]** **N.142 STEP 2 IS WAITING ON A COUNT FROM DANN'S BROWSER.** Whether any song
  in his library holds a placement on a tie's continuation is a fact about his
  IndexedDB, which Code cannot read (`memo-n142-tie-prolongation_r1_2026-09-16.md`
  §5). The desk can read it through Chrome on the branch alias.
- **THE FREEZE RULE, RULED BY DANN 2026-09-16.** His word: *"I accept."* The
  wording he accepted: **"From the day the sort is done, a new finding goes to
  LATER by default. It joins this release only if Ilya would otherwise tell a
  singer something false, or lose a singer's work."** Cases put to him with it:
  "1 lines" goes to LATER; the loupe tap that reassigns syllables joins the
  release (lost work); N.143 would have joined (Transcription empty). **The
  desk's advice, given with it: keep the exception narrow; "confusing" and
  "ugly" are not in it.**
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: the sort is done 2026-09-16, `../sessions/sort-release_r1_2026-09-16.md`:3]** **THE RELEASE CUT, and it is the biggest thing he owes. Raised 2026-09-13
  when he asked how close a fully working app is.** The answer is in
  `../sessions/memo-footprint-and-release-arithmetic_r1_2026-09-13.md` §4, and
  the arithmetic is this: about thirty-five units of ruled and unbuilt work
  stand open, throughput runs two to three units per session, so **twelve to
  eighteen sessions, three to six weeks, DESK INFERENCE and a range.** That
  range assumes nothing new is numbered. **In the seven days 2026-09-07 to
  2026-09-13, fifteen new numbers arrived, N.115 to N.129, and nine units
  closed, of which only N.128 was one of the fifteen.** The queue grew faster
  than it drained. **So the release date is set by when he stops numbering, not
  by how fast Code builds.** The ask, when the moment is right: name the items
  the next public iteration of Ilya contains (Ilya has been public since
  January, corrected by Dann 2026-09-16; see `PRODUCT.md`), freeze that list, and move the rest to a
  post-release file the way `OPEN.md` now holds unstarted specs. **Do not put
  this to him mid-item, and do not raise it twice.**
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: the 2026-09-16 sort supersedes the 2026-09-06 sequence; `SCHEDULE.md` orders N.86, N.84, N.83]** **THE RELEASE ORDER CONTRADICTS ITSELF, and both halves are his. Found
  2026-09-13.** His ruling of 2026-08-24 set the order **N.83, N.84, N.85,
  N.86, N.87, N.88**, with walkthrough prep first, and N.82 and N.89 riding
  between (`../sessions/LOG.md`, the 2026-08-24 numbers table). His
  text-to-score sequence of 2026-09-06 lists it as **the release order N.85 to
  N.88, then N.84, then N.83**, which reverses both ends. Per tether 17 the
  later ruling stands, but **N.83 is the item that produces the first honest
  end-to-end reader accuracy datum, and nothing else in the tree produces one**,
  so putting it last has a cost he may not have intended. **One question,
  whichever order he wants.**
- The binding squircle's footprint on Insights page one: Design proposes two
  treatments, Dann rules (2026-09-11).

### New from N.104, 2026-08-29. One left, not blocking the walk

The bar numbers were ruled on 2026-09-11 and are now N.126, below. The loupe's
typeface closed with `246c17c` on 2026-09-13 and moved to `../sessions/LOG.md`
block 11.9. The tacet question is the one that is still his.

- ~~THE BAR-NUMBERS DRAWING IS WAITING ON HIM.~~ **RULED 2026-09-11 00:40,
  numbered N.126, measure numbers on Score markup, UNPLACED.** Size: the
  lyric underlay's point size. Weight: regular, italic (Gould p484-d
  agrees). Clearance: "legible without emphasis", DESK DEFAULT 1.0
  stave-space (the drawing's middle of 0.6 / 1.0 / 1.4). The SYSTEM-START number is bare, never
  parenthesized ("to orient collaborating musicians quickly, not to trumpet
  our editorial decision"). **AMENDED 2026-09-15: the POST-REST courtesy number
  takes SQUARE BRACKETS**, Dann's ruling, because square brackets mean editorial
  in a score and that number is Ilya's own addition rather than standard
  practice. Post-rest anchor: DESK DEFAULT the closing
  barline of the rest, explained to Dann and not waved off. System-start
  number above the clef per Gould p484 and his 2026-08-29 ruling. Drawing:
  `docs/sessions/drawing-bar-numbers_r1_2026-08-29.html`; source
  `gould-bar-numbers-p484_2026-08-29.md`. The original text it superseded moved
  to `../sessions/LOG.md` block 11.8 on 2026-09-13.
- **What the correction surface does over a tacet run.** Three proposals in
  `docs/sessions/memo-n104-tacet_r1_2026-08-27.md` §7, unruled since
  2026-08-27. The ship changed nothing there **on desk inference rather than on
  his word**, which is stated so he can wave it off.

### New from N.67 step 5, 2026-08-18. Three copy gaps, all named by Code, none invented

**Code refused to coin a string in all three, which was correct.** The approved
table has no word for these cases, and inventing one would have been writing
French Dann has not seen.

- **A run that only replaced or only skipped says NOTHING.** `importNoticeKey`
  returns null, so answering *Take* on a song you are not in produces no
  sentence. Code's reasoning: the song rises to the top of the list, which is
  visible. **If that reads as silence, it needs a "replaced" string in both
  languages.**
- **A PARTIAL WRITE FAILURE SAYS THE WRONG THING.** Two songs land, one refuses,
  and `binderError` shows `songs.err.write`, which ends "Nothing has changed."
  **Something did change.** The old code was worse, so this is an improvement on
  a defect rather than a new one, but it is not right and no approved string
  fits.
- **`(2) (2)`.** Re-importing a binder of a copy named `… (2)` produces
  `… (2) (2)`, because `uniqueName` numbers the base it is given and the base
  genuinely was `… (2)`. Correct per design §2.3, and it looks odd. Cosmetic.

### New from N.67 step 4b, 2026-08-18. Four, all small, none blocking

- **Boot does not transcribe; a switch does.** Switching songs runs the pipeline
  and draws the transcription; a reload leaves the poem sitting there until the
  singer presses Transcribe. Code named the asymmetry in its memo §6.4 and asked
  which way to close it. **Observed on the deploy 2026-08-18 and confirmed:** the
  reload after the delete showed the poem present, the dictionary loaded, and
  nothing drawn. **Recorded honestly: the coordinator claimed the opposite from a
  pair of screenshots twenty seconds apart, which could not distinguish Ilya
  transcribing from Dann pressing the button, and had to withdraw it.**
- **A song named from its poem never picks up a better name from the score.**
  Memo decision 6.1: the name is written the first time there is material to
  build one from, and is the singer's from then on. Observed: a song auto-named
  `Я тебя любил` from the poem kept that name after a score arrived carrying
  `Я вас любил` and a composer. The rule cannot tell "Ilya guessed" from "Dann
  chose." Rename fixes it in one gesture, so this is a preference, not a defect.
- **The door is on the Transcription tab only.** The Fit tab has the twinned
  binder row by Dann's ruling of 2026-08-16 but no song list, so switching songs
  while working on a score means changing tabs. Code says twinning it is six
  lines and did not do it because the brief named one place.
- **Pressing Delete on a song you are not in appears to switch you into it before
  it asks.** Observed on the deploy: the open song was `Pushkin, control fixture`
  and the dialog opened over an emptied drawer with `Untitled` marked open.
  **NOT ESTABLISHED whether the Delete press caused it or Dann clicked the row
  first; he was asked and the walk moved on.** If Delete does move the singer,
  choosing Keep leaves them somewhere they did not ask to be. Nothing is lost,
  because saving is continuous.

- **A singer on Chrome for iPhone can never install Ilya to the home screen.**
  Chrome on iOS offers no Add to Home Screen and `InstallPrompt.svelte:82`
  already excludes `CriOS` and `FxiOS`. Established by reading, carried over
  from N.72 where it was named and never ruled.
  **CLOSED AS KNOWN**, per `../sessions/LOG.md` ("N.72 residue: CLOSED AS KNOWN, no build"); confirmed by the CHECK-row audit of 2026-09-24. No build.
- ~~**N.63.** Where the honest residue goes~~ **RULED 2026-08-21: SAY NOTHING.**
  Still owed: deleting the gate itself, if it still ships. NOT ESTABLISHED
  whether it does; the last evidence is Fable's finding F5 of 2026-08-18.
- **N.45's remainder.**
- ~~**The French question mark.**~~ **RULED 2026-08-21: no space before `?` in
  Canadian French, a hard space before `:`.** It was 47 sites, not eleven. Shipped
  in `9f11490`. **The 63 `!` and `;` sites are NOT done.**
- *(Not yet: what a deliberately empty note draws.)*

---

## STILL UNSETTLED. Not yours to settle alone

- **Where the storage notices belong.** They render in the FIT drawer only, so a
  singer working in Transcription never sees a save failure or the two-tab
  notice. Inherited from when they were pairing notices; not moved in E.54
  because moving them is a placement decision, not a build step.
- **The three storage strings still say "syllable placements"** and the save is
  now the whole song. Design §7 puts that copy in step 6, with the French shown
  to Dann first, so it was left alone rather than rewritten twice.

- "The page carries no chrome." · "Do not introduce a slider."
- **N.51:** whether per-tab colour may propagate past the tab bar.
- Whether `claude/shane-project-map_2026-07-25.md` is stale. **Unopened for
  twelve sessions.**
- **D3's Job A**, per-verse reprints, ruled in E.36 and still unnumbered.
- **The per-format score arrival audit**, asked for in E.45 and never written.
- ~~`stripBackingRect` matches `fill="#FFFFFF"` while `staff-renderer.ts` paints
  `#F0EBE0`.~~ **SETTLED 2026-09-07 by Dann's print preview: the cream prints. Ruled: the page prints white. Paste written (INBOX), not yet run.** **BUILT 2026-09-14 as N.133, since committed (`eb918ed8`, 2026-09-14).** The paste was never found: `INBOX.md:97` records it only as sent to a second Code thread, and no commit touches `stripBackingRect`. Its aim, no cream on paper, is part of N.133, which removed both rectangles and `stripBackingRect`.
- **The marks on the printed page.** E.51's prints carry a dashed `VERIFY` box
  and a `USER OVERRIDE` badge on paper. CONTRACT §6 forbids a mark that says Ilya
  is unsure. **Whether these are the ruled exception was not checked.**
- **`VoiceProfilePane.svelte:295-313` duplicated the old header arithmetic.** The file is no longer in `apps/web/src` (only the design-pack copy at `docs/sessions/n127-design-pack/VoiceProfilePane.svelte` remains), so the citation has no target; the Fit surface was removed (see the N.22 row below).
  Fit's paper does not yet share the Transcribe paper's single `HEADER_GAP`.
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: passed, `SCHEDULE.md` UNSETTLED-6 (six of seven formats, 2026-09-24)]** **Whether `.mscz` ingest actually succeeds in a browser.** The path is live in
  code (`ScoreUploader.svelte:106-137`) but `i18n.ts:272` still carries a
  "coming soon" string for it. Nobody has run it.

---

## THE REGISTER IS RETIRED, 2026-09-19. Its live rows are below

**Ruled by Dann 2026-09-19, over revision 11:** *"retire it into `STATE.md` and
`LOG.md`"*. `claude/ILYA REGISTER_2026-08-11.md` was revision 10, E.46,
13 August 2026, 233 lines. **Its closed rows, its E.46 measurements, its
primary-source verifications, and its corrections are in `../sessions/LOG.md`
block 24, verbatim. What was still live is here.** Nothing else points at it,
and the file in project knowledge can be deleted.

**WHY IT WAS RETIRED RATHER THAN REVISED, and the finding is against this file,
not against the register.** The instruction to produce revision 11 said **"The
blocking number is now THREE."** That is stale against this file's own
**"THE BLOCKING SET IS EMPTY, 2026-08-21."** Revision 11 as specified would have
written a stale number into canon. **Two further errors, found 2026-09-19:** the
register's own header and colophon both claim the blocking number is SEVEN while
only SIX of its rows carry the `BLOCKING` mark; and its gaps sentence says "ten
cardinals" over a list of twelve.

**THE REGISTER'S ROW FORMAT IS KEPT AS IT WAS**, because the value of these rows
is the primary source in the fourth column, and rewording them would cost that.
Its state vocabulary is in `../sessions/LOG.md` block 24.

### The live rows, 27 of them, verbatim from revision 10

**Read the state column against this file first.** These rows were last touched
on 13 August 2026, so any row this file contradicts is settled by this file.

| # | item | state | primary source |
|---|---|---|---|
| **N.15** | The touch-target repair | `RULED`, increment 1 specified and unapplied | `claude/e36-session-record_2026-08-10.md` §7.5; increment 1 at `claude/sonnet-memo-n15-inc1-touch-token-and-mapping_2026-08-10.md`. **E.46: N.55b's hit targets are 27.5 to 48.3 px wide, below the 44 px floor, and the column spacing is the bound. Not a third exemption; a constraint the engraving imposes** |
| **N.17** | Viewport repair. Partly a no-op as ruled | `OPEN` | `claude/e38-handover_v1_2026-08-10.md` §10 |
| **N.19** | The calibration date | `OPEN` | `claude/e38-ratified-goal-ledger-CORRECTED_2026-08-10.md` §3. Ruled to print, E.36 §7.4 |
| **N.22** | The English-only Fit drawer, in French | [CHECKED 2026-10-11 19:40 against git log: **The Fit surface was removed in `c2a01b3`; this row is moot unless the accent applies elsewhere.**] **`WRITTEN`** | `claude/e40-handover_v1_2026-08-11.md` §6. Its surviving `aria-label`s are inside **N.62** |
| **N.27** | The silent save. `saveStore` swallows its exception | `OPEN` | `profileStore.ts:220-224`. Gates N.28–N.29. **E.46: N.55b's `ilya:pairings` must NOT repeat it. A second silent save site is the same defect written twice** |
| **N.28 / N.28a / N.28b** | Export: one voice, all voices, the unexported mark, pseudonymous | `OPEN` | slate, revision 3. **E.45: this is where the copyright question is revisited, before the door is built** |
| **N.29** | Import, identity by id | `OPEN` | slate, revision 3 |
| **N.30** | Re-key the override maps from positional to linguistic | `OPEN`, deferred by Dann in E.40 | slate, revision 3. **Keys are `${lineIndex}-${wordIndex}`, verified E.45 at `+page.svelte` and `pipeline.ts:229`** |
| **N.31** | User glosses persist as `user-override` | `OPEN` | blocked behind N.30. **E.45, offered and unanswered: a user gloss is one bare string with no language on it, while the dictionary's glosses are bilingual `{en, fr}`** |
| **N.32a** | Say plainly that Ilya transmits nothing | `OPEN` | slate, revision 3. **E.45 verified it: every outbound call in `src` is a GET for Ilya's own assets** |
| **N.33** | The Guide's screenshot recapture, on Playwright | `RULED`, waits for the GUI | Fable, E.44: unblocked by N.66 |
| **N.35** | `SPOKEN_NAME` and `spoken()` are English | **`PART DONE`** | Shipped `6829161`. The four error captions are inside **N.62** |
| **N.37** | The stale `e16-harness` README | `OPEN` | slate, revision 3 |
| **N.38** | The C8 field audit | `RULED`, unscoped | slate, revision 3 |
| **N.39** | Scope the Learn overhaul | `RULED`, unstarted | `claude/e38-handover_v1_2026-08-10.md` §9 |
| **N.42** | The desk selector. **It selects a document, not a destination** | `RULED`, build-ready | `claude/e41-n42-assigned-desk-selector_2026-08-11.md`, **whose §2 is WRONG**. Two genuinely open: the luminance-keyed inks, and chip cream versus light |
| **N.45** | Transcribe's mobile content view | **`PART DONE`** | **E.45 DIAGNOSIS, RE-VERIFIED E.46 at `Paper.svelte:113-117`: the ruling said bypass pagination; the build set `gap: 0` instead. Portrait renders a STACK OF PAGES with the seam hidden.** **And the comment at `Paper.svelte:109-112` still asserts the pages must stay in the DOM for print, which Dann overruled. It is a live trap for the next reader.** Track switch offered and never answered |
| **N.46** | Fit's mobile presentation, shape A | [CHECKED 2026-10-11 19:40 against git log: **The Fit surface was removed in `c2a01b3`; this row is moot unless the accent applies elsewhere.**] **`PART DONE`**, shipped `4ec2840`, `b624631` | Landscape DONE, observed by Dann. UNOBSERVED: the provenance legend |
| **N.48** | The inescapable vowel | **`WRITTEN`**, shipped `f18c6ce`. **NOT EXERCISED** | Still needs a failing `[u]` |
| **N.49** | `[u]` extraction; the voice type never reaches the extractor | **`OPEN`** | `claude/e43-n49-assigned-extraction_2026-08-12.md`. INTERMITTENT |
| **N.50** | NotePicker joins the dictionary | **`PART DONE`**, shipped `f18c6ce` | Scope B, ten of fourteen. Eight strings inside N.62 |
| **N.51** | The Fit surface wears Transcription's accent | [CHECKED 2026-10-11 19:40 against git log: **The Fit surface was removed in `c2a01b3`; this row is moot unless the accent applies elsewhere.**] **`OPEN`** | E.43, Dann's `record` ruling. `--sage` at 39 sites across 12 files |
| **N.60** | The brace rule: the staff the brace does not span is the voice | `RULED` by Dann, 12 August 2026 | `claude/e43-n59-the-reader-in-a-browser_2026-08-12.md` §2 |
| **N.61** | The watch as a capture device | **`OPEN`, a question rather than a feature** | Whether a web app can reach that microphone is NOT ESTABLISHED |
| **N.64** | **Transcribe and Fit share one media input, the E.27 "Source" station** | **`RULED`, unstarted** | **`claude/e44-fable-ruling-studio-architecture_2026-08-13.md`, header table. E.46 CORRECTION: this is the INTAKE, not the text beside the notes. Opus mis-cited it from this register's own one-line summary** |
| **N.65** | The drawer's anchors | **`RULED`, half built** | `claude/e36-session-record_2026-08-10.md` §1.4. Built in the E.29 shape, not the E.36 shape. **E.46: N.55b's syllable station is a new tenant of this scroll** |
| **N.66** | The Studio consolidation | **`RULED`, unstarted** | `claude/e44-fable-ruling-studio-architecture_2026-08-13.md`. **E.46: Studio shows ONE document at a time. It would not put the text beside the stave, and Fable overturned the continuous packet page explicitly** |

### Ten rows closed since the register was written. Not carried

- **N.32** closed/parked table, LOG block 9
- **N.47** closed/parked table, LOG block 9
- **N.55a** closed/parked table, LOG block 9
- **N.55b** closed/parked table, LOG block 9
- **N.56** closed/parked table, LOG block 9
- **N.58** DEFERRED TO FUTURE DEVELOPMENT by Dann 2026-08-21
- **N.59** PARKED AT TIER 2, answered no, 2026-08-18 (step 3, the brace rule, still open)
- **N.62** closed/parked table, LOG block 9
- **N.63** closed/parked table, LOG block 9
- **N.67** CLOSED WHOLE 2026-08-18

### The gaps, carried forward and CORRECTED

**The register said "ten cardinals" and listed twelve.** Verbatim, its list was
N.1 through N.6, N.8, N.9, N.11, N.13, N.18, and N.21. **N.10b came off that
list in E.46**, located at `fit-legend.ts:80-104`.

**RECONCILED 2026-09-19. THE FIVE STANDS AND THE REGISTER'S TWELVE WAS STALE.**

**Method, so it can be checked:** a word-boundary grep for each cardinal
(`\bN\.<n>\b`, which does not match N.10 or N.146) across `docs/`, and
separately across `apps`, `packages` and `tools`.

**SEVEN OF THE TWELVE ARE IN THE TREE, each with an identity the register never
recorded:**

| # | what it is | read at |
|---|---|---|
| **N.4** | the unmeasured page | `packages/score-parser/src/staff-renderer.test.ts:1065`; `staff-renderer.ts:895`, `:2282` |
| **N.5** | the singer's notation preferences, 2026-08-05 | `apps/web/src/lib/markup/MarkupPane.svelte` (`notationPrefs`, `showStressDiacritics`) |
| **N.6** | ledger-line notes' stems, **recorded and NOT implemented**; Gould pp. 14 and 15 READ 2026-10-19 from Dann's scan (`../sessions/gould-pp14-15-stem-length_r1_2026-10-19.md`), so the photos are no longer owed | `packages/score-parser/src/staff-renderer.ts:1803-1808` |
| **N.8** | the singer's open-syllable preference, 2026-08-06 | `apps/web/src/lib/score/vowel-resolver.ts` (`openSyllabify`); `MarkupPane.svelte` (`openSyllabification`) |
| **N.9** | the clitic rule: a word with no vowel can never own a slot | `apps/web/src/lib/score/pairings.ts:102`; `vowel-resolver.ts` (the vowelless-syllable merge) |
| **N.11** | a hyphen's ink stays inside the gap between two syllables | `packages/score-parser/src/staff-renderer.ts:1175`, `:3404`; `staff-renderer.test.ts:53` |
| **N.13** | voicing preserved before a voiced-obstruent-initial word at a soft boundary | `packages/phonology/tests/notation-edge-cases.test.ts:528`, `:551` |

**N.6 BEING LOCATED IS THE ONE THAT MATTERS**, because it is on the visible list
as a live item, which a genuinely unlocated number could not be. Its code
comment says what it is and says it is not built.

**FIVE REMAIN GENUINELY UNLOCATED: N.1, N.2, N.3, N.18, N.21.** Zero references
in `apps`, `packages` or `tools`, and in `docs/` they appear **only inside the
gap listings themselves**. Nothing anywhere says what they are.

**The rows below are the register's, kept verbatim as its record. They are
superseded by the table above wherever the two disagree.**

Their rows, verbatim:

| # | item | state | primary source |
|---|---|---|---|
| N.1 – N.6 | — | **SUPERSEDED 2026-09-19: N.4, N.5 and N.6 are located; N.1, N.2, N.3 are not** | not located. See §Gaps |
| N.8 – N.9 | — | **SUPERSEDED 2026-09-19: both located** | not located |
| **N.10a, N.10b** | sub-items of N.10 | **N.10b LOCATED, E.46:** the withheld-syllable legend entry, `fit-legend.ts:80-104`. N.10a still NOT ESTABLISHED | **E.46: N.10b's French was replaced by Dann.** See §RULED |
| N.11 | — | **SUPERSEDED 2026-09-19: located** | not located |
| N.13 | — | **SUPERSEDED 2026-09-19: located** | not located |
| **N.14a, N.14b** | sub-items of N.14 | **NOT ESTABLISHED** | named in the commit history per the E.38 slate |
| N.18, N.21 | — | **NOT ESTABLISHED, confirmed 2026-09-19** | not located, and named nowhere but here |
| **N.20** | Built on `analyzePerVerse`. **Do not delete that function** | **NOT ESTABLISHED** | named in the E.41 opener §7.4; scope not located |

**Filling them is archaeology and it is optional. N.20's scope is genuinely
unknown**, and it matters more than the others. **The C-series is a separate
numbering** and was not in the register.

### Unnumbered and outstanding, carried forward

**5 of the register's 13 unnumbered rows are already in this file and are not
repeated here** (D3's Job A, French `?` spacing, French colon spacing, per-format score arrival audit, stripBackingRect). The
remaining 8 are:

| item | source | note |
|---|---|---|
| Three `notation.*.desc` keys write bare vowel glyphs | `e40-handover` §8 | |
| The stress-acutes toggle governed Transcription only; N.119 now carries it to Markup | `NotationFields.svelte:14-21` | never numbered |
| A third touch-geometry exemption for the Notation header | E.41 | still unanswered |
| Three elements still measured in `100vh` | `+layout.svelte:12-17` | N.17 |
| The toggles are not freely combinable | E.38 audit | the Guide says *"freely combined"* |
| The rotation lock | E.44 | no string or code fixes it |
| **The teacher-with-a-studio copyright case** | E.45, raised by Dann, unanswered | |
| `ILYA_PROJECT_MAP_2026-08-10_r7.svg` has no cards for N.23 through N.67 | E.41 | **the map is an archive; the tracker is the instrument** |

---

## OWED BY THE DESK, ADDED AT THE CLOSE OF 2026-09-22

| what | where it is | state |
|---|---|---|
| **A Code brief for the eight ruled Insights rows** | rulings in `../sessions/insights-french-as-built_r3_2026-09-22.md` | ruled, not written, not built |
| **N.130 B2, thirty rows** | same document | not walked |
| **N.130 A, nineteen rows** | same document | not walked |
| **Re-verify St-Pierre §3.1.1 against the PDF** | see `ENVIRONMENT.md` §`A LONG READ DIES AT THE COMPACTION` | **PAID 2026-10-12 by the desk (Opus), PDF text layer read (`~/Downloads/St-Pierre - 2016 - …pdf`, §3.1.1, printed pp. 64 to 67).** The r2 proposal's census holds: forty-two guides, thirty-nine annotation types (Table 1, every row counted), the most and least common lists, and each quotation, word for word. |
| **Check whether her Chapter 4 entries carry a duration** | one song entry settles it | **ANSWERED 2026-10-12 by the desk from her own text:** yes. The conclusion of her Chapter 3 says *"approximate performance lengths were provided for the annotations of French Canadian songs in Chapter 4"*, and the Chapter 4 layout lists "the approximate performance length" among each entry's parts. The printed page is NOT ESTABLISHED (read from the text layer); one song entry was not opened. |
| **Her bibliography itself** | forty-two named guides, unopened | Dann asked for her sources; the desk reviewed her *survey* of them, one layer short |
| **Whether informative annotation belongs in Ilya** | composer, poet, year, context | the most common annotations in her entire census, and Ilya offers none |

## ADDED AT THE CLOSE OF 2026-09-23, about 01:20. Open from the St-Pierre thread

None of these is numbered; `CONTRACT.md` §3.1 holds until Dann rules one in.

1. **Phrase length: its own number, or inside N.123?** The Opus method recommends its own item beside N.123 (`../sessions/method-phrase-length_r1_2026-09-22.md`). Dann has not ruled.
2. **Leaps: numbered, and when?** The method is `../sessions/method-leaps_r1_2026-09-22.md`, addenda 3 to 8. Its rulings are not yet in `PRODUCT.md`; transcribe them if they still stand at the next close.
3. **The dynamics lexicon:** Dann wants it, on the model of `tempo-lexicon.ts`. Not numbered. Leaps and phrase length both need it.
4. **The probe session** Dann asked for: phrase marks, dynamics, comma detection from scans, the timed legato intake test. Not scheduled.
5. **The tempo pointer's French**, « Vous pouvez indiquer vos tempi vous-même dans la loupe. », proposed, not ratified. It shows only once the Loupe has a tempo control.
6. **Loose end, held, not a question:** `StoredVoice.voiceType` is still a routing key to Bozeman value-sets (`profileStore.ts:95`), against Dann's 2026-09-16 ruling that a declared voice type plays no part in choosing values. The leaps agent also found a stale comment at `analysis-types.ts:89` saying the passaggi come from voice-type norms; the adapter uses the singer's typed values. Raise only if it bites.

- **Back-fill `section_heading` in every `_extraction/claims_*.csv` row. Owed by the desk from 2026-09-25**, on Dann's ruling of 03:06 (`../sessions/draft-curation-rules_r1_2026-09-24.md`, citations section). Mechanical; a Sonnet pass reading the source pages already photographed or in `_primary-text/`. New extractions carry the column from the KVP2 run on. **PARTLY PAID 2026-10-12 about 02:35 by a Sonnet helper (259k tokens):** 6 of 19 files, 199 rows, 114 headings, 85 NOT ESTABLISHED (Miller 2004 and Chen 2017 exist only as phone photographs), in `Insights Research/_extraction/_backfill/` with `LOG.md`; originals untouched. Not reached: the 13 files from `claims_jvoice-B` on, about 1,350 rows. **Measured cost: about 1.3k tokens a row, so the rest is about 1.8M tokens;** the desk held it there rather than spend that overnight on a mechanical pass. Swapping the six back-filled files in for the originals is a desk step still to do.

- **PAID 2026-09-25, about 03:50: the desk read both pages. The shipped quotations are correct; the extraction agent misread both (rows KVP2-051 and KVP2-052 corrected). Only p. 141's punctuation differs: brief `../sessions/brief-code-kvp2-p141-punctuation_r1_2026-09-25.md`, not run. The row as it stood:** **KVP2 quotations in shipped code, UNVERIFIED BY THE DESK. Owed from 2026-09-25.** `apps/web/src/lib/analysis/advice-resolver.ts:233-238` quotes KVP2 p. 96 and p. 141. The Sonnet extraction of 2026-09-25 reports p. 96's sentence NOT FOUND and p. 141 reading "formant" where the code says "harmonic" (`~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/memo-sonnet-kvp2_r1_2026-09-25.md`). The desk must read both pages itself (photos `~/Downloads/IMG_4774` to `IMG_4854`) before briefing Code. The July KVP2 synthesis in project knowledge carries four more quotations the photographed pages do not bear out: a lead, never a source.

## The always-hard consonants depart from Grayson (found 2026-09-26)

Read in Grayson (PDF in `~/Downloads`, logical page = physical page minus 16)
at Dann's request, 2026-09-26 09:29. **The engine and Learn say ⟨ж⟩, ⟨ш⟩, and
⟨ц⟩ never palatalize** (`packages/phonology/src/engine.ts:238`, `:909`; Learn's
alphabet table, both languages). Grayson gives exceptions:

- **⟨ц⟩:** palatalized in цвет and its derivatives, and in some proper names
  (p. 168); in the suffixes -ция and -ционный when they answer to -tion or
  -ence, but not in лекция (pp. 283–284). Ilya today: цвет `ˈtsvʲɛt`,
  революция `rʲɪvɑˈlʲutsɨjɪ`, лекция `ˈlʲɛktsɨjɪ` (transcribeWord, 943,106
  entries loaded).
- **⟨ш⟩:** palatalized only in the obsolete пшют (p. 163). Ilya: `ˈpʃut`.
- **⟨ж⟩:** жюри has a palatalized variant Grayson calls acceptable, perhaps
  recommended, in song (p. 165); -жж- and -зж- may be read palatalized, "often
  perfectly acceptable, even desired" in late-romantic works (p. 174). Ilya:
  жюри `ʒuˈrʲi`, дрожжи `ˈdroʒʒɨ`. A stylistic choice, not a defect.

**RULED by Dann 2026-09-26 09:34:** *"The engine should follow Grayson especially since he has devoted text to these anomalies. Yes to the word list."* Brief: `../sessions/brief-code-grayson-soft-ts-sh_r1_2026-09-26.md`. Learn draft `../sessions/draft-learn-always-hard-exceptions_r1_2026-09-26.md` RATIFIED by Dann 2026-09-26 09:38 ("Oui ratified") and built on `audit` as `5b9bef8`. **Still owed by Dann:** the ж variants (out of the brief's scope), and ~~whether the engine follows Grayson on ц and ш~~ (a data fix, by
word list, since лекция shows spelling cannot decide it), whether it offers the
ж variants, and whether Learn's "never palatalises" is amended. The word
explanations already follow Grayson on the `audit` branch (`f60ddb2`).

## Latin in Russian songs, and [w] (ruled 2026-09-26 10:09)

Ilya drops every word with no Cyrillic letter (`VerseLine.svelte:20–21`), so the
Latin in «Семинарист» vanishes from the page. **Dann:** *"option 1 now, and
option 2 once I can show you Richter's page."* Option 1 is built (`VerseLine.svelte:19-23` keeps Latin words through `apps/web/src/lib/latin.ts`; since `f5d0dd41`, 2026-09-27) and was briefed in:
`../sessions/brief-code-latin-words-on-the-page_r1_2026-09-26.md`. **Option 2
waits on Dann:** a photo of the Seminarian's page in Laurence R. Richter,
*Musorgsky's Complete Song Texts* (Leyerle, 2002), which Dann believes shows the
Latin transcribed with [w]. Grayson names the volume in his literature survey
and never mentions the Seminarian or [w]. When it arrives: a small table of
those words with Richter's IPA, and [w] as the one documented exception to the
inventory in `ARCHITECTURE.md` and `invariants.test.ts`.

## The word explanations' citations, checked against Grayson (2026-09-27)

A Sonnet agent checked all 209 explanations against Grayson
(`../sessions/audit-2026-09-26/memo-citations-sonnet.md`, `citations.csv`); the
desk re-verified each correction's quotation on its page by machine (36 of 53
matched directly; the rest share a page with a matched row) and by hand for
p. 81, 140, 144, and 111. **152 entries now cite the right page** (shipped in the
commit after `4bebeac`). The agent called the genitive rule not found; the desk
found it on p. 324 ("although -ого and -его are spelled with a -г-, the -г- is
read as /v/").

**Owed by Dann, two content questions:**

- **Post-stress ⟨а⟩.** The explanation says a vowel right after the stressed
  syllable "always reduces". Grayson p. 111: "The letter -а- in the immediate
  post-stressed syllable, remains sung as /ɑ/." What the engine does there, and
  whether ⟨о⟩ is the same, is NOT ESTABLISHED.
- **Silent ⟨з⟩ and ⟨с⟩** (`processes/silent:з`, `silent:с`, cited pp. 242–246).
  Grayson's section on silent cluster letters names only т, д, л, and в. No
  source found.

## Dead code found by the audit (2026-09-26), for Dann's ruling. Nothing deleted

`CONTRACT.md` §6 says not to propose another project prune, so these are listed,
not proposed. Each is a lead from the audit's tools, checked where marked.

- `packages/phonology/src/engine.ts:35`: `reconstitution: boolean` in
  `NotationPreferences`, commented "Phase 3 — not wired yet"; the live feature is
  `apps/web/src/lib/reconstitution.ts` (checked by the desk 2026-09-27).
- **[CLOSED BY THE AUDIT OF 2026-09-30 22:40: removed, shipped `477ba5b` (file absent, read 22:38)]** `apps/web/src/lib/score/TextualWitnesses.svelte`: unreachable (knip, and the
  audit catalogue of 2026-09-24, two methods).
- `apps/web/src/lib/score/reconciliation/taxonomy.ts` and `witnesses.ts`:
  reachable only from each other and the unreachable component above.
  `reconciliation/types.ts` is live. **`CONTRACT.md` §6: do not rebuild anything
  in `reconciliation/`.**
- The i18n key `tab.fit` is gone: `apps/web/src/lib/i18n.ts` holds no `tab.fit` (snapshot grep, 2026-10-14); the removing commit is not identified.

N.174's inventory will surface more; its spec lists unused keys for Dann rather
than deleting them.

## Found in the pre-N.174 run (2026-09-27). None blocking N.174

- **Engine, ⟨ц⟩ run (Code, `ab84765`):** цирк prints `ˈtsɨrʲk`, Grayson p. 167 prints hard р; расцветать prints `rʌ`, Grayson `rɑ`; pre-reform ⟨і⟩ spellings (революціи) are not softened; the engine prints doubled н as `nn` where Grayson p. 284 prints /nː/. All existing rules, untouched by that commit.
- **⟨ц⟩ word list, group 3b:** words Code left as they were because the English twin is rare or unsure. Listed in the header of `packages/phonology/src/lexical-palatalization.ts`. Dann may review; nothing waits on it.
- **Save on open (Code, `754b0e0`):** two more places may save on open, the seated-text field and the pairings for a song with a score but no placed syllables. Read from code, not measured. Fix 1 has no test because `keepSurvivingGlosses` lives in `+page.svelte`; Code proposes moving it to a pure function in `apps/web/src/lib/`, a natural N.174 slice.
- **KVP2 p. 141:** the punctuation follows the desk's reading of `IMG_4850.HEIC`; Code did not read the page image.

## Found in N.174 (2026-09-27). None blocking

- **The build gate does not remove Markup and Insights.** A production build with the gate closed still carries their code, and so did the build before N.174 D.1 (desk build, 2026-09-27). The live site ships with the gate open (`apps/web/.env`), so nothing a singer sees is affected. Whether the gate is still wanted at all is Dann's.
- **The N.168 frequency run's committed output is stale.** Regenerating `tools/n168-frequency-run/out/comments-oracle.md` adds nine comment rows and a longer Kabalevsky T01 list, and did so before N.174 too (Code, D.2.2, with a control run on the base commit). Line 3 still names `$lib/shane/comments.ts`. One command regenerates it.
- **A reopened song showed one extra final syllable.** In D.2.5 one stored song, reopened, drew a final «я» that a fresh upload of the same fixture does not; the base code does the same, so the move did not cause it. Not investigated (`../sessions/memo-code-n174-d25_r1_2026-09-27.md`).
- **`OPEN.md` line 458 (at D.2.3) says `score-metrics.ts` records the diction fold as waiting on a ruling;** the file's header says the fold is applied upstream. Only the path was changed.
- **`PRODUCT.md`'s file table listed `SyllableStation.svelte`, which does not exist;** Code dropped it in D.2.6. Where it went is not established.
- **A Guide link opened from Text does not open the Guide.** Old `#guide-fit-*` links now land on the renamed sections, but only when the Guide is the stored destination; this was true before N.174 too (Code, D.3).
- **Two ambiguous "Fit" mentions left as they are** (step E): "her Fit note", `apps/web/src/lib/score/vowel-resolver.ts:469`, and "paraphrase-then-*Fit:*", `AGENTS.md:58`. Each may be the title of a record rather than the old name.
- **The stray fixture** `sunless-01-engraved.musicxml.bak-before-ja-2026-09-20` now sits in `apps/web/src/lib/score/ingestion/fixtures/`. Deleting it stays Dann's, under "Dead code found by the audit".
- **Process, owned:** Code used `git stash` and `git checkout` in D.2.2 (CONTRACT §5; nothing was lost). Every later brief banned them by name and Code saved the rule to its own memory. In D.2.6 Code also changed a path inside one dated line of `INBOX.md`, which is append-only; the meaning did not change.

## Carried from N.171 at its close, 2026-09-28

- **After 2026-10-30: the `#` at the caret.** Dann's idea of 2026-09-24 21:57; the no-placeholder form is the desk's proposal. Show the `#` at the caret between the two notes, read from the recorded break, and let the singer add or remove it there. No placeholder entry, because that would change `VocalLineEvent` (`CONTRACT.md` §6). Its look is Dann's to rule when it starts.

## Scan reader, 2026-10-02

**The desk owes:**
- **Head counts for each bar on the Lamm and Bessel scan pages,** from crops one bar wide. Code could not count to the head at the size it viewed them, so row 20's gate on those pages rests on looking.
- **The Tchaikovsky truth is a draft by eye** (`../sessions/truth-draft-tchaikovsky-op38-3-voice_r1_2026-10-02.md`). It becomes truth when a second count agrees with it; Dann has not checked it.
- [CHECKED 2026-10-11 19:40 against git log: **Scorer and baseline shipped `389d4db`.**] **Plan r4, phase 0 was skipped and is the desk's to drive** (Dann, 2026-10-02 08:50: *"You are the Project Manager... It is up to you to manage and initiate these things since they are part of the plan."*). State at 08:56: truth for the six *Sunless* songs and the ten Kabalevsky sonnets is extracted from Dann's `.musx` (`../sessions/memo-desk-truth-from-finale_r1_2026-10-02.md`; files in the git-ignored `tools/e16-harness/output/truth/`). The six-song set is proposed and waits for his ruling (chat, 08:55). Still to start: the exact scorer (a cloud brief), the outside-engine yardstick (the harness holds homr and oemer adapters in `tools/e16-harness/src/adapters/`), a baseline for each song, phase 1's drawings, the one-staff-size and Gould-numbers measurements, the stored reading's definition, and track B1's brief. **The harness's truth path fails under plain Node** (`mnx-parser.ts` imports `./pickup` with no extension); it ran through `npx tsx`.
- [CHECKED 2026-10-11 19:40 against git log: **Scorer and baseline shipped `389d4db`.**] **Plan r4, phase 0:** truth files, and the scorer made exact (`ONSET_TOLERANCE = 0.2` in `tools/e16-harness/src/` is too lenient on note length; Dann allowed the change at 23:06 on 2026-10-01).
- **DONE 2026-10-02 09:42, kept for its history:** r2 is written with pitch, length, rest, and syllable for all 99 bars, and homr agrees with it in 90 bars (`../sessions/truth-draft-tchaikovsky-op38-3-voice_r2_2026-10-02.md`). Dann has not proofed it. ~~The Tchaikovsky truth with pitches and lengths, begun 09:24 and not finished at the close of 09:29.~~ Eleven sheets are cut (`apps/web/test-results/_desk-heads/tchsys-1-1.png` to `tchsys-3-4.png`, git-ignored) and none is read. The song is pages 11 to 13 of the Jurgenson set: 3/8, two sharps, treble clef, eleven systems (3, 4, 4). The draft goes to `../sessions/truth-draft-tchaikovsky-op38-3-voice_r2_2026-10-02.md`. It stays a draft by the desk's eye until Dann proofs it or a second independent draft agrees.
- [CHECKED 2026-10-11 19:40 against git log: **Scorer and baseline shipped `389d4db`.**] **Still to start of phase 0, at the close of 09:29:** truth for Tchaikovsky Op. 38 No. 2 (test only; pages in `~/Downloads/IMSLP1052590-PMLP44986-Op38_F.pdf`; two independent drafts, Dann proofs the differences); each *Sunless* engraving checked against its scan (row 22's mismatch lists begin this); a measuring brief for one staff size, Gould's numbers, and the four fonts; the stored reading's definition; track B1's brief for the cloud lane (tempo text, dynamics, hairpins on score files); two more publishers from IMSLP for hardening; the fourteen line ends of each Kabalevsky sonnet for track B2.
- **Plan r4, phase 1:** the singer's experience, drawn.
- **A test set:** ruled by Dann 2026-10-02 09:00, eight songs (`OPEN.md`, "N.178 AND THE SCAN READER", item 16). Closed.
- **The metre brief,** ~~the standing next after row 22's table is read.~~ **Reordered 2026-10-02:** the trial (`QUEUE.md` row 24), then hollow heads, then rests, then the metre (`OPEN.md`, "N.178 AND THE SCAN READER", item 20).
- **Done 2026-10-02 from the "still to start" list of phase 0:** the exact scorer and the baseline (`QUEUE.md` row 22), the outside-engine yardstick (the cloud report and the desk's memo), Gould's numbers measured (`../sessions/draft-gould-expectations-for-the-scan-reader_r1_2026-10-02.md`). **Still to start:** truth for Tchaikovsky Op. 38 No. 2; each *Sunless* engraving checked against its scan beyond the 22 bars Code compared; one staff size and the four fonts measured; the stored reading's definition; track B1's brief; two more publishers; the Kabalevsky line ends.

- **The hook bound rests on one font.** `HOOK_CORE_AREA_MAX = 0.534` sits between Verovio's half notes and five hooks (row 20's report). No scan in the tree holds a printed hollow head that the finder detects. The test set needs a scan with printed half notes, on a line and in a space: Dann, 2026-10-02 02:37, a hollow head on a line shows two closed shapes (`OPEN.md`, "N.178 AND THE SCAN READER", item 14).
- **An ossia on a scan is not reached.** The finder does not fire on a second head drawn on a stem, so `merge_ossia` never sees one (row 20's report, section 6 item 3). Cause not established.
- **The reader in the cloud:** the app's own rasters of the three Tchaikovsky pages are not in the tree, and the cloud environment refuses `cdn.jsdelivr.net`. Both are needed before a reader brief can run there.
- **Row 21 is built** (r2; `QUEUE.md`). Left over from its report, for the next reader brief: the comment at the company step says the render fixtures hold no braced system, and eight of them do when read without a `vocal` list, which is how the app reads (`apps/web/src/lib/reader/page-reader.worker.ts:197-203`); the docstring says the plateau is tested at up to 13 points and the code takes at most 9; the clef-and-key mask stops short on `kalmus s06 p21` and reads key 0 on `tch-3` system 2; two printed heads stay unread (`tch-1` x 3167, `bessel-s01p2` x 2492); the read is about 4 s slower for three pages, and no limit on the wait is set yet.

[CHECKED 2026-10-11 19:40 against git log: **Walked 2026-10-05.**] **Waiting on Dann, never to be pushed:** one walk of the Tchaikovsky PDF on the alias, which is DONE for `QUEUE.md` rows 18 to 20. The desk suggested it once, for when there is more to see.

## The cloud lane, 2026-10-02

From `../sessions/report-code-cloud-lane_r1_2026-10-02.md`, read in full by the desk 2026-10-02 06:18.

**The desk owes:**
- **Owed by Dann, from the cloud session of 2026-10-09:** whether a doubtful bar gets a small marker beside the tessitura band, or the page-two note is enough. A marker needs new copy in both languages.
- [CHECKED 2026-10-11 19:40 against git log: **Walked by Dann 2026-10-09 13:10.**] **Owed by the desk:** a song where the "lean toward [ʊ]" comment fires, for row 8c's walk (Miller 1986 p. 158).
- **2026-10-09 01:17 to 01:50, the rest walked.** Dann walked Clear by scope ("this measure") and its Undo, print, Insights in English, and the French italics in his voice characteristics (`QUEUE.md` rows 14, 10, 7, 15). **The phone layout was walked by the desk**, at his request, in a 390 by 844 px frame of the alias inside his Chrome, in French: the tabs, the « Tiroir » bar, Aperçus scaled to the width, the stem legend at the foot of Annotation page 1, the Loupe on bar 4 with « Retirer le placement » and « Placer à partir d'ici » on one row. **Not established by that instrument:** anything keyed to touch (`pointer: coarse`), so the 44 px floor and the camera glyph. **A lead from it:** in Syllables mode the poem strip opened on line 1 while the taken note's syllable («неп») is on line 2. **Still owed:** row 8c's page (the "lean toward [ʊ]" comment, Miller 1986 p. 158), which needs a song where that comment fires.
- [CHECKED 2026-10-11 19:40 against git log: **Rows 7, 10, 14 (in part) and 15 walked 2026-10-09; rows 8c (page) and 16 are not.**] **A desk walk of the six rows was made 2026-10-02 08:15 to 08:20** (`../sessions/walk-desk-622f35f_r1_2026-10-02.md`, three pictures beside it): the stem legend, the French italics with no literal asterisk, and the placement row all draw. **Still owed, none of it seen:** the Clear scopes and their undo, print, the phone layout, the calibration heading, row 8c's page, and Insights in English.
- **French tempo indications from the score print roman** (« au tempo qu'indique habituellement Andante tranquillo », Aperçus, Sunless 1). The ruling's Roberge sentence puts an indication of tempo in italics (`PRODUCT.md`, "ITALICS ON FOREIGN WORDS IN THE FRENCH"). Found on the walk; a brief for the cloud lane.
- **The stem legend costs page 1 a system on Sunless 1:** five systems with it, six in the build before. Seen on the walk; the cause is not read. For Dann's eye.
- **Row 7, item 3:** what Insights prints on Sunless 1 and «Скучай» for the six test voices, before and after. It needs Dann's Finale files, so it is Code's on the Mac.
- **Citations into `i18n.ts` were off by 77 lines** after `8694424`, and are off by more now (`upload.status.readingPage` cited at 888 stands at 1014, 126 lines; `insights.finding.passaggio` cited at 1501 stands at 1656, 155 lines) (row 16 put the key-prefix index at the top of the file). Repair by naming the key, not by a new number.
- **`insights.fit.*` has no comment saying why its name stayed.** The other two legacy keys have one.
- **`station.startOver` and `loupe.undo.startOver` are unused** since row 14.
- **Ratchet ceilings the cloud raised, accepted as a DESK DEFAULT:** `CalibrationWizard.svelte` 2123 to 2124, `InsightsPane.svelte` 1350 to 1351, `Loupe.svelte` 3041 to 3044; `+page.svelte` lowered 6028 to 5992.
- **Row 14 clears a melisma or an `empty` mark along with a syllable.** A DESK DEFAULT for Dann's walk; one condition in `clearPlacements` reverses it.

**Waiting on Dann, French:** `tempo` (left roman; Roberge's list has it as Italian, Usito as a French headword); `primo` and `secondo` as the names of the passaggi (built italic, the cloud's judgement).

## Waiting on Dann, carried from `STATE.md` on 2026-10-02

Each stood in a close block of 2026-10-01 under "Waiting on Dann, never to be pushed". They are carried here so that the move to `LOG.md` does not bury them. **None is to be pushed.**

- The camera glyph on his iPhone: whether the camera hands Ilya a HEIC or a JPEG is NOT ESTABLISHED until he tries it.
- The sing-first calibration walk. He asked for space from calibration on 2026-09-30 at 19:37 and 21:24.
- A walk of N.168 and N.172 (shipped `de802cd`, never walked by him).
- His ruling on the walkthrough French, sections 1 to 4 (`../sessions/draft-guide-walkthrough_r1_2026-10-01.md`, last section). Paused at his word, 2026-10-01 15:00.
- A walk of `14e4cb5` (rows 2d to 2l), desk-walked only (`../sessions/walk-desk-14e4cb5_r1_2026-10-01.md`).
- [CHECKED 2026-10-11 19:40 against git log: **Walked 2026-10-05.**] One walk of the Tchaikovsky PDF on the alias, which is DONE for `QUEUE.md` rows 18 to 21.
- [CHECKED 2026-10-11 19:40 against git log: **Rows 7, 10, 14 (in part) and 15 walked 2026-10-09; rows 8c (page) and 16 are not.**] A walk of the six cloud-lane rows (`622f35f`), desk-walked only (`../sessions/walk-desk-622f35f_r1_2026-10-02.md`).

### Scan reader, from row 23's report, 2026-10-02 13:41 (the desk owes)

- **Hollow heads and the braced-system gate, the brief after row 23.** Row 20 sets a hook aside only on a braced system. On *Sunless* 5 and 6, eleven hollow detections that sit on a flag's hook stay in as heads and abstain, and of 35 printed half notes most get no detection (`../sessions/report-code-length-is-read-from-shape_r1_2026-10-02.md`, step 3.4). The measures separate hooks from hollow heads: a closed core of 0.23 to 0.38 staff spaces squared against an open core of 1.15 to 4.54. Why no braced pair is found on those systems is NOT ESTABLISHED.
- **Ten notes on *Sunless* 5 and 6 where the file's length and the scan's shape differ** (ids in the same report, step 3.2's table). Code could not tell a mispairing from an edition difference. The desk looks at each crop (`measure-length_r1_2026-10-02/crops.files/dexc-1.png` to `dexc-6.png`); where the scan and the file differ, the scan decides.
- **Sixteen printed dots are not a component of their own** (merged with a line's remnant or the head). Reported, not fixed, in row 23.
- **Pitch:** on the Tchaikovsky song seven of the reader's ten pitch errors are an accidental not read or not carried through its bar. A pitch brief is not written.
- **A design to measure next: compare with the staff lines in (analysis by synthesis). Named by Dann, 2026-10-02 15:05:** *"I think I'm asking for an application of the analysis through synthesis paradigm?"*, after his 15:04 question about laying the stave over the page as a mask. The reader already subtracts the stave through a mask (`tools/e16-harness/reader/beams.py:170`, the three conditions in its docstring), and the damage is at the crossings: line fragments left behind are read as dots, and a thin stroke inside a line's band goes out with the line (`../sessions/report-code-length-is-read-from-shape_r1_2026-10-02.md`, steps 3.2 and 3.3; `../sessions/drawing-stave-mask-demo_r1_2026-10-02.png`, the desk's own simplified subtraction). The design, the desk's shape of his idea and NOT built or measured: the lines are known and the head gives the place, so draw each candidate (a quarter, an eighth, a dotted note, each accidental, each rest) on the stave at that place and ask which the scan patch is most like, with the lines left in; the margin between the best and the next gives read or unsure. The candidate shapes come from the page's own clear examples and the four fonts (plan r4, principle 6). To be measured after row 23's build, first on what that build leaves unsure, and on dots and rests. Not a ruling: Dann asked a question and the desk answered.
  - **Dann's additions, 2026-10-02 15:16, each a direction for that design and none yet a ruling.** (1) *"we know what a pristine stave looks like: five identical parallel horizontal lines... Leftovers become a nonissue when we understand and know to look for those five parallel equal width lines."* (2) *"isn't this motivation to install a layer paradigm into the reader? If it can process an image once virtually, it can do it twice or any number of times subtractively and then additively."* (3) *"We should lean into Gould' swork as the reference it is."* (transcribed as written). (4) Ilya could travel with libraries of known engravers' shapes, as it travels with its fonts. The desk's answers the same hour: the pristine stave is the traced lines with their measured thickness, and it serves as knowledge of place more than as an eraser (Code's place-against-the-lines test already removes about 284 of 292 false dots); layers are the tree's own direction (`tools/e16-harness/reader/reader.py:1075-1086`; plan r4, principle 2) and each layer needs one stated purpose; Gould bounds and the page decides (his ruling of 2026-08-18, `../sessions/memo-gould-dimensional-priors_r1_2026-08-24.md:5`; the tail is 2.5 to 3.25 stave-spaces at r87, the stem 3.5 at r86, the dot about 0.5 from the head and centred in a space at r111); and shapes harvested from the page come first, with a house library as a seed. Cost of the comparison: NOT ESTABLISHED, to be measured.
  - **Dann, 2026-10-02 15:18, the vector model:** *"while you process these scans as raster images, I am keen on processing them as vector images. Instead of a notehead being an ovoid collection of pixels, my take would be to have the notehead *be* a mathematical ovid whos centroid would sit at a fixed coordinate on the stave that would tell us what pitch it is and whether its notehead is open or solid."* (transcribed as written). The desk's answer: the scan stays the input and the fitted shape becomes what Ilya holds, so the candidate in the synthesis design is a shape with a few numbers (centre, two axes, tilt, filled or hollow), fitted to the ink, and never a patch of pixels. Tried by the desk on three heads of page 1, bar 17 (`../sessions/drawing-fitted-ovals-demo_r1_2026-10-02.png` and its `.py`; a sketch, not the reader): the fitted centres lie 0.06, 0.02, and 0.07 of a step from G4, F♯4, and E4, with axes of about 1.04 by 1.37 staff spaces. The fit's tilt came out 58, 27, and 55 degrees, so the tilt is not yet stable. Not a ruling.
  - **Dann, 2026-10-02 15:26, four more directions, none yet a ruling:** the stave as vector line segments and the reader as objects and not scripts (*"I think it's more workablre to step away from a scripted paradigm to an Object-oriented one"*, transcribed as written); tests of a layer's veracity; fusing exposures as digital photography does; and starting from Finale files in Maestro beside IMSLP scans. **Established by the desk the same minute:** both test scans are 1 bit per pixel (`pdfimages -list`: the Tchaikovsky PDF is CCITT at 400 ppi, 3598 by 4910; the *Sunless* PDF is JBIG2 at 600 ppi, 5548 by 7380), so they hold no grey levels to bracket; **the *Sunless* scan is 600 ppi and the app reads it at 400** (`report-code-the-baseline-on-eight-songs_r1_2026-10-02.md`, Provenance), and the reader thresholds at 128 (`tools/e16-harness/reader/beams.py:184`). Whether reading at the scan's own resolution, or keeping the grey that resizing makes, helps thin strokes is NOT ESTABLISHED and is cheap to measure.
  - **The desk's proposal from this exchange, a DESK DEFAULT, to follow row 23's build and before any change to plan r4:** one measured trial of fitted shapes (head, stem, flag, dot as forms with a few numbers, the stave as traced lines, the lines left in), scored by the same table, on the five build songs and on Finale renders whose geometry is known. Its test of veracity is the round trip: draw the model back over the scan and count the ink the model does not explain and the model's ink the scan does not hold. It also carries the phase 0 item still owed, Gould's numbers measured on these pages. If the trial beats the pixel measures, the desk brings Dann a revised plan in which the page model (plan r4, phase 3) is built as geometric objects.
  - **Dann, 2026-10-02 15:29, the dot and the sum:** *"I really think Gould will help us correctly locate augmentation dots as well. She tells us where they should be placed for elegant engraving. Then Ilya can apply a sanity check of the virtual notes to see if they add up to the meter signature's prescriptive rhythmic sum."* The desk's answer: for the trial, the dot is looked for in the one place Gould's rule 111 predicts (about half a space past the head, centred in a space, the space above for a head on a line; `../sessions/memo-gould-dimensional-priors_r1_2026-08-24.md:97`), which Code's 53 confirmed dots are consistent with (0.225 staff spaces or more from a line; -0.58 to +0.20 from the head's row). The sum is plan r4's own check and Dann's ruling of 2026-10-02 01:06; it can decide only where one reading satisfies it and nothing else in the bar is unsure, and it needs the rests and the metre first.
  - **Dann, 2026-10-02 15:55, two more directions for the trial.** (1) Spacing: *"we should develop a system based on elements in such a way that spacing does not determine duration, but can usually confirm it"*, because editors trade note spacing against page turns and orphaned systems. So spacing is a confirming witness and never a deciding one. (2) The page's own house style: *"Ilya might be able to notice how the scan organizes elements, and using Gould's metric categories and expectations as a template (at kleast by proportions, awyaway), Ilya may be able to distil the house stylue of a page to help us improve accurary. Once the scan informs the key variables Ilya watched for, Ilya should be able to reconstruct a page and use our comparison between its virtual synthetic rendering against the pixellated scan to choose."* (both transcribed as written). The desk's shape of it, NOT built or measured: two passes. First, with Gould's wide bounds, take only the notes that lie clear of every bound and measure this page's own values from them (stem length, the flag's reach and travel, the head's size, the dot's offset, the line's thickness). Second, re-read the unclear notes against those values, and check the whole by the round trip. Where a page holds too few clear cases, pool across the song. **Why it answers today's miss:** row 23's bounds are single numbers for every page, and the pages differ: the flagged notes' reach starts at 0.14 on the Tchaikovsky page 2 and at 0.87 on *Sunless* 5 page 16 (Code's build report, step 3.1), so one margin from 0.07 to 0.55 leaves 11 faint Tchaikovsky flags unsure and did not hold on *Sunless* 2. The reader already does this for one number, the flag's area threshold on an ink-heavy page (`tools/e16-harness/reader/run_page2.py:270-288`).
  - **Dann, 2026-10-02 15:59, photocopying:** *"photocopying, jsut because it demands high fidelity, might offer soimething helpdul while we build?"* (transcribed as written). The desk's answer, from general knowledge and NOT checked against a source this session, so each is a lead: a digital copier's useful habits are (1) background suppression by a threshold chosen locally across the page, which matters for the grey and colour scans Dann named at 15:40 and not for these two 1-bit scans; (2) splitting a page into layers before storing it (text mask, background, foreground), which is his layer paradigm; (3) grouping repeated shapes and storing one copy of each, as JBIG2 does, which is plan r4's "grouped by likeness, each group named once" and his house style of a page. A caution from the same field, also a lead: lossy grouping of shapes has swapped look-alike characters in scanned documents, so a scan stored that way may already hold substitutions. **Established this session:** the *Sunless* PDF stores each of pages 1 to 3 as one JBIG2 generic region with no symbol dictionary (the segment headers of the three embedded streams, parsed by the desk), so the file holds no ready dictionary of shapes and no substitution of that kind. A copier's aim is to reproduce ink, never to say what it is, so it has nothing to offer on reading.
  - **Dann, 2026-10-02 17:03 and 17:04, voice zones:** *"it is not necessary for ILya to parse and recreate all of the staves on the page. We are only interested in the vocal stave... it might save work and time to crop the work into narrower zones once Ilya has determined the physical location of the voice staves on the page? Critique?"* and *"we use the barlines on the piano staves as a landmark to verify the presence of barlines on the vocal stave. Something to remember if we explore this possiblity"* (both transcribed as written). A direction, not a ruling. **Established by the desk the same minute:** the heads are already kept only in a band around each voice staff, 3.5 staff spaces above and below or halfway to the neighbouring staff (`tools/e16-harness/reader/reader.py:1111-1117`, `:1129`), and the shape rule reads a window around one stem (`tools/e16-harness/reader/shape.py:169-171`); two steps still run over the whole page first, the head filter (`reader.py:1127`) and the labelling of components (`tools/e16-harness/reader/run_page2.py:248`). Code's row 24 report, step 3.1.2: a 600 ppi read takes 2.3 to 2.4 times as long as a 400 ppi read and peaks at 3.55 GB against 2.66 GB. **The desk's shape of it, a DESK DEFAULT, NOT built or measured:** the whole page is read once for structure (staves, systems, the brace, which staff is the voice, the barlines through the piano, the metre sign on every staff); the fine reading then runs in voice zones cut from the page, each wide enough for the words under the staff and the tempo words and dynamics over it; the piano staves stay as witnesses and are never read as notes. One addition by the desk, NOT MEASURED: the piano staves of the same page are a larger sample of that page's own heads, stems, flags, and dots for pass 1 than the voice staff alone. To measure in the brief after row 24: read time and memory with zones, at 400 and 600 ppi, and whether the piano's shapes match the voice staff's.
  - **Dann, 2026-10-02 17:06, on the same:** *"we need the paino staves for their physical landmarks coordinates on the page, barlines, etc. Yes. But we can tolerate an elevated level of uncertainty about the notes on the piano stff for sure... I'm not looking to create a poor scanning utility, i'm trying to reduce cognitive load an dperformance pressuyre."* (transcribed as written). So the piano staves are read for their landmarks (lines, barlines, the brace, the metre sign) and never to the voice staff's standard; his aim in raising it is a lighter load on the reader and on the work, and the reader's quality on the voice staff is not traded for it.

### Phase 1 of plan r4, started 2026-10-02 17:22 (the desk owes)

- **Drawing 1 is with Dann for a ruling:** `../sessions/drawing-phase1-unsure-note_r1_2026-10-02.png`, a note Ilya is unsure of. Three treatments of the mark on Markup (A, the circled question mark Ilya already draws where it withholds a transcription; B, a dashed squircle; C, nothing on the page and one line in the drawer; the desk recommends A), and the loupe with the singer's page beside Ilya's reading, in English and French. The French in it is PROPOSED and not ratified: « Votre page », « La lecture d'Ilya », and « Ilya n'a pas pu lire si cette note est une croche ou une noire. Choisissez celle que porte votre page. » Still to draw: the wait (step 2), the melody's arrival with tempo and dynamics (step 3), an unsure word (step 4), the one plain question (step 5), and several songs in one file (step 1).
- **How the drawing was made, for the next thread:** the app runs in the desk's own workspace from a clone (`pnpm install --frozen-lockfile`, then `pnpm dev` in `apps/web`), driven by Playwright with the Chromium at `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`. The Tchaikovsky voice line as a score file is `../sessions/measure-phase1_r1_2026-10-02/tchaikovsky-op38-3-voice.musicxml`, built by the desk from the truth draft r2.
- **OBSERVED on the way, and NOT ESTABLISHED on Dann's machine: the loupe draws 2,135 px tall and empty on that score file.** In the desk's headless Chromium, on the dev server at `b709012`, a click on a note of bar 9 or bar 12 in Markup raises a loupe whose strip holds the ring and no notation (`.loupe-window` 353 by 2135 CSS px). **The control passes in the same setup:** `apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml` raises a loupe of 731 by 337 with its notation. The file differs from the control in its metre (3/8), its seven opening bars of rest, its clef, and its pre-reform words; which of these matters is not established, and the desk names no cause. A brief for Code, measuring first, is owed. It bears on phase 1's step 4, whose fix happens in the loupe.
- **Seen in the same run, a lead only:** on the Text tab of that song the colophon overlaps the last line of words at a 1600 by 1100 window (`shots/03-markup.png` of the desk's run, not kept in the tree). Not checked at any other size.

### After row 24, 2026-10-02 19:36 (the desk owes)

- **The trial's lesson for the design direction, the desk's reading and not a ruling.** Three parts of it held and two did not (`QUEUE.md` row 24). The fitted forms place a head to 0.036 staff spaces on pages whose geometry is known. A page's clear cases, picked with Gould's bounds set wide, are right: no clear flag or beam is contradicted by the truth. Reading the unclear notes by drawing one note at a time did not work as the desk designed it, because the area around a note holds ink that belongs to other marks, and a drawing of one note cannot explain it. This is Dann's own point of 15:40 (*"a discrete object overlapping another discreet object is superior to an array of pixels of uncertain provenance"*) met from the other side: the comparison needs every mark near the note drawn as an object, which is the page model of plan r4, phase 3, and not a per-note patch. The desk's decision rule was also too strict by construction: one clear case with a large difference sets the bound for the page, and the rule judged each drawing alone where the first design (this file, "A design to measure next") judged the best against the next.
- **A cheap follow-up, to run when the shared pool renews (Sunday 2026-10-04 05:00), on the build songs only:** re-decide pass 2 from the fits Code already extracted (`../sessions/measure-fitted_r1_2026-10-02/fits/`, `trial/`), by the margin between the best drawing and the next, with the margin's bound taken from the page's clear cases, and with ink that lies outside every candidate's own footprint left out of the comparison. No new read of the test-only songs: they have been spent once on this trial.
- **A small gain in hand, NOT built:** take the trial's reading for the notes it calls clear and row 23's for the rest. From Code's table (step 3.4) that is 3 more lengths read as printed on *Sunless* 1, 1 on *Sunless* 4, and 19 on *Sunless* 6 with 15 fewer misread; nothing moves on *Sunless* 5 or the Tchaikovsky. What it does on the test-only songs is NOT ESTABLISHED.
- **The order of the reader's next briefs, a DESK DEFAULT that departs from `STATE.md`'s "hollow heads, rests, the metre".** After row 23, among matched notes, the pitch is misread on 24, 23, 65, 39, and 10 notes of the five build songs, and the length is misread or abstained on 15, 15, 45, 48, and 38 (row 23's report, section 6). Row 24's step 3.6 says the pitch misreads are not the head's place: they are accidentals and the key. So pitch comes next: the accidental looked for in the one place Gould gives (left of the head, at the head's height; r241 and r239 in the desk's draft), with the key signature at the head of each system as the page's own labelled sample of its sharps or flats. The brief is not written, and the desk has not read the reader's accidental code.
- **Row 8, for Dann, each a question of taste when its turn comes** (`QUEUE.md` row 8): where the head caret stands when the metre is one stave space from the first note (item 2 changed nothing visible without it); whether notes open wider in Corrections (item 1 found both modes share one spacing); the head-gap anchor (item 5, a code default).
- **Two things Code's row 8 report found and did not fix:** the loupe on the last system of *Sunless* 1 stands 1.43 times larger than the others (m. 17 at 16.6 px against 11.4), and six of fifteen measures still scroll on a desk because the 44 px tap floor, in pixels, sets their width. Beside the desk's own finding the same evening (the loupe 2,135 px tall and empty on the Tchaikovsky score file), the loupe's sizing wants one measuring brief.
- **A correction to the entry on the order of the reader's briefs, 2026-10-04.** The desk wrote that row 24's step 3.6 "says the pitch misreads are not the head's place: they are accidentals and the key". That was Code's inference, and the desk repeated it as a finding. What step 3.6 measured is that the fitted centre and the reader agree on the step; both use the same traced lines, so a shared mistake would not show. What is established: on the Tchaikovsky song seven of ten pitch misreads have a sign beside the head (row 23's report, looked at); on *Sunless* 1, by the desk's tabulation from the fixture, 21 of 24 stand one semitone above the print under a flat or natural or its carry. *Sunless* 4, 5, and 6 are not tabulated; row 26's step 3.1 does it.


## New from 2026-10-11 (Opus desk thread 15:03 to 19:45)

- **A Quebec source for octave numbering in French.** Carried from the 04:40 handover (lead: Karine St-Pierre, Dann's call). The pitch-name ruling of 04:58 (letters, American index, after Roberge) stands meanwhile.
- **Which underlay line a truth file scores when the voice splits between languages.** Held-out set 3, Balakirev and Borodin: about eight bars each; the helpers recorded the Russian and marked the bars UNSURE. No standing rule.
- **P (Zhitomirsky) stays below 95** because homr writes printed duplets as triplet eighths, quintuplets, or plain eighths, so its bars do not add up and row 57 rightly states no metre (`../sessions/report-code-m-and-p-after-the-metre_r1_2026-10-11.md`, step 4).

- **Found 2026-10-12 14:30 in Code's row 85 picture (Dann's screenshot): the Insights pitch figure clips its comfortable-zone bracket label at the right edge at 390 px in French (« votre zone de travail c… »).** Code calls it pre-existing, not row 85's. Not numbered; a candidate for row 79's or a later Insights row. Desk, Opus.

- **Found 2026-10-12 20:13 (cloud session, row 87): `AGENTS.md` says no agent commits, while CONTRACT.md carries Dann's ruling of 2026-10-02 02:37 that a cloud session may commit and push one dedicated branch (never `Shane` or `main`).** Every cloud session meets the contradiction. DONE: `9e1af16` added the sentence to `AGENTS.md` (shipped in `1ec2ef2` with row 84). Desk, Opus.

## Added 2026-10-16 (Fable desk, the thread of 2026-10-15 16:05)

- **Row 104's strings, to Dann before the merge:** the struck Lyrics placeholder (EN proposed "Your score's sung words appear here. You can also paste or type them."; FR draft in `OPEN.md`, "N.135 STAGE 3", item 14); the review's two French flags (« les place » against « mis en musique » for "sets", one term per concept; the bare « dans Paroles » where the file writes « le champ Entrée »).
- **The wider Clear warning** (`PRODUCT.md:632-635`): whether it still stands after N.160 step 3 (QUEUE row 107); Dann's question.
- **The two papers for stage 3's alignment,** to be read in full and filed in the library before the design: Yalniz and Manmatha, "A Fast Alignment Scheme for Automatic OCR Evaluation of Books," ICDAR 2011; Fremerey, Müller, and Clausen, "Handling Repeats and Jumps in Score-Performance Synchronization," ISMIR 2010. Titles confirmed by search 2026-10-15; not read; not filed. **READ IN FULL and FILED 2026-10-20 21:5x** (Yalniz and Manmatha: page 3 read as a screenshot in Dann's Chrome; both in `~/Documents/Voice Pedagogy Library/`, V-Z and D-F); notes in `../sessions/memo-alignment-papers_r1_2026-10-20.md`.
- **The hairpin gesture poll** (Finale first, then Dorico, Sibelius, MuseScore) before Corrections slice 8 and N.177 (Dann 2026-10-15 23:54).
- **The empty song "Untitled, 2026-10-16"** the walk made in Dann's Repertoire: his to delete (Delete is irreversible).
- **The earlier session that lost a poem block on a staved page** (Dann 2026-10-16 00:49, "earlier we had trouble"): NOT ESTABLISHED which; to be searched in `docs/sessions/` before the region rule is briefed.
- **Dann's look at rows 47 and 48** on «Средь шумного бала» (the circled 8; the tempo line and control), their DONE.

## Owed from the close of 2026-11-21 (Opus desk)

- **Lane 77's eight string items**, English for Dann's ratification and French as marked drafts, listed in `../sessions/brief-code-lane77-seven-and-three_r1_2026-11-21.md` section 6. Item 1 is already his (ratified 2026-11-20 01:21) and needs only its French. **Lane 77 does not run until this is done**, and lane 76 cannot merge without lane 77.
- **The Claude doc copy of `SCHEDULE.md`**, https://claude.ai/artifact/MSLx3mN7Fmv5scnAexsRcC, last updated 2026-11-16 13:2x. `SCHEDULE.md`'s own header says the desk keeps the two in step and makes a change in both in the same turn; this desk changed `SCHEDULE.md` on 2026-11-21 and did not sync the doc, so the debt is five days of drift plus today's two lines. It is one careful pass, not a line.
- **What MELODY and INSIGHTS show with a score present and no voice.** Outside lane 78's scope by its brief, and Dann's to rule. Raised by Fable as blocker 78-B2 and homed in `OPEN.md`, "THE BLANK STATES OF TEXT, MELODY, AND INSIGHTS".
- **The reach of his 02:15 ruling** that a sample Ilya cannot read steadily does not supersede the synthesis: whether it covers [ɨ] alone or all three. Recorded in `OPEN.md`, "A SAMPLE ILYA CANNOT READ STEADILY", as ruled and not yet built. **Not to be raised with him until the VOICE lanes land.**
- **Dann's verbatim words of 2026-11-19 08:40 to 09:35 are in no `INBOX.md` entry.** Fable has now flagged this twice. They survive in `../sessions/ratified-blank-state-blurbs_2026-11-19.md`, in the superseded lane 71 brief, and in `STATE-archive.md`. Transcribing them into `INBOX.md` from the companion is one short pass.

- **ROW 97's GUIDE CAPTIONS CANNOT BE MADE TRUE UNTIL THE PICTURES ARE RE-SHOT.** Rehomed 2026-11-21 20:0x from `STATE.md`'s keep-or-drop block, where it was the only record. Fable's draft of 2026-10-15 09:3x (`../sessions/draft-guide-captions_r1_2026-10-15.md`) found that both Guide pictures, `guide-step-01.webp` and `guide-step-13.webp`, show a screen that no longer exists, so no wording alone can make their captions true. **DESK DEFAULT, Dann's to overrule:** re-shoot both, one per language, in the cloud lane with the capture harness, then draft captions to the new pictures. The nine taste flags in that draft wait for the new pictures, and most are expected to fall away. Row 97 itself SHIPPED `0b0c52a` 2026-10-14 22:58; this is what remains of it.

- **A STALE COMMENT IN `page-config.ts` MISLED THE DESK, 2026-11-21 20:5x.** The comment above `HEADER_HEIGHTS_AT_LETTER` says that below the mobile breakpoint the pages use those numbers instead of the live measurement, because "on a phone `.paper-page` is 100% wide, the song title wraps to a second line, and the header measures about 40px too tall". **The code does not do that.** `components/Paper/Paper.svelte:87` reads `titleHeader || HEADER_HEIGHTS_AT_LETTER.title`: the constant is a fallback for the one frame before the header reports its own height, and there is no mobile branch anywhere in that expression. The behaviour the comment describes is the N.45 spike, which `components/Paper/TitlePage.svelte` records as retired by N.73 portrait C, after which the sheet keeps its true 816 by 1056 geometry on every display. **The desk read the comment and told Dann a headpiece would break the phone; he challenged it and the code says otherwise.** For the audit: this is the comment test of `plan-code-audit-maintainability` section 3 failing in the worst direction, a comment that actively teaches a reader something false about the code beside it. Check `HEADER_HEIGHTS` (title 135, subsequent 37) in the same pass: whether anything still reads it, and whether MarkupPane's dependence on it is current.

## `group.scoreMarkup`'s FRENCH: RATIFIED BY DANN 2026-11-23 22:10. CLOSED

`i18n.ts:155-158` records in its own comment that `group.scoreMarkup` reads "Voice" / « Voix » since N.150 (2026-09-20), and that **« Voix » is a desk proposal awaiting Dann's ratification**. It is live in the app's French today.

Found while resolving a different contradiction (whether batch 3 closes `BAND_IDS.scoreMarkup`; it does not). Not raised to Dann at the time, because `CONTRACT.md` section 5 holds one question at a time and the lane 84 merge was in his hands. **It rides in the next French sitting** (`CONTRACT.md` section 5, walks are one session a week and the week's French drafts ride with them).

**RATIFIED 2026-11-23 22:10**, as item 1 of that sitting, offered with its seven sibling band and tab names (PIÈCE, VOIX, ENTRÉE, TEXTE, LEÇONS, GUIDE, CHANT, APERÇUS) and the desk's recommendation to keep the bare noun. Dann, transcribed as written: *"Yes, I ratify « VOIX » as it stands."* **One thing remains and it is the desk's:** `i18n.ts:155-158`'s own comment still says the French is "a desk proposal awaiting Dann's ratification", which is now false in the tree. DESK DEFAULT: the comment correction rides with the dash row's brief, which already touches nothing a singer reads and is owed anyway.


## THE CROSSING DOES NOT MEAN THE SAME THING IN EVERY VOICE. Dann, 2026-11-24 00:30. OPEN, and his

**His words, transcribed as written:** *"One of the nuances of the squircle flagging a whoop timbre is that trebles routinely experience this so it is literally not a big deal to them. Low male vocies (LMV) expereicne this more radically. I have not yet reached a workable rule for deciding how to handle this so that the results are resonable per voice type"*.

**What it says.** The crossing squircle fires on one acoustic condition, fo within a semitone of fR1 (`overlay-engine.ts:173`, `CROSSING_TOLERANCE_CENTS` 50). **That one condition does not carry one meaning.** A treble meets it routinely and it costs her little. A low male voice meets it more radically. So a mark that is right for one voice over-reports for another, and Ilya currently draws both the same.

**Its status: OPEN, unsolved, and his.** He said *"I don't know"* and *"I have not yet reached a workable rule"*. **No desk proposes a rule, derives one from the code, or treats this as settled.** It is his field and his research.

**What it does NOT block.** Whether the squircle is dashed or solid is a separate question from when it fires, and the dash row changes only the stroke. `OPEN.md`, MELODY'S CROSSING SQUIRCLE LOSES ITS DASH, proceeds.

**What the desk can offer when he wants it, and has not built:** Ilya already holds every ingredient to count how often a crossing fires per declared voice type across the fixture set, so the rule could rest on measured frequency rather than on recollection. Offered 2026-11-24 00:3x; not started, and not started until he asks.

**A consequence for INSIGHTS, not yet traced:** if the crossing over-reports for trebles, then every INSIGHTS comment and count resting on `crossing` inherits that. `advice-resolver.ts:131` and `:172` match on it, `watchlist.ts:125` weights it at 2, and `gates.ts:219` counts it. NOT ESTABLISHED whether any of them is voice-type aware.


## A DESK TEST VOICE IS STILL THE ACTIVE PROFILE ON DANN'S BRANCH ALIAS. Found by the desk 2026-11-24 00:5x

**What a singer sees.** MELODY's resonance-profile line on the branch alias reads "RESONANCE PROFILE: A MAP OF M0 TEST (DELETE AFTER)'S RESONANCES", and in French « PROFIL DE RÉSONANCES : UNE CARTE DES RÉSONANCES DE LA VOIX « M0 TEST (DELETE AFTER) » ». Seen on `ac52a225` while doing lane 85's owed legend look.

**Whose it is: a desk's.** A previous desk created a test voice while walking a lane and the name was left behind as the active profile. `STATE.md`'s close of 2026-11-20 records the same shape of debris ("a test voice created and deleted, after which the desktop's active voice fell back"), and `DANN.md`'s D2 entry records another, `zz-desk-walk-delete-me`, which Dann renamed himself.

**Not touched, and why.** Deleting or switching a stored voice is a change to Dann's own data, and it is irreversible. It goes to him as one line rather than being cleaned up by the desk.

**The practice this asks for, DESK DEFAULT:** a desk that creates a voice to walk something names it and removes it in the same session, and says in its close which profile was active when it left.


---

## THE FRENCH OF THE FOUR SINGER'S MARKS. CLOSED 2026-12-02; HE RATIFIED IT ON 2026-11-29

**CLOSED, and this entry was a false statement standing in front of a lane for three days.** It
said the desk could not draft the French until a source was named, and that the marks lane could
not be briefed without it. **Dann ratified the four himself on 2026-11-29 21:51**, transcribed as
written in `OPEN.md`: *"I ratify them all. We can depend on our French colleagues for good
feedbvack if our terms don't work"*. The four are « staccato », « tenuto », « point d'orgue », and
« respiration ». `OPEN.md` carries the ratification and marks the desk's 2026-11-26 position as
superseded; this file was never ticked.

**Found 2026-12-02** by the names audit (`../sessions/audit-sonnet-names-ruled-vs-tree_r1_2026-12-02.md`,
row 4), which also establishes that **no key for any of the four exists in `i18n.ts`**, so the
strings are ratified and unbuilt. That is a build owed by a Code lane (`SCHEDULE.md`, the marks
lane under N.92), not a debt owed by the desk and not a question for Dann.

**What the entry was right about, and it survives as a note rather than a blocker:** Roberge's
*GDRM* has no section on articulation signs, so the project still has no named French authority
for mark names. He took that risk himself in the words above. Where a term is later found wanting,
the OQLF's *Grand dictionnaire terminologique* is the next step, and his colleagues are the test he
named.
## WHETHER THE CYRILLIC-SHARE RULE IS BUILT ON THE MUSICXML PATH. Unsettled, opened 2026-11-26

Dann's ruling of 2026-11-25 02:16 (`OPEN.md`, VERSES WRITTEN OUT item 5) says Ilya transcribes the line with the
highest share of Cyrillic letters. On the scan path that measure decides nothing, because the reader is Cyrillic only
(`apps/web/src/lib/omr/underlay-recognize.ts:31`, used `:120`) and all 41 rows of Nightingale page 4 come back 100 per
cent Cyrillic. **Where it does discriminate is a file whose lyrics carry real Latin text.** A grep of
`apps/web/src/lib/score/ingestion` and `packages/score-parser/src` for a lyric-line chooser by Cyrillic share found
none (Fable, 2026-11-26). **NOT ESTABLISHED whether anything implements his ruling on that path**, and the desk settles
it before the written-out-verses lane is briefed, since that lane rests on the ruling.

## FRENCH PARITY: WHAT THE 2026-12-01 AUDIT FOUND OUTSIDE THE STRING TABLE

Measured 2026-12-01 18:3x by a Sonnet helper on `origin/Shane` at `3c77124f`, read-only, under Dann's restatement of French parity at 18:28 (`PRODUCT.md`, BOTH LANGUAGES, START TO FINISH). The string table came back clean on content loss across 1,363 entries and clean on OQLF typography; these are the findings in the prose nothing had ever read.

**How the two files hold their languages, read:** one `language` prop and two sealed bodies. `GuideContent.svelte`, French 18 to 325 and English 327 to 626. `LearnContent.svelte`, French 17 to 2056 and English 2058 to 4066. Same section ids, same order, same heading levels: Guide 30 and 30, Learn 65 and 65. Word ratio French to English 1.13 in Learn and 1.17 in Guide, so no systematic drop. NOT READ: `GuideSources.svelte` and `CursiveGlyph.svelte`.

1. **THE CLEAREST FAILURE, and it is the 2026-11-25 pattern again: one image carries two captions that say different things.** `guide-step-25.webp`. The French at `GuideContent.svelte:183` teaches that «закалённому» holds ё, which always takes the stress in Russian. The English at `:493` teaches that dictionary glosses are editable up to twenty characters. **The English alt text at `:492` describes «закалённому», not glosses**, so the English caption contradicts its own alt text. DESK: establish which caption the image shows before anything is put to Dann.
2. **A sentence the French lacks.** `LearnContent.svelte:3928` English: "This is the nature of any rule-based transcription system: it is a careful map, but it is not the territory." The French at `:1918` ends at « …où le modèle d'Ilya atteint ses limites. »
3. **`guide-grayson-intro` drops names and titles in French** (French `:235`, English `:545`): the given names of Colorni, Grubb, Odom, Schollum, Cheek, Stapp, Wall and Moriarty, and three titles, *The Singers Guide to Languages*, *Diction for Singers*, *Diction*. This is citation, so it is not cosmetic.
4. **`guide-licences` carries a French-only conventions list** of six items (French `:307` to `:316`, English `:616` one sentence): middle C is C4 and A4 at 440 Hz, DeCS/BIREME, the Roberge link, OQLF 23991 and 23245, and `deed.fr` against the English `deed.en`. The Roberge and OQLF entries are French authorities and belong there; **the pitch convention was ruled for both languages on 2026-10-11, so the English owes that line.** Desk reading, his to overrule.
5. **ALL FIFTEEN GUIDE FIGURES ARE ENGLISH-UI SCREENSHOTS, with no French variants** (`:114`, `:119`, `:124`, `:131`, `:136`, `:143`, `:148`, `:153`, `:160`, `:165`, `:172`, `:177`, `:182`, `:187`, `:192`). One was viewed and confirmed English on its face: the toggle, "Aria or song title", "Paste Russian text here…" and "TRANSCRIPTION/LEARN/GUIDE". **The other fourteen are NOT ESTABLISHED and establishing them is the desk's.** `/images/russian-alphabet-song.png` is one file for both languages and its embedded text was not read. **This one is HIS: re-capturing the Guide in French mode is real work against the release, and he decides whether it goes before or after.**
6. **Two English quotations in Learn carry no French gloss:** `:1821` ("the voicing of the entire cluster is that of the final member") and `:1987` ("think of speaking the single consonant twice without any break in between"). Elsewhere every English quotation is glossed.
7. **Paragraph counts differ in two places only**, both with a reason: Learn `learn-u5-l` French carries Grayson's English quotation and its French rendering as two paragraphs; Guide `guide-licences` is finding 4.

## THE THREE FRENCH POINTS FROM THE STRINGS LANE, FOR DANN'S NEXT FRENCH SITTING. Raised by Fable 2026-12-02, none blocking

Found in its as-built read of `cloud-lane-96` (`../sessions/review-fable-as-built-strings-row_r1_2026-12-02.md`). All three are his to rule; the desk holds them rather than spending a question on them at the merge.

1. **The Guide's figure 25 caption says « sous le mot » and then « le mot sous la glose » one sentence later**, and **the English at `GuideContent.svelte:493` has the same reversal**, so this is a content point in both languages and not a translation fault. Fable's draft for the French: « le mot auquel la glose se rattache ». The English needs its own wording if he rules the point in.
2. **« personnelles » at `:183` against « personnalisées » at `:109`.** One concept, two words. Fable reads it as a small inconsistency rather than a confusion.
3. **« une image de l’imprimé » (`i18n.ts:1011`) is a little stiff**, and matches the English it carries. Ratified by him 23:12 on 2026-12-01, so this is a refinement and not a correction.

## WHAT THE STRINGS LANE COULD NOT ESTABLISH, 2026-12-02

- **Whether the two Playwright pins pass at all**, `apps/web/e2e/heic-offline.test.ts:77` and `apps/web/e2e/heic-reader-path.test.ts:16`. No run was made; Playwright lives in CI and not in the eight gates. Fable established only that a stale second branch could cause a false failure and never a false pass, because `scan.ts:81` always shows the first branch first, and that neither pin was stale at `a2b3d8b5`.
- **How long "Reading the print…" is on a singer's screen**, since `ScoreUploader.svelte:637` prefers the wait's own line.
- **Whether `LearnContent.svelte` covers the «ё» lesson in either language.** The strings lane replaced that lesson's only home, the French caption of the Guide's figure 25. **The lesson is true and is owed a home in both languages, with a figure that shows a word carrying «ё».** The desk's, not a lane's, and the first thing the parity pass should look at.

## The [ɨ] card's two registers, English against French. Desk note, 2026-12-03, closed not raised

**Closed as not misleading by the desk, 2026-12-03 20:0x, under the A1 text batch's own condition (`OPEN.md`, "The text batch owed to him, EN and FR together", last bullet: raise only if a singer is misled).** The English `calib.summary.outsideIgh` (`apps/web/src/lib/i18n.ts:1350`) says her vowel *"sits away from"* where her [i] and [u] would place it; the French says « ne se trouve pas tout à fait là où », which is softer. Both were ratified together by Dann 2026-11-18 10:49. **The two offer the identical pair of actions, Ilya's estimate or new samples, so the difference changes how large the discrepancy feels and not what she does about it.** **The standing note, if either side ever moves: the English softens toward the French, never the reverse**, because `CONTRACT.md` §6's voice-is-never-wrong rule binds a sentence about a singer's own voice harder than one about a page. DESK DEFAULT, his to overrule.
