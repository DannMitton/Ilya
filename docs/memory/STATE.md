# STATE — where we are

r1 draft, 2026-10-12. Updated at the close of every session; this is the handover. It holds only what is open. Closed rows, superseded floors, and the colophons of 2026-09-19 to 2026-09-22 are in `STATE-archive.md`, verbatim; the older archive is `../sessions/LOG.md`. Tripwire: over 200 lines means something failed to move.

Repository: branch `Shane`. **This file never names HEAD, and cannot.** It names a **floor**: everything below was true at or before the floor, and a tree ahead of it tells you only that work has landed since. **The push range is the check, not the memo.**

**Floor: `f96bc638`** (2026-12-01 01:06, Dann's ship of N.243: the merge of `cloud-lane-92` at `db2f3a1e` and this close. The merge carried 15 files, +1329 -63; the ship commit carried 12 documents, +1188 -21. All eight gates at baseline on his Mac, gate 4 at `7005 passed | 1 skipped (7006)` and gate 5 at `913 passed | 5 skipped (918)`; pushed `f277288c..f96bc638`. Read from the bridge by the desk 2026-12-01 01:0x, `git --no-optional-locks log -1` and `status --porcelain`: branch `Shane`, working tree clean.) Before it, `f277288c` (2026-11-30 23:22, Dann’s ship of N.242: the close of 2026-11-30 late, 21 files, +1628 -29, documents only. Read from the bridge by the desk 2026-11-30 23:3x, `git --no-optional-locks log -1` and `status --porcelain`: branch `Shane`, working tree clean.) Before it, `c94f7947` (2026-11-30 20:00, N.241; read from the bridge by the desk 2026-11-30 23:1x, `git --no-optional-locks log -1` and `status --porcelain`: branch `Shane`, three modified memory files and fourteen untracked session files). Before it, **`4ab979da`** (2026-11-30 01:07, Dann's merge of `cloud-lane-91` at `46639c27`, lane A, pushed to `Shane` 01:10. Read from the bridge by the desk 2026-11-30 01:1x, `git --no-optional-locks log -1` and `status --porcelain`: branch `Shane`, working tree clean.) Before it, `e597c885` (2026-11-29 23:58, N.238: lane A's records and the review packet in both languages; documents only, 13 files all under `docs/`, measured by the desk with `show --stat`). Before it, **`5351972c`** (2026-11-29 07:01, Dann's ship of N.235: design r5, the script-identification record, and the N.204 sequence. Read from the bridge by the desk 2026-11-29 07:1x, `git --no-optional-locks log -1` and `status --porcelain`: branch `Shane`, working tree clean at that moment. Before it, `7dd26324` (2026-11-27 10:23, N.234) and the floor below.) Before it, **`fc6ebcc5`** (2026-11-27 09:57, Dann's ship of N.233: the close of 2026-11-27 morning, the pdf.js raster route, and the 2026-11-26 block archived. Documents only: no lane ran, no gate moved, no source changed. Read from the bridge by the desk 2026-11-27 10:0x, `git --no-optional-locks log -1` and `status --porcelain`: branch `Shane`, working tree clean.) Before it, `f2280cf3` (2026-11-27 04:08, N.232), `79d6d18e` (2026-11-27 01:29, N.231), `dd14f78b` (2026-11-27 01:13, N.230), `30f9d842` (2026-11-27 00:55, N.229), and `ebc3a8b7` (2026-11-26 22:52, N.228). **The ships between `234eff3f` and `ebc3a8b7` are not enumerated in this paragraph and were not read this session**; `git --no-optional-locks --no-pager log --format="%h %cI %s" 234eff3f..HEAD` is the record. The month-stale floor below was left by the desk of 2026-11-27 morning for a clean tree; replaced here, DESK DEFAULT. Before them, `234eff3f` (2026-10-27 14:07, Dann's ship of N.194 r5: the merge `fec528d2` of `cloud-lane-15` at `9b348b3e`, then the notes and the lever 2 report; all eight gates at baseline on the Mac, gate 4 3231; pushed; Vercel `dpl_5ZDB8Hf5jA68nCL5qY2LSD2mqYzT` READY, read through the connector 14:4x). Before it, `0d42e658` (2026-10-26 23:23, the Fable close; its docs-only build CANCELED by the Ignored Build Step, as set), `54c01bc3` (2026-10-26 21:54, N.198), and **`7d3ac4c0`** (2026-10-26 20:38, Dann's merge of `cloud-lane-13` at `a76ced77`, batch C, rows 139, 151, and the «ну-те» entry; all eight gates at baseline on the Mac, gate 4 3012; pushed; Vercel `dpl_9Zyhi8ukpdKNfj9LuWABvPMAV69T`). Before it, `71410f18` (2026-10-26 20:27, the Opus close), `de5e96d0` (2026-10-26 15:00), and `b488bef9` (2026-10-20 15:2x, Dann's ship: the merge of `cloud-lane-12` at `5840aae3`, rows 129, 133, 141, 142, 143, 144, 148, 149, with the desk's notes; all eight gates at baseline, gate 4 2943, gate 5 775). Before it, `dbb97773` (2026-10-20 11:56, Dann's ship: the fast-forward to `6d2bdcfc`, row 128, with the batch briefs and reviews; all eight gates at baseline, gate 4 2865, gate 5 756). Before it, `c68f9a0f` (2026-10-20 02:58, Dann's ship: the merge `209aaeb1` of `cloud-lane-11` at `d3bc6e4`, row 127; gate 4 2862, gate 5 756). Before it, `4e56cea8` (2026-10-19 23:28, the desk close). Before it, `885986ff` (2026-10-19 23:14, Dann's ship: the merge `7b448f52` of `cloud-lane-11` at `61c4e68`, rows 123, 126, 125, with the desk's late notes; all eight gates at baseline, gate 4 2850, gate 5 753). Before it, `99b78c08` (2026-10-19 21:4x, Dann's ship: the fast-forward to `a6f9e3a`, N.188 and row 121, with the desk's evening notes; all eight gates at baseline, gate 4 2847, gate 5 744). Before it, `ba6f0647` (2026-10-19 19:0x, the desk close). Before it, `e58fdabc` (2026-10-19 15:24, Dann's ship: row 108 with its follow-up, the hyphen Guide line, truth kit r2; the ship script commits only after all eight gates at baseline, gate 4 2842). Before it, `4f3bb38d` (2026-10-19 11:2x, Dann's ship: the merge of `cloud-lane-11` at `c838a04`, then the desk's close; all eight gates at baseline, gate 4 2802). Before it, `d3adabe` (2026-10-18 23:49) and `28ee53e0` (2026-10-18 18:50). The earlier floors, `f80836e7` (2026-10-18 18:43), `78bfb39` (2026-10-16 12:19), `01b638a` (2026-10-15 22:5x), `263aa48` (2026-10-15 22:37), `1e76bae` (2026-10-15 16:04), `b21ce8a` (2026-10-15 11:11), `0b0c52a` (2026-10-14 22:58), `6c69161` (2026-10-14 01:24), `1ec2ef2` (2026-10-12 23:32), `72b564f` (2026-10-12), `9f9e896`, `9d1baa6` (2026-09-27, walked by Dann on the alias), `1987157` (2026-09-24), `f6d2184` (2026-09-22, walked in French: *"This looks as it should!"*), and the thirty-nine before them, are listed in `STATE-archive.md` and `../sessions/LOG.md`.

