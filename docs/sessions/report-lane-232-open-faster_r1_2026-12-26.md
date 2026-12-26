# Lane 232: does Ilya open faster when the other tabs load later? (d-T3.7)

2026-12-26. Base: `cloud-lane-batch5` `78c0c313`. This branch is a measured trial. **Recommendation: do not merge it.**

## What the trial does

MELODY, INSIGHTS, the Loupe, and VOICE's recording screens leave the first script and arrive as one file. On a first visit that file is fetched once the dictionary is in. A singer with stored songs or a stored voice gets it at once, and so does anyone who opens one of those parts. The first script falls from 514 kB to 380 kB compressed.

## Measures

Production builds, served over HTTP/2 with Brotli from the same container, headless Chromium. Quick: 50 Mbit/s, 30 ms. Slow: 1.6 Mbit/s, 150 ms. The phone size runs with the processor slowed four times. Medians, in milliseconds: five runs each on quick, three on slow.

| First visit | Quick, computer | Quick, phone | Slow, computer | Slow, phone |
|---|---|---|---|---|
| The page shows: now | 383 | 974 | 3,986 | 4,510 |
| The page shows: trial | 338 | 916 | 3,195 | 3,625 |
| Text can be typed: now | 1,157 | 2,196 | 22,669 | 23,436 |
| Text can be typed: trial | 1,121 | 2,132 | 21,892 | 22,664 |
| MELODY, pressed the moment the page shows: now | 22 | 175 | 19 | 96 |
| MELODY, pressed the moment the page shows: trial | 158 | 235 | 3,298 | 3,357 |

Once the later file is in, on the quick connection:

| First opening | Computer, now | Computer, trial | Phone, now | Phone, trial |
|---|---|---|---|---|
| MELODY, empty | 20 | 17 | 123 | 102 |
| INSIGHTS, empty | 22 | 22 | 90 | 79 |
| MELODY, with a song | 613 | 578 | 4,481 | 4,055 |
| INSIGHTS, with a song | 42 | 45 | 326 | 254 |
| Return visit, page shows | 242 | 215 | 1,036 | 1,153 |

The phone rows with a song vary by seconds between runs, so their differences mean nothing. The slow connection was not measured for tabs opened later, for VOICE's opening, or for a return visit. The Loupe's opening was not timed.

A second idea, naming the page's scripts in `index.html` so that they start sooner, gained about 0.1 s on the slow connection.

## Why not to merge

- The gain is under 0.06 s on a quick connection, and about 0.8 s of 4 s on a slow one.
- On the slow connection the text field still opens only after about 22 s, because it waits for the dictionary (3.3 MB).
- A tab pressed early on a slow connection then waits 3.3 s on an empty desk. Today it opens at once.

## What would help more

The dictionary's first download. Brotli at its highest setting makes `dictionary.core.*.bin` 2.50 MB, against 3.32 MB as gzip. At 1.6 Mbit/s that is about 4 s sooner (arithmetic, not measured). It needs a header in `vercel.json` and a check on the real host. It takes nothing away from the tabs. The other route is to let the singer type while the dictionary loads: `IntakePanel.svelte` disables the field until then.

## Checks

- Offline: one online visit that opened only the first page, then the host stopped. MELODY and INSIGHTS each drew a song, and VOICE's screens mounted. The new files are in the worker's list by themselves (`shell`, 52 files).
- Type check: 0 errors. Web unit tests: 9,189 passed.
- Browser tests: 85 of 85 passed in ten files, computer size. The whole suite and the phone suite were not run.
- `scripts/ratchets.mjs` reports six breaches: `+page.svelte` is ten lines over, and `studio-parts.ts` imports five folders that `top` may not. A build meant for merging would have to mend these.
- Not checked: Safari, a real iPhone, the iMac, and Vercel.

Harness and raw numbers: `/mnt/project-files/open-faster/harness/`.
