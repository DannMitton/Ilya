# Memo: how working OCR systems detect script, and what Ilya can adapt (engineering pass)

2026-11-27. Desk helper (Sonnet), answering brief-desk-script-id-engineering_r1_2026-11-27.md (md5 7366f344). Research only. No source changed, nothing committed. Counterpart to memo-desk-script-id-survey_r1_2026-11-27.md; the academic figures are not repeated.

Reading standard: code read from a shallow clone or raw file fetched this session (tesseract-ocr/tesseract main, naptha/tesseract.js master, mittagessen/kraken, OCR-D/ocrd_tesserocr, PaddlePaddle/PaddleOCR, ocropus-archive/DUP-ocropy, Audiveris/audiveris, liebharc/homr, scripta/escriptorium). Line numbers are for the files as fetched on 2026-11-27 and will drift. Sizes are Content-Length or a file listing. Inferences are labelled HELPER'S INFERENCE.

## 1. How Tesseract's OSD decides

Source: src/ccmain/osdetect.cpp (Apache-2.0, SPDX header in include/tesseract/osdetect.h).

- Unit of analysis: the connected component (blob), not the line or page. `os_detect()` (L213-258) walks every blob in every text block of the page; `os_detect_blobs()` (L266-310) classifies a sample of them.
- Blob filter (L41-42, L243-254): reject blobs whose long/short side ratio exceeds `kSizeRatioToReject = 2.0`, and blobs shorter than `kMinAcceptableBlobHeight = 10` px.
- Sampling: blobs are drawn in a quasi-random order (`QRSequenceGenerator`, L296), up to `maxCharactersToTry = 5 * min_characters_to_try` (L270, L280).
- Classifier: each blob is classified four times, rotated 0, 90, 180, 270 degrees, with the legacy adaptive classifier (`tess->AdaptiveClassifier`, L327-347). This is why the model must be the legacy-engine data (`osd.traineddata`); `TessBaseAPI::DetectOS` in src/api/baseapi.cpp refuses without `PreTrainedTemplates` and prints "OSD requires a model for the legacy engine, e.g. osd.traineddata".
- Script vote: `ScriptDetector::detect_blob` (L455-555). For each orientation, it walks the blob's ranked choices, keeps the best choice per script, and the blob votes (`scripts_na[i][script] += 1.0`, L522) only if it is non-ambiguous: the best script's choice must beat the next script's choice by more than `kNonAmbiguousMargin = 1.0` in certainty (L503-505, L515-521). Digits stop the walk (L507-511). A blob that looks the same in two scripts (a Latin and Cyrillic o, a, c, e, p) casts no vote.
- Script confidence: `update_best_script` (L78-99), `sconfidence = (first/second - 1) / (kScriptAcceptRatio - 1)` with `kScriptAcceptRatio = 1.3`; 2.0 if the runner-up has zero votes. Index 0 ("Common") is skipped. Early stop when `sconfidence > 1` (`must_stop`, L557-560), and only after more than `min_characters_to_try` blobs (L299).
- Orientation confidence: `update_best_orientation` (L51-71), the gap between the top two orientation log-score sums; baseapi.cpp comment above `DetectOrientationScript` says "15.0 is reasonably confident".
- Return value (baseapi.cpp `DetectOrientationScript`, ~L1710-1745): one best script name (a string such as "Latin" or "Cyrillic") plus `script_conf`, orient degrees, orient conf. NOT a ranked list through this API. The full `scripts_na[4][kMaxNumberOfScripts]` table is in `OSResults` (osdetect.h) and `print_scores()` prints it (L114-130); whether it is reachable from tesseract.js is NOT ESTABLISHED. Scripts counted: `kMaxNumberOfScripts = 116 + 1 + 2 + 1` (osdetect.h L36), plus pseudo-scripts Fraktur, Japanese, Korean (L441-451).

Evidence on Ilya's orthography: nothing read says whether osd.traineddata contains pre-reform letters (ѣ ѳ ѵ і). HELPER'S INFERENCE: those blobs are probably ambiguous or absent, and the vote would rest on the ordinary letters, which is the intended case. NOT ESTABLISHED.

## 2. Per line, and the minimum text

