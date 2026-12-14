---
title: Compact dictionary (lanes 146a and 146b)
revision: r2 (applies Fable's review r1: blockers B1 to B5, amendments A1 to A9, all taken; plus the coordinator's ordering note on the French gloss fill)
date: 2026-12-14
base: Shane 9f40266f (N.306) or later
plan: docs/sessions/plan-dictionary-first-load_r1_2026-12-14.md (cloud-lane-146 ad7a915b)
review: review-fable-brief-compact-dictionary_r1_2026-12-14.md (same folder)
ruled: Dann 2026-12-14 05:36 UTC, "Yes, before the freeze"
---

# Brief: a compact dictionary that opens without parsing

## 0. Why

Every open of Ilya, first or returning, runs `JSON.parse` on 943,106 lines (171 MB of text) and keeps about 344 MB of objects (measured, desktop Node, core tier alone). Lighthouse mobile is 22, TBT about 5 s (lane 140). The IndexedDB cache stores raw lines, so a returning singer pays the same CPU. A throwaway spike (`/mnt/project-files/dictionary-load/spike/`) packed the same data into a binary: 4.7 MB gzip in total, opened in 18 ms, about 32 MB of memory, about 1 microsecond per lookup.

**The rule above all others: no reading or gloss changes.** Every lookup returns an entry equal, field for field and in key order, to what today's loader produces. Any moved byte baseline stops the lane. The one intended difference is named in 2.5.

**The JSON stays the source of truth.** A French gloss fill (two lanes, thread "Find why some French glosses are missing") merges AFTER these lanes and will change the gloss JSON. Regenerating the binaries from changed JSON must be one routine command, and a stale binary must fail a gate (2.3, 2.6).

## 1. What exists (read before starting)

- `scripts/build-dictionary.ts` writes the four NDJSON files in `data/` (committed, hash `86d83340`) and rewrites `dictionary-manifest.json` wholesale (`:1164`). `scripts/build-homographs.mjs` writes `data/homographs.json`. `scripts/build-poem-library.mjs:369` patches the manifest instead of rewriting it: copy that pattern.
- `apps/web/static/data` is a symlink to `data/`, so everything in `data/` ships, including any new binary from the moment 146a merges.
- `apps/web/src/lib/loader.ts`: fetch, split, parse with yields, `mapSingleEntry` (adds `g: {en, fr}`), chunked IndexedDB cache of raw lines, gloss tier (`E`/`F` merged IN PLACE after idle), homograph tier (fetched every open, never cached; arrays replace scalars via `installHomographEntries`), poem tier, N.195 offline paths, `cleanLegacyCache`, `homographsReady`.
- Lookups, point only: `engine.ts:727`, `:742`, `:759`; `gloss.ts` three sites (`:60`, `:66`, `:283`). Nothing iterates except `loader.ts:824` (`entryCount`).
- **Entries escape and live on.** `pipeline.ts:371`, `:382` keep raw entry objects in `WordStackData.allDictEntries` (`:463`); `InspectorPanel.svelte:962`, `:1069-1070` read `E`/`F` from them at render time. Today, words transcribed before the gloss tier lands gain full glosses later because the merge mutates the same objects. `gloss.ts:70-72` spreads entries, so key order is visible.
- `setStressDictionary` has about 60 call sites in 30 files (tests, `tools/`, the frozen n204 baseline harnesses); `setGlossDictionary` about 20. They pass plain objects built from the JSON and must keep working untouched.
- Ratchets: `engine.ts` is at 2041 of 2041 lines, `pipeline.ts` at 890 of 890.
- `+page.svelte:451`, `:485`, `:488` re-run on `homographsReady`; `loader.test.ts:221` asserts it false at ready and true later.
- `vercel.json` `git.deploymentEnabled` deploys only `Shane`, `main`, and `cloud-lane-69`, so a lane branch never deploys. The lockfile cannot be regenerated in a lane (`--frozen-lockfile`; see `zip-reader.ts:6-9`): **no new dependencies.**
- `playwright.config.ts:59` serves `pnpm dev`, so timing must be taken against built output instead.
- Another thread is building one shared progress component for every wait before the freeze. It reads `loaderState.progress` and names this lane as the owner of `loader.ts`. See 3.4.

## 2. Lane 146a: the format, the compiler, the reader, the proof (no app change)