Read the state yourself from the bridge and report it in one line; ask Dann only if the bridge cannot reach it (Dann 2026-10-20 12:32; `CONTRACT.md` §2). From the bridge:

```
git -C "$HOME/mnt/ilya-rewrite" --no-optional-locks --no-pager log -1 --format="%H %cI"; git -C "$HOME/mnt/ilya-rewrite" --no-optional-locks --no-pager status --porcelain
```

---

## THE SHARE (from 2026-11-09; this section wins over everything below it)
**CLOSE OF 2026-12-01 EARLY (Opus 5 desk; Dann present 23:32 to 00:5x). THE NEXT DESK STARTS HERE.**

**LANE 92 IS MERGED ON HIS MAC AND NOT SHIPPED.** Local merge `61aed3ba` of `cloud-lane-92` at `db2f3a1e` into `Shane` `f277288c`: 15 files, +1329 -63, no conflict. The desk measured before the merge that the two sides shared no file (22 on `Shane`, 15 on the lane, zero in common), so it could not conflict. **Nothing is pushed.** Seven untracked session files and the modified `STATE.md` need `git add` before the ship script will run.

**FABLE READ STEP 6 AS BUILT: MERGE, no blocking fix** (`../sessions/review-fable-lane92-step6-as-built_r1_2026-11-30.md`, md5 `9d512bd1`; 146,651 tokens, 22 tool uses, 26.9 min, cap 260k). It ran every gate itself on the lane's tree rather than reading the report. **Three non-blocking fixes, all desk chores:** the shadowed `held` at `Loupe.svelte:1912`, which computes the same and traps the next editor; one comment clause in the phone test; and a list of ratchet ceilings on files this lane never touched that can come down on `Shane` (`pairings.ts` 1422 to 1372, `pipeline.ts` 901 to 896, `LearnContent.svelte` 4099 to 4097, `ScoreUploader.svelte` 867 to 865, `CalibrationWizard.svelte` 1126 to 1124; the full list is NOT ESTABLISHED, Fable read only the last five lines).

