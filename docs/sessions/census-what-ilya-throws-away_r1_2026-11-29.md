# Census: what Ilya measures and then throws away

2026-11-29. Sonnet helper against HEAD `5351972c`, branch `Shane`, read-only, 225,861 tokens,
53 tool uses, 4.2 minutes, cap 320k. Commissioned on Dann's instruction of 07:35, transcribed
as written: *"This is a recurring issue throughout our build. We have been dworking dilligently
to harness twhat Ilya throws away, and it sounds like we can sew things up tighter to create a
seamless experience for the user. Let's do it."*

**The principle the census tests:** what Ilya measures, Ilya keeps, and a surface that needs it
reads it rather than re-deriving it.

**NOT a complete census.** `omr/` is mostly swept, `score/` partly, `analysis/` and `packages/`
barely. About 20 of 47 `catch` sites were read. The unread areas are listed at the foot.

## The desk's own seeds, and how they fared

| seed | verdict |
|---|---|
| homr's error code dropped | CONFIRMED; the desk's line numbers were off by one |
| `staffIn`'s extent dropped | CONFIRMED; `staffIn` is `underlay-prepare.ts:216`, the drop `:235` |
| `barLines` never reaches the underlay read | CONFIRMED; `barLines` is `metre-windows.ts:386` |
| per-syllable ink positions dropped | **STALE AND WRONG.** Repaired 2026-11-05 (row 181 B0, Dann's ruling of 00:32 and 00:35, "THE VOWEL IS THE NUCLEUS"). `underlay-recognize.ts:83` keeps tesseract's per-letter boxes; `underlay-units.ts:112-132` places each piece on its own vowel's ink; the letter share survives only as a counted fallback (`fallbackNoMatch`, `fallbackNoVowel`). **Desk-verified by reading those lines, 2026-11-29.** |

**CONSEQUENCE FOR `CONTRACT.md` §0.2:** its citations, `underlay-units.ts:79-85` and
`underlay-recognize.ts:51-56`, now point at unrelated code, and the fault it describes is
repaired. The desk took its seed from that paragraph rather than from the tree, against tether 3.
The paragraph needs rewording at a close; the rule it states is untouched.

## The table, worst first for the singer

| # | what Ilya computes | where | where it is dropped | what the consumer does instead | what a singer sees | status |
|---|---|---|---|---|---|---|
| 1 | homr's error code and log (`engine_missing`, `worker_lost`, `timeout`, `bad_input`, `engine_failed`), plus `start_failed`, `join_failed` | `homr-reader.ts:349,377,389,394,425`; `scan.ts:41,93` | `scan.ts:63` (`fail: () => void`); `:94-95` tests `not_music` only; `restore.ts:72,102-105` the same on restore | `ScoreUploader.svelte:224` and `:519` show one string for every code; the typed-file path has per-code messages at `:591-592` | "This score could not be read. It may be incomplete or use unsupported features" (`i18n.ts:1187`) for a missing model, a lost worker, or a timeout | CONFIRMED |
| 2 | a PDF reader that failed to load | `reader/page-pdf.ts:157-161`, `:280-284`, `:189`, `:293` | `ScoreUploader.svelte:293-294` maps every `PdfUnreadableError` to one string and returns before the `console.error` at `:295` | `upload.err.pdfUnreadable` | "Ilya could not open that PDF. If it is password protected, save an unlocked copy and try again" (`i18n.ts:1167`), for a loader failure | CONFIRMED |
| 3 | one page's staff layout, bands, bar numbers and staff space | `underlay-reader.ts:117-118` | `:175-177` returns `null` for the whole page; the reason goes to `console.info` at `:176` | `underlay-song.ts:98-103` pushes no `KeptSystem`; `loupe-print.svelte.ts:128-130` finds no system | no print strip for any bar on that page | CONFIRMED for the code path |
| 4 | per-bar x edges from the printed bar lines, and the staff ends | `metre-windows.ts:386-396`, `:223-224` | not called in the underlay read; `underlay-prepare.ts:211` filters rests before `barExtents` | `kept-bands.ts:61-71` rebuilds bars from sounding-note x; a rests-only bar gets no extent (`:64`) and `stripRect` falls back to the whole band (`:131-132`) | strip cropped at the first sounding note, or the full page width, or none | CONFIRMED for the code path |
| 5 | pages already read when a later page fails | `homr-reader.ts:335-341`, `:349` | `:393-395` returns `{ok:false}` and discards `found.xmls` | row 1's single message | a whole scan refused when page 3 of 3 fails, though pages 1 and 2 were read | CONFIRMED |
| 6 | `doubleBarBefore`, light-light only | `packages/score-parser/src/barline-style.ts:20-27`, `types.ts:270` | `score/bars-to-confirm.ts` never reads it; its header at `:22-26` is stale | `metre-witness.ts:152` and `join-pages.ts:377` re-read `<bar-style>` from raw XML | bars either side of a double bar may be named for confirmation | SUSPECTED; a fixture would confirm |
| 7 | parser warnings: `multiple-vocal-parts`, `measure-duration-mismatch`, `duplicate-note-ids` and the rest | `musicxml-parser.ts:335-340`, `:611-615`, `types.ts:968+` | `ingestion/ingest.ts:339-341` keeps fatal errors only | `multiple-vocal-parts` takes the first lyric part silently; `bars-to-confirm.ts:71` re-derives bar fill | nothing visible | CONFIRMED that no consumer reads them |
| 8 | the reason a system or page took no words | `underlay-page.ts:413`; `underlay-song.ts:101`, `:107` | `unread-bars.ts` encodes bar ranges only; `ingest.ts:116-121` picks the banner from bars alone | one banner | the same banner for a page that failed and a system with no Russian row | CONFIRMED for the drop |
| 9 | per-letter ink boxes, the residue of seed 4 | `underlay-recognize.ts:83`; `underlay-units.ts:48-58` | when `letterBoxes` is null or a piece has no vowel, the share stands (`underlay-units.ts:126`, `:130`); the count reaches console only | position from share of word width | a syllable may land on a neighbour | SUSPECTED; a run on a real scan would measure the fallback rate |
| 10 | `layout.unfound`, staff boxes where no staff was found in the ink | `underlay-prepare.ts:213-219`, `:246` | no reader anywhere in `omr/` or `score/` | `underlay-band.ts:73-86` seats notes on the nearest staff that WAS found | not established | SUSPECTED |
| 11 | the metre reader's `unfound` and `small` counts, its `why`, and the worker's error | `metre.worker.ts:42`, `:51`, `:56-58` | `metre-client.ts:29-34`: console only; callers get `seen` or `null` | the join states homr's metre | nothing visible; a wrong metre passes unremarked | SUSPECTED |
| 12 | the reason a Loupe strip could not be cut | `loupe-print.svelte.ts:137`, `:150` | `.catch(() => null)` at both; `lost()` at `:144-147` names the stage to console | no strip | missing strip, no indication why | CONFIRMED, low weight |
| 13 | why `readScoreText` and `buildUnderlayResolvers` found nothing | `clitic-seat.ts:491-494`; `vowel-resolver.ts:476-482` | `catch → null`; three causes collapse at `clitic-seat.ts:495` | underlay station and cursor draw nothing | no IPA or placement, no explanation | SUSPECTED |

## The shape of it

Rows 1, 2, 3, 5, 8, 11, 12 and 13 are one fault: Ilya establishes a reason and the surface
states a different one or none. Rows 4, 6, 7, 9 and 10 are the other: Ilya measures a value and
a later stage re-derives a worse one. **Row 1 is already ruled for repair by Dann, 2026-11-29
07:31.** Row 5 is the cheapest singer-visible win in the table.

## Not swept

`join-pages.ts` beyond `:365-382`, `metre-model.ts`, `metre-reader.ts`, `triplets.ts`,
`tuplet-*`, `underlay-seat.ts`, `underlay-words.ts`, `underlay-clitics.ts`, `underlay-counts.ts`,
`underlay-extender.ts`, `extend-convention.ts`; `Loupe.svelte` (five `catch` sites),
`CorrectionSurface.svelte`, the renderers, `correction*.ts`, `reseat.ts`, `rebar*.ts`, the rest of
`ingestion/`; nearly all of `analysis/` and `packages/`.
