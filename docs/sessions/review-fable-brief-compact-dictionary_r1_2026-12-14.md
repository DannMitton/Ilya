---
title: Review of the compact dictionary brief (lanes 146a and 146b)
revision: r1
date: 2026-12-14
reviews: brief-code-compact-dictionary_r1_2026-12-14.md
checked against: /home/user/Ilya (cloud-lane-146), real code and data
---

# Verdict: SEND WITH AMENDMENTS

The design is sound and the brief's main claims hold: lookups are point lookups only (three sites in `engine.ts`, three in `gloss.ts`), nothing iterates except `loader.ts:824`, and the core data is uniform (943,106 unique keys, every entry exactly `s,e,f,p,l`, `s` from -1 to 11). Five gaps could let a reading or a gloss change without a gate noticing. Fold blockers 1 to 5 into r2 before sending. The amendments can go in the same pass.

## Blockers

**B1. Attaching the gloss file must update entries already handed out, in place.**
Reason: `pipeline.ts:371` and `:382` put the raw entry objects into `WordStackData.allDictEntries` (`:463`). `InspectorPanel.svelte:962` and `:1069-1070` read `E`/`F` from those objects at render time. Today the gloss merge mutates them in place, so a word transcribed before the gloss tier lands shows its full gloss later. The brief asks for memoized entries and "`E`/`F` when the gloss file is attached", but does not say what happens to entries memoized before the attach. A reader that leaves them alone, or clears the memo, shows short glosses for the rest of the session.
Fix: section 2.3 states that attaching the gloss buffer adds `E`/`F` to every memoized entry (and to element 0 of memoized homograph arrays) on the same objects. The proof tests it: get, attach, same identity, now equal to the final oracle.

**B2. The byte baselines do not run through the reader, so they cannot guard lane 146b.**
Reason: `ipa-corpus.approval.test.ts:63-97`, `syntactic-break.support.ts`, `row108.support.ts` and the rest build a plain object from the JSON and call `setStressDictionary`. After 146b they still do. "Baselines unchanged" then proves the old path, while the app runs the new one.
Fix: 146b adds two tests. (a) The IPA corpus approval runs a second time with the compact reader injected and must produce the same bytes. (b) For all 943,106 keys, `lookupStress`, `lookupFullEntry` and `getLemmaGloss` return equal results under plain-object injection and reader injection.

**B3. The proof's oracle does not exist where the brief puts it, and 146b deletes it.**
Reason: `mergeNDJSON` is not exported. 146a may not change the app. A dictionary-package test cannot import from `apps/web`. 146b then deletes `mergeGlossTier` and `installHomographEntries`.
Fix: the proof carries its own frozen copy of today's merge rules (about 30 lines: map `g`, gloss merge onto element 0, homograph install with the `E`/`F` carry), marked as the reference. It opens the binary the manifest names (the shipped artefact), not a fresh compile, so it also catches a stale binary. It must stay in a gate that always runs. Extend it to cover what consumers see:
- two states: core only (before attach) and core plus gloss;
- `Object.keys` order of each entry (`lookupFullEntry` spreads entries at `gloss.ts:70-72`; cheap to pin);
- misses: each key with one character added, removed or е/ё swapped, the empty string, and prefixes of real keys.

**B4. The lane cannot check Vercel, and cannot add a decompression library.**
Reason: `vercel.json` sets `git.deploymentEnabled` to false for every branch except `Shane`, `main` and `cloud-lane-69`, so `cloud-lane-146b` never deploys. `zip-reader.ts:6-9` records that the lockfile cannot be regenerated in a lane (CI uses `--frozen-lockfile`), so "a fallback" cannot be a new package. To my knowledge Vercel does not compress `application/octet-stream`; I could not confirm it from here.
Fix: decide now. Ship a pre-gzipped file always and inflate with `DecompressionStream('gzip')` (Safari and iOS 16.4 or later; the app already depends on the same API for `.mxl`). Fallback with no dependency: fetch the raw `.bin`. Name the binary by the hash of its uncompressed bytes. The desk runs one `curl -I` on the first `Shane` deploy and records the headers.