**GATE 4 IS MOVED, BOTH FIGURES MEASURED.** `~/Downloads/ilya-ship.sh:186` now reads `7005 passed | 1 skipped (7006)` with scipy and `7001 passed | 5 skipped (7006)` without. The with-scipy figure is Fable's own run of the full unit suite on the lane's tree; the without-scipy figure is the lane's. Backup `ilya-ship.sh.bak-6993-2026-12-01`. **The +4 figure the previous close recorded was stale**: it predated step 6's own unit tests, and the real difference is +12.

**THE WALK IS DONE ON HIS MAC, at `localhost:5173`, the desk driving his Chrome. THE APPLIANCE HOLDS ON THE JURGENSON.** Card 920 x 783 and aperture 882 x 363 at m. 12, 13, 14 and 15, including across a system break; before the lane that card ran 342.7 to 965.9. Two presses of Show more of the page took the print 3,598 to 2,878.39 to 2,302.72 drawn pixels with card and aperture unmoved, the same three figures the rig gave. One press of the foot zoom changed the engraving and left the print at 2,302.72. The print draws at the scan's own 3,598 x 4,910, so Show the page closer is disabled at the start.

**THE WALK'S FINDING, AND IT IS NOT LANE 92'S. Fifteen of 134 syllables in «Средь шумнаго бала» sit on no note**, in six runs: «вътре- вогѣмірс- кой», «мо- ря- ра- ющін», «ввонкій», «е- е», «рѣчьгруст- но», «вѣдо- мыхъсп- лю». Measured in the running app off `.loupe-syl-slot`'s own `is-placed` class. Dann found the first by eye. Five sung notes between «но,» (note 9) and «су» (note 15) carry no syllable, read from Ilya's own N.160 seating log.

**WHAT THE LOUPE ALREADY DOES, read this session in `LoupeSyllables.svelte`, and it struck a desk proposal.** The row is READ-ONLY and derived from the transcription on every render, so Lyrics is where text changes. An unplaced syllable is drawn grey against `is-placed` ink, so Ilya already marks them. **And a tap on a syllable already means something: Dann's N.147 ruling of 2026-09-17, the inverted Finale gesture, places it on the selected note.** The desk had proposed repurposing that tap for navigation; Dann's question caught it and the proposal is struck. **So the repair exists today: select the empty note, tap the grey syllable.**

**THE GAP IS WAYFINDING, AND IT IS A ROW, NOT BRIEFED.** Nothing tells a singer which bars hold grey syllables, so six scattered runs across 91 bars are found by reading the whole song against the scan. Desk proposal, not ruled: the Loupe's own line gains the count of unplaced syllables and that count steps her to the next one, with the chevrons still walking bars and the syllable tap untouched. Costs one string in both languages, so it rides in the French sitting. **Open and the desk's to settle when it drafts: whether the control sits in the identification line or in the navigation strip.**

**UNITS k AND m ARE READ AND FILED**, `../sessions/read-fable-n204-unit-k_r1_2026-11-30.md` (md5 `b5c0b61d`; 397,073 tokens, 50 tool uses, 15.4 min, cap 565k) and `..._unit-m_r1_2026-12-01.md` (md5 `aff5e508`; 368,903 tokens, 45 tool uses, 15.2 min, cap 500k). **Plan r10's table was right and the previous close's list was wrong:** e, f, j and l were already read. The ungated remainder is **k and m now read, leaving n for Fable, and o and t for Sonnet**; c waits on lane 56's second follow-up and i on N.200.

**TWO BLOCKERS AGAINST ONE VOWEL PER NOTE, both run by Fable, both in the scan path.** K-B1: `sewWords` folds an unseated syllable's letters into a seated neighbour (`underlay-words.ts:118-134`, stated as intent at `:84-90`), so a note takes two vowels. K-B2: a token the engine cannot cut is seated whole. The check that counts them changes nothing (`vowels-per-note.ts:5-6`), and its only reader is one console line. **Unit m found the third face: the Loupe's Fill from the poem applies a fill the same check refused** (`poem-join.svelte.ts:234`, `:260`), one condition to repair.

**THE REPAIR BRIEF IS WRITTEN AND IS TOO NARROW** (`../sessions/brief-code-scan-refuses-many-vowels_r1_2026-12-01.md`, md5 `da5c86db`). It covers the gluing arm. The walk showed the other arm, the whole unseated word dropped and its notes left bare, which is what Dann met. **Widening it is the next desk's first act, and it owes a Fable review before any lane.**

**STILL HIS, UNSTARTED:** `git add` and the ship; a branch for N.204 items 7 and 6, both briefed and cleared; the merge of `cloud-lane-23`, ratified 2026-11-01 and unmerged five weeks; the French sitting, now eight strings with the wayfinding one.

**STILL THE DESK'S, UNSTARTED:** the widened vowel brief; the wayfinding row; row E's brief; the strings row; unit n, and units o and t for Sonnet; Fable's three non-blocking fixes; `CONTRACT.md` section 0.2's two stale line citations, which now point at other code.

**HIS VOLUME LIMIT WAS NOT CROSSED.** He pushed back twice on substance, on the syllable row's source and on what Ilya modernizes, and was right both times.


