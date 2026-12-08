# Brief: the browser's microphone prompt is announced before it appears (r2, 2026-12-08)

Written by the desk (Opus 5.5). r2 applies Fable's review of r1 (`docs/sessions/review-fable-brief-microphone-step_r1_2026-12-08.md`, SEND WITH AMENDMENTS: four blocking, six non-blocking, all taken). Supersedes r1. Line numbers are at `Shane` `73a637dc`; find each site by its text if it has moved.

For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## Why

On his walk of 2026-11-18/19, Dann, 00:07, transcribed as written (`docs/memory/OPEN.md`, "THE WALK OF 2026-11-18/19", desk defaults): *"two Chrome bits of chrome pooped up (mic permissions) that were annoying to encounter mid-process... they look official and would sppookj me if I were new to this"*. The desk defaulted: **the microphone permission gets a deliberate step before the first take.** The browser's prompt cannot be removed; when it appears, and what the singer has been told before it, is Ilya's.

Split from A1 (`docs/sessions/brief-code-a1-walk-defaults-and-text-batch_r2_2026-12-07.md`, "Out of this lane"). Fable's A1 review, B5 and B6, and Fable's review of this brief's r1 are the starting list; read both.

## What the code does today (read at `73a637dc`)

- `voice/engine/live.ts` is the one owner of `getUserMedia` (`acquire`, `:358-399`), and reuses a live stream while the visit holds it (`:364-375`). `openVisit()` "is idempotent and acquires nothing" (`engine/session.ts:100-102`).
- The visit (`voice/visit.ts`) holds the microphone while the screen wants it and the page is visible (`:7-9`), and closes on `pagehide` and when the page goes hidden.
- **First journey:** Welcome, then the readiness screen's `before` state, with nothing listening until Start (`CalibrationWizard.svelte:815-818`, `calib.readiness.intro`, ratified 2026-11-16). Start runs the room check, which acquires the microphone at once. **The prompt follows the Start tap.**
- **Returning singer:** lands on the capture screen (`seam.ts`, `landingFor`). The first take's Start (`VowelCapture.svelte:249-250`) calls `visit.resume()` and `ritual.begin(v)`; `session.start` runs only at the count-in's `fry` step (`capture-ritual.svelte.ts:243`, `:258`), after `BREATHE_MS` 2000, `SING_MS` 4000, and `SHAPE_MS` 2000 (`count-in.ts:13-17`). **The prompt appears about eight seconds after the tap, inside the take.** That is the "mid-process" Dann met.
- The capture button reads "Start [i]" or "Re‑take [i]" (`i18n.ts:2647-2648`); the screen's ratified hint says "Tap Start" / « Touchez Commencer » (`:2687`).
- `CalibrationWizard.svelte` is at its ratchet ceiling, 1,123 (`scripts/ratchets.json:14`). `VowelCapture.svelte` is not ratcheted.

## The work

0. **Measure what can be measured, and report before building.** Playwright cannot see the browser's prompt. Wrap `navigator.mediaDevices.getUserMedia` in an init script that logs each call with a timestamp and the last tap before it, and run two passes in Chromium: (a) permission left at `prompt`, recording the tap and the delay before the first call, on a first journey and a returning one; (b) permission granted with a fake device, counting calls per visit on both journeys. Code predicts one call per visit on a first journey (INFERENCE); if there is more than one, name the cause with file and line. What the real prompts look like, and how many, is Dann's to see on his device; the report says so. **Step 0 may change step 1:** if it shows something the steps below do not cover, stop and report.
1. **The returning singer's first take asks for the microphone at the tap.** When the permission is not `granted`, the first Start of a visit acquires the microphone at the tap, inside the gesture, and the count-in begins only once the stream is open. Add one method to `CaptureSession` (for example `prime()`), implemented in `live.ts` through `acquire`, and in the stub as an immediate success; the ritual calls it before the count-in when the permission is not `granted`. A refusal ends the take as the existing denied path does (`pacifier.error.micPermission`). A `granted` singer's take is unchanged in timing. This supersedes r1's "leave the take ritual alone" for this one call.
2. **Say it on the screen before that tap.** One new key, `calib.mic.before`:
   - EN, DESK DEFAULT: "When you tap Start, your browser asks to use your microphone. The sound stays on this device."
   - FR, DRAFT, NOT RULED: « Lorsque vous touchez Commencer, votre navigateur vous demande l’accès à votre microphone. Le son reste sur cet appareil. »
   "Tap" and « touchez » follow the ratified hint (`i18n.ts:2687`). "Start" names the button whether it reads "Start" or "Start [i]"; if Dann wants the vowel named, that is his. The French ships with `French: the desk's DRAFT, NOT RULED.`
   - **First journey:** on the readiness `before` state, after `calib.readiness.intro`.
   - **Returning singer:** on the capture screen, beside the take button, while this visit has made no microphone request.
   - **A small component owns it**, `voice/MicBefore.svelte`, so the wizard gains one import and one tag. `CalibrationWizard.svelte` stays at or under 1,123: if it would grow, move code out to a module. Never raise the ceiling.
