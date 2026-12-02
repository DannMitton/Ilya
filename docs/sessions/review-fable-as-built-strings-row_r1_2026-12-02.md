# Review, as built: the strings row (`cloud-lane-96` at `f4a1587d`)

Fable, 2026-12-02. Read-only. Every file was read with `git show <sha>:<path>`; the stale working tree was not read. Lane over `Shane` at `a2b3d8b5`, brief `docs/sessions/brief-code-strings-row_r2_2026-12-01.md`.

## Verdict: MERGE

No blocking fix. Six non-blocking notes follow, two of them French and therefore Dann's.

## 1. The ratified text in the tree is the ratified text

Compared by script, string equality, against `a2b3d8b5:docs/memory/OPEN.md`.

- **French caption**, `OPEN.md:5576` against `GuideContent.svelte:183`: equal, 544 characters each. Five U+2019, no U+0027, no stray no-break space (the caption has no colon, so none is owed).
- **French alt**, `OPEN.md:5577` against `GuideContent.svelte:182`: equal, 101 characters.
- **English alt**, `OPEN.md:5578` against `GuideContent.svelte:492`: equal, 100 characters.
- **`intake.pdf.noText`**, `i18n.ts:1011`: « S’il s’agit d’une image de l’imprimé » matches the table row at `OPEN.md:5588`. The apostrophes are written as `’` escapes, which is that line's prior convention and the same character at run time.
- **`upload.status.readingPage`**, `i18n.ts:1162`: « Lecture de l’imprimé… » matches `OPEN.md:5589`, with U+2019 and U+2026.
- **`storage.none`**, `i18n.ts:1666`: « ne survivra pas à la fermeture de cet onglet » matches `OPEN.md:5590`.
- **The 20:49 strings**, `i18n.ts:1201`, `:1203`, `:1623`: "Reload Ilya and try again" / « Rechargez Ilya et réessayez » and "when you close this tab" / « lorsque vous fermerez cet onglet » match the ruling's paragraph at `OPEN.md:5474` to `:5476`.
- The three desk-owned English fragments ("a picture of the print", "Reading the print…", "will not survive closing this tab") read as r2's tables say.

Nothing is altered. The diff outside the report is 11 lines removed and 11 added, each one a line the brief names.

## 2. Figure 25: the two languages now agree in content and register

Sentence by sentence, `GuideContent.svelte:493` against `:183`: dictionary glosses accurate but lifeless; click Dictionary to edit; twenty characters, shown in place of the automatic gloss; the gloss sits under the word and replaces the dictionary entry; glosses survive re-transcription and print, and are dropped if the word changes. A French reader learns all five things an English reader learns. The voice matches: direct address, imperative « Cliquez » for "Click", the tab named « Dictionnaire » as at `:178`. « Votre glose » for "A custom gloss" and the present tense for "will appear" are idiom and delivery, which the 22:19 ruling allows (`PRODUCT.md:933`). **Parity holds for this figure.**

Two small asymmetries, neither a parity failure:

- The French alt drops "custom" (`:182` against `:492`). Ratified as written; already noted at r1.
- The English figure now says "the page" in its alt (`:492`) and "the paper" twice in its caption (`:493`). That is the ratification's own shape and the caption belongs to the ten-"the paper" row. The French figure is internally consistent on « la page ».

## 3. Does the new French read as French

These are judgements, not measurements.

- **« Lecture de l’imprimé… »** reads as native status-line French. No concern.
- **« à la fermeture de cet onglet »** and **« lorsque vous fermerez cet onglet »** are natural, and the future after « lorsque » is correct.
- **« une image de l’imprimé »** is intelligible and a little stiff: the definite article presumes the singer already knows what « l’imprimé » names, and at intake she has not met the Loupe. The English "a picture of the print" presumes the same, so the two agree. Acceptable as ratified.
- **« sans vie dramatique »** is good French and better than the calque it beat.
- **« Les gloses personnelles » against « gloses personnalisées » at `:109`.** A French singer will read these as two wordings of one thing, not two things, since `:109` is seventy lines up in a different section and « votre glose » bridges them. It is a small inconsistency, not a confusion. **Non-blocking, Dann's as French:** if one is to win, « personnalisées » matches "custom" more closely.
- **One thing I had not flagged at r1, non-blocking, Dann's as French.** The caption says the gloss appears « sous le mot », and one sentence later speaks of « le mot sous la glose » (`:183`). The English has the same reversal ("beneath the word", then "the specific word beneath a gloss", `:493`), so parity holds, but in French the two phrases sit closer and contradict each other spatially. A draft for him, not for the lane: « sauf si le mot auquel la glose se rattache change d’une transcription à l’autre ». The English would want the same repair.
- Minor taste: the caption uses « paraît » three times where the Guide's own `:206` uses « apparaît à l’écran ». Not wrong.