**CLOSE OF 2026-11-30 LATE (Opus 5 desk; Dann present 20:04 to 23:1x). THE NEXT DESK STARTS HERE.**

**NOTHING SHIPPED. No lane merged, no gate moved, no source changed on `Shane`.** HEAD is `c94f7947` (N.241, 20:00). The tree carries three modified memory files and fourteen untracked session files, and **the ship script refuses on untracked files, so Dann runs `git add` before he ships**.

**LANE 92 IS MID-STEP-6, AND IT IS THE NEXT DESK'S ONE THING.** Steps 1 to 5 are built and reported (`../sessions/report-code-loupe-appliance_r1_2026-11-30.md`, md5 `66462c30`, on the lane at `54de90e8`, read in full by the desk from a depth-1 clone). **Fable read the lane as built: MERGE WITH FIXES, one blocker** (`../sessions/review-fable-lane92-as-built_r1_2026-11-30.md`, md5 `c195c794`). The blocker is the ratchets gate, `Loupe.svelte` at 3,043 lines against 3,008. **Step 6 closes it ON THE LANE, before Dann's merge and not after, because CI runs the same script**; Fable objected to the desk's word "follow-up" and was right. Brief `../sessions/brief-code-loupe-appliance-step6-ratchet_r2_2026-11-30.md` (md5 `0ce89823`), pasted into the lane at 22:09 and running at this close. **Every figure in the lane's report comes from a synthetic rig on the «Sunless» fixture, not from the Jurgenson; Dann's walk on his Mac is where they meet a real scan.**

**GATE 4 MOVES BY FOUR WHEN THIS MERGES, AND DANN HEARS IT BEFORE HE SHIPS.** `~/Downloads/ilya-ship.sh:185` carries two strings, one for his Mac with `scipy` and one without. They become `6997 passed | 1 skipped (6998)` and `6993 passed | 5 skipped (6998)`. **Arithmetic from the lane's measured +4, not a reading of his Mac.** The desk moves them with a backup once the ratchet passes.

**TWO TIER 4 CHUNKS ARE BRIEFED, CLEARED, AND WAIT ONLY ON A BRANCH FROM DANN.** N.204 item 7, FINISH leads the button group (`../sessions/brief-code-n204-item7-finish-leads_r2_2026-11-30.md`, md5 `449bac5a`), and N.204 item 6, the chart's taps target the dots (`../sessions/brief-code-n204-item6-chart-taps-the-dots_r2_2026-11-30.md`, md5 `2e097b2e`). Both Fable-reviewed with every amendment applied; **no further review is owed on either**. **Item 7 lands `CalibrationWizard.svelte` at exactly 1,126 against a ceiling of 1,126, with zero spare**, which Fable verified by applying the whole step as a trial and restoring the tree. **Item 6's own finding: the vowel-space sheet takes no taps at all**, so the item changes `VowelCapture`'s chart and nothing on the sheet.

**ROW E IS RULED** (`OPEN.md`, ROW E): the 44 px caret floor binds under a coarse pointer only. His answer was the single letter `b`, so every word of that entry is the desk's. A tree-wide grep puts `TAP_FLOOR_PX` in seven sites and every one is the Loupe. **Owed a row and a brief, neither written.**

**A SINGER'S SCAN IS "THE PRINT" AND « L'IMPRIMÉ »** (`OPEN.md`); "the page" goes back to naming Ilya's own document alone. A census found the word carrying three meanings across seventeen strings, of which five change. **He called the worry precious and ruled it anyway, so it is housekeeping: it rides in the strings row, displaces nothing, and is not raised with him again.**

**THE WALK'S FOUR RULINGS ARE REHOMED TO `OPEN.md`** after two closes left them in `QUEUE.md`. The superseded 2026-11-30 morning block moved to `STATE-archive.md`, verbatim.

**THE SUITE HAS ITS FIRST TIMING** (`../sessions/memo-sonnet-gate-timing_r1_2026-11-30.md`; raw material in `~/Downloads/_desk-2026-11-30/desk-gate-timing-2026-11-30.tar.gz`). **Gate 4 is 623 s, of which 344 s is import and transform.** The desktop Playwright project is **342 tests in 64.9 minutes**, against the 88 tests in 17.6 minutes this project's records carried. **Eight e2e tests fail on a clean clone of `Shane`, four desktop and four phone, and five of them are the same tests that fail on Dann's Mac**, which closes the row this session opened: those five are the tree's.

**TWO DESK FAULTS, BOTH CAUGHT BY DANN.** (1) The desk answered his question about whether the suites' cost is justified from a two-week-old record rather than measuring, and the figure was four times wrong. He found it by asking why the desk had not measured. Recorded as an occasion under `CONTRACT.md` §0.4, with the rule it adds: **a hedge is not a measurement, and naming a source does not discharge step 2 when the figure IS the answer.** (2) Three smaller errors Fable caught against the tree, each corrected in an r2: a test given as a reason that runs on another phase, `print-sheet.ts:11` cited as a mount when it is the import, and a behaviour-baseline expectation the baseline cannot see.

