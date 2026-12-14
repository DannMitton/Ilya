---
title: Lane 146a report, the compact dictionary format, compiler, reader, and proof
revision: r1
date: 2026-12-14
branch: cloud-lane-146a (on cloud-lane-146 17950bd2, itself on Shane 9f40266f)
brief: docs/sessions/brief-code-compact-dictionary_r2_2026-12-14.md, section 2
---

# Lane 146a report

## 1. Result

The compact dictionary exists, is generated from the JSON by one command, and
is proven equal to today's loader for all 943,106 keys, in both states (core
only, and core plus full glosses), homograph arrays included, key order
included. No app code changed: the app still loads the JSON. Lane 146b
switches it.

| | JSON today (core tier) | Compact |
|---|---|---|
| Download, gzip | about 11.3 MB (all four shards) | core 3.10 MB, gloss 1.98 MB, 5.08 MB in all |
| Files, raw | 171 MB | core 19.87 MB, gloss 14.76 MB |
| Open (Node 24, this container) | 2,920 ms parse | 2.5 to 3.2 ms open; gloss attach 2.0 to 3.5 ms |
| Heap after GC | 405 MB | about 0.1 MB, plus the 34.6 MB of file buffers |
| Lookup | object property | `indexOf` about 400,000 a second (2.5 µs); first `get` about 130,000 a second; memoized `get` about 375,000 a second |

Three runs each; the JSON figure is one run of the same parse the loader does
(`JSON.parse` per line plus `g`), measured the same way. Compile time: 9.8 to
11.1 s (`pnpm dict:compact`, 12.7 to 17.5 s wall).

The 5.08 MB is above the spike's 4.7 MB. The spike measured an unfinished
layout (no homographs, no lengths for the gloss table, blocks of 16 against a
gloss file of 1.84 MB). Blocks of 32 cost lookup speed (2.5 µs, not 1 µs) and
save 0.2 MB; the choice is cheap to reverse (`KEY_BLOCK`, one constant, then
regenerate).

## 2. What changed

- `packages/dictionary/src/compact.ts` (new): the format (version 1), the
  compiler `compileCompactDictionary()`, the reader `CompactDictionary`, and
  `isCompactDictionary()`. It imports nothing at run time, so Node loads it
  directly from the build script.
- `packages/dictionary/src/index.ts`: exports `CompactDictionary`,
  `isCompactDictionary`, and `COMPACT_FORMAT_VERSION`. The compiler is not
  exported there, so it stays out of the app bundle.
- `scripts/build-compact-dictionary.mjs` (new): the command.
- `package.json`: `dict:compact` and `dict:compact:check`.
- `data/`: `dictionary.core.81acd100.bin`, `dictionary.gloss.0e77f3fc.bin`, and
  each `.bin.gz`; the manifest's new `compact` key.
- `.gitignore`: a marked block the command rewrites, so the current binaries
  are tracked and any other is ignored.
- `packages/dictionary/tests/compact-dictionary.test.ts` (new): the stale gate
  and the proof.

## 3. The routine regeneration (for any lane that changes the dictionary JSON)

```
pnpm dict:compact
```

Run it at the repository root after any change to the shards the manifest
names or to `data/homographs.json`, then commit everything it changed in
`data/` (and `.gitignore`). It writes the two binaries and their `.gz`
copies, removes the compact binaries it no longer names, patches only the
manifest's `compact` key (the poem-library pattern; `hash`, `files`,
`glossFiles`, and the poem keys stay), and rewrites its `.gitignore` block.
`pnpm dict:compact:check` exits 1 when the binaries are stale and writes
nothing.

`scripts/build-dictionary.ts` rewrites the manifest wholesale and drops the
`compact` key; run `pnpm dict:compact` after it. The stale gate catches it if
forgotten.

