# Report: lane 147, one shared progress line for every wait (r1, 2026-12-14)

Brief: `brief-code-shared-progress-line_r2_2026-12-14.md` (project files, progress-bar/). Base: Shane b09b9477 (N.307). Branch: `cloud-lane-147`.
Design: "Named parts", Dann 2026-12-14 05:46 UTC. Wording: all 8 lines ruled "all yes", Dann 2026-12-14 05:53 UTC.

## What changed

- `lib/components/ProgressLine.svelte` and `progress-line.ts`: the shared pill, generalized from VOICE's take line. Props: parts, current, within, pulse, tone (sage, lavender, rose, cobalt, ochre), columns (`whole` keeps labels whole; `shrink` lets page labels end in an ellipsis), ticks, valueText, decorative.
- `voice/TakeLine.svelte` is now a thin wrapper (rose, `whole`). VOICE is pixel-identical before and after: base and head renders of the take line at 390 and 1280 px, EN and FR, differ by zero pixels.
- `omr/wait.ts` rewritten: every notes stage counts by its measured share (segment 0.43, detect 0.02, staff 0.55; dewarp, xml, ocr 0). A first-time download takes 0.1 of page 1, by bytes. The last page keeps a closing span (0.06 of the whole, capped at 0.3 of the page) filled as its words and metre settle, then the join; `completeWait` fills the last piece. Fill only rises. A `retry` stage maps the WebAssembly second pass onto what is left.
- `omr/homr-reader.ts`: `OmrProgress.stage` adds `words`, `metre`, `retry`. Each page's words and metre report start (0/1) and settle (1/1); the second pass emits `retry`; a `models` event's total is the bytes this read fetches. The homr-web fork is untouched.
- `omr/model-bytes.ts`: bytes a read fetches per backend (WebAssembly 157,482,318; WebGPU 102,443,298), checked against `homr-web/internal`'s catalogue in a test, not imported into the bundle. A `models` step under 16 MB is a download; a cache hit sets a whole model (26.5 MB or more) at once and draws nothing.
- `components/WaitBar.svelte`: the reader's wait (bar plus step line) drawn from the one `readingWait` state. On the Paper squircle it replaces the staff and is decorative; in the CONTROLS drawer it replaces the spinner only while the reader runs (after the 1 s show delay) and is the one exposed progressbar. The spinner stays for the other busy states.
- `AnalysisStation.svelte`: the dictionary bar is the pill (one part, sage); it holds when the loader's per-file progress restarts; pulses only at progress -1; the "{done} of {total} MB" line reads 146b's `receivedBytes`/`totalBytes` behind a check (absent today, so no line yet). `loader.ts` untouched.
- i18n: 7 new keys (`wait.step.*` 5, `wait.part.page`, `dict.bytes`), `upload.status.preparingReader` revised; header now 1,464 keys.
- Ratchets: ScoreUploader 865 of 865 (net zero), CalibrationWizard untouched.

## Download path taken

Fallback, not prefetch. Ilya could prefetch only by running a second ModelStore in the main thread over the same cache, which would race the worker's own fetch of the same files and could download them twice. So bytes fold into page 1's span and the MB subline shows only while bytes move.

## Fill against time, recorded read (2 pages, 160.25 s)

| t (s) | elapsed % | before % | after % |
|---|---|---|---|
| 10 | 6 | 0 | 2 |
| 30 | 19 | 33 | 15 |
| 50 | 31 | 50 | 29 |
| 70 | 44 | 50 | 42 |
| 90 | 56 | 58 | 53 |
| 110 | 69 | 92 | 66 |
| 130 | 81 | 100 | 82 |
| 150 | 94 | 100 | 90 |
| 160 | 100 | 100 | 96 |

Worst gap between fill and elapsed time: before 31 points, after 6.7. Longest time with no fill change: before 47.9 s, after 9.7 s.

## VOICE "Fry" line

In the app the line under VOICE's take is the real cue ("Now [a] in vocal fry.", then "Now sustain. *Ilya* is measuring."), not the part name. Only the gallery mock repeated "Fry". No app change needed.

## Accessibility

One progressbar exposed: the drawer's copy. The Paper's copy is decorative because the squircle is a button on Text and hidden elsewhere. The polite live region still announces page changes only.

## Gates (Node 24.22.1)

- check: 0 errors, 3 warnings (same as base).
- apps/web unit: base 7548 passed, 5 skipped; head 7569 passed, 5 skipped (+21 new).
- Packages unchanged: score-parser 1004 + 5, phonology 471, dictionary 240, blurb 180.
- ratchets: OK.
- Playwright chromium, in two runs (the first was cut off at 172 tests by a container restart; the second ran the 34 spec files left plus the two re-checked): every spec ran. Failures: repertoire-recedes:13 and welcome-sheet:400, both failing on base before this lane (lane 136's record). The two HEIC reader-path tests failed in run one because they waited for the old sentence ("off your page"); they now wait for the ruled one ("from your page") and pass. calibrate-new: all green.

## Screenshots

`progress-bar/lane-147/` in project files: download, page 1 of 2, page 5 of 10, words step (Paper and drawer), dictionary loading, VOICE take before and after; phone 390 x 844 and desktop 1280; EN and FR. Harness scripts beside them. Score-read states are injected into the live `readingWait` from recorded-shaped events; the dictionary is a real load under throttled network.
