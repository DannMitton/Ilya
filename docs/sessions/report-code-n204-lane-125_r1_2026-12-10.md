# Report: N.204 lane 125, six behaviour fixes, r1

Cloud lane 125, 2026-12-10. Brief: `brief-n204-lane-125-behaviour-fixes_r2_2026-12-09.md` (committed unchanged as the first commit).

## Base and branch

- Base: `a15baeb498aaace1924be6039cc31896aa0db461`, lane 124's head (stacked on lane 123), as the audit lead directed, not Shane's tip. Reference: `docs/sessions/n204-baseline_lane124/REFERENCE.md`.
- Branch `cloud-lane-125`. Head before this report: `8d6e27ae`.
- At the base, the three vitest captures (families 1, 2, and 6) are byte-identical to lane 124's reference. Unit counts at the base (node v22.23.5): apps/web 7,439 passed and 5 skipped; score-parser 983 and 5; phonology 462; dictionary 248; blurb 178; integration 159; none failed. These equal lane 124's counts under node 24.
- `insights-blocks-baseline.test.ts` is green at the base (lane 122's rounding is in).

| Commit | Step |
| --- | --- |
| `826a5c79` | The brief, unchanged |
| `d3f1d1dd` | Step 2b |
| `3c5c1939` | Step 6, the fix |
| `33016a61` | Step 6, the rhyme pin |
| `7252521f` | Step 1 |
| `45fffb80` | Step 3 |
| `d608532f` | Step 5b |
| `8d6e27ae` | Step 4 |
| (this commit) | The report and the lane 125 reference |

Steps 2a and 5a: **NOT DONE.** I cannot read my token spend, so the brief's rule for an unreadable spend applies. Six steps are done, two more than that rule's floor; I judged them inside the 300,000 stop, but I cannot show it.

## Step 2b. The crash beside a rest

**Failing tests** (`packages/score-parser/src/slur-free-end-rest.test.ts`), all three failed on the base with `TypeError: Cannot read properties of undefined (reading 'octave')`:
- a half "out" on a system that ends with a rest;
- a half "in" on a system that opens with a rest;
- a "through" slur on a system with a rest at each edge.

The control (a half whose free end sits beside a note, for each of out, through, and in) is a pin: its three SVG hashes were taken at the base and pass before and after.

**The fix.** In `planPrintedSlurs`'s `ends` map (`ties-and-slurs.ts`), a free end returns before it reads `ev.pitch`. It returns what the old code already gave a free end (`stemSide` false, `bound` Infinity, `moved` false); its `stemX` is never read, because `lift` returns at once for a free end. `geometryAt`'s x and height placement are untouched, and no `try` was added.

**Differences:** none in families 1 to 6. No tracked fixture hit the case.

## Step 6. Stress before an ellipsis, in parentheses, or in curly quotes

**Failing tests** (`apps/web/src/lib/stress-beside-marks.test.ts`, a four-word dictionary). 13 of 15 failed on the base:
- «города» before «…», in parentheses, in “ ”, in „ “, and in ‘ ’: each `stressSource` was `inferred` (expected `dictionary`).
- «друг… забыл»: the base gave `ˈdruɡ zɑ ˈbɨɫ` (no boundary, so the voicing carries); «друг, забыл» gives `ˈdruk zɑ ˈbɨɫ`.
- «кто-то…» and «(кто-то)»: `inferred`.
- The ё toggle after «(», «…», «“», «„», and «‘»: the base returned the word unchanged (for example `(все`), because the mark counted as a letter.

Two are pins that passed on the base: bare «кто-то», and «д’Артаньян», which reads as on the base (`д’Артаньян`, stress index -2, `inferred`, `dɑr tɑ ɲjɑn`). That base reading drops the «д» and has no stress mark; I pinned it as the brief asks and did not repair it.

**The fix.** Edited in place:
- `boundaries.ts:46`, `pipeline.ts:58`, `typed-hyphens.ts:132` (end-anchored) and `yo-swap.ts:10`: each gains U+2026, the parentheses, U+201C, U+201D, U+201E, U+2018, and U+2019, as `\u` escapes.
- `pipeline.ts:57`, `pipeline.ts:559`, `gloss.ts:57`, and `engine.ts` (global replace): each gains U+201C, U+201D, and U+201E, and U+2026 and the parentheses where it lacked them (`:57` and `gloss.ts` had both already). After the class's replace, U+2018 and U+2019 are stripped at the word's two ends only, chained on the same line.
- `pipeline.ts:57` is a constant, so its end strip is chained at its three uses (`:180`, `:576`, `:662`), each on its own line. `pipeline.ts` stays at 890 lines (its ceiling is 890, so it had no headroom, not five lines as the brief says).
- **The engine line is at `engine.ts:684`, not `:688`:** it is `lookupStress`'s cleaner, as the brief names it. `engine.ts` stays at 2,041 lines.
- No set gained or lost a hyphen or a dash.

**Not repaired:** the engine's other fifteen copies of the set (the brief's `:595` to `:2038`), left as they are.

**Filed, not fixed:** the straight apostrophe. «д'Артаньян» (U+0027) has no stress, as today.

**Differences.** Family 2 only, and in it `poem-library.ipa.txt` only: **180 lines in 61 poems**, matching Fable's measure. `approval-corpus.ipa.txt` and the committed `ipa-corpus.txt` did not move. The script `tools/lane-125/step6-changed-lines.py` sorted them into `docs/sessions/lane-125-step6-changed-lines.txt`:

| Class | Lines |
| --- | --- |
| Holds «…» | 178 |
| Holds a parenthesis | 1 |
| Holds a curly quote | 1 |
| Holds none | 0 |
| Loses a stress mark | 0 |

**The rhyme pair, for the desk's read before merge.** `rhyme-reading.library.test.ts` failed in both tests, as the brief expected. In its own commit (`33016a61`) the one pair joins `PINNED_MATCHES`, the second test asserts it, and the header is corrected. No second pair appeared.

- Poem: «Ночь печальна, как мечты мои…», Иван Алексеевич Бунин (entry `2b82617c1a`).
- Pin: `2b82617c1a L2 одинокий ~ широкой`.
- The two lines, transcribed as the app reads the whole poem (`processText` over the poem text):

| Line | Before (base `a15baeb4`) | After |
| --- | --- | --- |
| Далеко в глухой степи широкой | `dʌ lʲɪ ˈko → vɡɫu ˈxoj ˈsʲtʲe pʲi ʃɨ ˈro kʌj` | `dʌ lʲɪ ˈko → vɡɫu ˈxoj ˈsʲtʲe pʲi ʃɨ ˈro kʌj` (unchanged) |
| Огонёк мерцает одинокий… | `ʌ ɡɑ ˈɲok mʲɪr ˈtsɑ jɪt o dʲi no kɨj` | `ʌ ɡɑ ˈɲok mʲɪr ˈtsɑ jɪt ʌ dʲi ˈno kʌj` |

Before, «одинокий…» missed the dictionary because of its ellipsis, so it had no stress and kept the stage ending. After, it takes its dictionary stress (index 2, «одинОкий»), and the -кий reading (Grayson 2012, p. 302) reads its ending as [ʌj] to rhyme with «широкой». Family 2 reads each line alone, so its capture shows the stress but not the rhyme: `ʌ dʲi ˈno kɨj`.

No other unit test failed.

## Step 1. Hidden notes and cue notes

**Failing tests** (`packages/score-parser/src/hidden-and-cue-notes.test.ts`): all 13 failed on the base. They cover the two synthetic cases (a hidden vocal note; a hidden whole rest in voice 2 that made an extra rest on beat 1 and shared the id `m0-0-1`), a cue note, a hidden note with a lyric, the verse census, `resolveSuppliedIds`, the five tie and slur cases (each also paginates with `paginateScore`, the call `paginateMelody` makes on its notated path), a hidden or cue grace note, and a visible grace note before a hidden principal. Each asserts the kept ids and that no two events share one.

**The fix.**
- `isUnprinted` and `unprintedNotesWarning` sit in `notations.ts`.
- In `readNote`, the test comes after the grace and chord checks and after the duration is read: a hidden or cue note returns `addFrac(cursor, soundingFraction)` and adds no event.
- A hidden or cue grace note is dropped before `keepGrace` runs, so its slur ends are not carried.
- The verse census and `resolveSuppliedIds` skip such a note. The part choice is unchanged: a hidden note's `<lyric>` still makes its part a lyric part.
- One `unrecognised-element` warning per file counts the notes left out, chord tones apart. Its text is English developer text; no code reads it into the page.
- `musicxml-parser.ts` stays at 1,162 lines (its ceiling is 1,162, not 1,167). Three new lines are paid for by condensing three comment lines. No statements were joined.
- A visible note whose tie or slur partner is hidden keeps its own ends and takes the existing unpaired path; no special case.

**Read and reported, nothing changed:**
- **`mnx-parser.ts`:** the MNX it reads has no hidden or cue flag on an event. It reads `space` items, an invisible spacer that only advances the cursor (`mnx-parser.ts:808`).
- **The scan path:** `third_party/homr-web/src/musicxml/` (`generate.ts`, `generate-main.ts`, `xml.ts`) writes neither `print-object` nor `<cue/>`. So the scan's seating and the parser still agree.
- **A stale comment:** `apps/web/src/lib/omr/note-kinds.ts:8-13` says "the score parser keeps both [cue notes and voice 2 notes] as ordinary events". For cue notes that is now stale. Not edited.
- **A visible second voice** in the vocal part is merged into the line today. Example: a bar of C D E F, then `<backup>` and a visible voice 2 of A B A G, gives eight events, and the voice 2 notes take the same ids as voice 1 (`m0-0-1` twice, and so on). Unchanged, and filed.
- **What the page shows:**
  - A bar that holds only cue notes: no events, so the bar draws empty, with no notes and no rest.
  - A bar with a hidden whole rest in voice 1 and a visible voice 2: the voice 2 notes are kept and drawn, and no rest is drawn.
- **Saved songs** (by reading, not run):
  - Corrections are looked up per event (`applyCorrections`, `map[e.id]`), so an entry whose event is no longer parsed is inert but stays stored.
  - Pairings on a missing event are kept and counted as orphaned (`mergeOnUpload`, `pairings.ts:346`).
  - Ids are positional, so every kept note keeps its id. A song that had two events sharing `m0-0-1` (the hidden voice 2 rest) now has one event with that id.

**Differences:** none in families 1 to 6.

## Step 3. One attribute escaper

**Failing tests** (`packages/score-parser/src/attribute-escaper.test.ts`). Three failed on the base:
- ids `a$'b` and `a$&b` each gave a malformed tag;
- a measure number and a note id containing `"` and `'` gave three malformed tags.

The lyric test passed on the base; it pins the text node's hash, taken at the base.

**The fix.**
- `escAttr` (escapes `&`, `<`, `>`, `"`, and `'`) and `escText` (the three-character escape) sit in `printed-marks.ts`.
- `staff-renderer.ts` and `ties-and-slurs.ts` lose their local `esc`. Every attribute site takes `escAttr`; the three text nodes in `staff-renderer.ts` (the bar number shown, the Cyrillic, and the IPA) take `escText`.
- `grace-draw.ts` gains one import and escapes `:123`, `:135`, `:136`, and `:145`.
- `staff-renderer.ts:844` and `grace-draw.ts:145` pass the replacement as a function.
- `render-seam.ts` gains one import. `groupLeft` escapes the id with `escAttr` before both searches.
- **render-seam's text escaper, a judgement call.** Its local escaper for its two text sites becomes `escText(t).replace(/"/g, '&quot;')`, because it has always escaped `"`, and the brief asks those sites to keep their bytes.
- `staff-renderer.ts` shrinks by four lines, and its ceiling falls from 3,332 to 3,328 in `scripts/ratchets.json` (a fall, not a rise).

**Other places that build `data-…="<id>"` to search markup.** In `packages/score-parser` and `apps/web/src`, the only string searches are `render-seam.ts`'s two in `groupLeft`, and `withTag`'s regex.
- `withTag` re-emits the bar number it captured from markup that is already escaped, so it needs no further escape.
- Every app-side lookup uses `querySelector` with `CSS.escape` on the parsed DOM, which reads unescaped values.

**Not changed:** `render-seam.ts:101` (`data-verse-label`) writes a number, so it needs no escape.

**A safe id alphabet, not done.** Refusing ids outside `[A-Za-z0-9_-]` would cost the N.97b supplied ids that engraving programs write with other characters. Each such file would fall back to cursor ids, and every saved pairing on those ids would be orphaned.

**Differences:** none in families 1 to 6.

## Step 5b. The microphone at analysis time

**Failing test** (`apps/web/src/lib/voice/engine/live-analysis-failure.test.ts`, with `vi.mock('./analyze')`). "Inside a visit, `NO_AUDIO_INPUT` from the analysis stops every track, closes the context, and reports once" failed on the base (`expected false to be true`: the track stayed live).

These seven passed on the base and still pass:
- inside a visit, `SAMPLE_TOO_SHORT`, a thrown analysis, and a reprompt each keep the track live, and the next take does not call `getUserMedia`;
- outside a visit, all four endings stop every track.

The fakes are copied from `live.test.ts`, which is untouched.

**The fix.** In `finish`, at the final `else`: when the error's code is in `MIC_FAILURES`, call `this.releaseAudio(true)` before the callback. Nothing else in `finish` changed, and the extractor hand-off lines are untouched. No import was added; `no-network.test.ts` passes.

**Differences:** none in families 1 to 6.

## Step 4. A failed scan's error text

**Failing tests** (`apps/web/src/lib/omr/error-text.test.ts`, at `probeAdapter`). Two failed on the base:
- an event-shaped value gave `"[object Object]"` (expected "error event");
- `undefined` gave `"undefined"` (expected "no reason was given").

An `Error` keeps its message; that test passed on the base.

**The fix.** The seven sites call `describeError` from `./underlay-reader`. No file was added. In `homr-reader.ts:357`, `message` keeps its name and calls `describeError`.

**Where each message ends up.** All seven end in the console; none reaches the page or a stored reading.

| Site | Where its message goes |
| --- | --- |
| `homr-reader.ts:279` | `console.info` |
| `homr-reader.ts:357` | `message()` feeds the result's `log` and `note`, which reach `console.error` in `scan.ts:94` and `restore.ts:104` |
| `metre.worker.ts:58` | Posted to `metre-client.ts`, which writes `console.warn` |
| `underlay.worker.ts:81` | Posted to `underlay-client.ts`, which rejects; `homr-reader.ts:279` catches it into `console.info` |
| `path-choice.ts:61` | `probe.error`, into `PathChoice.reason`, one console line |
| `metre-client.ts:56` | `console.warn` |
| `scan.ts:41` | The result's `log`, into `console.error` |

**The worker chunks** (families 7 to 9, built before and after step 4 with the same stamp):

| Chunk | Before (bytes) | After (bytes) | Change |
| --- | --- | --- | --- |
| `metre.worker` | 17,165 | 17,549 | +384 |
| `underlay.worker` | 16,242 | 16,628 | +386 |

Both are under the 2 KB stop.

**Differences:** none in families 1 to 6. No family 10 test asserts this error text.

## The proof

- **After each step**, the three vitest captures (families 1, 2, and 6) were compared with lane 124's reference. Families 1 and 6 never moved. Family 2 moved at step 6 only, and only in `poem-library.ipa.txt`; it is byte-identical from step 6 to the head.
- **The full harness** (`capture.sh`, families 1 to 9) ran once at the head, in a separate worktree, under `VERCEL_GIT_COMMIT_SHA=cfec1edba3fc384fd96e2eab57923ffe31d099c0`, `TZ=UTC`, and node v22.23.5, as the reference recorded. It is the new rolling reference: `docs/sessions/n204-baseline_lane125/` (read its `REFERENCE.md`).
  - Families 1, 3, 6, and 8: byte-identical.
  - Family 2: as above.
  - Family 4: sheets byte-identical, and PDF page counts equal.
  - Family 5: voice stores byte-identical; binders differ only by the random song id.
  - Family 7: 213 files before and after, total +1,742 bytes, the same non-hashed paths (none changed), and the worker growth above.
  - Family 9: `buildDirBytes` only.
- **Family 10:** a targeted chromium run of twelve specs that reach these steps. Its result follows the table.

| Gate | Base `a15baeb4` | Head `8d6e27ae` | Change |
| --- | --- | --- | --- |
| apps/web | 7,439 passed, 5 skipped | 7,465 passed, 5 skipped | +26 (15 step 6, 8 step 5b, 3 step 4) |
| score-parser | 983 passed, 5 skipped | 1,004 passed, 5 skipped | +21 (4 step 2b, 13 step 1, 4 step 3) |
| phonology | 462 | 462 | none |
| dictionary | 248 | 248 | none |
| blurb | 178 | 178 | none |
| integration | 159 | 159 | none |
| Failed tests | 0 | 0 | |
| svelte-check | | 0 errors, 3 warnings (at most 12 allowed) | |
| Ratchets | OK | OK | staff-renderer ceiling lowered to 3,328 |
| Build | | exit 0 | |

**Family 10, the targeted run** (chromium, at the head, from the lane tree): `calibrate-new`, `poem-library`, `rhyme-set-aside`, `typed-hyphens`, `glue-typed-marks`, `grace-corrections`, `loupe-header`, `strophic-melody`, `markup-pages-lose-no-bars`, `heic-reader-path`, `word-marks-saved`, and `core-loop`. Result: **108 passed and 1 failed** in 21.8 minutes.

The failure was `calibrate-new.test.ts:544` ("desk fr, first visit: the Start row is in view, the order holds, and a take scrolls nothing"). Run alone, the eight tests at that line passed at the head (1.5 minutes) and at the base `a15baeb4` (1.6 minutes). So I read it as unstable under load, not as a change from this lane. The desk's notes already list `calibrate-new` as flaky. The full Playwright suite was not run.

**Token spend:** not readable from inside the lane, so it is not reported. No subagents were used, and no capture file was read into context: the step 6 lines were read through the script, and only the counts and the one poem the rhyme test names were read.

## What I could not establish

- My token spend, and so whether steps 2a and 5a would have fitted under 250,000.
- Whether Dann's Mac under node 24 gives the same captures. This lane ran node 22, as the reference did.
- Family 10 in full: only the targeted run above.
- What a saved song's corrections and pairings do when reopened after step 1. This is read from the code, not run. A saved song with a hidden or cue vocal note was not built.
- Whether any user-facing surface shows a parser warning's message. I found none by search, which is weaker than a walk.

## Wording for Dann's ruling

No string a singer reads was added or changed. The new parser warning and the `describeError` texts are English developer text that reaches only the console. Nothing needs a ruling in English or French.
