# Changes by the Ilya project

This copy of homr-web 0.2.0 (commit `cb333a5`) was changed by the Ilya
project on 2026-10-05, 2026-10-06, 2026-10-08, 2026-10-09, 2026-10-11, 2026-12-20, 2026-12-21, 2026-12-24, and 2026-12-25 and is published as `0.2.0-ilya.17`. It is not a release
by homr-web's author. It stays under the GNU Affero General Public License
version 3, as homr and homr-web are; LICENSE and NOTICE are unchanged.

What it adds: the option `model: "465"` (on `createRecognizer`, and on
`recognizePage` in `homr-web/internal`). With it, a page is read with homr's
transformer model 465 and with the code of homr's main branch at commit
`560ca5ce254db129b1b2167598bdc7a20ac5d6b0` wherever that code changes the
notes. Without it, the copy reads as homr-web 0.2.0 does, following homr
release 0.7.0 (commit `8b5dcf7d7bdd1a47911dc0c661c573b957271eab`).

Each place where homr main differs reads `followsHomrMain()` from
`src/model/homr-version.ts` and keeps the 0.7.0 behaviour when it is false.

## Files changed, and the homr code each follows

All homr paths are at commit `560ca5c` unless said otherwise.

| file | change | follows |
|---|---|---|
| `src/model/homr-version.ts` (new) | the active model, set by `recognizePage` for one page | none (selection only) |
| `src/transformer/vocabulary.ts` | model 465's rhythm (260), articulation (62) and position (5) tables beside model 396's; lookups use the active model's; `isLowerPosition` | `homr/transformer/vocabulary.py` |
| `src/models/manifest.ts` | records `decoder-465-fp32` and `encoder-465-fp32`, and `MODEL_465_CATALOG` | `homr/transformer/configs.py` (model name) |
| `src/pipeline/recognize.ts` | options `model` and `onVoices`; homr main's MusicXML writer for model 465 | `homr/main.py` |
| `src/pipeline/staff-image.ts` | `_find_periodic_core` and the new `_ensure_same_number_of_staffs` | `homr/staff_parsing.py` |
| `src/geometry/staff-lines.ts` | the new `are_lines_crossing` | `homr/staff_detection.py` |
| `src/geometry/other-clefs.ts` | `find_peaks` distance `0.7 * unit_size` in `find_horizontal_lines` | `homr/staff_detection.py` |
| `src/cv/box-overlap.ts` | `intersectConvexConvex` test first in `do_polygons_overlap` | `homr/bounding_boxes.py` |
| `src/cv/brace-core.ts` (new) | `_trim_symbol_to_core_span` | `homr/brace_dot_detection.py` |
| `src/pipeline/detect.ts` | trims brace candidates before the brace search | `homr/brace_dot_detection.py` |
| `src/geometry/braces.ts` | minimum candidate width; the new `_score_brace_with_staff_pair` with the staffs above and below | `homr/brace_dot_detection.py`, `homr/model.py` |
| `src/model/constants.ts` | `brace_core_width_ratio`, `min_width_for_brace_dot_candidate` | `homr/constants.py` |
| `src/transformer/duration.ts` | the multirest duration that `kern_to_symbol_duration` now returns | `homr/transformer/vocabulary.py` |
| `src/transformer/remove-duplicated-symbols.ts` | position tests through `is_lower_position` | `homr/transformer/vocabulary.py` |
| `src/transformer/symbol.ts` | `to_upper_position` maps `lower2` to `upper2` | `homr/transformer/vocabulary.py` |
| `src/pipeline/parse-staffs.ts` | a single staff drops `lower2` as well as `lower` | `homr/staff_parsing_tromr.py` |
| `src/musicxml/generate-main.ts` (new) | port of the rewritten MusicXML writer | `homr/music_xml_generator.py` |
| `src/musicxml/xml.ts` | `XmlElement.append`, which keeps call order; comment nodes | `homr/music_xml_generator.py` (ElementTree order, `imgpos` comments) |
| `src/segmentation/preprocess.ts` | `preprocessPage` reports where autocrop cut the page | `homr/autocrop.py` (`autocrop_with_offset`) |
| `src/dewarp/piecewise-affine.ts` | `inverseTransformPoint` | `homr/staff_dewarping.py` (`inverse_transform_point`) |
| `src/pipeline/staff-image.ts` (also) | `prepareStaffImageWithMapping`: the canvas and the mapping from canvas to page | `homr/staff_parsing.py`, `homr/point_mapping.py` |
| `src/pipeline/parse-staffs.ts` (also) | `imageCoordinates` on each symbol with model 465 | `homr/staff_parsing.py` (`parse_staff_image`) |
| `src/transformer/symbol.ts` (also) | the optional field `imageCoordinates` | `homr/transformer/vocabulary.py` (`image_coordinates`) |
| `src/worker.ts`, `src/worker-protocol.ts`, `src/client.ts` | the `model` setting from `createRecognizer` to the Worker | none (plumbing) |
| `src/index.ts`, `src/internal.ts`, `src/version.ts` | exports `TransformerModel`, `HOMR_MAIN_COMMIT`, the selection module | none |
| `src/golden/decode.ts` | token fields typed for both vocabularies | none (types only) |
| `README.md`, `package.json` | version `0.2.0-ilya.1`, this notice, the release line; `CHANGES-ilya.md` added to the package files | none |
| `src/models/manifest.ts` (0.2.0-ilya.2) | the record `encoder-465-fp16`; `MODEL_465_CATALOG` takes it on WebGPU, as `MODEL_ROLES` takes `encoder-396-fp16` | `homr/transformer/configs.py` (model name), `homr/onnx_providers.py` (fp16 on the GPU) |
| `test/manifest.test.ts` (0.2.0-ilya.2) | one test: the 465 catalogue's encoder and decoder on each placement | none (test) |
| `README.md`, `package.json` (0.2.0-ilya.2) | version `0.2.0-ilya.2`; the fp16 465 encoder's path and size | none |
| `src/pipeline/staff-image.ts` (0.2.0-ilya.3) | the new `regroupingCutsASystem`; `ensureSameNumberOfStaffsMain` keeps the systems as detected when the periodic regrouping would cut one | none: a departure from homr main, `homr/staff_parsing.py` `_ensure_same_number_of_staffs` |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.3) | the number of voices is the largest system's, not the first system's | none: follows from the row above; the same count whenever the systems have one size |
| `test/regrouping-ilya3.test.ts` (0.2.0-ilya.3) | five tests: the two *Sunless* 3 layouts, homr main's own case, a mixed case, and model 396 unchanged | none (test) |
| `README.md`, `package.json` (0.2.0-ilya.3) | version `0.2.0-ilya.3` | none |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.4) | the new `systemOffsets` and `restsForBars`: a system that begins with a grand staff, on a page whose largest system has single staffs above its grand staff, moves down by that many voices, and each voice it leaves out gets rests as long as the system's bars | none: a departure from homr main, `homr/staff_parsing.py` `parse_staffs` |
| `src/musicxml/generate-main.ts` (0.2.0-ilya.4) | a clef joined by a chord token to notes is written as a clef change before them, and not handed to `build_note_chord`; the new `barLengthsMain`; the clef writing moved into `appendClef` | none: a departure from homr main, `homr/music_xml_generator.py` `build_measures` and `build_note_chord` |
| `test/voices-ilya4.test.ts` (0.2.0-ilya.4) | eight tests: the two Kabalevsky layouts, pages that keep homr's order, model 396 unchanged, the rests for 2/4, 3/4, 4/4 and an odd bar, and the clef in a chord | none (test) |
| `README.md`, `package.json` (0.2.0-ilya.4) | version `0.2.0-ilya.4` | none |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.5) | the new `joinUnbracedPianos`, called first in `parseStaffs`: on a page where a single staff stands directly above a grand staff, a system of two or more single staffs and no grand staff, with no grand staff directly below it, has its bottom two merged by `mergeStaffs` into one grand staff | none: a departure from homr main, `homr/staff_parsing.py` `parse_staffs` and `homr/brace_dot_detection.py` |
| `test/pianos-ilya5.test.ts` (0.2.0-ilya.5) | eight tests: the three layouts of Grechaninov op. 20 no. 4 pages 2 and 5 and Varlamov «Скажи, зачем?» page 3, the merged staff's extent, a duet, a system that holds a grand staff, pages with no voice over a grand staff, and model 396 unchanged | none (test) |
| `README.md`, `package.json` (0.2.0-ilya.5) | version `0.2.0-ilya.5` | none |
| `src/pipeline/staff-image.ts` (0.2.0-ilya.6) | the new `voiceOverPiano`; `ensureSameNumberOfStaffsMain`, on a page that prints the voice above the piano, where no period is found, keeps the systems as detected | none: a departure from homr main, `homr/staff_parsing.py` `_ensure_same_number_of_staffs` |
| `README.md`, `package.json` (0.2.0-ilya.6) | version `0.2.0-ilya.6` | none |
| `src/geometry/braces.ts` (0.2.0-ilya.7) | the new `pianoBracedAtTheBottom`; `findBracesBracketsAndGrandStaffLines`, on a page that prints the voice above the piano, regroups a system of three staffs read as a grand staff over a single one | none: a departure from homr main, `homr/brace_dot_detection.py` and `MultiStaff.create_grandstaffs` in `homr/model.py` |
| `README.md`, `package.json` (0.2.0-ilya.7) | version `0.2.0-ilya.7` | none |
| `src/musicxml/generate-main.ts` (0.2.0-ilya.8) | `buildNoteChord` leaves out a rest whose group lasts 0 and logs a warning, where homr main asserts and the page is lost | none: a departure from homr main, `homr/music_xml_generator.py` `build_note_chord` |
| `src/internal.ts` (0.2.0-ilya.8) | exports `musicxml/generate-main.js`, so Ilya's tests can drive homr main's writer | none (exports only) |
| `README.md`, `package.json` (0.2.0-ilya.8) | version `0.2.0-ilya.8` | none |
| `src/segmentation/segment.ts` (0.2.0-ilya.9) | `DEFAULT_SEGNET_BATCH` is 1, where homr runs 8 tiles at a time | none: a departure from homr's `inference_segnet.py` `extract(batch_size=8)`; it changes memory only, not the masks |
| `src/models/store.ts` (0.2.0-ilya.9) | the new `release(role)`, which closes one role's sessions | none (memory only) |
| `src/pipeline/recognize.ts`, `src/worker.ts` (0.2.0-ilya.9) | the engine's optional `release`; a page read releases segnet once its masks are made, before the encoder and decoder open | none (memory only) |
| `src/models/session.ts` (0.2.0-ilya.9) | `enableCpuMemArena` and `enableMemPattern` written as false, onnxruntime-web 1.30's own default | none (options only) |
| `README.md`, `package.json` (0.2.0-ilya.9) | version `0.2.0-ilya.9` | none |
| `src/models/backend.ts` (0.2.0-ilya.10) | off WebGPU, `wasmPaths` names onnxruntime's plain WebAssembly build, not the jsep build | none (which onnxruntime file is loaded) |
| `README.md`, `package.json` (0.2.0-ilya.10) | version `0.2.0-ilya.10` | none |
| `src/pipeline/staff-image.ts` (0.2.0-ilya.12) | `staffRegion`: where the neighbours leave the region no height, those whose lines overlap the staff are ignored, and the others and the staff's own four-unit margin bound it | none: a departure from homr main, `homr/staff_parsing.py` `_calculate_region` |
| `README.md`, `package.json` (0.2.0-ilya.12) | version `0.2.0-ilya.12` | none |
| `src/models/store.ts` (0.2.0-ilya.13) | `anySignal`, in place of `AbortSignal.any` where a browser lacks it | none (browser support) |
| `README.md`, `package.json` (0.2.0-ilya.13) | version `0.2.0-ilya.13` | none |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.14) | the new `joinPianosBelowVoices` (a grand staff detected alone, directly below a system of single staffs, joins it) and `voiceSlots` (the piano is a part of its own, and the voices a system leaves out rest) | none: a departure from homr main, `homr/staff_parsing.py` `parse_staffs` |
| `README.md`, `package.json` (0.2.0-ilya.14) | version `0.2.0-ilya.14` | none |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.15) | the new `joinSystemsByPrintedLine` and `printedLineJoins`: two systems detected one below the other are one where a line is printed from the lowest staff of the first to the top staff of the second | none: a departure from homr main, `homr/staff_parsing.py` `parse_staffs` |
| `src/pipeline/staff-image.ts` (0.2.0-ilya.15) | `regroupingCutsASystem`: the staffs trimmed from the ends of a page may not be part of a system that is kept | none: a departure from homr main, `homr/staff_parsing.py` `_ensure_same_number_of_staffs` |
| `README.md`, `package.json` (0.2.0-ilya.15) | version `0.2.0-ilya.15` | none |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.16) | the new `voicesFromMissedPianos`: a grand staff alone, with a third staff printed below it on the same system line, is the voice and the upper staff of its piano | none: a departure from homr main, `homr/staff_parsing.py` `parse_staffs` |
| `README.md`, `package.json` (0.2.0-ilya.16) | version `0.2.0-ilya.16` | none |
| `src/pipeline/parse-staffs.ts` (0.2.0-ilya.17) | `printedLineJoins`: a line is thin, does not run off the picture, and stands at the left end of one of the two staffs | none: a departure from homr main, `homr/staff_parsing.py` `parse_staffs` |
| `README.md`, `package.json` (0.2.0-ilya.17) | version `0.2.0-ilya.17` | none |

