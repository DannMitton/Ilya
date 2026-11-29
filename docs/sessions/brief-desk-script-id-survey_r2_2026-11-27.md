# Brief r2 (desk helper, Sonnet): the script-identification literature, scoped

2026-11-27, written by the desk (Opus 5). Cap 180,000 tokens. RESEARCH: one memo, no source changed.
Supersedes r1 (md5 `1458d2e3`), which Fable returned **DO NOT SEND** on with four blockers; its review says an r2
fixing them may send without a further review. All four are applied, and the section at the end says how.

## The problem

Ilya reads scanned Russian art-song prints, many of which pair a Russian underlay with a singing translation in
Latin script (German, French, English, Italian). Ilya's page reader holds ONE Tesseract model and it is Cyrillic
only (`UNDERLAY_LANG = 'rus_prereform_r2_29000'`, `apps/web/src/lib/omr/underlay-recognize.ts:31`, used `:120`), so
it transliterates a Latin line into Cyrillic letters, and a text-level test downstream of that is reading Ilya's own
corruption. The Russian is pre-reform (ѣ ѳ ѵ і). **DESK ASSERTION, UNSOURCED: pre-reform Cyrillic carries more
ascenders than modern Cyrillic.** Treat it as a claim to check, not a premise.

## What is open, and what is NOT closed

**The desk prefers an image-level test, run on the row's pixels before any recognizer. That is a preference, not a
finding, and it rests on ONE measured text-level test** (dictionary share, which fails: it scores a Latin row above
the printed Russian line in 18 of 80 cases). **Two text-level routes have never been measured and you must report
them if the field favours them:**
- the Cyrillic model's own confidence on a Latin row (no `confidence` or `.conf` appears in `underlay-recognize.ts`, so Ilya does not surface it today);
- a second pass with a small Latin model, comparing the two reads.
**Report any recognizer-level method you find, costed in MB of model and milliseconds per row.** Also answer
specifically: **does Tesseract expose script detection (OSD or equivalent) usable from tesseract.js, and at what size?**

## The desk's two candidate tests, measured on ONE page

Alyabyev, «Соловей», Jurgenson, page 4, 16 systems, 400 dpi, one press, one font. **Both are the desk's own
inventions, both have known defects, and neither is a baseline you must beat. If the field would not start from
either, say so plainly.**

**T1, SEATING OFFSET.** The top of each lyric line's body, in staff spaces below its own staff's bottom line, found
from ink with the same method for both lines. Russian 0.94 to 1.71; Latin 3.18 to 4.56; gap 1.47 spaces, 16 of 16.
**Its real content on this page is ORDINAL: the Russian is the upper line. n is 1 for the convention, not 16.**
Untested: whether lyrics ever drop to clear low notes, which would push a Russian line into the Latin range.

**T2, SHAPE.** The fraction of a row's connected components reaching outside the line's core body. **No absolute
threshold separates the groups.** As a within-page pairwise comparison it is right on 15 of 16; the failure is
system 16 and **its cause is NOT ESTABLISHED** (the desk earlier blamed Ilya's band edge; the script never applies
the band, so that was co-occurrence). Two of the 15 wins are thin. One Latin language only: German.

## The named gaps. Answer these, in this order

1. **Is there an ABSOLUTE per-row or per-word script test, Cyrillic against Latin, needing no sibling row and no
   page-level calibration?** Name the FEATURES it uses, separately from any classifier they feed, and give the
   reported accuracy at TEXT-LINE or WORD level, never page level.
2. **What is known to break a shape or connected-component test like T2?** All-capitals lines, italic and Fraktur
   faces, short rows, archaic or pre-reform Cyrillic, degraded or clipped scans.
3. **What does a method do with a system holding only ONE lyric line** (Russian alone, or Latin alone)? T1 and T2 as
   pairwise tests have nothing to compare there, and this decides what Ilya can build.
