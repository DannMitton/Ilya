# Licence texts for code that Ilya ships but npm does not carry

`apps/web/scripts/third-party-licences.mjs` builds the served file
`apps/web/static/licences/third-party.txt` from the installed packages' own licence
files and from the texts in this folder. A text is here only when the shipped
component carries no licence file of its own.

Each text was copied unchanged on 2026-12-14 from the project's repository (C6, the
release licence sweep):

| File | Component | Copied from |
|---|---|---|
| `core-js-LICENSE.txt` | core-js 3.49.0, inside pdf.js's legacy build | npm package core-js 3.49.0, `LICENSE` |
| `denigma-LICENSE.txt` | denigma, the Finale converter (`static/denigma_wasm_mnx.*`) | github.com/rpatters1/denigma, `main/LICENSE` |
| `musxdom-LICENSE.txt` | musxdom, linked into denigma | github.com/openmusx/musxdom, `main/LICENSE` |
| `mnxdom-LICENSE.txt` | mnxdom, linked into denigma | github.com/rpatters1/mnxdom, `main/LICENSE` |
| `pugixml-LICENSE.md` | pugixml, linked into denigma | github.com/zeux/pugixml, `master/LICENSE.md` |
| `nlohmann-json-LICENSE.MIT` | JSON for Modern C++, linked into denigma | github.com/nlohmann/json, `develop/LICENSE.MIT` |
| `json-schema-validator-LICENSE.txt` | Modern C++ JSON schema validator, linked into denigma | github.com/pboettch/json-schema-validator, `main/LICENSE` |
| `webmscore-LICENSE.GPL.txt` | webmscore, the MuseScore file converter | github.com/LibreScore/webmscore, `master/LICENSE.GPL` (the npm package carries no licence file) |
| `tessdata-naptha-LICENSE.txt` | the Russian language data for photographs (`rus.traineddata.gz`) | github.com/naptha/tessdata, `gh-pages/LICENSE` |
| `tessdata_best-LICENSE.txt` | Tesseract's `Cyrillic.traineddata`, from which Ilya's own underlay model was fine-tuned | github.com/tesseract-ocr/tessdata_best, `main/LICENSE` |

The libraries linked into denigma were read from the strings in
`denigma_wasm_mnx.wasm` (pugixml, nlohmann, json_schema) and from denigma's
`CMakeLists.txt`. The copyright years in these texts are those of each repository today;
the builds Ilya ships may predate the latest year.

Added the same day, for two npm packages that carry no licence file:

| File | Component | Copied from |
|---|---|---|
| `onnxruntime-LICENSE.txt` | onnxruntime-web and onnxruntime-common 1.30.0 | github.com/microsoft/onnxruntime, tag `v1.30.0`, `LICENSE` |
| `onnxruntime-ThirdPartyNotices.txt` | the code onnxruntime builds on, as Microsoft lists it | github.com/microsoft/onnxruntime, tag `v1.30.0`, `ThirdPartyNotices.txt` |

Added 2026-12-26, for the recorded piano of playback:

| File | Component | Copied from |
|---|---|---|
| `vcsl-LICENSE.txt` | Versilian Community Sample Library (`static/sounds/piano/`) | github.com/sgossner/VCSL, commit `7f9e4b50`, `LICENSE` |