## Not ported

From homr main, not ported because they do not change the notes Ilya reads:
title text detection (`title_detection.py`), PDF input (`pdf_utils.py`),
joining pages (`relieur.py`), command-line options (`main.py`), GPU provider
selection (`onnx_providers.py`, `segmentation/inference_segnet.py`,
`transformer/encoder_inference.py`, `transformer/decoder_inference.py`),
reading a staff-positions file (`staff_position_save_load.py`), and the
`autocrop.py` refactor. `_extrapolate_missing_staff_line` in
`staff_detection.py` is defined but never called at `560ca5c`.

Each note's place on the input image (`point_mapping.py`, the `imgpos`
comments) is ported with model 465. On the one page checked (Tchaikovsky
Op. 38 No. 3, page 1) the port writes the same 240 comments as homr main,
161 of them equal and 232 within 1 pixel, the largest difference 4 pixels.
The port's attention coordinates and staff canvases are not bit-identical to
homr's, so the positions are not either.

## Checked on 2026-10-05

With model 465, the MusicXML equals homr main's (ignoring attribute order,
comments and the title) on 17 of 20 test pages: Tchaikovsky Op. 38 No. 3
pages 1 and 3, and *Sunless* build pages 01 to 04, 06 to 15, and 17. Page 2
of the Tchaikovsky differs in one sharp, page 05 of *Sunless* in four staffs'
tokens, and page 16 in the first symbol of one piano staff. On page 2 and
page 16 the port's staff canvas differs from homr's by up to 3 and 8 grey
levels (homr-web 0.2.0 already documents its canvases as not bit-identical
to homr's), and homr's own transformer, given the port's canvas, also changes
its reading. The cause on page 05 is not established. With model 396, the three fixture
pages equal homr 0.7.0's MusicXML and the three Tchaikovsky pages equal
homr-web 0.2.0's byte for byte.

## 0.2.0-ilya.2, 2026-10-05

Adds the record `encoder-465-fp16` for homr's file
`encoder_pytorch_model_465-597144cab54c8f6d0f6c9619df5c5312694eadd6_fp16.onnx`,
26 466 256 bytes, SHA-256
`50823c061533328f5e64df016d3ed16eb9071a9f5c5ee8621646cf9ac9c8a992`, downloaded
from homr's `onnx_checkpoints` release. Its one input (`input`, float16,
`[1, 1, 256, 1280]`) and one output (`output`, float16, `[1, 1280, 512]`) have
the names, element types, and shapes of `encoder-396-fp16`, read with the
`onnx` Python package 1.23.1. With `model: "465"` a read on WebGPU now asks
for this file for the encoder; on WebAssembly it still asks for
`encoder-465-fp32`. Nothing else changes; a read on WebAssembly reads as
0.2.0-ilya.1 does.

