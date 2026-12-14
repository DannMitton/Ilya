# Lane 146b: the app loads the compact dictionary, report r1

Cloud lane, Opus 5.5, 2026-12-14. Branch `cloud-lane-146b` (also `claude/project-thread-9qssx3`), cut from `cloud-lane-146a` `4a2fd5db`. Brief: `docs/sessions/brief-code-compact-dictionary_r2_2026-12-14.md`, section 3. Node 24.22.1, pnpm 10, fresh `pnpm install --frozen-lockfile`. No new dependencies. No singer-facing words changed.

## 1. What changed

| File | Change |
|---|---|
| `apps/web/src/lib/loader.ts` | Rewritten (900 to 597 lines). Fetches the core `.bin.gz`, inflates it with `DecompressionStream('gzip')`, opens it, injects it. The NDJSON parse, the chunked cache, the legacy single-key cache, the gloss merge, and the homograph fetch are gone. `installHomographEntries` stays exported, because `tools/n168-frequency-run` and `tools/lane-120-song-test` import it. |
| `packages/dictionary/src/compact.ts`, `index.ts` | `compactDictionaryRecord(reader)`: a `Proxy` over the reader with a null prototype. `record[word]` is `reader.get(word)`. |
| `apps/web/static/sw.js` | One new line: the service worker never intercepts `dictionary.*.bin` or `.bin.gz`. The existing `.json` line is unchanged, because `tests/build-poem-library.test.ts` pins its text. |
| `apps/web/src/routes/+page.svelte` | The initial `loaderState` gains `receivedBytes: 0, totalBytes: null`. Nothing else. |
| Tests | Set out in section 4. |

### 1.1 Injection: the Proxy, not a brand check in the setters

`setStressDictionary` and `setGlossDictionary` are unchanged, and so are all six lookup lines (`engine.ts:727`, `:742`, `:759`; `gloss.ts:60`, `:66`, `:283`). The loader passes one `compactDictionaryRecord(reader)` to both setters, as it passed one plain object before. Every plain-object caller (about 80 sites in tests, `tools/`, and the n204 harnesses) works untouched. `engine.ts` stays at 2041 lines and `pipeline.ts` at 890. Ratchets: OK.

Why the Proxy: teaching `setStressDictionary` to detect the brand would add an import and a branch to `engine.ts`, which has no headroom. The Proxy changes no line there. Cost: the exhaustive comparison in 4.2 runs the three lookup functions over all 943,106 words under both injections in about 22 s in all. The Proxy's share is not separable at that scale, and it is far below a transcription's own cost.

The record lists no keys (`Object.keys` gives `[]`). Nothing enumerates the dictionary. `entryCount` now comes from `reader.size`.

## 2. The loader, step by step

1. **Manifest:** fetched with `no-cache`. When offline, the stored copy (N.195). `isManifest` now requires `compact.core.file` and `compact.core.bytes`.
2. **Core binary:** read from IndexedDB `bin-<file>` if it is there at the manifest's exact byte length. Otherwise, fetch `/data/<core>.bin.gz` and inflate it. The raw `/data/<core>.bin` is fetched instead in two cases: where `DecompressionStream` is missing, and where the `.gz` answers with an HTTP error. If the bytes that arrive are not gzip (a server that already decoded them), they pass through as they are.
3. **Open and inject:** `CompactDictionary.open`, then `compactDictionaryRecord`, then both setters.
4. **Supplement and blurb:** unchanged (N.195 stored copies).
5. **Ready:** one state change sets `isLoading: false`, `progress: 1`, `entryCount: reader.size`, and `homographsReady: true`.
6. **Idle:** the gloss binary is read from IndexedDB or fetched (`.gz`, same fallbacks) and passed to `reader.attachGloss`. Every entry already handed out gains `E`/`F` in place (element 0 of a homograph array), so the inspector fills in as it did. A failure is non-fatal: short glosses remain, and the next open retries. The poem tier follows, unchanged.

### 2.1 IndexedDB

- Each binary is stored as one uncompressed `ArrayBuffer` under `bin-<file name>`. The file name carries the hash. This prefix is neither `dict-` nor `gloss-`.
- `cleanLegacyCache(manifest)` deletes every `dict-` and `gloss-` key (the v3 NDJSON chunks, about 170 MB of text on a device that had them). It also deletes any `bin-` key the manifest does not name, the legacy two-tier keys, and stale `poems-` keys (unchanged).
- The cleanup starts at once. The new core is stored only after the cleanup resolves, so the old chunks are gone before the binary takes their room.
- The manifest record is written only after the core binary's `put` completes (N.195). A failed binary write stores no manifest.

### 2.2 What the loader exposes (for lane 147's shared progress line)

```ts
interface LoaderState {
  isLoading: boolean;
  error: string | null;
  entryCount: number;
  durationMs: number;
  progress: number;          // 0..1 by compressed bytes of the core received; -1 only when no size is known
  receivedBytes: number;     // compressed bytes of the core received so far
  totalBytes: number | null; // Content-Length, else the manifest's gzBytes (or bytes, for a raw .bin); null if neither
  homographsReady: boolean;  // true in the same change that ends loading
}
```