4. **Is page-internal calibration used** (classifying a page's ambiguous rows from its confident ones), and with what
   reported gain?
5. **Which of the features you report run in a browser with NO model file?** This is your inference and must be
   labelled as such every time.

**Engraving, not script identification, and keep it short:** is there a documented convention in Russian or European
music engraving for where a singing translation sits relative to the original? A count of which line sits uppermost
in bilingual prints is worth more than an assertion. If you find nothing, say NOT ESTABLISHED and stop; do not hunt.

## Constraints

- Ilya is a browser app and already ships a 7,827,478-byte Tesseract model, with a 2,679,598-byte `rus.traineddata.gz`
  beside it; **whether both ship is NOT ESTABLISHED and does not change your answer.** Any method needing a model
  file is costed in MB or it is not reported. A feature computable from a binarized row image with no model is worth
  far more to us than a better-scoring method with a model behind it. Nothing over about 20 MB.
- Period prints, roughly 1850 to 1917, Russian presses, 400 dpi greyscale.
- Line-level and word-level only. Page-level script ID does not help: every page here is mixed.

## Read these two in full FIRST, then go past them

The desk holds both as snippets only, and they are the nearest prior art to T2:
- Rashid and Shafait et al., connected-component level multiscript identification from ancient document images (DFKI, DAS 2010).
- Brodić et al., analysis of the South Slavic scripts by run-length features of the image texture (arXiv 1507.04908), which separates Cyrillic from Latin on old Balkan books.
Spitz's concavity work is the third if you can reach it.

## Do NOT spend tokens on

General OCR surveys; character recognition accuracy; handwriting; scene text; language identification as distinct
from SCRIPT identification; any model over about 20 MB; re-deriving T1 or T2. **US patents 5844991, 6005986, 8744171
and 9141607 are excluded.** Scripts other than Latin and Cyrillic are excluded unless the paper reports a Latin or
Cyrillic result of its own; a claim that a method "generalizes" is not enough.

## Reading standard, and it is not negotiable

A search snippet or an abstract is never the source of a claim.
- **Read in full at most FOUR papers.** Everything else is marked NOT READ IN FULL.
- **Every accuracy figure carries:** the paper's table or section number, the dataset, the unit (line or word), print
  or handwriting, and which scripts were tested.
- **Every "known to break" answer carries a source, or the label HELPER'S INFERENCE.**
- **Browser feasibility is always HELPER'S INFERENCE.** Label it every time.
- **Each of your ranked papers carries READ IN FULL or NOT READ.** Paywalled items are NOT READ and are listed for
  Dann to fetch.
- Save a PDF of anything read in full to `~/Downloads/_desk-script-id-2026-11-27/` via `device_commit_files`, named
  `Surname_I (Year) - Title.pdf`.

**NOT ESTABLISHED beats a complete invented answer.**

## Return

Write the memo to `/Users/dannmitton/Desktop/ilya-rewrite/docs/sessions/memo-desk-script-id-survey_r1_2026-11-27.md`
via `device_commit_files`. Return in your final message UNDER 1,000 WORDS: one answer per numbered gap, at most five
papers ranked by what each buys us with one line each, any feature implementable with no model, what you could not
establish, and your token cost. Do not paste the memo into the message.

## What changed from r1, against Fable's review

| Fable's blocker | What r2 does |
|---|---|
| 1. The premise closed the cheapest alternatives | The image-level preference is restated as a preference, the two unmeasured text-level routes are named and must be reported, and Tesseract's own script detection is a named question |
| 2. The do-not-read list barred the unread foundations | Rashid and Shafait, Brodić, and Spitz move to READ IN FULL FIRST. The four patents stay excluded |
| 3. T2's failure was given an unsupported cause | System 16 is named as the failure and its cause is marked NOT ESTABLISHED |
| 4. Gap 2 was not a literature question | Cut from the numbered gaps and redirected to engraving sources, with an instruction to stop at NOT ESTABLISHED |

Amendments applied: gaps 1 and 5 of r1 merged; r1's gap 4 reworded without the lead; the single-lyric-line question
added as gap 3; T1 and T2 presented as candidates with defects rather than a baseline; the pre-reform ascender claim
marked as an unsourced desk assertion; the "generalizes" loophole closed; the anti-snippet requirements written out;
full reads capped at four; the model-size figure stated with both files and marked NOT ESTABLISHED.

**Recorded and not taken, Fable's own DESK DEFAULT recommendation:** measure T1 and recognizer confidence on the
other staged pages before spending this survey. Dann ruled at 11:06 to execute the survey now.
