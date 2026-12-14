---
title: Lighten the dictionary's first load: findings and plan
revision: r1
date: 2026-12-14
base: Shane 9f40266f (N.306)
branch: cloud-lane-146 (this file only; no code)
---

# Lighten the dictionary's first load

## 1. The straight answer: why this was not done in the refactor

You asked for it. On 2026-08-24 you proposed an "optimization pass". On 2026-11-19 at 14:54 you ruled that N.204's purpose includes optimizations that "reduce Ilya's footprint without sacrificing performance, or improve its performance" (`OPEN.md`, "N.204: ITS PURPOSE"). Plan r3 added performance efficiency to the checklist because of that ruling.

It did not happen, for three reasons. All three are ours, not yours.

1. **The performance baseline was never taken.** Every plan from r3 to r11 lists it as "still owed". The first real measurement was lane 140, today. Nobody measured, so nobody saw the size of the problem.
2. **The audit judged the dictionary by the wrong measure.** The consolidation brief (section 13, F1) counted download bytes and wrote "a singer's download barely moves (gzip already removes most of it)". It left memory "NOT ESTABLISHED" and put peak memory under "smaller or unknown" (F7). The real cost is not the download. It is the phone's processor turning 171 MB of text into 943,106 JavaScript objects.
3. **It was filed as "data and hosting, apart from code".** Section 13 opens "None is a refactoring", so it fell outside the lanes, and no lane was ever briefed. Lane 121 then kept the dictionary out of the models host for a hosting reason, which did not touch the weight at all.

## 2. How the dictionary works today

- **Built:** `scripts/build-dictionary.ts` writes four line-by-line JSON files into `data/`, committed to the repo: two core halves and two gloss halves, plus `homographs.json` (2.0 MB).
- **Shipped:** 943,106 word forms. 171 MB of text on the phone; about 11.3 MB over the wire after gzip.
- **Loaded:** `apps/web/src/lib/loader.ts` fetches each file, splits it into lines, and runs `JSON.parse` on every line, yielding to the page every 1,500 lines. The gloss tier and homographs merge in later.
- **Cached:** IndexedDB keeps the raw lines. **So a returning singer parses all 943,106 entries again on every open.** The cache saves the download, not the work.
- **Queried:** only point lookups by spelling (`engine.ts:727`, `:742`, `:759`; three sites in `gloss.ts`). Nothing scans the whole dictionary. This makes a compact format safe.

## 3. What it costs (measured)

| Measure | Today | Source |
|---|---|---|
| Parse the core, desktop Node, no throttle | 2.8 s | `spike/bench.mjs` |
| Heap held by the core alone | 344 MB | same |
| Lighthouse mobile score | 22 | lane 140 |
| Total Blocking Time, mobile | about 5 s | lane 140 |
| Throttled CPU in one dictionary chunk | 12.4 s | lane 140 |

The data repeats itself heavily. 943,106 forms share only 85,182 lemmas, 42,153 short English glosses, 19,359 short French glosses, and 22 parts of speech. The full glosses: 779,626 rows, only 67,916 distinct English and 45,614 distinct French.

## 4. The options

| Option | Download | On the phone | Verdict |
|---|---|---|---|
| **A. Compact binary dictionary.** Each repeated string stored once; one fixed-size record per word; sorted keys found by binary search. | 11.3 MB to about **4.7 MB** (core 2.8, glosses 1.8; measured on a spike) | No parse. Opening the file took **18 ms** against 2,800 ms. Heap about **32 MB** against 344 MB. One lookup about 1 microsecond. | **Recommended.** Fixes every open, not just the first. |
| B. Store the binary in IndexedDB | none extra | A returning singer reads one file and starts at once | **Part of A.** |
| C. Web Worker for the parse | none | Frees the page, but keeps 344 MB and the full parse | Not needed once A lands. |
| D. Shard by first letters, load per word | Smaller first fetch | Every lookup becomes "wait for the network". The engine is synchronous, so this rewrites the engine and pipeline. | Rejected: high risk to transcription, small gain after A. |
| E. Trim rare words | Smaller | Smaller | Rejected: you want a complete tool. |

Sizes under A are from a throwaway spike (`spike/pack.py`), not production code. The lane will measure its own build.

## 5. How correctness stays safe

- **The JSON stays the source of truth** in the repo. The binary is compiled from it at build time, so the roughly 25 test files that read the JSON keep working.
- **An exhaustive equality test:** for all 943,106 words, plus homographs and glosses, the binary gives exactly the entry the JSON gives. One mismatch fails the gate.
- **The byte baselines must not move:** IPA corpus approval, INSIGHTS hashes, MELODY strophic hashes, the behaviour baseline. If any moves, the lane has changed a reading, and it stops.
- **Gates:** dictionary 240 tests, web 7,529 + 5, and the rest at base, plus the Playwright suite.
- **Watch points:** `engine.ts` and `pipeline.ts` sit at their line ceilings, so the swap must be line for line. Offline start (N.195) must still work. Old caches must be cleared on upgrade. Vercel may not gzip a `.bin` file, so the lane checks the served size and compresses the file itself if needed.

## 6. Time to do it properly

| Step | Who | Size |
|---|---|---|
| Brief, with Fable's review | coordinator and Fable | short |
| Lane 1: the build step, the reader, the equality test. The app does not change. | cloud lane | 1 session |
| Lane 2: the loader switch, IndexedDB, offline, upgrade, Lighthouse before and after | cloud lane | 1 to 1.5 sessions |
| Merge both lanes, gates at baseline | desk | 1 desk sitting |
| Ship | you, one Terminal run | about 10 minutes |
| Cold open on your oldest iPhone | you | already planned (C7) |

**Total: about 2 to 2.5 lane sessions, one merge, one ship.** Realistically one to two days with reviews. There is no singer-facing wording, so nothing waits on your rulings.

## 7. Sequencing

**Do it before the freeze and before the phone walk.** Otherwise the phone walk tests a loader we already know we will replace.

**Not in scope here:** the reading models (about 207 MB on the first score read). They are cached after the first read and are a separate question.