- **Cold open:** `progress` climbs from 0 to 1 and never falls. There is one file, so it never restarts.
- **Warm open:** the state goes 0, then 1 (`receivedBytes = totalBytes = gzBytes`), then ready.
- With the manifest's size as a fallback, `-1` should not occur with today's manifest. The unit test "takes the size from the manifest when Content-Length is missing" pins this.
- The gloss file never moves `progress`.
- Lane 147 reads `receivedBytes` and `totalBytes` behind a type check (`+page.svelte`, its `sizes` derived value). With this lane merged, its ruled "{done} of {total} MB" line will show on a cold open. I did not wire it here: 147 owns that component and merges first.

### 2.3 Offline at upgrade (brief 3.6)

Take a singer whose stored manifest came from the NDJSON loader (it names no `compact` key) and whose first open of this build is offline. `isManifest` refuses that manifest, so they see the existing first-open-offline error: "Could not load dictionary manifest." No old chunk is read. The new test (f) pins this. Once they open the build online, they are offline-capable again.

### 2.4 Old clients (brief 3.8)

The NDJSON shards and `homographs.json` are still in `data/` and still deploy. A page from the previous build with a cold cache works as before. Pruning them is a follow-up after release.

## 3. First-load measurements

Both builds come from this container: `pnpm build` output served by `serve@14 -s` (gzip on), the same method as lane 140. Base is `cloud-lane-146a` `4a2fd5db`, which already ships the binaries but does not read them. The cloud proxy refuses `*.vercel.app`, so this is not the preview.

### 3.1 Playwright, Chromium, 4x CPU throttle, phone viewport, 3 runs, medians

