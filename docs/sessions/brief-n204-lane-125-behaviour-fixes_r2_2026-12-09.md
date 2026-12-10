# Brief: N.204 lane 125, six behaviour fixes (Code, cloud lane), r2

Written by the audit lead (Opus 5.5), 2026-12-09. **r2 applies all seventeen items of Fable's review of r1** (`review-fable-lane-125-brief_r1_2026-12-09.md`, BLOCK). Fable's exact replacement text is used for each blocking item. Fable: *"With items 1 to 5 applied as written, the verdict becomes SEND WITH AMENDMENTS. I need to see r2 only if step 6 takes a route other than the one I measured."* Step 6 takes the measured route (`engine.ts:688`), so r2 goes without another review. r1 is superseded and kept.

Plan of record: r10 with r11. Entries refer to `/mnt/project-files/audit/consolidation-brief_r2_2026-12-09.md`.

**Cut after lanes 123 and 124 are merged,** from the `Shane` tip that carries them. Compare against the latest rolling reference: lane 124's as-built `REFERENCE.md`, or the latest that exists.

## What this is for

Each step fixes something a singer can meet today, and changes nothing else. These are tier 4 changes (r10): behaviour moves on purpose. So each step lists the differences it expects, and anything outside that list is a stop.

## The lane

Branch `cloud-lane-125`. **First git commands:** `git fetch origin`, then `git checkout -B cloud-lane-125 origin/Shane`. Do not use `git reset --hard`. Report the base's full hash first. Your first commit copies this brief into `docs/sessions/`, unchanged.

Each step is its own commit, or two where it says so. Push to `cloud-lane-125` only. Dann merges. Stage by explicit path.

**Model and cost.** Sonnet. Cap 400,000 tokens (new input, cache creation, and output; cache reads apart). No subagents. Never read a capture file into context.

**Order, by what a singer gains and by risk:**
1. Step 2b (the score appears)
2. Step 6 (stress for about 180 library lines)
3. Step 1 (hidden and cue notes)
4. Step 3 (the escaper)
5. Step 5b (the microphone)
6. Step 4 (the error text)
7. Step 2a, then step 5a, **only under 250,000 tokens**; otherwise NOT DONE, and say so.

**Stop at 300,000:** finish the step in hand, run the proof, and mark later steps NOT DONE. If you cannot read your spend, stop after the fourth step in this order. Two reverts and the lane stops.

**Every fix starts with a failing test.** Write a test that reproduces the defect and fails on the base, then fix it and watch the test pass. Report its name and its failing output on the base. **A test that passes on the base is a pin, not the failing test. Say which of your tests failed on the base.**

**A known red test.** At `acddaa6e` under the cloud's Node 22, `insights-blocks-baseline.test.ts` fails 2 of 4 until lane 122's rounding is in. If it is red at your base, that means lane 122's step 1 is not in your base, not that this lane caused it. Say so, and carry on.

## Fences

- `score/reconciliation/`, `VocalLineEvent`'s shape, `analyzePerVerse`, and `underlay-donor.ts` are untouched (CONTRACT §8, CONTRACT.md:257).
- **The formant extractor is untouched** (CONTRACT.md:260, N.49). Step 5 edits only `voice/engine/live.ts`, which starts and stops the microphone. Inside `finish`, the lines from `dbg('sweep complete…')` to the `runCapture` call (the join, the trim, and the picker) are the hand-off to the extractor: do not touch them. If step 5 needs any other file under `voice/engine/`, stop.
- No i18n key deleted or reworded. A new user-facing string is a stop.
- No stored-format change. No ratchet ceiling raised. **`musicxml-parser.ts` (1,167), `mnx-parser.ts` (1,170), `engine.ts` (2,048), `staff-renderer.ts`, and `types.ts` (1,000) are on their ceilings:** pay for every line added there, line for line. Do not join statements onto one line to make room.

## Step 2b. The crash beside a rest (entry 39, defect N204-c-D2)

A half slur whose free end sits beside a rest at a line break throws, and `paginateMelody` has no `try`, so **the whole score does not appear**.

- **Commit 2b:** `geometryAt` already places a free end (`ties-and-slurs.ts:403-406` for x, `:433-437` for height). Do not change either. The throw is at `:492`, where the `ends` map reads `ev.pitch!` for a free end. Stop reading a free end's pitch there; a free end uses none of that line's results. Do not add a `try` around `paginateMelody`.
- **Tests:** three inputs:
  - a half "out" on a system that ends with a rest;
  - a half "in" on a system that opens with a rest;
  - a "through" slur on a system with a rest at each edge.

  Each asserts no throw and the right `data-slur-half`. Add one control: a half slur whose free end sits beside a note draws byte-identical markup before and after 2b.