**README CLOSING STEPS 0a AND 0b RAN.** 0a: four branches unmerged into `origin/Shane` (`cloud-lane` 23 files, `-23` 5 files, `-29` 58 files, `-90` 1 file). **`cloud-lane-92` is ABSENT from that sweep while holding nine commits**, because its local ref is stale and no agent may fetch. 0b, walked recursively: 380 names cited, 361 in `docs/sessions`, **10 in `~/Downloads` subfolders whose paths are now recorded in `ENVIRONMENT.md`**, and 9 missing everywhere, one of which is lane 92's own report and is expected until the merge.

**THE FRENCH SHEET IS READY FOR HIS SITTING:** `../sessions/french-loupe-strings_r1_2026-11-30.md` (md5 `97b5ad4a`), seven strings with their sources and open choices, plus the question of whether `loupe.checkPrev` and `loupe.checkNext` retire.

**STILL HIS, UNSTARTED:** a branch for items 7 and 6; the merge of `cloud-lane-23`, ratified 2026-11-01 and unmerged five weeks; the French sitting; row E's remaining shape if he strikes the desk's.

**STILL THE DESK'S, UNSTARTED:** row E's brief; the strings row carrying the five "page" strings and the seven French drafts; **the audit's eleven remaining unit reads, nine of them ungated (e, f, j, k, l, m, n, o, t)**, which are the critical path and which this session did not move.

**HIS VOLUME LIMIT WAS NOT CROSSED.** He pushed back twice on substance and was right both times.



---

## THE ONE THING

**BEFORE YOU FORM ANY VIEW OF IT, OPEN IT IN THE RUNNING APP AND LOOK AT IT.** Your sequence-position block is invalid without a `looked:` line (`CONTRACT.md` §2). Reading this file is not looking, and the look the desk below reports is not yours.

Whatever the first paragraph under THE SHARE says it is. The closes of 2026-11-05, 2026-11-08 (evening and night), and 2026-11-09 moved to `STATE-archive.md`, verbatim, on 2026-11-14 (the 200-line tripwire).

## THE TRACKER

> **2026-10-14 22:26, Dann:** every `[~]` row below (shipped, not walked) is ACCEPTED without a walk as a one-time clearing of the backlog; walks resume for new work a singer would see that Dann has not seen (`QUEUE.md`, the note under "Shipped, not walked"). DROPPED the same minute: N.152 (playback) and N.175 (video walkthroughs), and QUEUE rows 6, 26, 31, 32. The Chinese translation question (INBOX 2026-09-30) was abandoned at 22:20.
> **The keep-or-drop walk of 2026-10-14 and 2026-10-15 (36 items) moved to `STATE-archive.md` on 2026-11-21, verbatim**, under `README.md`'s closing step 1. Its two rulings with no other home were rehomed first: N.28 and N.29 to `OPEN.md`, row 97's Guide pictures to `OWED.md`. Open items it kept are in the tracker below; the ones it dropped are gone.

Marks: `[ ]` open · `[D]` Dann's to rule · `[~]` shipped, not walked, or parked. Specs live in `OPEN.md` (from 2026-09-13); build order in `SEQUENCE.md` (from 2026-09-15; six dependencies fix the order and everything else floats); the week plan in `SCHEDULE.md`; debts and unsettled questions in `OWED.md` (from 2026-09-20). Every row below was checked against `git log` on 2026-10-11 19:40, and rechecked by the audit of 2026-10-14 (`../sessions/audit-memory-staleness_r1_2026-10-14.md`), unless its date says otherwise.

### Numbered 2026-11-13 to 2026-11-15

- `[ ]` **N.202. Ilya's name and its version** (the sigil carries the name alone; the version, 2026b, in the footer, the GUIDE, exported files, and the citation; the letter advances each time `main` moves). Ruled by Dann 2026-11-15 13:31; in the release; `PRODUCT.md`, last section; `OPEN.md`, N.202; QUEUE row 193.
- `[ ]` **N.203. VOICE: the intake, its summary, and its place in the DRAWER.** Opened 2026-11-15 18:3x on Dann's messages of 18:13 and 18:14; nothing ruled; the desk is questioning him one question at a time; `OPEN.md`, N.203.
- `[ ]` **N.201. The DRAWER's order** (REPERTOIRE first and folding, ANALYSIS its own band with NOTATION as its first row, a word tap opens ANALYSIS). IN THE TASK LIST, displacing nothing (Dann 2026-11-14 20:36); design: the board as amended by Fable's review. QUEUE row 188. `OPEN.md`, last section.
- `[ ]` **N.200. Ilya encounters the voice as it is** (the extractor measures without priors). `PRODUCT.md`; QUEUE row 186; Steps 0, 1, 2, 3, and 7 SHIPPED `93bf8394` 2026-11-15 (lane 52). **STEP 4 IS DONE, and this line said it was next until 2026-11-25:** Dann took 31 takes on 2026-11-22 20:58 (`DANN.md`, D2 CLOSED) and the re-score at a corrected 4,000 Hz reference clears Ilya 31 of 31 on both resonances (`SCHEDULE.md`, the tick of 2026-11-23 20:0x). What remains of N.200 is Steps 8 and 9 of N.199, which wait on it, and the separate `CORE_BANDS` lane against PVA2 Fig. 19.1.
- `[ ]` **N.199. The Calibrate redesign.** Steps 0 to 7 SHIPPED `d32429c1`; lane 53 running (QUEUE row 187); Steps 8 and 9 wait on N.200. `OPEN.md`.