"Ready" means the intake field turns enabled (the app's own signal, `e2e/helpers.ts`). The local network is unthrottled, so these times are CPU and parse cost. A real phone network adds download time in proportion to the bytes.

| Measure | Base (JSON) | Lane 146b (binary) |
|---|---|---|
| Cold open to ready | 15.3 s (13.1, 20.5, 15.3) | **1.4 s** (1.3, 1.6, 1.4) |
| Warm open to ready (stored copy) | 11.8 s (11.2, 11.8, 13.2) | **1.2 s** (1.1, 1.3, 1.2) |
| Dictionary bytes before ready, cold | 5.8 MB (two core shards, gzip) | **3.1 MB** (core `.bin.gz`) |
| Dictionary bytes, warm | 0 | 0 |
| JS heap after GC, 20 s after open | 298 MB | **6.9 MB** |
| ArrayBuffer backing stores after GC | 32 MB cold, 1.6 MB warm | 37 MB (core 19.9 + gloss 14.8, both open) |

The full glosses add 2.0 MB `.bin.gz` in idle time after ready. Base added 4.1 MB gzip of gloss JSON, plus `homographs.json`.

### 3.2 Lighthouse 12.8.2, mobile preset, simulated throttling, 3 runs, medians

| Build | Score | FCP | LCP | TBT | CLS | Speed Index | TTI | Bytes |
|---|---|---|---|---|---|---|---|---|
| Base `4a2fd5db` | 31 (31, 22, 34) | 4.9 s | 6.9 s | 5.1 s | 0 (0, 0.253, 0) | 4.9 s | 11.9 s | 12.4 MB |
| Lane 146b | **45** (48, 45, 45) | 4.9 s | 6.8 s | **0.30 s** | 0.253 | 4.9 s | **6.9 s** | **6.3 MB** |

TBT fell by 94%, and TTI and transfer bytes roughly halved. FCP, LCP, and Speed Index did not move: they are the app shell's own cost (JavaScript and fonts), not the dictionary's. CLS 0.253 is the welcome sheet arriving after first paint (lane 140's finding). Base shows 0 in two runs only because its long main-thread block delayed the sheet past Lighthouse's window. It is not a regression from this lane. The next phone-load cost is now the shell. That question belongs to a separate lane, not this one.

### 3.3 Still owed

- `curl -I` on the deployed `.bin.gz` and `.bin` after the ship (brief 4), to confirm what Vercel serves. `fetchBinary` copes either way: gzip bytes are inflated, and already-decoded bytes pass through.
- A cold open on Dann's oldest iPhone (C7). It now downloads 3.1 MB and opens in milliseconds, against about 170 MB of JSON parsed before.

## 4. Gates

### 4.1 Unit counts against base (146a)

| Suite | Base (146a report) | Lane 146b | Change |
|---|---|---|---|
| apps/web | 7539 + 5 skipped | **7549 + 5 skipped** | +10 |
| score-parser | 1004 + 5 | 1004 + 5 | 0 |
| phonology | 462 | 462 | 0 |
| dictionary | 250 | 250 | 0 |
| blurb | 178 | 178 | 0 |
| integration | 159 | 159 | 0 (see note) |

The +10 in apps/web:

- `loader.test.ts`: the three `mergeGlossTier` tests were removed, because the function went with the JSON path. The reader's own tests (146a) cover E/F on element 0 of a homograph array.
- `loader.test.ts`: the N.195 block keeps its 11 tests on the new keys, with the same assertions, and gains one: (f) upgrade offline. One assertion changes, as brief 3.3 names: "homographsReady is false when the dictionary is ready…" becomes "homographsReady is true in the same state change that ends loading, and is announced once".
- `loader.test.ts`: a new block of seven tests for the compact path. It fetches `.bin.gz` and never the shards or `homographs.json`. It checks the byte progress and its size fallback, the raw `.bin` fallback for a `.gz` HTTP error and for a missing `DecompressionStream`, the warm open (0 then 1, no binary fetch), and gloss attach filling handed-out entries in idle time.
- `ipa-corpus.approval.test.ts`: one new test runs the same corpus through the reader the app injects (core plus gloss, homographs included) against the same approved file. **Same bytes.**
- `approval/compact-dictionary-parity.test.ts` (new, four tests, about 23 s and 1.2 GB):
  - For all 943,106 headwords, `lookupStress`, `lookupFullEntry`, and `getLemmaGloss` give identical JSON under plain-object and reader injection. The plain side is the JSON loader's final state: core mapped, homographs installed, glosses merged.
  - The same holds for near misses: a letter added or dropped, е and ё swapped, case, guillemets, and empty input.
  - `constructor` and `__proto__` give `undefined` (the one intended difference, brief 2.5). Neither is a headword, so the sweep never meets it.
- `loader-poems.test.ts` keeps its 8 tests. Its fixture now serves a compact core. One key in the sweep test was renamed (`dict-keepme` became `data-keepme`), because `dict-` keys are now always deleted.

Integration note: the first run had one failure. `tests/build-poem-library.test.ts` pins the service worker's `.json` line verbatim. I restored that line and added the binary rule as a separate line, and it passes (159).

### 4.2 Other gates

- `svelte-check`: 0 errors, 3 warnings (base: 0 and 3). The only new type need was the two fields in `+page.svelte`'s initial state.
- `pnpm ratchets`: OK (`engine.ts` 2041, `pipeline.ts` 890, `+page.svelte` 5524, all unchanged). r1 claimed OK from a run taken before the `+page.svelte` edit, which had pushed that file to 5526; the desk caught it. The two new fields now share the `progress` line.
- `pnpm dict:compact:check`: current.
- **Byte baselines:** IPA corpus approval unchanged (plain and reader). The INSIGHTS blocks baseline, the strophic MELODY hashes, and `strophic-byte-baseline` are all in the apps/web run above, green.
- **Playwright chromium:** see section 5.

## 5. Playwright chromium

Full run, `--project=chromium`, one worker, `pnpm dev` (`playwright.config.ts`): **384 passed, 3 failed, 1 skipped (59 min).** Each of the 3 was then run on its own, on this branch and on base `4a2fd5db` (a separate worktree):

| Spec | Lane 146b | Base | Verdict |
|---|---|---|---|
| `heic-offline:43` | fails | fails | A known base failure (memory, since `68900f8e`). |
| `repertoire-recedes:13` | failed twice, then **passes 3 of 3 after a test fix** | passes | **A test fault that the faster load exposed.** After New song, the blank TEXT page draws its own INPUT link (`BlankState`, `data-link="input"`). The test's `getByRole('button', { name: /^Input$/ })` then matched 2 elements (strict mode). On base, the page was still busy parsing, so the assertion ran before the blank page drew. A probe on both builds counted the same two buttons one second after New song. The app is unchanged. The fix scopes the band locator to CONTROLS (`page.getByLabel('Controls')`), with a comment in the spec. |
| `time-signature-card` | 2 of 4 runs had one test time out at 3.0 min (`:37` in the full run, `:192` twice) | 1 of 2 runs had two tests time out at 3.0 min (`:98`, `:114`) | Flaky on both. This is the CI-only flake on record (first note click opens no Loupe). No regression. |

Net: the base failure set, plus one spec repaired.

## 6. For the desk

- Merge `cloud-lane-146a` and then `cloud-lane-146b` in one ship. 146b is a fast-forward of 146a.
- **Lane 147 meets 146b in `+page.svelte`.** 147 rewrites the progress block. 146b adds two fields to the `progress` line of the initial `loaderState` object (around line 232), adding no line. If git flags a conflict there, keep both sides. 147's `sizes` type check then sees real numbers.
- After the ship, run `curl -I https://<deploy>/data/dictionary.core.81acd100.bin.gz` and the same for `.bin`. Expect `application/gzip`, about 3.1 MB, and no `Content-Encoding` on the `.gz`.
- The French gloss fill lanes, after this ship, run `pnpm dict:compact` and commit the regenerated binaries and manifest. `dict:compact:check` and the parity test both fail on a stale binary.