**Expected differences:** none in families 1 to 6 and 10, unless a tracked fixture hits the case. If one does, it was failing to draw on the base: name it.

## Step 6. Words before an ellipsis, in parentheses, or in curly quotes keep their stress (entry 2, defects N204-n-D1 and D8)

Every set of word-ending marks has lost its curly quotation marks (`"""''` is three U+0022 and two U+0027). And `lookupStress`'s own cleaner (`engine.ts:688`) has no «…», no parentheses, and no curly quote. So «города…» reaches the dictionary as «города…» and misses its stress.

**The homes, each edited in place:**
- `boundaries.ts:46`
- `pipeline.ts:57`, `:58`, and `:559`
- `typed-hyphens.ts:132`
- `yo-swap.ts:10`
- dictionary `gloss.ts:57`
- **`packages/phonology/src/engine.ts:688`**, the cleaner inside `lookupStress`. **This is the line that loses the stress.** The file is on its ceiling and the edit adds no line. Leave the engine's other fifteen copies of the set (`:595` to `:2038`), and list them in the report as not repaired.

**The marks:**
- Each set gains U+2026, the parentheses, and U+201C, U+201D, and U+201E, written as `\u` escapes. **No set gains or loses a hyphen or a dash.**
- U+2018 and U+2019 go into the end-anchored sets (`boundaries.ts:46`, `pipeline.ts:58`, `typed-hyphens.ts:132`) and into `yo-swap.ts:10`.
- In the global-replace sets (`pipeline.ts:57`, `:559`, `gloss.ts:57`, `engine.ts:688`), do not add U+2018 or U+2019 to the class. After the class's replace, strip them at the two ends of the word only (`/^[‘’]+|[‘’]+$/g`). U+2019 inside a word is an apostrophe: «д’Артаньян». `pipeline.ts` has 5 lines of headroom; `engine.ts` has none, so chain the strip on the same line.