- There is a hard refusal: `real_max < minCharactersToTry / 2` returns 0 ("Too few characters. Skipping this page", osdetect.cpp L286-289). `real_max` is the number of blobs surviving the filter (capped at 250). Default `min_characters_to_try = 50` (src/ccmain/tesseractclass.cpp L356, "Specify minimum characters to try during OSD"). So by default a strip needs at least 25 surviving blobs. A few-word Russian row is likely near or below that. HELPER'S INFERENCE: a row of 3 to 5 words has roughly 15 to 30 blobs.
- It is a normal, non-init variable, so lowering it is plausible through `setParameters` (tesseract.js docs/api.md, "worker.setParameters": all non-init Tesseract parameters pass through `SetVariable`). Whether tesseract.js's `detect` honours it: HELPER'S INFERENCE yes, NOT TESTED. Lowering it removes the refusal and also the statistical safeguard.
- Calling it per line is an existing practice: OCR-D's ocrd_tesserocr `ocrd-tesserocr-deskew` has `operation_level` enum page/region/line (ocrd-tool.json) and `_process_segment` calls `self.tessapi.DetectOrientationScript()` on each cropped line image (deskew.py ~L125-131). It accepts the script only if `script_conf >= 10` (deskew.py, "ignoring OSD script result ... low confidence"). I did not find any measured accuracy for line-level use. NOT ESTABLISHED.
- tesseract.js `detect`: src/worker-script/index.js L445-470 calls `api.DetectOS(results)` and returns `script`, `script_confidence`, `orientation_degrees`, `orientation_confidence`, `tesseract_script_id`. docs/api.md heading "worker.detect(image, jobId)": requires `legacyCore: true` and `legacyLang: true` in `createWorker`. Not available with the default LSTM-only worker.

Size cost of this route (measured): osd.traineddata 10,562,874 bytes (tessdata) or 10,562,727 (tessdata_fast). tesseract.js-core 7.0.0 jsDelivr listing: tesseract-core.wasm (legacy plus LSTM) 3,449,168; tesseract-core-lstm.wasm 2,855,361; difference 593,807 bytes. Adds about 10.6 MB plus about 0.6 MB to a 7.8 MB model. Under the 20 MB line.

## 3. How ordinary recognition expresses doubt

- Word level: baseapi.cpp `AllWordConfidences()` maps `choice->certainty()` to 0..100 as `100 + 5 * certainty`, clamped (~L1794-1815); `MeanTextConf()` averages (L1776); TSV output carries `res_it->Confidence(RIL_WORD)` (L1496).
- tesseract.js: `src/worker-script/utils/dump.js` L70-80 returns `confidence: api.MeanTextConf()` for the page, `tsv`, `hocr`, and `blocks: JSON.parse(api.GetJSONText()).blocks` when `output.blocks` is requested (docs/api.md, "worker.recognize": "Other options include `blocks` (json), `hocr`, and `tsv`"). Version read: tesseract.js 7.0.0 (package.json), core 7.0.0. That per-word confidence is in the blocks JSON: expected from the standard word iterator, but I did not read the JSON schema. Per-symbol alternatives: NOT ESTABLISHED for tesseract.js.
- Note OCR-D's own use: `auto_model` in ocrd_tesserocr recognize.py `_reinit` (~L266-276) runs each candidate model on the segment, collects `MeanTextConf()`, and keeps the best (`np.argmax`). Its ocrd-tool.json describes it as "Use as a fallback to xpath_model if you do not trust script/language detection."

## 4. Historical-document projects

