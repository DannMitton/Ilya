# Notices

## Ilya's licence

*Ilya* is free and open source, © 2026 Dann Mitton. You may share and change it under the GNU Affero General Public License, version 3 only (AGPL-3.0-only); the full text is in [LICENSE](./LICENSE), and the source code is at [github.com/DannMitton/Ilya](https://github.com/DannMitton/Ilya). It comes with no warranty. Under section 7(e) of that licence, the name *Ilya* and its icon are not licensed under it: the licence grants no right to use them.

## Scholarly Authority

Ilya's phonological engine implements the rules described in:

> Grayson, Craig M. "Russian Lyric Diction: A Practical Guide with Introduction
> and Annotations and a Bibliography with Annotations on Selected Sources."
> DMA diss., University of Washington, 2012.

Craig Grayson's dissertation is the sole phonological authority for Russian in
this software. All transcription rules, vowel reduction logic, palatalization
processes, and assimilation behaviour are derived from his work. Page references
throughout Ilya are to this dissertation.

## The Latin in Mussorgsky's «Семинарист» (The Seminarian)

Grayson does not treat Latin. The pronunciation of the thirty Latin words in
Mussorgsky's «Семинарист», both versions, follows:

> Richter, Laurence R. *Mussorgsky's Complete Song Texts.* Geneseo, NY:
> Leyerle Publications, 2002. ISBN 1-878617-31-1. Pp. xii, 43–49.

Richter's transcriptions are rendered here in Grayson's notation; the rendering
is Ilya's, and the pronunciation is Richter's. The one symbol outside Grayson's
inventory, [w], comes from Richter, who notes that it "occurs only in the Latin
words used in the text of the song *The Seminarian*" (p. xii). Cited for
scholarly and pedagogical purposes.

## Dictionary Data

The Russian dictionary with stress markings is derived from
[Kaikki.org](https://kaikki.org/) extractions of
[English Wiktionary](https://en.wiktionary.org/) and
[French Wiktionnaire](https://fr.wiktionary.org/).
The stresses of about 400 further words (`packages/dictionary/src/exact-words.ts`) are read from its
extraction of [Russian Wiktionary](https://ru.wiktionary.org/), and each entry names its page.
Per kaikki.org, this data is made available under the same licences as
Wiktionary: the [Creative Commons Attribution-ShareAlike 4.0 International
License](https://creativecommons.org/licenses/by-sa/4.0/) and the
[GNU Free Documentation License](https://www.gnu.org/licenses/fdl-1.3.html).

Ilya's dictionary files (`data/dictionary.*.json`, served from `/data/`) adapt that data,
so, as the ShareAlike condition requires, they are released under the Creative Commons
Attribution-ShareAlike 4.0 International License, not under the AGPL. Ilya's own code
that reads them stays under the AGPL.

French glosses marked with the circled T were translated from the English Wiktionary glosses
by claude-opus-5-5 (Anthropic), December 2026, and checked by sample. They are a derivative
of the English Wiktionary glosses, released under the same Creative Commons
Attribution-ShareAlike 4.0 International License; the change made is translation into French.
A short gloss copied from the word it points to (for example, an alternative spelling taking
its base word's gloss) carries that word's mark. The method, the prompt, and each batch's
output are in `scripts/french-gloss-fill/` (the prompt's hash, the model, the batch, and the
date are recorded on every line). Later batches, with their own prompt, are in `scripts/mt-gloss/`, with
the same record on every line.

Some French glosses without the mark come from WikDict's Russian–French dictionary, by Karl Bartel
(https://www.wikdict.com). WikDict's data is extracted from Wiktionary by the DBnary project
(https://kaiko.getalp.org/about-dbnary/) and is licensed under the Creative Commons
Attribution-ShareAlike 4.0 International License (https://creativecommons.org/licenses/by-sa/4.0/).
*Ilya* changed it as follows: it used only WikDict's highest-scored translations, and only where
the French Wiktionnaire gave none; it removed WikDict's stress markup; and it left out 14 rows that
gave a proper name as the meaning of a common word. These glosses are released under the same licence.

Kaikki.org requests the following citation for use of its data:

Tatu Ylonen, "Wiktextract: Wiktionary as Machine-Readable Structured Data,"
*Proceedings of the 13th Conference on Language Resources and Evaluation
(LREC)*, Marseille, 20–25 June 2022, 1317–1325.

## Dependencies

Every component that reaches a singer's browser and that Ilya did not write is listed
below. This list was completed by a full sweep on 2026-12-14 (road plan C6): the packages
named in a production build's source maps (`tools/licence-sweep/shipped-packages.mjs`),
and every file Ilya serves from `apps/web/static/`. Development tools that never reach the
browser (Vite's dev server, vitest, Playwright, svelte-check, TypeScript) are not listed.

The build's minifier drops most licence comments, so Ilya serves each component's licence
text in one file, `/licences/third-party.txt`, written by
`apps/web/scripts/third-party-licences.mjs` and kept current by
`apps/web/src/lib/third-party-licences.test.ts`. Texts that npm does not carry are in
`third_party/licences/`.

### The interface

- **Svelte** 5 and **SvelteKit** 2, <https://svelte.dev>. MIT License. With them ship
  **clsx** and **esm-env** (MIT), and a small loader that **Vite** writes into each page
  (MIT).

### Opening a score file

- **pdf.js** (`pdfjs-dist` 6.2.108), Mozilla, <https://github.com/mozilla/pdf.js>.
  Apache License 2.0. Opens a PDF score. Its WebAssembly decoders (OpenJPEG, JBIG2,
  qcms, QuickJS) are copied unchanged to `/pdfjs-wasm/` with their own licence files
  (`scripts/copy-pdfjs-wasm.mjs`). So are Adobe's character tables (the CMap resources,
  BSD 3-Clause), to `/pdfjs-cmaps/`, for a PDF that names one and does not carry it.
- **webmscore** 1.2.1, the LibreScore project's WebAssembly build of MuseScore,
  <https://github.com/LibreScore/webmscore>. GNU General Public License version 3
  (the npm package's licence field says only "GPL"; the project's `LICENSE.GPL` names
  version 3). Its runtime data carries MuseScore's fonts, used only inside the
  converter: FreeSerif and FreeSans (GPL with MuseScore's font exception) and Edwin,
  Leland, Bravura, and Gootville (SIL Open Font License). Opens a MuseScore file (`.mscz`). Section 13 of the
  AGPL and section 13 of the GPL, version 3, allow the two to be combined. Ilya vendors
  a patched copy of its loader (`apps/web/src/lib/reader/vendor/webmscore.js`; the
  header there says what changed) and serves its runtime files from its own site.
- **denigma**, Robert G. Patterson and Chris Roode,
  <https://github.com/rpatters1/denigma>. MIT License. Converts a Finale file to MNX
  (`/denigma_wasm_mnx.js` and `.wasm`). Linked into it: **musxdom** and **mnxdom**
  (Robert G. Patterson), **pugixml** (Arseny Kapoulkine), **JSON for Modern C++**
  (Niels Lohmann), and the **Modern C++ JSON schema validator** (Patrick Boettcher),
  all MIT. It also carries the W3C Music Notation Community Group's MNX schema, whose
  licence terms are NOT ESTABLISHED by this sweep.

### The score reader for a scan

A scanned score (a PDF or a picture) is read by homr, run in the browser.
These are dependencies of the app. homr-web is a changed copy, installed from
the packed file in `third_party/homr-web/`, where its source is; the others
are installed from npm at the versions pinned in the lockfile, and their code
is not part of this repository.

- **homr-web** 0.2.0-ilya.7, a changed copy of homr-web 0.2.0 (upstream
  commit `cb333a5`), the browser port of homr, by its authors at
  <https://github.com/jymen/homr-web>. GNU Affero General Public License
  version 3 (AGPL-3.0-only). Changed by the Ilya project to read with homr's
  model 465 and the code of homr's main branch, and in six places to depart
  from it (the regrouping of a page's staffs, a system that leaves out the
  voice's staff, a clef read inside a chord, a piano whose brace was not
  found, the systems of a page with no period, and a voice braced to the
  piano's upper staff); it is not a release by
  its authors. The source of the changed copy is in `third_party/homr-web/`, and
  `third_party/homr-web/CHANGES-ilya.md` lists every change.
- **homr**, main branch at commit `560ca5c`, the optical music recognition
  engine, by Christian Liebhardt, <https://github.com/liebharc/homr>. GNU
  Affero General Public License version 3. The reader reads with homr's
  model 465. The five model files the reader downloads (segmentation model,
  model 465 transformer encoder in fp16 and fp32, model 465 transformer
  decoder) are homr's own release assets, served unchanged.
- **onnxruntime-web** 1.30.0, Microsoft, <https://github.com/microsoft/onnxruntime>.
  MIT License.
- **libheif-js** 1.23.5, <https://github.com/catdad-experiments/libheif-js>, an
  Emscripten build of libheif, <https://github.com/strukturag/libheif>, with
  the libde265 HEVC decoder. GNU Lesser General Public License version 3. Ilya
  loads `libheif.wasm` unchanged, as its own file from `/heif/`, only when a
  photograph is in HEIC format. The licence text is served beside it.
- **@techstark/opencv-js** 4.12.0-release.1, a build of OpenCV.js,
  <https://github.com/TechStark/opencv-js>. Apache License 2.0.
- **delaunator** 5.1.0, Mapbox, <https://github.com/mapbox/delaunator>. ISC
  License.
- **tesseract.js** 7.0.0, <https://github.com/naptha/tesseract.js>. Apache
  License 2.0 (the package's `license` field and its `LICENSE.md`, which is the
  licence's standard text with the appendix's copyright line left blank). Ilya
  serves its `worker.min.js` unchanged from its own site, for the scan reader, and
  the licence text is served beside it as `LICENSE-tesseract.js.txt`.
- **tesseract.js-core** 7.0.0, <https://github.com/naptha/tesseract.js-core>,
  an Emscripten build of Tesseract. Apache License 2.0 (the package's `license`
  field and its `LICENSE`, the same standard text). Ilya serves its
  `tesseract-core-simd-lstm.wasm.js` unchanged from its own site, and the licence
  text is served beside it as `LICENSE-tesseract.js-core.txt`.
- **@tesseract.js-data/rus** 1.0.0, <https://github.com/naptha/tessdata>, the
  Russian language data tesseract.js reads (`4.0.0_best_int/rus.traineddata.gz`),
  used by the photograph reader for a poem in the modern spelling. The package's `license` field says MIT and it
  ships no licence file; the data comes from naptha/tessdata, which is released
  under the Apache License 2.0, whose text Ilya serves in `/licences/third-party.txt`.
  Ilya serves the file unchanged from its own site.
- **@tesseract.js-data/ita** 1.0.0, <https://github.com/naptha/tessdata>, the
  Italian language data (`4.0.0_best_int/ita.traineddata.gz`), used to read the tempo
  words of a scanned score. Its licence stands as the Russian data's does, and Ilya
  serves the file unchanged from its own site.

### Ilya's own models

- **The underlay model** (`omr-underlay/rus_prereform_r2_29000.traineddata`), which
  reads the words under the notes and photographed poems, was fine-tuned by the Ilya project from
  `Cyrillic.traineddata` in Tesseract's tessdata_best,
  <https://github.com/tesseract-ocr/tessdata_best>, Apache License 2.0, and changed to
  read pre-reform Russian. The changed model is released with Ilya.
- **The time-signature network** (`omr-metre/`) was trained by the Ilya project and is
  released with Ilya.

### Fonts

Each font is released under the SIL Open Font License, Version 1.1, and its licence text
is served beside it in `apps/web/static/fonts/`: Bravura (Steinberg), Leland (MuseScore),
Finale Maestro (MakeMusic), Source Sans 3 (Adobe), Source Serif 4, Noto Sans, and Noto
Serif. **IPA Vowel Sans** is a subset of Lato 2.015 (tyPoland Łukasz Dziedzic). Under the
OFL a subset is a Modified Version and may not carry the Reserved Font Name "Lato", so
it has its own name; `fonts/ipa-vowel-sans/FONTLOG.txt` says what changed.