**Tests:**
- «города» before «…», in parentheses, in “ ”, in „ “, and in ‘ ’ each match bare «города».
- «друг… забыл» matches «друг, забыл». The mark makes a boundary, so it does not match the bare word.
- «д’Артаньян» reads as on the base.
- «кто-то», «кто-то…», and «(кто-то)» keep the hyphen and the stress.
- The ё toggle works after «(», «…», «“», «„», and «‘».
- The straight apostrophe has the same fault today («д'Артаньян» has no stress). File it; do not fix it.

**Expected differences:**
- **Family 2 only, and in it `poem-library.ipa.txt` only:** about 180 lines in about 61 poems (Fable's measure at `acddaa6e`). `approval-corpus.ipa.txt` and the committed `ipa-corpus.txt` do not move. If either does, stop.
- **Check by script, and read no capture.**
  - Write a script that pairs each changed IPA line with its source line and sorts it into: holds «…»; holds a parenthesis; holds a curly quote; holds none.
  - Commit the script's output as `docs/sessions/lane-125-step6-changed-lines.txt`.
  - Read only the counts and the "holds none" class. **Any line in "holds none", or any line that loses a stress mark `ˈ`, is a stop.**
- **`apps/web/src/lib/rhyme-reading.library.test.ts` fails in both tests, on purpose.** «одинокий» now has its stress, and the reading takes `2b82617c1a L2 одинокий ~ широкой`. In its own commit:
  - add that one pair to `PINNED_MATCHES`;
  - rewrite the second test to assert the pair;
  - correct the header.

  In the report, give the pair as the test asks: the poem's title, the two lines, and both transcriptions before and after. **A second new pair is a stop.** The desk reads the pair before the merge.
- Any other unit test that fails: name it, quote the assertion, and stop unless it pinned one of the four cases.

## Step 1. Hidden notes and cue notes (ledger N204-x-HIDDEN-1)

**The defect** (the audit lead's synthetic files, confirmed by Fable): `readNote` in `packages/score-parser/src/musicxml-parser.ts` keeps every `<note>`, whatever its `print-object`, and keeps `<cue/>` notes too.
- A vocal note marked `print-object="no"` is drawn and counted as printed.
- A hidden whole rest in a second voice (after `<backup>`) becomes an extra rest on beat 1, on top of the line, and gives two events the same id (`m0-0-1`).

The same parser reads the scan reader's output; see "The scan path" below for why that is safe.

**The fix:**
- A `<note>` with `print-object="no"`, or with a `<cue/>` child, advances the cursor by its duration exactly as today and **adds no event**.
- **Order of the checks:** decide "hidden" after the grace and chord checks and after the duration is read, so a hidden chord tone still does not advance the cursor.
- **Put the test for "hidden" in `notations.ts` or `grace.ts`,** as N.187 did, and pay for the call sites line for line.
- **One warning for the file,** with the count of notes left out, using the existing `unrecognised-element` code. Add no code: `types.ts` is at its limit. Warnings are copied into `score.source.sourceWarnings`, and an engraving program can hide a voice 2 rest in every bar.
- **The other end of a tie or slur.** A visible note whose tie or slur partner is hidden keeps its own `<tie>` and slur end exactly as the file wrote it, and takes the parser's existing unpaired path. Add no special case. Pin each with a test, and have each also draw through `paginateMelody` without a throw:
  - a tie into a hidden note;
  - a tie out of one;
  - a chain through one;
  - a slur start on one;
  - a slur stop on one.
- **Grace notes.** A hidden or cue grace note is dropped before `keepGrace` runs, so its slur ends are not carried. A visible grace note before a hidden principal takes the next kept note, as `resolveGraces` already does; pin it.
- **The passes before the walk.** The verse census (`:351`) and `resolveSuppliedIds` (`:941`) skip a hidden or cue note, as the walk does; one test each. The part choice (`:327`) stays as it is; report it.
- `print-object="no"` on a child element (a hidden accidental, stem, or lyric) is not this rule; `notations.ts:177` already handles the accidental. Leave those alone.

**More tests:**
- the two synthetic cases;
- a cue note;
- a hidden note carrying a lyric.

Each test asserts that every kept note's id is unchanged, and that no two events share an id.

**Read and report; change nothing:**
- **`mnx-parser.ts`:** does the MNX it reads have a hidden or cue flag? Change nothing there in this lane.
- **The scan path:** confirm that `third_party/homr-web/src/musicxml/generate.ts` writes neither mark. **If it writes either, stop:** the scan's seating (`omr/underlay-prepare.ts`, `omr/note-kinds.ts`) counts a cue note as a seat, and the parser would no longer agree with it.
- **A stale comment:** `omr/note-kinds.ts:8-13` says the parser keeps cue notes. Name the comment as stale; do not edit it.
- **A visible second voice** in the vocal part is also merged into the line today. Report one example and change nothing.
- **What the page shows:** draw one bar that holds only cue notes, and one with a hidden rest in voice 1, and describe each.
- **Saved songs:** say what happens to a saved song's corrections and pairings when the event they name is no longer parsed. Change nothing for it.

**Expected differences:** none in families 1 to 6 and 10. No tracked fixture hides a vocal note.

## Step 3. One attribute escaper (entry 23, defect N204-c-D5)

Three `esc` functions (`staff-renderer.ts:447`, `ties-and-slurs.ts:23`, and `render-seam.ts:61`) escape differently. All three miss the apostrophe, and two miss the double quote. `grace-draw.ts` escapes nothing. A crafted measure number or note id can inject an attribute.

**The fix:**
- One `escAttr`, escaping `&`, `<`, `>`, `"`, and `'`, placed in **`packages/score-parser/src/printed-marks.ts`**. `grace-draw.ts` and `render-seam.ts` each gain one import of it.
  - Do not put it in `render-seam.ts`, which would make an import loop with the renderer.
  - Do not put it in `types.ts`.
- **Use `escAttr` at attribute sites only.** Text nodes keep today's three-character escape, under one name (`escText`) beside `escAttr`. `render-seam.ts`'s two text sites keep their bytes.
  - Test: a lyric holding `"` and `'` draws the same text node before and after.
- **At `staff-renderer.ts:844` and `grace-draw.ts:145`, pass the replacement as a function,** so a `$` in an id is literal.
  - Test: ids `a$'b` and `a$&b` each give one well-formed `data-of-event`.
- **`render-seam.ts:68` and `:70` apply `escAttr` to the id before they search.** List any other place that builds `data-…="<id>"` as a string to search markup.
- Sites that write an id with no escaper at all: `grace-draw.ts:123`, `:135`, `:136`, and `:145`.
- Do not make the parser refuse ids; report what a safe alphabet would cost.

**Test:** a measure number and a note id containing `"` and `'` produce well-formed SVG, with no injected attribute.

**Expected differences:** none in families 1 to 6 and 10.

## Step 5b. A dead input found at analysis time releases the microphone inside a visit (entry 17, defect D7)

The contract is `session.ts:92-97`: inside a visit, only `closeVisit()` and a microphone failure (`MIC_FAILURES`, `live.ts:184`) release the stream and the context. Every other failure keeps both. **Do not change that.** `live.test.ts:170` pins it.

`finish` (`live.ts:724-783`) releases unforced at `:737`, then reports `runCapture`'s error at `:782` without a forced release. So `NO_AUDIO_INPUT` from the analysis keeps the microphone inside a visit. That is D7, and it is the whole defect.

- **Commit 5b:** at `:782`, when the error's code is in `MIC_FAILURES`, call `this.releaseAudio(true)` before the callback. Nothing else in `finish` changes.
- **Tests, in a new file.** `live.test.ts` stays untouched. Use `vi.mock('./analyze')` so `runCapture` returns what the test asks for.
  - Inside a visit, `NO_AUDIO_INPUT` from the analysis stops every track, closes the context, and reports once. **This one fails on the base.**
  - Inside a visit, `SAMPLE_TOO_SHORT`, a thrown analysis, and a reprompt each keep the track live, and the next take does not call `getUserMedia`. These pass on the base and must still pass.
  - Outside a visit, all four stop every track, as today.
- `voice/no-network.test.ts:53-58` pins `live.ts`'s import list. This step adds no import.

**Expected differences:** none in families 1 to 6 and 10.

## Step 4. A failed scan's error text names its cause (entry 31, step 2, second half only)

The idiom `String((err as Error)?.message ?? err)` gives `[object Object]` for an event and `undefined` for `undefined`.

**The fix.** These seven sites each call `describeError`, imported from `./underlay-reader`. Add no file.
- `homr-reader.ts:279` and `:357`
- `metre.worker.ts:58`
- `underlay.worker.ts:81`
- `path-choice.ts:61`
- `metre-client.ts:56`
- `scan.ts:41`

**Tests.** At one site:
- an event-shaped value `{ type: 'error' }` gives "error event" (the base gives `[object Object]`);
- `undefined` gives "no reason was given" (the base gives `undefined`);
- an `Error` gives its message, unchanged.

**Report**, for each site, where the message ends up: the console, a stored reading, or the page. If one reaches the page, say so and change nothing: `describeError`'s own words are English only. **Check the two worker chunks** in families 7 to 9, before and after: growth over 2 KB in either is a stop.

Do not take entry 31's extractions or the `schedule*` timeouts (D13).

**Expected differences:** none in families 1 to 6. A family 10 test that asserts error text may change; name it.

## Step 2a and step 5a (only under 250,000 tokens)

- **2a:** lift `geometryAt` (a 184-line closure inside `planPrintedSlurs`) to module scope, with behaviour unchanged. Families 1 and 4 must be byte-identical to the capture taken after 2b.
- **5a:** extract `endRun()` for the six end-of-run sites:
  - `closeVisit` (`:297-307`)
  - `reset` (`:313-325`)
  - `cancel` (`:339-348`)
  - `fail` (`:367-376`)
  - `finishReadiness` (`:695-704`)
  - `finish` (`:732-736`)

  **Report first, in a table:** for each site, the fields it clears, and whether it releases forced, unforced, or not at all. A site that does not clear a field today clears it after 5a only if you can show the field is already empty there; otherwise that site keeps its own lines. Keep "terminal before any callback". `live.test.ts` and the new file pass untouched.

## The proof

- **After each step,** run the three vitest captures (families 1, 2, and 6; under ten seconds each) and compare. Run the full harness once, after the last step, under the reference's recorded `VERCEL_GIT_COMMIT_SHA`, `TZ`, and Node.
- **"None" means families 1 to 6 and 10.** Families 7 to 9 move with any source change. Report the file count, the total bytes, the non-hashed paths, and the precache list, before and after. A new non-hashed path, or a worker chunk that grows by more than 2 KB, is a stop.
- **Any other difference:** halve to find the commit, `git revert` it, and mark the step "reverted, differs in family N". Two reverts and the lane stops.
- **Gates:** `pnpm test` (counts before and after, per package; they rise by the tests added), svelte-check at 0 errors and no more than 12 warnings, the ratchets, and the build. A red `insights-blocks-baseline.test.ts` is read as described under "A known red test".
- Record this lane's as-built capture as the next rolling reference, with a `REFERENCE.md`.

## The report

`docs/sessions/report-code-n204-lane-125_r1_2026-12-09.md` (`ls docs/sessions/` first). It holds:
- **Per step:** the failing test and its output on the base, the fix, the expected and actual differences, and what was read and reported.
- **Step 6:** the changed-lines counts, and the rhyme pair.
- Then: the proof, token spend, and **"What I could not establish."**

## Must not

- Change any string a singer reads.
- Take any part of an entry this brief does not name.
- Touch a fence.
- Fix a defect it finds along the way: file it.
- Edit `docs/memory/`.

## Style

Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no `simply`, `just`, or `easy`, and no exclamation marks.
