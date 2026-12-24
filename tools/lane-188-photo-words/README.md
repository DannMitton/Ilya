# Lane 188: how well the words under the notes are read from a photograph

A repeatable measure, in two stages, of the app's own reader. No photograph, scan, or transcription is in the repository: they are
Dann's, and the edition (Mussorgsky, Музыка 1967) is in copyright. They are in his `Downloads/_colleague-pages/` (`photos-2026-10-27/`, `truth/`,
and `run-2026-10-19/songs/`). The page from his iPhone (IMG_6858) is in the project files, under `release/iphone-camera-test_2026-12-21/`, and its
transcription, made for this lane from the print, under `lane-188/`.

## Running it

1. Fetch the reading models into `apps/web/static/omr/models`, and start the app: `npx vite dev --port 5174`. Copy `homr-seam.ts.txt` to `apps/web/src/lib/omr/zz188.ts`.
   Do not edit that tree while it reads: a hot reload ends the read. Read the notes from one copy of the repository and work in another.
2. In a work folder with `ink/`, `xml/`, `out/`, and `cache/`, with `NODE_PATH=$(npm root -g)`:
   `node read-photos.cjs IMG_*.HEIC`. This is the app's decode and homr, about 3 to 4 minutes a page. It is done once.
3. For the words, in the tree to be measured (port 5173, or `PORT`): copy `reader-tap.ts.txt` to `apps/web/src/lib/omr/zz188tap.ts`, and in `underlay-client.ts` write
   `recognize: tapped(recognizeRow)`. Then `node words.cjs <variant> [ids]`, about 2 minutes for all pages. `DBG=1` keeps the picture of every row. Remove both files after.
4. `TRUTH=<folder of *.truth.json, and IMG_6858.truth.txt> python3 score.py <variant> <variant>`. `words-missed.py <variant>` lists the words that differ.
   `read-scans.cjs` and `scorescan.py` do the same for the scanned PDFs.

"Read right" is the longest common run of syllables in order, letters only. "On right note" asks also that the syllable stand on the note the print gives it.
"Whole words" are words with every syllable joined and every letter right.

RESULTS_PLACEHOLDER
