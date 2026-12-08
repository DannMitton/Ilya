# Review: brief "the browser's microphone prompt is announced before it appears" (r1, 2026-12-08)

Reviewer: Fable. Read on branch `Shane` at `73a637dc`; the working tree was dirty only in `docs/` (`docs/memory/QUEUE.md` modified, two briefs untracked). No code file differed from the commit. Nothing was run in a browser and no dev server was started. Tags: SOURCED (quoted, file:line), MEASURED (a command run on this tree), INFERENCE, JUDGEMENT, RECALLED (what I know of a browser, not checked in this session).

## Verdict

**SEND WITH AMENDMENTS.** Four blocking amendments, B1 to B4.

The brief settles B5 of my A1 review for the first journey, and settles B6's "would fail as worded". It does not settle B5 for the returning singer: on today's tree the browser's prompt does not appear at the Start tap of a take. It appears eight seconds later, at the fry, inside the take. The line the brief asks for would be false there, and the desk default ("a deliberate step before the first take") would be unmet there.

## Does it settle B5 and B6 of the A1 review

| A1 review point | Settled | Note |
|---|---|---|
| B5: where the step sits | Partly | First journey: yes, the readiness `before` state. Returning singer: no, see B1. |
| B5: what the button does, one owner of `getUserMedia` | Yes | No new button; the existing Start runs the existing path. |
| B5: the visit, and no second prompt | Yes, as a task | Step 0 asks for it. Step 0 needs rewording to be runnable, see B4. |
| B5: the stub and the eight Playwright files | Yes, with a gap | The count is right. Where the stub's answer lives is unsaid, see B3. |
| B5 point 5: `denied`, a throw, a refusal | Yes | One loose citation, see N6. |
| B6: the test fails as worded | Yes | It passes today, see "The no-network test". |
| B6: the test does not prove the sentence | Partly | The pin names the wrong array type. The miss was mine, see B2. |

## Blocking amendments

### B1. For a returning singer the prompt arrives at the fry, eight seconds after Start. The line is false there and the step is missing

The brief says: "the first take's Start (`VowelCapture.svelte:242-251`, `startTake`, `visit.resume()`) leads to the prompt."

- SOURCED, `voice/VowelCapture.svelte:249-250`: `visit.resume(); // the Start tap is a gesture: a context the system suspended between takes resumes here` then `ritual.begin(v);`.
- SOURCED, `voice/engine/session.ts:100-102`: "openVisit() is idempotent and acquires nothing: the first start() or startReadiness() of the visit does."
- SOURCED, `voice/capture-ritual.svelte.ts:241-244`: `runCountIn((step: CountInStep) => { ... if (step === 'fry') return startListening(id, v);`, and `:258`, inside `startListening`: `deps.session.start(v, deps.voiceType(), {`.
- SOURCED, `voice/count-in.ts:13`, `:15`, `:17`: `BREATHE_MS = 2000`, `SING_MS = 4000`, `SHAPE_MS = 2000`.
- SOURCED, `voice/engine/live.ts:443`: `if (!(await this.acquire(gen))) return;` is the first line of `run`, and the listen timeout is set after it (`:445`).