### Numbered 2026-10-21

- `[ ]` **N.193. Ilya notices the piano staff's supports to the voice (a doubling, a dynamic, an accent first; a motif, an onomatopoeic passage, dissonance, and harmonic support later) and comments on them in Insights by bar number, drawing none of the piano part.** Asked for by Dann 2026-10-20 23:57; NOT for the 2026-10-30 release (ruled 23:59); DESK DEFAULT number. First brick QUEUE row 136. Spec in `OPEN.md`.
- `[x]` **N.197. Ilya loads nothing from outside services at run time. CLOSED 2026-11-25 by the desk, measured on the running app.** Ruled in 22:08; DESK DEFAULT number. QUEUE row 155. **The sweep's source half was done 2026-11-23; its build half was done 2026-11-25 by reading the deployed app's own network requests in Dann's Chrome, which is the instrument the on-disk build could not be** (`ENVIRONMENT.md`, N.197'S SWEEP IS READ OFF THE RUNNING APP). On `66dfb5f9`, the newest READY build, all eighteen https requests are same-origin and no `vercel.live` is injected. **The `?reader=ilya` condition on this line was stale by a month:** the old route was retired in row 155, SHIPPED `9540610f` 2026-10-28, `static/reader/` deleted. **Carried, not part of the sweep:** the CSP at `vercel.json:36` is `Content-Security-Policy-Report-Only` with no report destination, so nothing enforces this and it rests on code discipline; and `worker.min.js` holds a latent jsDelivr default, overridden at both `createWorker` sites.

### Numbered 2026-10-19

- `[~]` **N.188. The reader keeps a note's markings (accents, staccati, and the rest), and Markup draws them.** SHIPPED in `99b78c08` (QUEUE row 120); Dann's look at song 1 found bar 10 (row 126). Asked for by Dann 2026-10-19 12:51; DESK DEFAULT number. Spec in `OPEN.md`.
- `[~]` SHIPPED `eba49310` 2026-11-15 (lane 50, QUEUE row 190); not walked. **N.192. Markup draws a key change where the score changes key** (today only the first key is drawn, `staff-renderer.ts:1680`). Found by the audit 2026-10-19; DESK DEFAULT number. Spec in `OPEN.md`.
- `[ ]` **N.191. An ossia in the voice line is kept whole; the singer chooses, and Markup and Insights follow the choice.** Asked for by Dann 2026-10-19 13:28; DESK DEFAULT number. Spec in `OPEN.md`.
- `[ ]` **N.190. Markup draws the accidentals as the print prints them, courtesies and redundancies included, and Corrections can change only what is drawn.** Asked for by Dann 2026-10-19 13:09; DESK DEFAULT number. Spec in `OPEN.md`.
- `[ ]` **N.189. A system with no voice staff is the voice's bars of rest**, in the truth and in the reader. Found by Dann 2026-10-19 12:49; DESK DEFAULT number. Spec in `OPEN.md`.

### Numbered 2026-10-18

- `[~]` SHIPPED `eba49310` 2026-11-15 (lane 50, QUEUE row 190); not walked; three engraving collisions owed a brief. **N.187. Grace notes are drawn on Markup and editable in Corrections, and never counted in the bar's sum.** Ruled by Dann 2026-10-18 21:32 to 21:34; DESK DEFAULT number. The sum already leaves them out (`metre-witness.ts:169`); the parser drops them (`musicxml-parser.ts:706-708`), so nothing draws them. Finale's handling polled before the Corrections slice; Gould's pages owed by Dann as photographs. Spec in `OPEN.md`, "THE AUDIT OF 2026-10-18".

### Numbered 2026-10-11

- `[ ]` **N.184. Ilya reads the pre-reform spelling (ѣ, ѳ, ѵ, і) in a score's underlay.** Ruled in by Dann 2026-10-11 23:32 (*"We need this capability"*); DESK DEFAULT number. Plan: rows 81 (baseline, measured) and 82 (a fine-tuned Russian model, READY). Spec in `OPEN.md`.