**B5. "Keep `files` for old clients" contradicts "exclude the JSON from the build".**
Reason: an old client (a tab left open, or the stored page served after `NAVIGATE_WAIT_MS`) reads the new manifest. If its cache is cold it fetches JSON that now returns 404. It also fetches `homographs.json` on every open (never cached), so it silently loses homograph readings, which is a reading change.
Fix: r2 states three things. The manifest `hash` stays `86d83340` (a new hash makes old clients purge a good cache). The bin compiler patches the manifest as `build-poem-library.mjs:369` does; `build-dictionary.ts:1164` rewrites it wholesale and would drop the new keys, so record that. The JSON and `homographs.json` stay in the deploy for one release; the prune (3.8) is a follow-up, or the owner accepts the gap in writing.

## Amendments

**A1. `homographsReady` is missing from the brief.** `+page.svelte:451`, `:485` and `:488` re-run on it, and `loader.test.ts:221` asserts it is false at ready and true later. Fix: keep the field; set it true in the same state change that ends loading; name that test as the one whose assertion changes.

**A2. Homograph alternates already carry `E`/`F` in the core tier.** In `homographs.json`, 7,202 alternate entries have `E` and 233 have `F`, independent of the gloss file; 6,969 have no `f`; key order varies (`s,e,E,p,l`). Fix: correct 2.3. Alternates are stored in full in the core file. Only element 0 gains `E`/`F` from the gloss file.

**A3. Plain-object callers must keep working untouched.** `setStressDictionary` is called at 60 sites in 30 files, including `tools/` and the frozen `docs/sessions/n204-baseline_*` harnesses; `setGlossDictionary` in 20 files. `engine.ts` is at 2041 of 2041 and `pipeline.ts` at 890 of 890. Fix: say so. Detect the reader by class or brand, not by a `get` property. Offer a `Proxy` over the reader as an allowed route, since it leaves all six lookup lines unchanged; the lane picks after measuring.

**A4. Correct the prototype-key claim.** All three (`__proto__`, `constructor`, `toString`) return inherited members from a plain object, but both paths lowercase first, so only `constructor` and `__proto__` arrive. `lookupStress` is shielded: the supplement, also a plain object, answers first (`engine.ts:720`). Only `gloss.ts:60`, `:66` and `:283` change. Fix: the reader returns `undefined`; record it as the one intended difference.

**A5. Decide "offline at upgrade" at the desk, not in the lane.** It is more likely than the brief implies: the service worker precaches the new shell during a session that is still running old code, and the next open may be offline with new code, an old stored manifest and no binary. Recommended: no second reader; the loader reports the existing first-open-offline error (no new words). `isManifest` must require the bin key.

**A6. IndexedDB details.** Store the uncompressed `ArrayBuffer` (no `Blob`; older iOS). Use a key prefix that is not `dict-` or `gloss-`, since `cleanLegacyCache` deletes those. Stale binaries of other hashes are deleted too. Delete old chunks before storing the binary, for quota.

**A7. Gate time is feasible; say how.** Measured here (4 cores): the full JSON oracle builds in 4.8 s at 670 MB RSS, and a field-by-field pass over all keys takes 1 s. Fix: one hand-rolled loop that collects the first 20 mismatches and makes one assertion, not 943,106 `expect` calls; its own test file.

**A8. Two lanes is right, in sequence.** 146b starts from 146a's merged commit, not its branch tip. Note that 146a's binaries ship at once through the `static/data` symlink, so "no app change" still grows the deploy. Take Lighthouse and the timed opens against built output; `playwright.config.ts:59` serves `pnpm dev`.

**A9. Over-specified; let the lane decide.** Block size 16, the record layout, the script name, and `has`. Keep as requirements only: a versioned header, byte determinism, exact-match lookup with no normalization, and an explicit UTF-8 byte comparator in the compiler (30,026 keys contain digits, Latin letters or spaces; the longest is 132 bytes; none is astral).

## Checked and sound

- No other reader or mutator of the dictionary object exists outside `loader.ts`.
- No consumer compares entries by identity; memoization matters for B1, not for `===`.
- The service worker rule (3.7) is right. An old worker caching a `.bin` once is harmless; `activate` clears it.
- The gloss tier has no orphans: all 779,626 rows match a core key.
