# Cloud lane 117, report r1: the microphone step (2026-12-08)

Branch `cloud-lane-117`, cut from `Shane` at `1c30eaab`. Brief: `brief-code-microphone-step_r2_2026-12-08.md`. Fable's review: `review-fable-brief-microphone-step_r1_2026-12-08.md`.

Tags: SOURCED (quoted, file:line), MEASURED (a command run on this tree), INFERENCE, JUDGEMENT.

## Step 0: when the page asks for the microphone, measured before building

This section was committed before the first code commit, as the brief asks.

**Harness.** A Node script drives Playwright's Chromium 158.0.8127.88 against `pnpm dev` on this tree, with the live session (no `?capture=stub`). An init script wraps `navigator.mediaDevices.getUserMedia` and records each call with the time, the permission state read from `navigator.permissions.query({ name: 'microphone' })` just before it, the label of the last button tapped, and how the call settled. It walks two journeys:

- **First journey:** a voice with no readings; the pane's "Record your vowels", Begin, the readiness Start, Continue, then two takes.
- **Returning singer:** a voice with nine readings; "Carry on recording", then two takes.

The script and its raw output are in the project's files, `lane-117/step0.cjs` and `lane-117/step0-*.json`.

**A note on the sandbox.** MEASURED: without `--use-fake-ui-for-media-stream`, this Chromium rejects every `getUserMedia` call with `NotSupportedError`, even after `context.grantPermissions(['microphone'])`. A probe on a bare page gave the same answer, and `enumerateDevices()` listed devices with empty labels. With the fake UI flag, the call succeeds and returns "Fake Default Audio Input". MEASURED: with the fake UI flag and no `grantPermissions`, `permissions.query` still answers `prompt` after the fake UI has accepted. This settles one of Fable's open questions.

### Pass A: permission at `prompt` (fake device, no fake UI)

The call is refused at once (`NotSupportedError`), so this pass shows the moment of each request and nothing after a grant.

| Journey | Tap | Delay from tap to the first `getUserMedia` call | Permission read before the call |
|---|---|---|---|
| First | readiness "Start" | 1 ms | `prompt` |
| First | capture "Start [i]" | 8,027 ms | `prompt` |
| Returning | capture "Start [u]" | 8,003 ms | `prompt` |

MEASURED: on the readiness screen the request is made inside the Start tap. On the capture screen it is made eight seconds after the tap, at the fry. This confirms Fable's B1: the prompt a returning singer meets falls inside the take.

### Pass B: permission granted (fake device and fake UI)

| Journey | `getUserMedia` calls across the visit | When |
|---|---|---|
| First (readiness run, then two takes) | 1 | readiness Start, +1 ms |
| Returning (two takes) | 1 | first take's Start, +8,003 ms |

MEASURED: one call per visit on each journey. The visit's reuse branch holds (SOURCED, `voice/engine/live.ts:364-375`). Ilya does not make a second request on either journey. The same counts held with the fake UI and no grant (`permissions.query` reading `prompt`).

### What step 0 does not show

