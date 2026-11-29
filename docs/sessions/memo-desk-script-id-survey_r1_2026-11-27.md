# Memo: script identification literature, Cyrillic against Latin (desk helper, Sonnet)

2026-11-27. Research only. No source changed, nothing committed to git. Answers the brief r2 (md5 075ec600).

## Reading record

READ IN FULL (four, the cap), from the primary PDF or HTML, not from abstracts or snippets:

1. Brodić, Milivojević, Amelio (2015), arXiv 1507.04908, 9 pages. Full text from arxiv.org/pdf.
2. Rashid, Shafait, Breuel (2010), DAS '10, 4 pages. Full text from the www-live.dfki.de PDF. (The www.dfki.de host returned a Cloudflare challenge page to curl; a first WebFetch summary of it was not used for any claim below. Every Rashid claim here is from the PDF text.)
3. Brodić, Milivojević, Maluckov (2013), Scientific World Journal 2013:896328, PMC3872444. Full text from the PMC HTML. Found in search; it is the earlier paper behind the 2015 one.
4. Fujii, Driesen, Baccash, Hurst, Popat (2017), arXiv 1708.04671. Full text read except the summarizer equations and figures.

NOT READ IN FULL: Spitz (1997, IEEE TPAMI 19(3), paywalled, cited as [14] in Rashid); Hochberg et al. (1997, TPAMI 19(2), same method as excluded patent 5844991; paper itself not excluded, not read); Ghosh, Dube, Shivaprasad (2010) "Script recognition, a review", TPAMI 32(12); Brodić et al. (2014) "An approach to the script discrimination in the Slavic documents", Soft Computing; Busch, Boles, Sridharan (2005), TPAMI 27(11); Singh and Jawahar (2015), ICDAR. These are listed for Dann to fetch.

Seen and set aside for scope: Ul-Hasan et al. (ICDAR 2015) tests English and Greek only; Dhanya and Ramakrishnan (DAS 2002) tests Indian scripts against English; the UMIACS word-level Gabor paper tests Arabic, Chinese, Hindi, Korean against Latin. None reports a Latin or Cyrillic result of its own that qualifies. Not read in full; scope judged from a search-result summary and a fetch summary.

## Gap 1: an absolute per-row or per-word test

NOT ESTABLISHED for period print at line or word level with a reported accuracy. What exists:

**Feature family A, zone-type coding (Brodić 2013, 2015).** Each letter is typed S (middle zone only), A (reaches upper zone), D (reaches lower zone), or F (all zones) from its position against the baseline and x-height lines (2013, Section 2.1 to 2.2; 2015, Section 2.1). Features: the share of each type (2013, Tables 3, 4, 7, 9), a grey-level co-occurrence matrix of the type sequence with five descriptors (uniformity, entropy, maximum probability, dissimilarity, contrast; 2013, Section 2.4, Tables 5, 6, 10, 12), and run-length features of the same sequence (SRE, LRE, GLN, RLN, RP; 2015, Section 2.2, equations 5 to 9).

Reported figures, and what each is:
- 2013, Table 4: ascender (A) share is 19.39% in a Latin Serbian document and 1.74% in the same text in Cyrillic. Table 9, ratio Latin to Cyrillic over 10 documents: average 12.21, minimum 8.50, maximum 17.09; criterion "greater than 8". Table 12 and Section 4: margins of uniformity 0.3 and maximum probability 0.5. Dataset: 10 Serbian documents, printed (from PDF) and web, each over 1,000 letters, about 75,000 letters per script in total (Section 3). Unit: whole document. Printed and web text, not scans. The letters are read from a text file and mapped to codes (Section 2.2: "each letter in the text file is replaced"), so this is NOT an image measurement. No accuracy percentage is given. Thresholds were set on the same 10 documents.
- 2015, Section 4: precision, recall, and F-measure 1.0, three classes (Cyrillic, Latin, Glagolitic), 15 test documents after 100 training documents (Section 3). Unit: whole document. The paper does not say how letter types are obtained from an image (NOT ESTABLISHED). The values in Tables I to III did not survive text extraction and I did not view the page images. Classifier is a genetic-algorithm clustering (GA-ICDA), so this is not a threshold on one feature. Text says GLN and RLN overlap between scripts and SRE, LRE, RP do not (Section 4).