## 4. The two Playwright pins

Both are edited correctly (`heic-offline.test.ts:77`, `heic-reader-path.test.ts:16`), and the observe loop at `heic-reader-path.test.ts:68` reads the same constant, so it follows.

**They remain meaningful, and a stale second branch could never have hidden a defect.** `scan.ts:81` sets `preparingReader` before any read begins and `scan.ts:88` sets `readingPage` only after the first non-models stage, so the first branch is on screen first in every run. The second branch covers the case where the first line has already left when Playwright polls. A stale second branch would therefore produce a false failure (a timeout) in that case, never a false pass.

**The lane's question is partly answerable from the tree.** At `a2b3d8b5` the second branch matched the live string, so neither pin was stale before this lane. Whether either test passes at all is NOT ESTABLISHED: both need a production build and a Playwright run, and none was made.

One further observation, older than this lane: `ScoreUploader.svelte:637` prefers the wait's own line over `T(ui.key)`, so "Reading the print…" shows only while that line is null. How long that is on screen is NOT ESTABLISHED.

## 5. Nothing was touched that r2 said to leave alone

- **Guide.** "the paper" lower-case goes from 10 to 9 and « le papier » from 3 to 2 between the two commits. The one of each that left is the alt text, which the brief names as the one place they change. "The paper" (3), "the Paper" (3), and « le Papier » (2) are unchanged.
- **`i18n.ts:914`, `:925`, `:1163`, `:1177`, and `loupe.apertureResize` (`:752`)**: not in the diff; read at `f4a1587d` and standing as before.
- **`docs/memory/`**: zero files in the diff.
- No key renamed or added.

## 6. Gate 4's count: the lane's inference is sound

Read from the tree, not run. The web tests hold exactly five conditional skips: four `it.skipIf(!havePython)` at `burg.test.ts:30`, `:31`, `:59`, `:80`, and one `describe.skipIf(!REAL)` at `heic-decode.test.ts:130` with one `it` at `:131`. `havePython` is `import numpy, scipy` exiting 0 (`tools/n200-score/burg-fixtures.ts:18`). With scipy present: 1 skipped. With scipy absent: 5 skipped. That is the recorded `7123 | 1` (`STATE.md:19`) and the lane's `7119 | 5`, total 7124 both times. The lane's doubt came from the comment at `burg.test.ts:6` saying "Tests 1 and 3", which are two describe groups of two tests each.

**Established by static count; not established by an itemised run.** The lane changed nothing under `lib/voice`.

## Non-blocking notes for the desk

1. « le mot sous la glose » after « sous le mot » (`GuideContent.svelte:183`, and the English at `:493`). French, his.
2. « personnelles » against « personnalisées » (`:183`, `:109`). French, his.
3. The six changed `i18n.ts` lines carry no provenance comment, where neighbours such as `:1164` name their ratification. `OPEN.md` is the home, so this is a convenience.
4. `preparingReader` (`:1163`) still says "off your page" / « sur votre page » immediately before "Reading the print…". Already recorded as owed.
5. Neither pin matches "Reading your score · page", the line that replaces both strings once a page starts (`wait.ts:54` to `:57`). Older than this lane.
6. The «ё» lesson is gone from the Guide and its home is recorded as owed at `STATE.md:29`. It survives in `LearnContent.svelte` in some form (7 grep matches for stress wording); whether that covers the lesson in both languages is NOT ESTABLISHED.

## Not established

- Whether the two Playwright tests pass. No build, no run.
- Gates 3, 4, and 5 are the lane's reported figures; none was re-run here.
- How long "Reading the print…" is visible to a singer.
- How any French singer reads these lines. Section 3 is one reader's judgement.

## Terms

None coined. « l’imprimé », "the print", and the three-meanings framing are adopted from `OPEN.md`.