## 0.2.0-ilya.3, 2026-10-06

With `model: "465"`, a page whose systems hold different numbers of staffs
is no longer cut into rows that split a printed system. homr main finds the
period with which the grand-staff flags of the staffs repeat down the page
and regroups the staffs by it. On the fourth page of Mussorgsky's *Sunless*
3 (IMSLP 113877, PDF page 8) the first system holds the voice, the piano,
and a third piano staff, and the two systems after it hold the voice and the
piano. The flags are F T F, F T, F T; homr main and 0.2.0-ilya.2 found the
period 3, made the second row from the voice and piano of the second system
and the voice of the third, and dropped the third system's piano. The voice
of the last system became the third part. Desktop homr main at `560ca5c`
does the same on that page (its log: "Systems repeat every 3 staffs").

The change: a row may lie inside one detected system, or be made of whole
detected systems; when the regrouping would make any other row, the systems
are kept as homr detected them, and each part keeps its place from the top
of every system. The number of voices is then the largest system's. Nothing
changes when every system has the same number of staffs, when every staff
stands alone (homr main's own case), or with model 396.

On the 20 pages of Ilya's five build songs the change alters no page's
MusicXML: measured 2026-10-06 in headless Chromium on WebAssembly, through
Ilya's own reader, from the 400 dpi pages of the desk's kit and from Ilya's
own pdf.js render of the two PDFs, byte for byte before and after.

## 0.2.0-ilya.4, 2026-10-06

Two departures from homr main, both with `model: "465"` only.

**A system that leaves out the voice's staff.** In a song the voice's
staff is printed above the piano's, and where the voice rests for some bars
an engraver may leave its staff out, so the system is the piano's grand staff
alone. Kabalevsky's op. 52 (Muzgiz plate 6028) does this: no. 4, page 3,
detects as `vg, g, vg, vg` (v a single staff, g a grand staff), and no. 7,
page 3, as `g, g, vg, vg`. homr gives each system's staffs to the voices from
the top, so the grand staff of such a system became the first voice, and
Ilya, which keeps the first part, read the piano as sung: 38 notes too many
on no. 4 and 116 on no. 7. Now `systemOffsets` takes the first of the page's
largest systems as its layout. When that layout has single staffs above its
first grand staff, a system that begins with a grand staff moves down by
that many voices, if it still fits; and `restsForBars` gives each voice it
leaves out a staff of rests, in each bar as long as that bar of the grand
staff (counted by `barLengthsMain`, as the writer counts it), with the grand
staff's bar lines. A musician reads such a system as the voice resting and
the piano playing. A page whose systems all begin alike, a page whose largest
system begins with a grand staff, and model 396 are read as before.

**A clef read inside a chord.** The transformer can join a clef to a chord
of notes with a chord token (Kabalevsky op. 52 no. 9, page 4: a G clef for
the piano's lower staff joined to a sixteenth on the upper staff). homr main
hands the clef to `build_note_chord`, where its empty pitch makes it a rest
of no length, and the assertion `group_duration > 0` then fails, so the
whole page fails: desktop homr main at `560ca5c` stops on that page with the
same `AssertionError` (run on Ilya's own render of the page, 2026-10-06).
Now a clef in a chord of notes is written as a clef change on its staff,
before the chord's notes, and the notes are written as before.

## 0.2.0-ilya.5, 2026-10-08

One departure from homr main, with `model: "465"` only.

**A piano whose brace homr did not find.** homr makes the two staffs of a
piano one grand staff only where it scores a brace for the pair. Where it
does not, the piano arrives as two single staffs. On Grechaninov's op. 20
no. 4 (C. G. Röder plate 1966), page 2 detects as `v, g, v, g, vvv` and
page 5 as `vg, vg, vg, v, vv`; on Varlamov's «Скажи, зачем?» (Gresser,
plate 189), page 3 detects as `vvv, v, g` (v a single staff, g a grand
staff, commas between the systems homr detected). homr's regrouping by the
grand-staff flags then cannot match the systems (page 2), or regroups by one
staff (page 3), or keeps them as detected (page 5); each time a piano staff
became the first voice, and Ilya, which keeps the first part, read the piano
as sung: 38 notes too many on the Grechaninov and 22 on the Varlamov.

Now `joinUnbracedPianos` runs before the regrouping. On a page where a
single staff stands directly above a grand staff (a voice over its piano),
a system of two or more single staffs and no grand staff has its bottom two
merged by `mergeStaffs` into one grand staff, as homr merges a pair it finds
a brace for. A musician reads the bottom two staffs of such a system as its
piano, because the page's other systems show the piano there. A system with
a grand staff directly below it is left alone, because its single staffs are
voices over that piano (a duet). A page with no single staff directly above
a grand staff, a system that holds a grand staff, and model 396 are read as
before.

## 0.2.0-ilya.6, 2026-10-09

One departure from homr main, with `model: "465"` only, found on a song of
Ilya's final test (QUEUE rows 55 and 61).

**A system of the piano alone, on a page with no period.** In a song the
voice's staff is printed above the piano's, and where the voice rests an
engraver may print a system of the piano alone; 0.2.0-ilya.4's
`systemOffsets` gives the voice rests there. Where a page's grand-staff
flags repeat with no period, homr main breaks every system into single
staffs, and each becomes a row of one. On Khvoshchinsky's op. 4 no. 4
(Iogansen), page 2 detects as `g, g, g, vg` (three systems of the piano's
introduction, then voice and piano); the flags T T T F T have no period,
every staff became a row of one, and the introduction, the voice, and the
last system's piano were all read as the voice: 106 notes too many.

Now, on a page where a detected system holds a single staff directly above
a grand staff (`voiceOverPiano`), with no period the systems are kept as
detected, as 0.2.0-ilya.3 keeps them where a regrouping would cut one, and
`systemOffsets` gives the voice rests in the systems of the piano alone. A
page with no voice above a grand staff, a page whose flags have a period,
and model 396 are read as before.

Tried and left out: keeping a lone grand staff that the periodic trim drops
at an end of the page (Ippolitov-Ivanov's op. 28 no. 4, Jurgenson 1899,
page 5, `vg, vg, v, g, g`: the last system, the piano alone, is dropped with
its bars); and taking the metre's upper figure from the median length of
the bars that hold a note only, so that a whole-bar rest (which homr counts
as a whole note's length) does not set it (Zhitomirsky's op. 6 no. 2, page
2, in 12/8, read as 5/4). Each changed the reading of a song of the final
test that passes, which the test does not allow (QUEUE row 61).

## 0.2.0-ilya.7, 2026-10-11

One departure from homr main, with `model: "465"` only, found on a song of
Ilya's third unseen set (QUEUE row 77).

**A voice braced to the piano's upper staff.** In a song the piano's two
staffs are joined by a brace below the voice. homr makes a pair of staffs a
grand staff where a brace scores with it (`selectGrandstaffs`). On
Balakirev's «Пѣсня золотой рыбки» (Carl Fischer, 1922), page 8, the brace of
the last system was not found, and a mark at the left of the voice and the
piano's upper staff scored with those two: the system detected as `g, v`
(the voice and the right hand one grand staff, the left hand single) where
the page's other systems detect as `v, g`. The voice's part then held the
right hand's notes for four bars: 20 notes too many.

Now, on a page where a system holds a single staff directly above a grand
staff, a system of three staffs made a grand staff of its top two and left its
bottom one single is made its top staff single and its bottom two the grand
staff (`pianoBracedAtTheBottom`). A musician reads a voice's staff as never
braced to the piano's upper staff while the lower stands alone. A page with
no single staff directly above a grand staff, a system of any other shape,
and model 396 are read as before.

## 0.2.0-ilya.8, 2026-12-20

One departure from homr main, with `model: "465"` only, found on photographs
of scores (Ilya lane 175).

**A rest that lasts 0.** homr main's `build_note_chord` groups a chord's
notes and rests by length and asserts that a group holding a rest lasts
longer than 0. A grace rest (a rhythm such as `rest_8G`) lasts 0, so where
the transformer reads one, the assertion fails, `generateMusicXmlMain`
throws `AssertionError: a rest group lasts 0`, and the whole page is lost.
On a photograph of *Sunless* no. 1, page 63, one such symbol lost the page.

Now that rest is left out, with a warning in the log, and the chord's notes,
the rest of the measure, and the page are written as before. A musician
reads a rest with no length as nothing to perform. A chord with no rest
that lasts 0, and model 396, are read as before.

## 0.2.0-ilya.9, 2026-12-21

Less memory for one page, found where a phone reloaded the tab while it read
a photographed score (Ilya lane 177). No reading changes.

**One segnet tile per run.** homr runs segnet over eight 320 x 320 tiles at a
time. On WebAssembly the eight tiles' working buffers grow onnxruntime's
memory, which never shrinks, to 337 MB on an 1800 x 2400 photograph; one
tile grows it to 159 MB. A tile takes the same time either way, measured in
Node with onnxruntime-web 1.30: 805 against 796 ms on one thread, 226 against
219 ms on four. homr reads every tile alone, so the masks are the same.

**segnet released before the transformer opens.** `ModelStore.release(role)`
closes one role's sessions, and `recognizePage` calls the engine's `release`
for segnet once the masks are made. The encoder and decoder then open in the
memory segnet gave back instead of growing it: with one tile per run, the page
above ends at 329 MB against 395 MB with segnet kept open.

**The arena options written out.** `sessionOptionsFor` now sets
`enableCpuMemArena` and `enableMemPattern` to false. onnxruntime-web 1.30
already leaves both off when they are not given, so this changes nothing
today; with both on, the same page grew the memory to 797 MB.

Checked: the MusicXML of 0.2.0-ilya.8 and 0.2.0-ilya.9 is the same byte for
byte, with model 465 on WebAssembly, on four pages: the photograph of
*Sunless* no. 1, page 63, at 1500 x 2000 and at 1800 x 2400, and the two
pages of the Lamm scan of *Sunless* no. 1, rendered at 218 dpi. Not checked:
the WebGPU path, where segnet and the encoder run on the GPU.

## 0.2.0-ilya.10, 2026-12-21

Off WebGPU, onnxruntime's plain WebAssembly build (Ilya lane 177).
onnxruntime-web's default entry loads its WebGPU-capable "jsep" build,
28 MB, on every path. Where a folder is given as `wasmPaths` and the backend
is not WebGPU, `configure` now names that folder's
`ort-wasm-simd-threaded.mjs` and `ort-wasm-simd-threaded.wasm`, the 14 MB
build with no WebGPU in it. onnxruntime issue 26827 reports Safari 26
running to gigabytes while it compiles the jsep build, and gives this pair as
the workaround. The folder must now serve both pairs. On WebGPU, and with no
`wasmPaths`, nothing changes.

Checked: in headless Chromium on WebAssembly, the photograph of *Sunless*
no. 1, page 63, at 1800 x 2400 reads the same MusicXML byte for byte; the
renderer's peak was 1,108 MB against 1,186 with the jsep build, and the read
took 105 s against 127. Not checked: Safari.

## 0.2.0-ilya.12, 2026-12-21

A page lost to one staff's empty crop, found on an upright photographed
score that Ilya refused (Ilya lane 179, IMG_6475). This copy follows
0.2.0-ilya.10. The version number 0.2.0-ilya.11 belongs to Ilya lane 177's
early-stop branch, which is not part of this copy.

**A staff region with no height.** homr cuts each staff out of the page with
four line spaces of room above and below, but never past the nearest staff
above or below (`_calculate_region`). On that page, staff 6 of 10 had a
neighbour whose detected lines overlap its own, so the bound from that
neighbour put the crop's bottom 486 pixels above its top. homr then scales
the page by the canvas height over that negative height, `cv2.resize`
asserts `inv_scale_x > 0`, and the whole page is lost, not only that staff.

Now, where the region's bottom is at or above its top, every neighbour whose
lines overlap the staff's own is ignored, and the region is bounded by the
other neighbours and the staff's own margin of four units, as homr bounds
any staff; if it still has no height, the staff's own margins alone are
used. A region with any height is returned as homr computes it, so every
page that read before reads the same.

## 0.2.0-ilya.13, 2026-12-24

`AbortSignal.any` came with Chrome 116, Firefox 124, and Safari 17.4. In a
browser without it, `ModelStore` threw before its first download, so every page
came back `engine_failed`. `anySignal` (`src/models/store.ts`) uses the
browser's own where there is one, and joins the signals itself where there is
none. Nothing else changed, and what is read from a page is the same.

## 0.2.0-ilya.14, 2026-12-24

The piano read as the voice, found on a vocal score of an opera (Ilya lane
195: Rimsky-Korsakov, *Sadko*, the Song of the Indian Guest).

**A piano detected apart from its voices.** The page opens with four chorus
staves over the piano, and goes on with two systems of the tenor over the
piano. homr found the first system as two, the four single staffs and the
grand staff alone, so the grand staff was a row of its own and its notes
followed the first system's in the voice's part, as bars 8 to 14. Now, on a
page that prints a voice above a piano in some system, a grand staff detected
alone is joined to the single staffs directly above it, where it stands no
farther from them than from the next system (`joinPianosBelowVoices`).
Where homr missed the lowest of the chorus staves, which it did on the same
page drawn by another program, the hole that staff leaves is allowed for.

**A system with fewer voices.** homr gives each system's staffs to the parts
from the top, so the tenor's piano went to the second voice of the chorus.
Now, on a page with a voice above a piano and nothing below any piano, the
piano is a part of its own, below the largest number of voices a system
prints, and the voices a system leaves out rest for its bars (`voiceSlots`).

Checked on the staff grouping of 155 pages of 38 scores: three pages change,
two of *Sadko* and one of Zhitomirsky, op. 6 no. 2 (page 4, a first system
whose piano was detected apart).

A page whose systems all hold the same staffs reads as before.

## 0.2.0-ilya.15, 2026-12-25

A viola read as the voice, found on the last page of the Song of the Varangian
Guest (Ilya lane 195: Rimsky-Korsakov, *Sadko*).

**The pieces of one system, joined.** After the aria the page prints a chorus
of four, a solo viola, and the piano as one system, and homr found each of the
three apart. The page then held systems of different shapes, two of the chorus
staves were taken for a piano whose brace was missed
(`joinUnbracedPianos`), and the viola became the voice of a system of its own.
A system of more than one staff opens with a line from its top staff to its
lowest, so `joinSystemsByPrintedLine` looks for that line on the page itself,
between the lowest staff of one detected system and the top staff of the next.
Where ink runs nine tenths of the way, straight but as slanted as a scan may
stand, the two are one system. This comes before every other rule, and where
the line is too faint to find, those rules act as before.

**A chorus is not cut in two.** `findPeriodicCore` may trim staffs from the
ends of a page so that the rest repeats. It could trim two staffs of a chorus
of three, and the third was read as the voice (the Song of the Indian Guest,
on a drawing of its first page where homr missed the fourth chorus staff).
`regroupingCutsASystem` now counts that as cutting a system.

## 0.2.0-ilya.16, 2026-12-25

A voice read as rests, found on Blumenfeld, op. 42 no. 2 (Ilya lane 195). In
the second system homr missed the piano's bass staff, and joined the voice and
the piano's treble into a grand staff. The system then looked like the piano
alone, and the voice rested for three bars where it sings.

`voicesFromMissedPianos` looks below such a grand staff for a third staff: five
lines, about as far down as the lower staff of the page's other pianos, joined
to it by the line at the left edge. Where they are printed, the upper staff is
the voice, and the lower staff and the one found are the piano. On the staff
grouping of 156 pages of 38 scores, it acts on this page alone.

## 0.2.0-ilya.17, 2026-12-25

Two of three systems lost from a photograph (Ilya lane 195: a photograph of Cui,
op. 62 no. 12, on a dark table).

`printedLineJoins` looks at the left edge for the line that joins the staffs of
a system. On that photograph it found the dark table beside the paper, which
runs past every system, so 0.2.0-ilya.15 joined all three into one, and only the
first system's voice was read. Now the line must be at most one line space
thick, must not run off the picture, and must stand within one and a half line
spaces of the left end of one of the two staffs.

Checked on the staff grouping of 144 pages of 38 scores: nothing changes. With
a dark table, or a shadow a third of a space wide, painted beside the paper on the
same pages, 0.2.0-ilya.16 grouped 554 of 691 pictures otherwise than without it;
this version does so on one page in two of them, where homr took a title for
staffs.