**Feature family B, learned shape (Rashid 2010).** Raw 40 by 40 pixel connected components into a CNN with two convolutional layers (4 and 8 feature maps) (Sections 2.2, 2.3). Table 1, test set, 22,130 components, seven ancient documents: Greek 95.16%, Latin 97.58%, overall 96.37%, then 98.40% after a left-right neighbour majority vote (Latin 99.15%). Unit: connected component, not line or word. Scripts: Greek against Latin. Print or handwriting is NOT STATED in the paper. Not Cyrillic. The abstract claims 100% at block level; the body contains no block-level experiment. The text gives Greek as 96.4%, which is the validation figure in Table 1; the test figure is 95.16%.

**Feature family C, recognizer-level (Fujii 2017).** Line image, height fixed at 40, grey, into an inception-style CNN encoder plus a "Gate" attention summarizer (Section III). Table IV, books horizontal, line-level script error: Cyrillic 1.3% (Gate) against 3.6% (Base, the per-character vote heuristic); Latin 1.1% (Gate) against 0.4% (Base). Dataset (Table II): 24,088 Cyrillic lines in 28 languages and 61,883 Latin lines in 163 languages; 82K of the 183K horizontal-book test lines are synthetic; non-Latin training is synthetic. Scripts: 30. Modern book print, not period, not Russian pre-reform. Table III, Cyrillic confused with Latin: 4.2% (Base) and 1.8% (Gate); this does not reconcile with Table IV's 3.6% and 1.3% total error, and I did not resolve it.
Cost: "close to 3 million weights" (Section III-D). HELPER'S INFERENCE: about 12 MB at 32-bit, about 3 MB at 8-bit. Milliseconds per row: NOT ESTABLISHED, not reported. No model is released; Ilya would have to train one (HELPER'S INFERENCE).

The field does not start from either T1 or T2. Nothing read uses the relative position of two lines (T1). Family A is the nearest relative of T2 (share of letters leaving the middle zone) but works on letters from text, at document scale.

## Gap 2: what breaks a shape or connected-component test