### Numbered 2026-10-01

- `[ ]` **N.177. Dynamics: a layer the singer can add and edit, and dynamics read from MusicXML.** Numbered by Dann 2026-10-01 02:39. After N.120. Spec in `OPEN.md`.
- `[ ]` **N.178. Reading tempo words and dynamics from scans and photographs.** Numbered by Dann 2026-10-01 02:39. Widened to the scan reader; first reading by homr shipped `0976735`; tempo words and dynamics from scans are unbuilt. A research item, measured on real pages before any accuracy is promised. After N.177. Spec in `OPEN.md`.
- `[ ]` **N.175. Video walkthroughs, English and French, on an Ilya YouTube channel.** Numbered by Dann 2026-10-01 01:15. Made from the finished build; the Guide links to them. Spec in `OPEN.md`.

### Numbered 2026-09-24, evening

- `[ ]` **N.173. How Insights chooses what to say: the curation rules.** Numbered by Dann 2026-09-24 23:45, a living draft, deliberately not ruled. 2026-09-25: seven sections on how Insights speaks ruled into `PRODUCT.md`; the rules themselves still a living draft, `../sessions/draft-curation-rules_r1_2026-09-24.md`; spec in `OPEN.md`.

### Numbered 2026-09-23

- `[ ]` **N.168. Insights intake: filling the three stores.** Numbered by Dann 2026-09-23 17:29, *"we should engage in it ASAP."* The plan is `~/Documents/Voice Pedagogy Library/Insights Research/plan-intake_r1_2026-09-23.md` (seven steps: condition map, frequency run, coverage audit, targeted extraction, composing, Dann's vetting, encoding and tests), resting on the five Insights principles ratified the same afternoon (`PRODUCT.md`, "What Insights is for" to "How Insights stays trustworthy"). Steps 1 to 3 done, step 2 shipped `10e090c`, step 4 under way. Spec in `OPEN.md`.
- `[ ]` **N.170. Outside eyes: refine Ilya with singers and outside reviewers.** Numbered by Dann 2026-09-24 15:54; placed by Dann 2026-09-24 21:03 in weeks 5 and 6 (`SCHEDULE.md`). Seven steps, spec in `OPEN.md`; the review packet is step 2.

### Numbered 2026-09-22

- `[ ]` **N.163. Ilya shows a singer a word that is not on the page.** Ruled in by Dann 2026-09-22 from N.146's walk finding 4, on the desk's recommendation that it meets the freeze rule's false-statement test. The OCR read «То» as «Го», and Transcription drew it as `'go` with the gloss "go". Spec in `OPEN.md`. NOT ESTABLISHED: whether the fix belongs at the OCR layer, at the dictionary seam, or in how an unknown word is presented.
- `[ ]` **N.166. A stored scan may need the page reader to redisplay.** DESK DEFAULT number, found 2026-09-22. Established real and measured by Code 2026-09-22: `ScoreUploader.svelte:802` restores by calling `handleFile(file, restore.answers)`, which re-reads the page (one-page PDF: 3.8 s to 61.3 s). Reloads are fast after the first since `bbe524b` (first reload 44 s, later 0.4 s; QUEUE row 38); the first-reload cost remains, and row 13's measure is still owed. The string says "This will only happen once."

### Numbered 2026-09-21

- `[ ]` **N.162. A caret and a note compete for the same thumb.** DESK DEFAULT number, split off at N.153's close on Dann's ruling to close N.153 rather than hold it open for this. Measured by Code 2026-09-21: a caret's hit centre sits 15.6 to 21.4 px from the nearest note's hit centre, and `nearestTarget` pools notes and carets by nearest centre, so the catchment round a caret is about eight to ten pixels. A different mechanism from N.153's spacing (caret-to-caret now clears 44 px). Clause 13's literal words are met and its reasoning is not. NOT ESTABLISHED: whether a note must stay tappable inside Corrections. Clause 3's fallback condition may be live, and Dann hears about it before a chip row is built. Spec not yet written.
- `[ ]` **N.160. The work, and its two views.** DESK DEFAULT number; the model is Dann's (`PRODUCT.md`). Steps 1 to 3 closed 2026-09-21 (`1d18514`, `2fb7516`, `46ac52f`, each walked); the heal wrote 14 of his 96 seats and the dry run reads 91 address, 1 rejected, 4 unfound. Steps 4 and 5 wait until after 2026-10-30. Spec in `OPEN.md`, plan `../sessions/memo-n160b-the-approach_r1_2026-09-21.md`. The deferred ruling is still not asked: five notes, all «одинокая», which Code reads as possibly blocked by a seat that already holds the word; settle that before putting it to Dann.

### Numbered 2026-09-16

- `[ ]` **N.92. Notation editing.** Numbered by Dann 2026-08-24. Slices 1 to 3 shipped, insertion included; the caret reach is drawn (N.153 owned the phone). Open: the four singer's marks, tie to the note before, and the page flag for a measure left over. Spec `../sessions/spec-n92-edit-surface_r1_2026-09-17.md`, audit `../sessions/memo-n92-edit-audit_r1_2026-09-17.md`.
- `[~]` **N.152. Playback of the Markup.** LATER, its own cardinal, asked for by Dann 2026-09-17. Spec in `OPEN.md`.

### Numbered 2026-09-14

- `[ ]` **N.141. The squircle has no grammar.** The height rule closed 2026-09-21, `6101e01`, walked (*"Yes this is ideal"*); Dann amended his own one-height ruling on 2026-09-20 to get it (`OPEN.md` §N.141). Open: the squircle across a tie (no longer waits on N.142; counted zero 2026-09-24; no week carries it), and the viewBox clamp binding on two notes. DESK DEFAULT number. Spec in `OPEN.md`, including the permission to re-engrave the measure for the loupe and its cost. **His ruling of 2026-09-14, "I don't want Ilya dropping hyphens", sits at `OPEN.md:1396` inside this spec and must be rehomed before N.141 closes (`OWED.md`).**
- `[ ]` **N.140. The loupe guarantees a stave space, and scrolls rather than shrinking below it.** Dann's own design, ruled 2026-09-14, over the desk's recommendation to do nothing. Mostly built (code audit 2026-09-24, recorded on his instruction: *"That's great news, please update our records"*); only the sideways scroll against a syllable tap remains (`OPEN.md` §N.140). He owes the floor in CSS pixels, and whether the scroll may take a gesture on a surface where the swipe dismisses and the tap places a syllable.
- `[ ]` **N.135. The page reader reads the text underlay.** Ruled by Dann 2026-09-14. **Ruled a priority by Dann 2026-10-14 02:44**; the text it builds to is `OPEN.md`, "THE TEXT UNDER THE NOTES: A MIXED DEFAULT". Cost measured in `../sessions/memo-n135-ocr-measurement_r1_2026-09-14.md`. N.180's notes sit under it in `OPEN.md`. N.184 and row 81's row reader lean on it.

### Older open residue

- **Nothing blocks the beta** (2026-08-21): N.67, N.72 closed; N.58 (MIDI import) deferred by Dann 2026-08-21; N.59 (the reader in the browser) parked at tier 2, answered no, 2026-08-18. Still open inside them: N.59 step 3, the brace rule, is `WRITTEN` and not `DONE`; a singer on Chrome for iPhone can never install Ilya to the home screen (Dann to rule). Full accounts in `../sessions/LOG.md` block 10; the closed and parked table in block 9.
- **The visible list, built only if a day finishes early:** N.45's remainder · N.51 · N.17 · N.19 · N.61 · N.6. (The watch band's header was listed here as English in French mode; struck 2026-10-14 00:47 as stale: « À considérer », ruled by Dann 2026-09-28 19:48, is in the tree since `8127e01` at `apps/web/src/lib/i18n.ts`, key `watch.header`, drawn through `T()` at `MarkupPane.svelte:1032` and `:1034`, pinned by `watchlist.test.ts:557`. Dann re-ruled 2026-10-14 00:44 that it must offer French in French mode, which the tree already does.) **N.27** has a home in the tree as a comment at the reporting seam (`library.ts`, `Library.save`), recorded by N.67 step 6 and deliberately not built: when N.27 is built, `profileStore.saveStore` (`profileStore.ts:281-289`) routes through that seam; it is the last catch-and-drop of its kind. **N.28** ships on N.67's step 5 binder.
- Open work the rulings audit found not truant (N.84, N.120, N.123, N.122, N.115, N.117, the poem-box warning) is listed in `QUEUE.md`, "Open work, not truant".

---

## THE SCHEMA

1. Only blocking work gets built.
2. A new cardinal displaces a named one or waits. Say which.
3. Half of every build day is reserved for what the previous day's walk found.
4. Every build day ends in a deploy and a walk.
5. N.48 may be unclosable; it needs a `[u]` that fails.

---
*r1 draft of 2026-10-12, from `STATE.md` as of that date. What moved, and where, is in `../sessions/tidy-r1_2026-10-12/CHANGELOG_r1.md`.*

> **The tidy, 2026-10-12 about 14:50.** `CONTRACT.md`, `STATE.md`, `QUEUE.md`, and `README.md` were restructured by Fable into these shapes (drafts and change log `../sessions/tidy-r1_2026-10-12/`); everything moved went verbatim to `CONTRACT-archive.md`, `STATE-archive.md`, and `QUEUE-archive.md` beside them. Dann deferred the administrative choices to the desk at 14:48 (*"it is a managerial and administrative issue that I am happy to defer to you. If you need my ratification, you have it."*, typing corrected). The pre-tidy originals are in git history; the folder `_pre-tidy-2026-10-12/` is not on disk (desk check, 2026-10-14).