INFERENCE: a returning singer taps Start, breathes for two seconds, sings for four, shapes for two, and then meets the browser's prompt at the moment the fry is asked for. The take waits on the fry part while the prompt is up. This is the "mid-process" of Dann's words. OPEN.md records the same reading at the time ("the microphone is first touched at the fry step", the scout's packet, J1) and an intent to move it to the Start tap; `openVisit()` "acquires nothing", so that was not built.

Consequences:
1. "When you press Start, your browser asks to use your microphone" is true on the readiness screen (SOURCED, `CalibrationWizard.svelte:612-613`: `visit.resume(); captureSession.startReadiness({`, which acquires at once) and false on the capture screen.
2. The brief's "Leave alone" list holds "the take ritual" and "the visit's rule". The copy cannot be made true on the capture screen without touching one of them.

What the brief needs to say. JUDGEMENT, the desk's and Dann's to choose:
- **(a) Recommended.** When the permission is not `granted`, the first Start of a visit asks for the microphone at the tap and starts the count-in only once the stream is open. This needs one new method on `CaptureSession` (the session is the one owner of `getUserMedia`, `live.ts:358-359`), implemented in `live.ts` through `acquire`, and as an immediate success in `engine/stub.ts`. A refusal lands on the existing `pacifier.error.micPermission` cue. The count-in, the parts, and the timings are unchanged; only the moment the first take of a visit begins moves. This is the "deliberate step before the first take" of the desk default, and it makes the English line true on both screens.
- **(b)** Keep today's timing and word the capture screen's line to match it. The prompt then still lands inside the take, which the default was written to end.

Either way, remove "the take ritual" from "Leave alone" or say exactly what of it may change.

### B2. The audio pin names `Float32Array`; the audio leaves `live.ts` as `Float64Array`

The brief: "`engine/session.ts`, `engine/types.ts`, and `seam.ts` name no `Float32Array`, so the session hands out numbers, never audio."

- MEASURED: `grep -rlE "Float32Array" voice components/Drawer` returns `voice/engine/live.ts` and `voice/engine/live.test.ts` only. The pin is true today, and it would be true of nearly any file in the folder.
- SOURCED, `voice/engine/live.ts:555-556`: `private tail(n: number): Float64Array {` / `const out = new Float64Array(n);`, and `:714`: `const full = new Float64Array(total);`.
- SOURCED, `voice/engine/analyze.ts:196`: `export function runCapture(y: Float64Array, sr: number, ...`; `voice/engine/capture-file.ts:147`: `export function holdCapture(y: Float64Array, rec: CaptureRecord): void {`.

INFERENCE: the worklet's chunks are `Float32Array`; everything downstream of `live.ts` carries the take as `Float64Array`. A pin on `Float32Array` alone would still pass if the session's contract began handing out the take. My A1 review named `Float32Array|samples` and missed this; the correction is mine to make.

Amend the pin to: `engine/session.ts`, `engine/types.ts`, `seam.ts`, and `takes.ts` (my A1 list had it; the brief dropped it) name none of `Float32Array`, `Float64Array`, `ArrayBuffer`, `Blob`, or `MediaStream`. MEASURED: none of the four files names `Float32Array` or `Float64Array` today. Do not add `AudioBuffer` unless comments are stripped: SOURCED, `session.ts:4`, a comment, "an AudioBuffer goes in". The lane confirms the remaining three words on the tree before pinning them; I did not grep them.

### B3. The permission answer: when it is read, what shows before it arrives, and where the stub's answer lives

Three things a lane would have to guess.

1. **Before the promise settles.** `permissions.query` is asynchronous. If the state starts as `unknown`, a singer whose permission is `granted` sees the line appear and vanish, and every server render shows it. SOURCED, `voice/VowelCapture.test.ts:6`, `:19-20`: the capture screen's unit tests use `render` from `svelte/server`, where there is no `navigator`. The brief names four states; it needs a fifth, "not yet answered", which hides the line. `unknown` then means only "no API" or "the query failed".
2. **When it is read.** SOURCED, `voice/seam.ts:4`: "The wizard is mounted whenever Studio is up". A state read once at mount is stale by the time the singer reaches the capture screen after allowing the microphone at the test fry. The brief says: read it each time either screen shows the line's place, and again when a run starts, or listen to the status object's `change` event.
3. **"No take has started this visit" is not observable today, and for `unknown` it is the wrong test.** SOURCED, `voice/visit.ts:31-40`: the `Visit` interface has `open`, `sync()`, `resume()`, and `destroy()`; `open` is a plain getter, not reactive state. The nearest flag is SOURCED, `VowelCapture.svelte:104`, `let tookAny = $state(false);`, set at `:247`. It is per mount, not per visit: it stays true through Back and a hidden page, which close the visit (`visit.ts:15`, `CalibrationWizard.svelte:523`), and it is false on arrival from the test fry, where the microphone is already open in the same visit. INFERENCE: in a browser that answers `unknown`, a first-journey singer who has just allowed the microphone at the fry would be told on the capture screen that the browser is about to ask. The rule that is true is "no microphone run has started in this visit", the fry included. JUDGEMENT: give `Visit` one read-only fact (for example, whether `resume()` has been called since it opened), reset on close, and let the brief say that this adds no rule to `visit.ts`.
4. **The stub.** SOURCED, `voice/chart/stub-switch.ts:15-17`: `captureStubOn(search)` is the one switch, and `CalibrationWizard.svelte:206` takes `session: captureSession = captureSessionFor()`. "The module is injectable, and the stub microphone answers `granted`" does not say whether the answer comes from the session (a new member on `CaptureSession`), from a new wizard prop, or from the module reading `captureStubOn()` by default. JUDGEMENT: the last. It costs the wizard no prop and no line, and the eight files need no edit. MEASURED: eight Playwright files carry `capture=stub` (`e2e/calibrate-new`, `insights-links`, `voice-links`, `voice-pane`, `voice-stations`; `e2e-phone/insights-links`, `voice-stations`, `wizard-begin`), so the brief's count is right. INFERENCE: with `granted` under the stub they pass unchanged; `e2e/voice-pane.test.ts:210` matches the intro by substring and would pass even with the line shown.

### B4. Step 0 as worded cannot be run by Playwright; reword it to what a sandbox can measure

"With Playwright's microphone permission left at `prompt` (and a fake device) ... count the permission prompts and say at which tap each appears."

- RECALLED: the permission prompt is browser chrome, outside the page. Playwright has no API that sees it, counts it, or answers it, and `page.screenshot` does not capture it. In headless Chromium at `prompt`, `getUserMedia` either rejects or never settles; which one is NOT ESTABLISHED here. Either way the journey cannot go past the first request, so a second prompt after a grant can never be observed in that run.
- RECALLED: `--use-fake-device-for-media-stream` gives a device; `--use-fake-ui-for-media-stream` answers the prompt by itself; `context.grantPermissions(['microphone'])` makes `permissions.query` answer `granted` in Chromium. Whether the query answers `granted` or `prompt` after the fake UI accepts is NOT ESTABLISHED.
- SOURCED, `apps/web/playwright.config.ts:33-37`: `launchOptions` carries `executablePath` from `PW_CHROMIUM_PATH`. A test file that sets `launchOptions: { args }` replaces that object, so the lane's file must carry the path forward. MEASURED: no file under `e2e/` or `e2e-phone/` names `getUserMedia`, a fake-media flag, or a microphone permission today, so this is the tree's first test of the live session in a browser.
- INFERENCE: it runs in a cloud sandbox (AGENTS.md records the Playwright suite running in one on 2026-09-26; the fake device is Chromium's own). Not run by me.

What the sandbox can measure, and what the brief should ask for:
1. An init script that wraps `navigator.mediaDevices.getUserMedia` and records each call with the time, the permission state read just before it, and the last button tapped.
2. Pass one, permission `prompt`: the tap and the delay at which the first call is made, on each journey. A call made while the state is `prompt` is a prompt. This pass would have shown B1.
3. Pass two, permission granted and a fake device: the number of calls across one whole visit of each journey. More than one call inside a visit is a release and re-acquire; name it with file and line.
4. The real prompts (Chrome's own bubble, and any system dialogue) are Dann's to see on his walk; the report says so in "what was not measured".

Also name the candidate the code cannot see. INFERENCE, not established: Dann's "two Chrome bits of chrome" may have been Chrome's site prompt followed by macOS's own dialogue the first time Chrome uses the microphone on that Mac. Code read at `73a637dc` gives one `getUserMedia` call per visit on a first journey (SOURCED, `live.ts:364-373`, the reuse branch; `CalibrationWizard.svelte:523`, one visit across the fry and the capture screen), so a second prompt from Ilya is not what the code predicts. `permissions.query` knows nothing of the system dialogue, and the line cannot promise one prompt.

Last, step 0 must be allowed to change step 1. As written, the design is fixed before the finding; if the desk does not take B1 now, the brief says that step 0's report goes to the desk before any build.

## Non-blocking amendments

**N1. "Same source line" keeps the markup at zero lines, not the file.** MEASURED: `CalibrationWizard.svelte` is 1,123 lines; SOURCED, `scripts/ratchets.json:14`, `"apps/web/src/lib/voice/CalibrationWizard.svelte": 1123`; `scripts/ratchets.mjs:63` counts newline-separated lines, so a longer line costs nothing. The line in the `<p>` at `:817` can be extended in place. The wizard still needs an import, and a state with its query unless something else owns them: at least one line, likely three. JUDGEMENT: a small child component (for example `voice/MicBefore.svelte`) that owns the query, the state, and the string, used inside the `<p>` on the readiness screen and beside Start on the capture screen. The wizard then pays one import line, which the lane recovers by moving code out, as the brief already orders. A fresh mount each time `before` shows also answers B3 point 2. `VowelCapture.svelte` is 827 lines against the 1,000-line limit for a file without a ceiling (`ratchets.json`, `newFileMaxLines`), so it has room. The brief should say "the wizard needs at least an import; pay for it by moving code out", so the lane does not read "same source line" as the whole cost. Removing a blank line to pay for it is JUDGEMENT a dodge; say so.

**N2. Where "beside the Start" is.** SOURCED, `VowelCapture.svelte:368-371`: the `.actions` row holds `<button type="button" class="main" ...>{main.label}</button>` and the stop button. The row is the place. SOURCED, `:191`: "It opens at the top, so the head and the Start row are in view (Step 4's criterion ...)". Add to Done-when: at 390 by 844 the Start row is still in view with the line showing, measured on the live render.

**N3. The button is not always "Start".** SOURCED, `i18n.ts:2647-2648`: `'capture.start': { en: 'Start {v}', fr: 'Commencer {v}' }`, `'capture.retake': { en: 'Re-take {v}', fr: 'Reprendre {v}' }`; `chart/screen-logic.ts:104-106`: the main button reads Re-take when the focused vowel is recorded. A returning singer with ten vowels lands on [i] with "Re-take [i]". "When you press Start" then names a button that is not on the screen. JUDGEMENT, for Dann: let the string take the button's own label as a placeholder ("When you press {b}, ..."), or word it without the button's name. This is copy, so it goes to him with the report; the brief should flag it and not leave the lane to find it.

**N4. "Press" or "tap".** SOURCED, `i18n.ts:2687`, on the same screen: "Tap a vowel to focus on it. Tap Start to record it." / « Touchez une voyelle pour l’afficher. Touchez Commencer pour la capter. » The tree's one "press" is `update.offline` (`:1084`, "press Refresh again", « appuyez de nouveau sur Actualiser »). Both are in the tree; the capture screen's own neighbour says Tap and « Touchez ». For Dann.

**N5. The no-network test: drop the comment stripping, and widen the list a little.** See the next section. Add `importScripts`, `serviceWorker`, `new Worker`, and `import(` to the list (MEASURED: none occurs today), and state the two blob uses the test allows: SOURCED, `live.ts:510-512`, the worklet loaded from a `Blob` URL, and `engine/capture-file.ts:176`, the singer's own download. My A1 review also asked that `live.ts` import nothing outside `voice/engine/` except by a stated allowlist; MEASURED, `live.ts:85-100` imports only `./types`, `./errors`, `./session`, `./detector`, `./readiness`, `./analyze`, `./capture-file`, and `./extract`. Pinning that list is one assertion and closes the door the token list cannot.

**N6. Citations.** Right: `live.ts:159` (`this.port.postMessage(this.buf.slice(0));`), `:364-375`, `ratchets.json:14`, `VowelCapture.svelte:242-251`, `seam.ts` `landingFor` (`:63-66`), the eight files. Loose:
- `live.ts:358-399` for `acquire`: the comment opens at `:357`, the function at `:363`, the request at `:387-394`. Close enough to find.
- `visit.ts:6-8`: the words are at `:7-9`, and the quotation is altered. SOURCED: "so one visit spans the test fry and the first vowel (the microphone is then announced once on a first journey)".
- `CalibrationWizard.svelte:814-817`: the `{#if}` is `:815` and the `<p>` is `:817`; `:814` is the heading. My A1 review carried the same slip.
- `score/notation-fonts.ts:56` is the `fetch` inside `loadRaw`; `loadNotationFont` is at `:65`. The only voice file that calls it is `voice/DescribeVoice.svelte:21`, `:48` (MEASURED).
- "For `denied` ... the existing no-microphone path (`calib.readiness.noMic`)": that is the readiness screen's. On the capture screen the path is SOURCED, `capture-ritual.svelte.ts:102`, `MIC_PERMISSION_DENIED: 'pacifier.error.micPermission'`. Name both.
- "Shown only when the browser would ask ... a throw": `query` usually rejects its promise and does not throw. Say "a throw or a rejection", and test both.

**N7. The strings' housekeeping.** SOURCED, `i18n-index.test.ts:10-12`: the index fails when "a line's count differs from the prefix's count" or the stated total differs, so a new `calib.` key means two numbers change in the head of `i18n.ts`. SOURCED, `voice/chart/ratified-strings.test.ts:86-93`: the DRAFT block is where lane 106 pinned strings with a ruled English and a draft French; pin `calib.mic.before` there in the block that holds `calib.` rows (`:206-215`). The comment form the brief gives matches the tree (SOURCED, `i18n.ts:1375`: "French: the desk's DRAFT, NOT RULED.").

**N8. Same `<p>` as the ratified intro.** The ratified string is untouched, but the paragraph the singer reads grows by two sentences because of a line ceiling. JUDGEMENT: acceptable; the pictures in Done-when 6 are where Dann sees it. Say in the brief that the two are separated by a space and that the line is its own element, so it can be styled or moved after his look.

## The no-network test on today's tree

MEASURED, one grep over every `.ts` and `.svelte` file under `apps/web/src/lib/voice` and `apps/web/src/lib/components/Drawer`, `*.test.ts` excluded, **comments and strings not stripped**, for `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `RTCPeerConnection`, `FormData`, `serviceWorker`, `importScripts`, `new Worker`, `new Image`, and `import(`: no match. The only near matches were `URL.createObjectURL` and `audioWorklet.addModule` (N5).

So:
- The test as worded passes today. `.svelte.ts` and `.fixture.ts` files are source and are read; the test file itself, wherever it sits, is a `*.test.ts` and is excluded, so its own list does not trip it.
- Comment stripping is not needed, and it is the risky part. INFERENCE: a naive `//` strip cuts a line at the `//` of a URL inside a string, which can hide a call later on the same line; a regular expression for `/* */` across template literals and Svelte markup is easy to get wrong. A test that reads raw text is simpler and stricter: a later comment that names `fetch(` fails, and its writer rewords it. Recommend raw text.
- The plant in Done-when 3 is right and should stay.

The Float32Array pin: true today, and too weak (B2).

## `navigator.permissions.query({ name: 'microphone' })`

All RECALLED; none checked in this session, and the brief should carry them as NOT ESTABLISHED until step 0 or Dann's walk.

- **Chromium.** Supported; answers `granted`, `prompt`, or `denied`; the status object fires `change`. A grant made with Chrome's "Allow this time" reads `granted` while it lasts and returns to `prompt` afterwards, so that singer is asked on every sitting and the line is right to return. The query knows nothing of the operating system's own microphone dialogue.
- **WebKit, Safari 16 and later.** The Permissions API exists and I believe it accepts `microphone`. Safari does not keep a grant across page loads unless the singer sets the site to Allow, so `prompt` is the usual answer, and whether Safari asks again inside one page load after the tracks stop is NOT ESTABLISHED. Every iPhone browser is WebKit; whether the API is present in Chrome on iOS is NOT ESTABLISHED. Playwright's WebKit on Linux is not Safari and I do not know that it can open a fake microphone.
- **Firefox.** Older versions reject `{ name: 'microphone' }` with a TypeError; recent ones accept it. The brief's `unknown` covers the rejection, given N6's wording.

The brief's handling (show for `prompt` and `unknown`, hide for `granted`, nothing new for `denied`) is sound for all three once B3 is taken.

## Copy

**English, DESK DEFAULT: "When you press Start, your browser asks to use your microphone. The sound stays on this device."** Canadian spelling, no em dash, and no first person; the browser is the subject, so it is agentless. Positive: it says what happens. "On this device" matches the tree (SOURCED, `i18n.ts:1454`, "Your profile is saved on this device."). Two truth conditions: the first sentence is true on the capture screen only after B1, and "Start" is the button's name only sometimes (N3). The second sentence holds on B2's evidence.

**French, DRAFT: « Lorsque vous appuyez sur Commencer, votre navigateur vous demande l’accès à votre microphone. Le son reste sur cet appareil. »**
- Grammar: sound. « demander l’accès à » is correct; the present tense matches the ratified neighbour (SOURCED, `i18n.ts:1318`, « Puis il vous demande trois secondes de friture vocale »), which was my A1 note.
- Consistency: « Commencer » is the label of both buttons (`:1319`, `:2647`). « microphone » in full matches `calib.readiness.noMic` (`:1332`, « accéder à votre microphone »); the tree also has « micro » once (`:1323`), so the full word is the safer choice. « sur cet appareil » matches `:1454` and `:1221`.
- Typography: the apostrophe in « l’accès » is typographic, as the tree has it (written `’` in the neighbouring lines, a literal ’ elsewhere; either is in the tree). A button's name inside a sentence is bare and capitalized in the tree (`:2687`, « Touchez Commencer »), as the draft has it. No colon, so no no-break space is owed.
- For Dann: « appuyez sur » or « touchez » (N4), and the same placeholder question as the English (N3). A closer rendering of "asks to use" is « demande à utiliser votre microphone »; the draft's « l’accès à » is the more idiomatic. JUDGEMENT: keep the draft.

## What I could not establish

- What the two things Dann saw on 2026-11-19 were, on which machine and browser. The code predicts one request per visit.
- What headless Chromium does with `getUserMedia` at `prompt` (reject or wait), and what `permissions.query` answers after the fake UI accepts.
- Any WebKit or Firefox behaviour; all of it is recalled.
- Whether a fake device runs in the cloud sandbox. Expected, not run.
- Whether `ArrayBuffer`, `Blob`, or `MediaStream` appear in the four pinned files (B2); I grepped the two typed-array names only.
- The layout cost of the line on a phone; nothing was rendered.
- The imports from outside the two folders that can reach the network, beyond `loadNotationFont`. `components/Drawer` imports from `$lib/loader`, `$lib/library`, `$lib/omr`, and `$lib/score` (MEASURED by grep of import lines); I did not read those modules. The brief already gives this to the lane.
