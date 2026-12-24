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

## Measured, 2026-12-24 (cloud container, Chromium)

Before is Shane `fd5287b8`. The notes were read once and are the same in both.

| | syllables | read right | on right note | whole words |
|---|---|---|---|---|
| 42 photographs, before | 1,291 | 299 (23.2 %) | 265 (20.5 %) | 99 of 632 (15.7 %) |
| 42 photographs, after | 1,291 | 1,173 (90.9 %) | 1,146 (88.8 %) | 471 of 632 (74.5 %) |
| 16 scanned pages, before | 455 | 359 (78.9 %) | 339 (74.5 %) | 132 of 234 (56.4 %) |
| 16 scanned pages, after | 455 | 414 (91.0 %) | 397 (87.3 %) | 178 of 234 (76.1 %) |

IMG_6858 decoded here gives 51 of 53 syllables, and saved as a JPEG first (what an iPhone may hand to Safari), 52 of 53. IMG_6858 as a JPEG is not in the totals.
Two scanned pages lost one syllable each (songs 3 and 4).

The naturals, on 1,457 aligned notes: of 58 printed naturals the check finds 34, with one false, on a note homr had written natural already. It mends 4 of
homr's wrong pitches, both of IMG_6858's among them, and spoils none. On the 16 scanned pages it changes nothing.

What did not help, and is left out: cutting the photograph to the paper before homr reads it (12 pages: the same pitches right, 402 against 403 syllables on
the right note); a taller or shorter row for the word reader (40 or 27 pixels against 32: worse).

A check on pages the settings never saw: three pages from other prints (Sunless no. 2, Cui op. 62 no. 12, and Rachmaninoff op. 14 no. 2), as *simulated* photographs
made by another lane. Of 123 syllables, 17 were read right before and 110 after (89 %); on the right note, 8 and 100; whole words, 4 and 43 of 61.
The Cui page, in the old spelling, is the weakest: 24 of 39 on the right note. All 123 pitches were right, and the naturals check wrote nothing.

Limits: the 42 photographs are one edition, and the settings were chosen on them. The transcriptions of pages 22 to 45 are drafts that Dann has not proofed.
Not measured: Safari, a real iPhone, and real photographs of other editions.