- The browser's own prompt. Playwright cannot see browser chrome, so what Dann met on 2026-11-19, and how many prompts a real Chrome or Safari shows, is his to see on his device.
- A possible second prompt from the operating system. On a Mac, the first time a browser uses the microphone, macOS may ask too. `permissions.query` knows nothing of it (INFERENCE, Fable's review). The code makes one request per visit, so the second thing Dann saw is not explained by a second request from Ilya.

### Does step 0 change step 1

No. Every finding is one the brief's steps 1 to 4 already cover, so the lane builds as briefed.

## What was built

Code commit `b70443a0`, on top of the step 0 commit `0d9d3df2`. Line numbers below are at `b70443a0`.

### Step 1: the first Start of a visit asks for the microphone at the tap

- **The session gains one method and one read-only fact** (SOURCED, `voice/engine/session.ts`, the `prime` and `micRequested` members and `PrimeHandlers`). `prime()` asks for the microphone with no run. `micRequested` is set at the visit's first `getUserMedia` call and cleared when the visit closes.
- **`live.ts`** implements `prime()` through `acquire` (`:274`). On success the run ends quietly: inside a visit the graph is kept for the take, outside one it is released. A failure reaches `onError` through the existing `fail()`, so `MIC_PERMISSION_DENIED` releases the stream as a run's refusal always has. The flag is set on the line before the request (`this.asked = true;`, just above `md.getUserMedia`) and cleared in `closeVisit()`.
- **`stub.ts`** answers `prime()` at once (`onReady`) and keeps the same flag as bookkeeping.
- **The ritual** (`capture-ritual.svelte.ts:242-258`) asks the screen at each Start (`primeFirst`). When it answers true, the ritual enters a new phase, `asking`, calls `session.prime()`, and starts the count-in only from `onReady`. A refusal ends the take with `pacifier.error.micPermission`. Stop, Escape, and leaving the screen cancel the request at the session; a late answer is dropped by the take's id. When `primeFirst` is false or absent, `begin()` runs the count-in as before, in the same call, so a granted singer's timing is unchanged.
- **The screen** (`VowelCapture.svelte:123`) answers with `primeAtTap(micState, session.micRequested)`: any state but `granted`, while this visit has not asked. During `asking` the cue stays the idle invitation ("Ready for [u].", `:231`), so no new string is needed while the browser's prompt is up. JUDGEMENT: the cue says nothing new during the prompt; the prompt is the browser's to speak.

MEASURED after the build (same harness as step 0, `lane-117/shoot.cjs`, permission reading `prompt`): the capture screen's first `getUserMedia` call came 2 ms after "Start [u]" on all four runs (desktop and phone, English and French). Before the build it was 8,003 ms. The line was gone after the tap, and the cue read "Breathe." at 0.5 s and the Sing cue at 3 s, so the count-in ran after the stream opened.

### Step 2: the line

| Key | English (DESK DEFAULT) | French (DRAFT, NOT RULED) |
|---|---|---|
| `calib.mic.before` | When you tap Start, your browser asks to use your microphone. The sound stays on this device. | Lorsque vous touchez Commencer, votre navigateur vous demande l’accès à votre microphone. Le son reste sur cet appareil. |

- `voice/MicBefore.svelte` owns the line, the permission reading, and its own styles. On the readiness screen it matches the lede beside it; on the capture screen it matches the first-time explanation.
- **Readiness screen:** after `calib.readiness.intro`, on the same source line, as its own `<p>` (`CalibrationWizard.svelte:815`). The ratified intro is untouched.
- **Capture screen:** directly under the Start row (`VowelCapture.svelte:378`), with `refresh={ritual.phase}` so the visit's fact is read again at each phase.
- `i18n.ts`: the head's counts moved, 1,377 to 1,378 keys and `calib.` 133 to 134. The key's comment carries "French: the desk's DRAFT, NOT RULED." Pinned in a block of its own in `voice/chart/ratified-strings.test.ts`, as the zone note is, because neither half is ratified.
- **For Dann (Fable's N3):** a returning singer with all ten recorded sees "Re‑take [i]", not "Start [i]". The line then names a button that is not on screen. The line only shows before a visit's first request, so this is the case of a returning singer who re-takes a vowel at the start of a new visit. Options: keep it; use the button's own label as a placeholder; or word it without naming the button.

### Step 3: when the line shows

`voice/mic-permission.ts`:

- `readMicPermission` answers `granted`, `prompt`, `denied`, or `unknown`. It answers `unknown` when the API is missing, when `query` throws or rejects, or when the state is not one of the three. Under `captureStubOn()` it answers `granted` and asks nothing.
- `watchMicPermission` reads at mount, again when the page becomes visible, and on the status's `change` event. It does nothing on the server, so the component's state stays `pending` there.
- `micLineShows(state, visitAsked)` is true for `prompt` and `unknown` only, and never once the visit has asked.
- `primeAtTap(state, visitAsked)` is true for every state but `granted`, while the visit has not asked.

Two choices a reader should know:

- **`pending` primes.** A tap before the query settles asks at the tap. The query settles within milliseconds of mount, so this is not expected to touch a granted singer. INFERENCE, not measured on a real device.
- **`denied` primes.** The brief says "when the permission is not `granted`". A denied singer's take now fails at the tap with the same cue (`pacifier.error.micPermission`), not eight seconds later at the fry. The cue and the path are the existing ones; only the moment moves. The line never shows for `denied`.

### Step 4: "the sound stays on this device"

`voice/no-network.test.ts`:

1. It reads 101 source files under `voice/` and `components/Drawer/`, raw text, tests excluded. It expects none of `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `RTCPeerConnection`, `FormData`, `importScripts`, `serviceWorker`, `new Worker`, or `import(`. `postMessage` is allowed.
2. It pins `live.ts`'s imports to `./analyze`, `./capture-file`, `./detector`, `./errors`, `./extract`, `./readiness`, `./session`, and `./types`.
3. It checks that `engine/session.ts`, `engine/types.ts`, `takes.ts`, and `seam.ts` name none of `Float32Array`, `Float64Array`, `ArrayBuffer`, `Blob`, or `MediaStream`. MEASURED: true today for all five words, so Fable's widened list is pinned.

**The plant.** I added `void fetch("x");` to the end of `voice/visit.ts`. The test failed with `expected [ 'voice/visit.ts: fetch(' ] to deeply equal []`. I removed the plant (`git status` clean for that file), and the test passed again.

**Files that hold samples.** MEASURED by grep, non-test sources: `Float32Array` or `Float64Array` appear only under `voice/engine/`, in `analyze.ts`, `burg.ts`, `capture-file.ts`, `closed-phase.ts`, `detector.ts`, `dsp.ts`, `extract.ts`, `fry-synth.ts`, `guard.ts`, `live.ts`, `open-extract.ts`, `path-extract.ts`, and `readiness.ts`. The take leaves `live.ts` as `Float64Array` into `analyze.ts` (`runCapture`) and `capture-file.ts` (`holdCapture`).

**Imports from outside the two folders that can reach the network.** MEASURED: a breadth-first walk of every import from the 101 files (`lane-117/netreach.py`). It lists files with a network token, and the chain that reaches each one.

| File reached | Token | Reached through | Why it carries no audio |
|---|---|---|---|
| `lib/score/notation-fonts.ts:56` | `fetch(` | `voice/DescribeVoice.svelte:21` (`loadNotationFont`); `NotePicker.svelte:39` is a type import | It fetches a music font's metadata from the app's own files. It sends nothing and takes no argument from the voice code but a font spec. |
| `lib/loader.ts` (`:352`, `:378`, `:426`, `:564`, `:599`, `:706`) | `fetch(` | `components/Drawer/AnalysisStation.svelte:10`, `import type` only | A type import loads no code. The loader fetches the dictionary, glosses, and poems from the app's own files. |
| `lib/reader/score-reader.ts:125`, `score-reader.worker.ts:97` | `new Worker`, `import(` | `components/Drawer/ScanBanner.svelte` through `score/ingestion/ingest.ts` | The scan reader runs on the singer's own picture of a score, in a Worker in the page. It loads its models from the app's files. No voice module reaches it. |
| `packages/score-parser/src/smufl-metadata.ts:7` | `fetch(` | `voice/IntakeScale.svelte` through the package index | A comment, not a call. |
| `packages/score-parser/src/types.ts:128` | `import(` | the same | A type annotation, `import('./grace').GraceNote[]`, not a load. |

No module that receives audio (the 13 files above) imports any of these. A capture file the singer downloads by choice (`capture-file.ts`, development and harness builds only) is the singer's own.

### The wizard's ceiling

`CalibrationWizard.svelte` is 1,121 lines, from 1,123.
- The import costs one line.
- The tag shares the intro's line (Fable's N1).
- To pay for the import, `renameActiveVoice` now uses the wizard's existing `activeVoice` derived value instead of repeating the search, which saves three lines.

`scripts/ratchets.json` lowers the wizard's ceiling to 1,121. The ratchet script also lists eight other ceilings that could be lowered. They are untouched, because those files are outside this lane.

## Gates

All run in this container on the branch at `b70443a0`, one suite at a time.

| Gate | Result | Base (`1c30eaab`, recorded) |
|---|---|---|
| 1 phonology | 462 passed | |
| 2 dictionary | 248 passed | |
| 3 `@ilya/web check` | 0 errors, 12 warnings | 0 errors, 12 warnings |
| 4 `@ilya/web test` | 394 files; 7,400 passed, 5 skipped | 7,358 passed, 5 skipped |
| 5 `@ilya/score-parser test` | 973 passed, 5 skipped | 973 passed, 5 skipped |
| 6 blurb | 178 passed | |
| 7 integration | 159 passed | |
| 8 ratchets | OK, 968 files | |

Gate 4 grew by 42, all new in this lane: `mic-permission.test.ts` 22, `capture-ritual.test.ts` 7, `live.test.ts` 6, `no-network.test.ts` 4, and `ratified-strings.test.ts` 3.

## Playwright

The eight files that use `?capture=stub` ran unchanged, with `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` and `--trace off`, one project at a time:

- **Desktop:** `calibrate-new`, `insights-links`, `voice-links`, `voice-pane`, and `voice-stations` gave 93 passed in 18.1 min.
- **Phone:** `insights-links`, `voice-stations`, and `wizard-begin` gave 17 passed in 1.7 min.

No new Playwright file was added. The live behaviour, which these files cannot reach under the stub, was checked by the picture harness (step 1, "MEASURED after the build").

## Pictures

Desktop is 1440 by 900 at 2x; phone is 390 by 844 at 3x, touch. The live session runs with a fake device, and `permissions.query` reads `prompt`. Files are in the project's files, `lane-117/pics/`:

- `1-readiness-before-{en,fr}-{desktop,phone}.png`: the readiness `before` state with the line.
- `2-capture-before-first-take-{en,fr}-{desktop,phone}.png`: a returning singer's capture screen before the first take.

At 390 by 844 (Fable's N2), MEASURED: Start's row is at 538 to 582 px and the line at 591 to 628 px (English) or 591 to 646 px (French). Both are inside the 844 px window, so the Start row stays in view with the line showing.

## What was not measured

- The browser's real prompt, in Chrome, Safari, or Firefox, and any operating system dialogue. That is Dann's to see on his device. INFERENCE: on a Mac the first use of the microphone by a browser may also bring macOS's own dialogue, which the page cannot read or announce.
- WebKit and Firefox behaviour of `permissions.query({ name: 'microphone' })`. The code treats a missing API or a rejection as `unknown` and shows the line.
- Chrome's "Allow this time": the grant reads `granted` while it lasts. The line returns on a later visit only if the state reads `prompt` again (RECALLED in Fable's review, not checked here).
- Whether a `pending` tap ever happens on a real device (see step 3).