3. **When the line shows.** A module, `voice/mic-permission.ts`, answers `pending`, `granted`, `prompt`, `denied`, or `unknown`:
   - `pending` until `navigator.permissions.query({ name: 'microphone' })` resolves, and on the server. **The line shows for nothing while `pending`**, so a granted singer never sees it flash and a server render carries none.
   - `unknown` when the API is missing or throws. The line shows for `prompt` and `unknown`, never for `granted` or `denied`. For `denied`, nothing new: the existing paths stand (`calib.readiness.noMic` on the readiness screen, `pacifier.error.micPermission` on the capture screen).
   - **Re-read** each time either screen is shown and when the page becomes visible; subscribe to the status's `change` event where the browser offers it.
   - **"This visit has made no microphone request"** becomes an observable fact: the session records the first `getUserMedia` call of a visit, the fry included, and clears it when the visit closes. The line hides once it is set.
   - **The stub:** by default the module reads `captureStubOn()` and answers `granted`, so the eight Playwright files on `?capture=stub` need no edit. Confirm they pass unchanged.
4. **Prove "the sound stays on this device".**
   - A test reads every non-test source file under `apps/web/src/lib/voice` and `apps/web/src/lib/components/Drawer` (`.ts` and `.svelte`, `*.test.ts` excluded, raw text, no comment stripping: it passes today without it) and expects no `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `RTCPeerConnection`, or `FormData`. Do not ban `postMessage`: `live.ts:159` uses it for the audio worklet.
   - A test pins `live.ts`'s import list, so a network-capable import into the one file that holds audio fails a test.
   - The stronger pin: `engine/session.ts`, `engine/types.ts`, `takes.ts`, and `seam.ts` name neither `Float32Array` nor `Float64Array`, so the session hands out numbers, never audio. The take leaves `live.ts` as `Float64Array` (`live.ts:555-556`, `:714`; `analyze.ts:196`; `capture-file.ts:147`); the lane confirms which files hold samples and names them in the report.
   - The report names every import from outside those folders that a voice file uses and that can reach the network (for example `loadNotationFont`, `score/notation-fonts.ts:56`, which fetches a font), and why each carries no audio. A capture file the singer downloads by choice is the singer's own.

## Leave alone

`calib.readiness.intro` and every ratified readiness and capture string; the visit's rule; the count-in's timings for a granted singer; the summary's re-take.

## Done when

1. Step 0's report, before the first code commit.
2. Unit tests pin `mic-permission.ts` for each state, the throw, the missing API, the server, and the stub; the line hidden while `pending`, shown for `prompt` and `unknown`, hidden for `granted` and `denied`, and hidden once the visit has made a request, on both screens.
3. A test that the first Start of a visit at `prompt` calls the new session method before the count-in, and that a `granted` take's timing is unchanged.
4. The tests of step 4 pass, and a plant (a temporary `fetch(` in a voice file) makes the first fail; the plant is removed.
5. All Playwright files that use `?capture=stub` pass unchanged.
6. The i18n index counts updated (the new `calib.` key moves two counts in `i18n-index.test.ts`); gates 3, 4, and 5 and the ratchets pass; report the counts. `CalibrationWizard.svelte` at or under 1,123.
7. Pictures, phone and desktop, English and French: the readiness `before` state with the line; the capture screen with the line before a first take.
8. A report, `docs/sessions/report-cloud-lane-N-microphone-step_r1_2026-12-08.md`, quoting code with file and line, with the strings table (DRAFT marked), and what was not measured.