- All-capitals: 2013, Table 3: capitals are 93.33% A in Latin and 90.00% A in Cyrillic, against 43.33% and 6.67% for small letters. The ascender contrast vanishes. Derived from the paper's own letter table, not measured on images.
- Touching or broken characters, smudge: Rashid, Section 4: most errors attributed to this noise; the CNN is "sensitive to the object shapes in terms of slight variations". Rashid removes components at or below 0.7 of the median height and width (Section 2.1), which would discard dots and some Cyrillic diacritics.
- Lookalike glyphs: Fujii, Sections V and VI: Cyrillic has many characters that look like Latin; Base's per-character vote gave 49.5% script error on Cyrillic photos (Table IV), against 28.7% for Gate.
- Italic, Fraktur, short rows, pre-reform Cyrillic, clipped scans: no source in the four papers tests any of them. NOT ESTABLISHED. 2013 assumes "well-formed" printed text (Section 2.1); its shortest document is 1,231 letters (Section 3). HELPER'S INFERENCE: a share of about 19% against 2% needs enough letters to be stable; a 25-letter row expects about 5 ascender-class Latin letters against about 0.5 Cyrillic, so one miscounted component moves the row.
- Pre-reform ascenders (the desk's unsourced assertion): no source. 2013, Table 4 gives a modern Serbian Cyrillic baseline of 1.74% ascender-class letters. HELPER'S INFERENCE: pre-reform final ъ and ѣ add ascender-class glyphs, so the Cyrillic share rises above that baseline; the size of the rise is unmeasured.

## Gap 3: a system with one lyric line

No read paper needs a sibling. Fujii classifies each line alone and assumes one script per line (Section I, Section VI). Rashid classifies each component alone, then smooths within the line. Brodić works per document. So an absolute classifier handles the single-line case by construction. What is NOT ESTABLISHED is accuracy on rows of period-print length. The pairwise tests T1 and T2 have no counterpart in the literature read.

## Gap 4: page-internal calibration

None of the four uses it. Brodić sets fixed thresholds on its corpus (2013, Table 9, Section 4). Rashid's only adaptive step is a neighbour majority inside the line, 96.37% to 98.40% (Table 1), at the component level, not a page prior. Page-internal calibration with a reported gain: NOT ESTABLISHED; I did not search beyond these sources.

## Tesseract script detection from tesseract.js

`worker.detect` performs OSD (orientation and script detection) and "requires a worker with code and language data that supports Tesseract Legacy"; set `legacyCore` and `legacyLang` to true in `createWorker` (tesseract.js 5.1.1 docs/api.md, read in full). Size, measured by HTTP Content-Length on 2026-11-27: `osd.traineddata` 10,562,874 bytes (tessdata main) and 10,562,727 bytes (tessdata_fast); gzipped copy on the tesseract.js tessdata host 4,320,198 bytes. The legacy core wasm adds an amount NOT ESTABLISHED. Whether OSD gives a reliable answer on a single text line, and whether it returns Cyrillic as a script: NOT ESTABLISHED (not read; HELPER'S INFERENCE from its page-level design that single rows are weak).

## Recognizer-level routes, costed

- Cyrillic model's own confidence on a Latin row: no paper found that measures it. Closest: Fujii's Base, which votes on per-character script codes from an OCR model (Table IV, Cyrillic 3.6%, Latin 0.4% line error on modern books). Extra model size: none, the model is already shipped. Milliseconds per row: NOT ESTABLISHED. HELPER'S INFERENCE: tesseract.js exposes per-word confidence, so the signal is available without new files.
- Second pass with a small Latin model: `eng.traineddata` in tessdata_fast is 4,113,088 bytes (measured). It covers English only; German, French, and Italian rows need further files. The script-level `Latin.traineddata` is 89,384,811 bytes and `Cyrillic.traineddata` is 29,252,466 bytes, both over the 20 MB cap. Milliseconds per row: NOT ESTABLISHED. No paper read compares two reads.
- Learned line classifier (Fujii): about 3 million weights, see Gap 1.

The field's only measured line-level Cyrillic-against-Latin result is recognizer-level or learned. The desk's image-level preference rests on cost, not on a field finding.

## Gap 5: features that run in a browser with no model file (all HELPER'S INFERENCE)

1. Ascender, descender, and full-height shares of a row's connected components against that row's own x-height band (family A; this is T2's family). HELPER'S INFERENCE: runs in a browser from a binarized row; no model.
2. Grey-level co-occurrence descriptors of the S, A, D, F sequence (2013, equations 4 to 11). HELPER'S INFERENCE: a 4 by 4 matrix; no model.
3. Run-length features SRE, LRE, RP of the sequence (2015, equations 5 to 9). HELPER'S INFERENCE: closed-form; no model.
4. Rashid's size-median noise filter and left-right neighbour majority vote (Sections 2.1, 2.4). HELPER'S INFERENCE: no model; needs a per-component label from some source.
Features 2 and 3 only work if letters or components are typed first; typing from pixels is not described in either Brodić paper.

## Engraving convention

One search on bilingual vocal-score engraving and translation placement returned nothing on point. NOT ESTABLISHED. Stopped as instructed.

## Not established, summary

Period-print line or word accuracy for any Cyrillic-against-Latin test; effect of italic, Fraktur, pre-reform, short rows, clipping; page-internal calibration gain; line-level OSD reliability and legacy-core size; milliseconds per row for every method; how Brodić obtains letter types from images; Table I to III values of the 2015 paper; the Table III against Table IV mismatch in Fujii.

## Files saved to ~/Downloads/_desk-script-id-2026-11-27/

Brodic_D (2015), Rashid_SF (2010), Fujii_Y (2017) as PDFs. Brodić (2013) is PMC HTML only; no PDF was retrievable.