The command needs Node 22.18 or later (it loads the TypeScript module through
Node's type stripping). The repository pins Node 24.

## 4. The format

Specified in full in the header of `compact.ts`. In short: a 32-byte header
(magic `ILYADICT`, version, kind, entry count, pair id, section count), a
section table, and 4-byte-aligned sections, little-endian.

- **Keys** sorted by UTF-8 bytes, front-coded in blocks of 32, searched by an
  explicit byte comparator: binary search over block heads, then a walk of one
  block. No normalization: е and ё, case, and spaces are distinct, as in a
  plain object.
- **Core columns**: stress (i8), and indexes into one string table per field
  (`e`, `f`, `p`, `l`; widths 2, 2, 1, 4 bytes on today's data, chosen per
  build).
- **Homographs**: each installed array stored as its JSON text, so every
  alternate's fields, values, and key order come back exactly (7,202 with `E`,
  233 with `F`, 6,969 without `f`).
- **Gloss file**: per-entry indexes for `E` and `F` into one string table.
- **Pairing**: the core carries an FNV-1a id of its own bytes; the gloss file
  carries the id of the core it was built with, and `attachGloss` refuses a
  mismatch.
- **Names**: `dictionary.{core,gloss}.<first 8 hex of SHA-256 of the
  uncompressed bytes>.bin`. Output is byte-deterministic (the stale gate
  compares a fresh compile with the committed bytes). The `.gz` copy is level
  9 with a fixed header; its bytes depend on Node's bundled zlib, so the gate
  checks that it inflates to the binary, not its own bytes.

**The French gloss fill's flags.** Per the coordinator and lane 149 (brief r4
§1): `t` (1..255) may follow `l` on a core entry, and `T` (1..255) may appear
on a gloss line. Both are carried with no format change (a u8 column in each
file, zero today). The reader puts `t` before `g`, and `T` after `E` and `F`,
as the loader's assignments order them; homograph alternates keep any field
verbatim. String counts scale: column widths are chosen per build, so
lane 149's roughly 54,000 new full strings and 29,000 new short ones need no
change (the `f` column moves from 2 to 4 bytes if its table passes 65,535).

**Strictness.** The compiler throws, naming the word, on anything it cannot
reproduce exactly: a line that is not `["word", {…}]`, a duplicate core key,
a core entry whose fields are not `s,e,f,p,l` (plus an optional `t`), a stress
outside -128..127, an unknown gloss field, a key over 255 bytes or not
well-formed Unicode, and a homograph whose element 0 carries its own `E`, `F`,
or `T` that differs from the gloss tier's (today's app would give different
results depending on which tier lands first). Today's data trips none of
these.

## 5. The reader (for lane 146b)

```ts
import { CompactDictionary, isCompactDictionary } from '@ilya/dictionary';
const dict = CompactDictionary.open(coreArrayBuffer);   // views, no copy
dict.size;            // 943,106: entryCount
dict.get(word);       // today's entry or homograph array, or undefined; memoized
dict.has(word); dict.indexOf(word); dict.keys();   // keys in UTF-8 byte order
dict.attachGloss(glossArrayBuffer);  // E, F (and T) added in place to handed-out entries
isCompactDictionary(x);              // Symbol.for brand, never a `get` probe
```

- `get` returns the same object for the same word, before and after
  `attachGloss`, so `allDictEntries` in `pipeline.ts` and the inspector keep
  working as they do with the in-place merge today.
- Homographs are installed from the start: there is no second state without
  them. Lane 146b sets `homographsReady` with loading, as the brief says.
- `open` accepts an `ArrayBuffer` or a `Uint8Array`; a `Uint8Array` at an
  offset that is not a multiple of 4 is copied once.
- `keys()` order differs from the JSON's insertion order. Nothing in the app
  iterates (`loader.ts:824` only counts), so this matters only to tests.
- The manifest's `compact.core.gzBytes` gives `totalBytes` for the progress
  bar even when `Content-Length` is missing.

**The one intended difference** (brief §2.5): a plain object answers
`constructor` and `__proto__` with inherited members; the reader answers
`undefined`. The proof asserts both.

## 6. The proof (`tests/compact-dictionary.test.ts`, in `pnpm test`)