| Project | Script ID? | Granularity | Model and size | Licence |
|---|---|---|---|---|
| Kraken (mittagessen/kraken) | No script classifier. Baseline segmentation emits learned line classes (`script_detection = len(rets['cls_map']['baselines']) > 1`, kraken/lib/vgsl/spred.py L215; kraken/blla.py L486). Classes are user-defined training labels; `rpred.py` routes a tagged line to a model by its tag. | line (tag) | blla.mlmodel in repo: 5,047,641 bytes (segmenter, not a script classifier) | Apache-2.0 (pyproject.toml) |
| eScriptorium (scripta/escriptorium) | No detection. `Document.main_script` is a user-chosen FK to `Script` (app/apps/core/models.py L690, L422). | document | none | MIT-style permission text in LICENSE (9 lines, "Permission is hereby granted"); not stated as "MIT" by name in the file |
| OCR-D / ocrd_tesserocr | Yes, via Tesseract OSD (see 2), writes PAGE `primaryScript`; `xpath_model` picks a model per segment by `@script`; `auto_model` picks by confidence | page, region, or line | osd.traineddata 10,562,874 B | MIT-style permission text in LICENSE ("Konstantin Baierer"); verify name before citing |
| Transkribus / READ | NOT ESTABLISHED. Closed server platform; the one model page read (Javanese And Latin, PyLaia) says nothing about script detection, size, or licence | n/a | NOT ESTABLISHED | proprietary platform; PyLaia licence not checked |
| OCRopus (DUP-ocropy) | None. ocrolib/lang.py holds character data only | n/a | n/a | Apache-2.0 |
| PaddleOCR | None. The user picks `lang`, mapped to a recognizer (`_get_ocr_model_names`, paddleocr/_pipelines/ocr.py ~L355-410: "latin", "eslav", "cyrillic"...). `use_textline_orientation` is orientation, not script | n/a | eslav_PP-OCRv5_mobile_rec inference.pdiparams 7,811,519 B; cyrillic_PP-OCRv3_mobile_rec 8,934,498 B (Hugging Face listings) | Apache-2.0 (repo LICENSE; HF README for eslav states apache-2.0) |

Useful side finding: the PP-OCRv5 `eslav` recognizer's dictionary (ppocr/utils/dict/ppocrv5_eslav_dict.txt, 517 lines) holds 52 Latin letters and 76 Cyrillic letters, and includes І and і but none of ѣ ѳ ѵ (counted by me). That is one small model reading both scripts in a line, which sidesteps the question. It is a recognizer, not a classifier, and lacks the pre-reform letters. Not tested.

Nobody in this set ships a small standalone script classifier for line images. The search for one (one web query) returned nothing I could confirm; NOT ESTABLISHED.

## 5. Music scores

- Audiveris (AGPL-3.0, LICENSE): language is a user-set book parameter (`ocrLanguages`, app/src/main/java/org/audiveris/omr/sheet/Book.java L302, L873); the docs page "TEXTS step" says recognition is "delegated to the Tesseract OCR library" and lyrics are "assumed to be located below the related staff". Only `SetPageSegMode` is called on the Tesseract API (TesseractOrder.java L443); no OSD call found. AGPL: do not copy code into Ilya.
- homr (AGPL-3.0): no lyric extraction; text handling is title detection with RapidOCR (LICENSE_FAQ.md L39).
- Nothing else confirmed on lyric script detection in one search. NOT ESTABLISHED.

## 6. What Ilya could lift, ranked

1. Confidence race per row (OCR-D `auto_model` pattern). Run the existing Cyrillic model and a Latin model on the row, keep the higher `MeanTextConf`. No new classifier. Cost: a second model (eng tessdata_fast 4,113,088 B measured) and a second pass per row. Licence of the idea/code: MIT-style (ocrd_tesserocr). Risk: both models produce confident garbage on the wrong script; no measurement exists. HELPER'S INFERENCE.
2. Tesseract OSD per row, with `min_characters_to_try` lowered. +10.6 MB model, +0.6 MB core, Apache-2.0. Existing precedent for line-level calls (OCR-D deskew). Unmeasured on short rows. Its non-ambiguous voting design (blobs that look alike in both scripts abstain) is the part worth copying as a TypeScript feature if the stock route fails.
3. Joint recognizer (PP-OCRv5 eslav, 7.8 MB, Apache-2.0). Lacks ѣ ѳ ѵ and needs an ONNX or Paddle runtime in the browser; weighs against the existing stack.
4. Kraken-style line tags: a trained segmenter with line classes, 5.0 MB model, Apache-2.0. Needs training data and a different pipeline; set aside.

Avoid: Audiveris and homr code (AGPL-3.0).

## Not established

- OSD accuracy on lines or short rows, and the effect of `min_characters_to_try` on it.
- Whether osd.traineddata carries ѣ ѳ ѵ.
- Whether `scripts_na` is reachable from tesseract.js; whether `min_characters_to_try` takes effect through its `setParameters` before `detect`.
- Transkribus internals, sizes, licence.
- Any standalone small open script classifier.
- Exact "MIT" naming in the eScriptorium and ocrd_tesserocr LICENSE files (text read; name not stated).
