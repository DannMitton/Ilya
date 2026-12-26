# Lane 232: the dictionary in half the bytes, and typing while it loads

2026-12-26. Branch `claude/project-thread-szolhf`, on `cloud-lane-batch5` `78c0c313`, for after batch 5. Claude's decisions throughout; Dann has ruled on none of it.

## Measures

Production build, first visit, headless Chromium. Quick: 50 Mbit/s, 30 ms, five runs. Slow: 1.6 Mbit/s, 150 ms, three runs. The phone size runs with the processor slowed four times. Medians, in milliseconds. Both rows use the same script; only the manifest differs.

| The dictionary is ready | Quick, computer | Quick, phone | Slow, computer | Slow, phone |
|---|---|---|---|---|
| Before | 1,165 | 2,109 | 22,740 | 23,569 |
| Packed | 960 | 2,244 | 14,540 | 15,601 |

INPUT's field now opens with the page, at about 4 s on the slow connection, so a poem can be pasted there about 18 s sooner than before.

The one loss: on a quick phone the dictionary is ready about 0.1 s later, because putting back what was taken out costs more than the bytes it saves. The runs overlap.

## The packed file

- `packages/dictionary/src/compact-pack.ts` takes out what repeats, and gzip does the rest. Core: 3,320,779 to 1,660,009 bytes. Full glosses: 2,566,120 to 1,938,239.
- It needs what the present `.gz` needs, `DecompressionStream` with gzip. A browser without it fetches the plain `.bin`, as today. No library is shipped, and the host needs no new header.
- The build stops unless the bytes come back identical. The browser compares them again with the hash in the file's name. A file that is missing, damaged, or wrong gives way to the `.gz`, then to the `.bin`. A lost connection ends the load with the same message as before.
- A return visit reads the stored dictionary, which is the same as before.
- If a lane changes the dictionary, run `pnpm dict:compact` after merging and commit the packed files.

## Typing while it loads

- The field was disabled until the dictionary landed. The transcription already followed by itself, and TEXT already said that the dictionary is loading, so no new words were needed.
- The field still waits in a song with a score, or with the singer's stress marks or glosses. A change of the words there has to carry that work along, and that needs the dictionary (`SongDocument.lyricsCarryWork`). The camera in the field's corner also still waits.
- Tests: an enabled field no longer means that the dictionary has loaded. Use `waitForDictionary`, or `data-dictionary="settled"` on the field.

## Checked

- Web 9,197 tests, dictionary, and 304 root tests pass; type check has 0 errors; ratchets OK.
- In Chromium: the stored core and glosses are byte for byte the originals, with a good packed file and with a damaged one.
- Offline after one visit, a score is transcribed and drawn in MELODY and INSIGHTS.
- Whole browser and phone suites at `b83fb16f`: 720 of 727 passed, 1 skipped, 6 failed. The same 6 fail on batch 5 `78c0c313` without this work (the word card for месяц and other long meanings). Batch 5 has since mended them: with `59d953f2` merged in, the five test files run again pass, 38 of 38. In one earlier run, with a type check running beside it, two of those tests failed; neither failed again in 10 further runs. The whole suites were not run again after the merge.
- **With the finished batch 5 `ea210f12` merged in (`b0556f50`):** 728 of 729 browser and phone tests pass, 1 is skipped, none fail. Web 9,229 tests, the four packages, the 304 root tests, and the score tests pass; type check has 0 errors; ratchets OK; the offline check passes. Rebuilding the compact dictionary changed no file.

## Not checked

Safari, Firefox, a real iPhone, the iMac, and Vercel.