1. **Requirements on the format** (the layout is the lane's choice): a versioned header; byte-deterministic output (same input, same bytes); named by a hash of the uncompressed bytes; exact-match lookup with no normalization; an explicit UTF-8 byte comparator (30,026 keys hold digits, Latin letters, or spaces; longest key 132 bytes; none astral). Recommended: two files, core and full glosses, so first use waits only on the core, as today.
2. **Homographs.** Alternates are stored in full in the core file: 7,202 alternates already carry `E` and 233 carry `F` in `homographs.json`, 6,969 have no `f`, and key order varies. Reproduce each exactly. Only element 0 gains `E`/`F` from the gloss file, as `installHomographEntries` does today.
3. **Compiler, and routine regeneration.** One script, one command (also a root `package.json` script), reads the committed JSON and `homographs.json`, writes the binaries, removes binaries the manifest no longer names, and PATCHES the manifest with a new key (the poem-library pattern). The manifest `hash` stays as the JSON build sets it; `files` and `glossFiles` stay. Ship each binary pre-gzipped too (`.bin.gz`), since Vercel is not expected to compress `application/octet-stream`; the hash names the uncompressed bytes. Document the command in the script header and the report, and update `.gitignore` so committed binaries are tracked and old ones are not. A later lane that edits the gloss JSON runs this command and commits the result; nothing else.
4. **Reader** in `packages/dictionary`: open from `ArrayBuffer`s; `get(word)` returns today's entry shape (`s`, `e`, `f`, `p`, `l`, `g: {en, fr}`, and `E`/`F` once attached), same key order, empty strings kept, absent fields absent. `get` memoizes: the same word returns the same object. **Attaching the gloss file adds `E`/`F` to every entry already handed out** (and element 0 of handed-out homograph arrays), on the same objects, so the inspector behaves as it does today.
5. **The one intended difference:** a plain object returns inherited members for `constructor` and `__proto__` (both paths lowercase, so only these two arrive). `lookupStress` is shielded by the supplement (`engine.ts:720`); only `gloss.ts:60`, `:66`, `:283` would see a change. The reader returns `undefined`. Record it in the report.
6. **The proof** (its own test file, in an always-run gate):
   - The oracle is a frozen copy, inside the test, of today's merge rules (`mergeNDJSON`, `mapSingleEntry`, the gloss merge, `installHomographEntries`; about 30 lines), because 146b deletes the originals and the dictionary package cannot import from `apps/web`.
   - It opens the binary the manifest names, built from the JSON on disk, so a stale binary (JSON changed, command not run) fails with a message naming the command.
   - Two states: core only, and core plus gloss. In each, every key and every homograph array is deep-equal to the oracle, including `Object.keys` order per entry. Plus the identity test: `get`, then attach, then the same object equals the final oracle.
   - Misses: one character added or removed, е/ё swapped, empty string, prefixes of real keys, `constructor`, `__proto__`.
   - One hand-rolled loop with a single assertion that lists the first 20 mismatches, not 943,106 `expect` calls. Fable measured the oracle at 4.8 s and 670 MB RSS on 4 cores, which is feasible.
7. **Measure and report:** sizes raw and gzip, open time, heap, lookups per second, compile time. Note that the deploy grows by the binaries from the moment this lane merges.

## 3. Lane 146b: switch the app (starts from 146a's merged commit)

1. **Injection.** `setStressDictionary` and `setGlossDictionary` accept either a plain object (all existing callers unchanged) or the reader, detected by class or brand, never by a `get` property. A `Proxy` over the reader, which changes zero lookup lines, is allowed; the lane measures and picks. Ratchets: no lines added to `engine.ts` or `pipeline.ts`.
2. **Loader.** Fetch the core `.bin.gz`, inflate with `DecompressionStream('gzip')` (Safari and iOS 16.4 or later; the app already uses it for `.mxl`), fall back to the raw `.bin` where it is missing. Open, inject, take `entryCount` from the reader's size. Fetch the gloss binary in idle time and attach it. Remove the NDJSON parse, the gloss merge, and the homograph network fetch from the new path.
3. **`homographsReady`.** Keep the field; set it true in the same state change that ends loading. `loader.test.ts:221` is the one test whose assertion changes; name it.
4. **Progress signal** (for the shared progress component). Keep `progress` 0 to 1 by compressed bytes received of the core file, from `Content-Length`; -1 only when the header is missing. There is no long parse step any more, so -1 should become rarer, not more common. Warm opens go from 0 to 1 at once. The gloss file loads in the background and does not drive `progress`. Keep the `LoaderState` shape and add two fields beside `progress`: `receivedBytes` and `totalBytes` (compressed bytes of the core file; `totalBytes` null when unknown), so the bar can show "{done} of {total} MB". Report exactly what the new loader exposes.
5. **IndexedDB.** Store each binary as one uncompressed `ArrayBuffer` (not a `Blob`) under a new key prefix that is neither `dict-` nor `gloss-`. Delete the old chunk keys before storing the binary; delete binaries of other hashes. Write the manifest record last (N.195), and `isManifest` requires the new key.
6. **Offline, and offline at upgrade** (desk decision, recommended by Fable). The N.195 tests pass, updated only to the new keys with the same assertions. A singer whose first open of the new build is offline, with an old stored manifest and no binary, sees the existing first-open-offline error; no second reader, no new words.
7. **Service worker.** Extend `sw.js:99-114` so the binaries are never intercepted.
8. **Old clients.** The JSON files and `homographs.json` stay deployed for this release, so an old client with a cold cache still works. Pruning them from the build output is a follow-up after release, not this lane.
9. **No new singer-facing words.** If any wording would change, stop and report it.
10. **Byte baselines through the reader.** Run the IPA corpus approval a second time with the reader injected: same bytes. For all 943,106 keys, `lookupStress`, `lookupFullEntry`, and `getLemmaGloss` give equal results under the plain-object and reader injections.

## 4. Gates and done-when (both lanes)

- All unit gates at base counts plus the new tests, every count change named. `check` 0 errors.
- Byte baselines unchanged: IPA corpus approval, INSIGHTS blocks, strophic MELODY hashes, `strophic-byte-baseline`.
- Playwright chromium: base failures only.
- 146b only: Lighthouse mobile before and after (three runs, medians, built output served locally with gzip, as lane 140), and cold and warm open timed in Playwright at 4x CPU throttle against built output. Report score, TBT, TTI, bytes, and heap after GC.
- Report in `docs/sessions/report-code-lane-146a_r1_<date>.md` (and 146b); push to `cloud-lane-146a` and `cloud-lane-146b`.
- After the ship, the desk runs one `curl -I` on the deployed `.bin.gz` and `.bin` to confirm what Vercel serves.

## 5. Out of scope

The reading models. The poem library. Any change to dictionary content (the French gloss fill is its own lanes, merged after these). Any wording. Pruning the JSON from the deploy.
