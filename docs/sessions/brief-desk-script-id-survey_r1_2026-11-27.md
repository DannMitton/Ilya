# Brief (desk helper, Sonnet): the script-identification literature, scoped to two tests we already have

2026-11-27, written by the desk (Opus 5) for Ilya. Cap 180,000 tokens. This is RESEARCH. It writes one memo and
changes no source.

## The problem, in one paragraph

Ilya reads scanned Russian art-song prints. Many pair a Russian underlay with a singing translation in Latin script
(German, French, English, Italian). Ilya's page reader holds ONE Tesseract model and it is Cyrillic only
(`UNDERLAY_LANG = 'rus_prereform_r2_29000'`, `apps/web/src/lib/omr/underlay-recognize.ts:31`, used `:120`), so it
transliterates a Latin line into Cyrillic letters and then cannot tell it from Russian. Every text-level test
therefore reads destroyed evidence. **The test must run on the row's IMAGE, before any recognizer sees it.** The
Russian is pre-reform (ѣ ѳ ѵ і), which matters: it carries more ascenders than modern Russian.

## The two tests we already have, measured today on one page (Alyabyev, «Соловей», Jurgenson, p. 4, 16 systems)

**T1, SEATING OFFSET.** The top of each lyric line, measured in staff spaces below its own staff's bottom line.
Russian 0.99 to 1.50; Latin 2.62 to 3.84; gap 1.12 spaces, no overlap, 16 of 16 correct.

**T2, SHAPE.** The fraction of a row's connected components reaching outside the line's core body. Russian mean
0.221, Latin mean 0.462, but the ranges overlap (Russian 0.126 to 0.673, Latin 0.183 to 0.613), so there is NO
absolute threshold. As a WITHIN-PAGE comparison it is right on 15 of 16 pairs; its one failure is the system whose
Russian line Ilya's own band edge cuts through.

Both are the desk's own crude inventions. Both are relative to a page, not absolute. One page, one press, one font.

## The named gaps. Answer these, in this order

1. **Is there an ABSOLUTE per-row script test** (Cyrillic against Latin) that needs no sibling row and no page-level
   calibration, and what accuracy is reported for it at TEXT-LINE or WORD level, not page level?
2. **What is known to break a seating-offset test like T1?** Engraving conventions where a translation sits above the
   original, where verses stack, where offsets vary within one page or between presses.
3. **What is known to break a shape test like T2?** All-capitals lines, italic and Fraktur faces, short rows, pre-reform
   or archaic Cyrillic, degraded or cut scans.
4. **Does anyone bootstrap from a page's own confident rows** to classify its ambiguous ones, and what is that called?
5. **Which features does the field actually use** for Cyrillic against Latin at line level, and which of them run in a
   browser with no model file? Name the feature and its reported accuracy, separately from any classifier it feeds.

## Constraints that decide what is useful to us

- Ilya is a browser app and already ships 7.8 MB of Tesseract model. **Any method needing a model file is costed in MB
  or it is not reported.** A feature computable from a binarized row image with no model is worth far more to us than
  a method with better accuracy and a model behind it.
- Period prints, roughly 1850 to 1917, Russian presses, 400 dpi greyscale rasters.
- Line-level and word-level work only. Page-level script ID does not help: every page here is mixed.

## Do NOT spend tokens on

General OCR surveys; character recognition accuracy; non-Latin, non-Cyrillic scripts except where a method explicitly
generalizes; handwriting; scene text; language identification as distinct from SCRIPT identification; any model over
about 20 MB; re-deriving or re-measuring T1 and T2. **Do not re-read these, which the desk already has as snippets:**
the Rashid and Shafait DFKI paper on connected-component multiscript ID in ancient documents, the South Slavic
run-length-texture paper (arXiv 1507.04908), Spitz's concavity work, and US patents 5844991, 6005986, 8744171,
9141607. Those are the STARTING points; go past them.

## Reading standard, and it is not negotiable

A search snippet or an abstract is never the source of a claim. **Read in full the small number of papers you actually
cite for a value or a method, and mark every other item NOT READ IN FULL.** Say which you read and which you did not.
Save a PDF of anything you read in full to `~/Downloads/_desk-script-id-2026-11-27/` on the Mac via
`device_commit_files`, named `Surname_I (Year) - Title.pdf`.

**NOT ESTABLISHED beats a complete invented answer.**

## Return

Write the memo to `/Users/dannmitton/Desktop/ilya-rewrite/docs/sessions/memo-desk-script-id-survey_r1_2026-11-27.md`
via `device_commit_files`, and return in your final message UNDER 1,000 WORDS: one answer per numbered gap, at most
five papers ranked by what each would buy us with one line each, any feature we could implement with no model, what
you could not establish, and your token cost. Do not paste the memo into the message.