1. **Stale gate.** Compiles the JSON on disk and requires the files the
   manifest names to hold exactly those bytes, the manifest's sizes to match,
   and each `.gz` to inflate to its binary. Every failure names
   `pnpm dict:compact`. Checked by hand: one changed character in a gloss shard
   fails it ("The manifest's compact.gloss.file is stale. Run `pnpm
   dict:compact` …").
2. **Oracle.** A frozen copy of `mapSingleEntry`, `mergeNDJSON`,
   `installHomographEntries`, and `mergeGlossTier` from `loader.ts` at Shane
   9f40266f. Its only additions are the French fill's planned `T` lines (a
   gloss line's `T` onto the target, and onto element 0 at install, as `E`
   and `F` travel), which do nothing on today's data.
3. **Core only**, then **core plus gloss**: every key, compared with
   `JSON.stringify` (values and key order at once), in one loop with one
   assertion listing the first 20 mismatches. Both pass with zero mismatches.
4. **Identity**: eight words (four homographs among them) are fetched before
   the gloss attaches; afterwards they are the same objects and equal the
   final oracle. A fresh reader that attaches first agrees too.
5. **Keys**: `keys()` lists exactly the oracle's keys in byte order.
6. **Misses**: about 6,600 probes (a character added or removed, е and ё
   swapped, upper case, a Latin prefix, the empty string, a lone surrogate,
   `constructor`, `__proto__`, `hasOwnProperty`, `toString`) answer what the
   plain object answers, apart from the one intended difference.
7. **Small-source rules**: key order with `E`/`F` in either line order, empty
   strings, the flags, homograph rules, pairing refusal, determinism, the
   brand, and each refusal of section 4.

The file takes about 40 to 50 s and peaks at about 1.1 GB of heap (the
compile holds the 171 MB of shards as lines). It runs in the dictionary
package's ordinary `pnpm test`.

## 7. Gates

Base measured in a separate worktree at 17950bd2 (fresh `pnpm install
--frozen-lockfile`), Node 24.22.1, never two suites at once.

| Gate | Base 17950bd2 | Head 4a2fd5db |
|---|---|---|
| dictionary | 240 passed | 250 passed (+10, the new file) |
| web | 7,539 passed, 5 skipped | same |
| score-parser | 1,004 passed, 5 skipped | same |
| phonology | 462 | same |
| blurb | 178 | same |
| integration | 159 | same |
| check (svelte-check) | | 0 errors, 3 warnings |
| ratchets | | OK |
| build | | passes; `build/data/` holds the four binaries |
| Playwright chromium | see below | 384 passed, 4 failed, 1 skipped (388 + 1) |

Playwright ran in two parts on one worker, because the container restarted
after 131 tests (all passed): the first 15 spec files, then the remaining 38
(259 passed, 4 failed, 1 skipped, 53 min). The four failures, rerun alone on
base and on head:

| Test | Base 17950bd2 alone | Head alone | Note |
|---|---|---|---|
| repertoire-recedes:13 | fails | fails | a known base failure (lane 136) |
| time-signature-card:37 | passes | passes | known flaky under load (lane 141) |
| time-signature-card:192 | passes | passes | same file, same flake |
| welcome-sheet:400 | passes | passes | a known base failure under load (lane 136) |

So the head matches the base: no failure belongs to this lane, which changes
no app code.

Byte baselines (IPA corpus approval, INSIGHTS blocks, strophic MELODY hashes,
`strophic-byte-baseline`) run inside those unit counts and pass unchanged; no
app code changed.

`tsc --noEmit` on the dictionary package reports one error that predates this
lane (`src/gloss.ts:403`, unused `pos`); no gate runs it. `compact.ts` is
clean.

## 8. Deploy growth

From the moment this lane merges, the deploy carries the four binaries:
39.8 MB of files (19.87 + 3.10 + 14.76 + 1.98), beside the JSON that stays for
old clients (brief §3.8). Nothing fetches them until lane 146b. The largest
file is 19.9 MB, well under GitHub's 100 MB limit.

## 9. Not done here, by design

App changes (lane 146b), pruning the JSON from the deploy (after release),
and the `curl -I` check of what Vercel serves for `.bin` and `.bin.gz` (desk,
after the ship).
