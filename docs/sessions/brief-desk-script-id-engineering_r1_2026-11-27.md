# Brief (desk helper, Sonnet): how working OCR systems detect script, and what we can adapt

2026-11-27, written by the desk (Opus 5). Cap 180,000 tokens. RESEARCH. One memo, no source changed, nothing committed.
Asked for by Dann 2026-11-27 17:11: *"How does Tesseract recognize a language in print? Where can we draw from to
find/adapt existing solutions to this problem? We are not the only team to work on this, I'm sure"*.

**This is the ENGINEERING counterpart to `memo-desk-script-id-survey_r1_2026-11-27.md`, which covered the academic
literature and its accuracy figures. Do not repeat it.** That pass established: no published absolute Cyrillic
against Latin test at line or word level on period print; the only measured line-level result is a learned model of
about 3M weights (Fujii 2017); Tesseract's `osd.traineddata` is 10,562,874 bytes, 4,320,198 gzipped; `eng.traineddata`
(tessdata_fast) is 4,113,088 bytes; the script-level Latin and Cyrillic models are 89.4 MB and 29.3 MB.

## Ilya's situation, in one paragraph

A browser app reading scanned Russian art-song prints, roughly 1850 to 1917, at 400 dpi greyscale. Many pages pair a
Russian underlay with a singing translation in Latin script. Ilya runs ONE Tesseract model, Cyrillic only
(`apps/web/src/lib/omr/underlay-recognize.ts:31`, used `:120`), so it transliterates Latin lines into Cyrillic.
It needs to decide, per lyric row, whether that row is Cyrillic, ideally before recognizing it. Rows are short, a
handful of words, cut from under a staff. Pre-reform orthography (ѣ ѳ ѵ і).

## The questions. Answer in this order, and prefer source and documentation over prose about them

1. **How does Tesseract's OSD actually decide?** Read `osdetect.cpp` and its headers in the tesseract-ocr/tesseract
   repository, and the project's own documentation. What features does it use, at what granularity (page, block,
   line, connected component), how many samples does it need before it will answer, and what does it return (a
   ranked list, a confidence)? **Quote file and line or the doc's own heading for each claim.**
2. **Can OSD be called per line or per image strip at all**, and is there a documented minimum amount of text?
   If Tesseract itself refuses below some size, that decides whether this route exists for us.
3. **How does Tesseract's ordinary recognition express doubt?** Does the API surface per-word or per-character
   confidence, and is it exposed in tesseract.js? Name the API call and its version.
4. **What do the historical-document OCR projects do about mixed scripts?** Look at, at minimum: **Kraken** and
   **eScriptorium**, **OCR-D**, **Transkribus / READ**, **OCRopus**, and **PaddleOCR**'s language or script
   classifier. For each: does it do script identification, at what granularity, with what model, how big is that
   model, and what licence? **A project that ships a small script classifier is the single most valuable thing you
   can find for us.**
5. **Is there anyone doing this on MUSIC scores specifically**, where lyric rows are short and sit under staves?
   Look at Audiveris, homr, OMR research groups, and any lyric-extraction work. One search; if nothing, NOT ESTABLISHED.
6. **What could we lift?** Rank by what Ilya could actually use: permissively licensed code we could port to
   TypeScript, a model under about 20 MB, or a documented feature set we could implement. Name the licence every time.

## Constraints

- Browser, TypeScript, no server. Ilya already ships a 7,827,478-byte Tesseract model.
- Anything over about 20 MB is reported with its size and then set aside.
- Licence matters: Ilya is free and open source. Name the licence of every candidate; GPL is a problem worth flagging.
- Short rows, a few words, under a staff. A method needing a paragraph is no use.

## Do NOT spend tokens on

Repeating the academic survey above; accuracy papers; handwriting recognition; scene text; language identification
from TEXT (we have no reliable text); general OCR tutorials; LLM or vision-model APIs; anything requiring a server.

## Reading standard

- **Prefer primary sources: source code, API documentation, and repository READMEs, read directly.** For code, cite
  the file and the line or function name. For docs, cite the page and heading.
- A search snippet or a blog summary is never the source of a claim about how something works.
- Model sizes are measured (a Content-Length or a repository file listing), never estimated, or they are NOT ESTABLISHED.
- Anything you infer is labelled **HELPER'S INFERENCE**.
- **NOT ESTABLISHED beats a complete invented answer.**

## Return

Write the memo to
`/Users/dannmitton/Desktop/ilya-rewrite/docs/sessions/memo-desk-script-id-engineering_r1_2026-11-27.md`
via `device_commit_files`. Return in your final message UNDER 1,000 WORDS: one answer per numbered question, then a
ranked shortlist of what Ilya could adapt with licence and size beside each, then what you could not establish, then
your token cost. Do not paste the memo into the message.
