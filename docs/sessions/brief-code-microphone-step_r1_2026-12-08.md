# Brief: the browser's microphone prompt is announced before it appears (r1, 2026-12-08)

Written by the desk (Opus 5.5). For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4).

## Why

On his walk of 2026-11-18/19, Dann, 00:07, transcribed as written (`docs/memory/OPEN.md`, "THE WALK OF 2026-11-18/19", desk defaults): *"two Chrome bits of chrome pooped up (mic permissions) that were annoying to encounter mid-process... they look official and would sppookj me if I were new to this"*. The desk defaulted: **the microphone permission gets a deliberate step before the first take.** The browser's prompt cannot be removed; when it appears, and what the singer has been told before it, is Ilya's.

This was item 7 of the A1 brief r1 and was split out (`docs/sessions/brief-code-a1-walk-defaults-and-text-batch_r2_2026-12-07.md`, "Out of this lane"). Fable's review of A1 r1, B5 and B6 (`docs/sessions/review-fable-brief-a1-walk-defaults_r1_2026-12-07.md`), is this lane's starting list; read it first.

## What the code does today (read by the desk at `73a637dc`)

- `voice/engine/live.ts` is the one owner of `getUserMedia` (`acquire`, `:358-399`). It reuses a live stream while the visit holds it (`:364-375`).
- The visit (`voice/visit.ts`) holds the microphone open while the screen wants it and the page is visible; it closes on `pagehide` and when the page goes hidden. Lane 60 widened it so one visit spans the test fry and the first vowel, "so the microphone is then announced once on a first journey" (`visit.ts:6-8`).
- **A first journey:** Welcome, then the readiness screen, whose `before` state says what is coming, with nothing listening until Start (`CalibrationWizard.svelte:814-817`, `calib.readiness.intro`, ratified 2026-11-16). Start runs the room check and the fry, which acquire the microphone.
- **A returning singer** lands straight on the capture screen (`seam.ts`, `landingFor`), and the first take's Start (`VowelCapture.svelte:242-251`, `startTake`, `visit.resume()`) leads to the prompt.
- `CalibrationWizard.svelte` is at its ratchet ceiling, 1,123 (`scripts/ratchets.json:14`). `VowelCapture.svelte` is not ratcheted.

## The work

0. **First, establish what the singer meets, and report it before building.** With Playwright's microphone permission left at `prompt` (and a fake device), walk a first journey and a returning one in Chromium, English. For each, count the permission prompts and say at which tap each appears. If more than one prompt can appear in one visit, name the cause with file and line. If a second prompt is caused by Ilya releasing and re-acquiring the stream inside one visit, fix that in `live.ts` or `visit.ts` within this lane, and say how; if it is the browser's own (for example, the in-use indicator Chrome draws after a grant, which is not a prompt), say so and change nothing there. WebKit's behaviour is NOT ESTABLISHED; say what the lane could and could not run.
1. **Say it on the screen before the tap that triggers the prompt.** One new key, `calib.mic.before`:
   - EN, DESK DEFAULT: "When you press Start, your browser asks to use your microphone. The sound stays on this device."
   - FR, DRAFT, NOT RULED: « Lorsque vous appuyez sur Commencer, votre navigateur vous demande l’accès à votre microphone. Le son reste sur cet appareil. »
   The French ships with the comment `French: the desk's DRAFT, NOT RULED.` Dann rules it from the report.
   - **First journey:** on the readiness `before` state, after `calib.readiness.intro`, in the same `<p>` and on the same source line, so `CalibrationWizard.svelte` does not grow. If the line cannot be kept, move code out to a module; never raise the ceiling.
   - **Returning singer:** on the capture screen, beside the Start of the first take of a visit, and only while no take has started this visit.
   - **Shown only when the browser would ask.** A small module, `voice/mic-permission.ts`, answers `granted`, `prompt`, `denied`, or `unknown`, from `navigator.permissions.query({ name: 'microphone' })`, treating a throw or a missing API as `unknown`. Show the line for `prompt` and `unknown`; hide it for `granted`. For `denied`, show nothing new: the existing no-microphone path (`calib.readiness.noMic`) stands. The module is injectable, and the stub microphone (`?capture=stub`) answers `granted`, so the eight Playwright files that use the stub see no change.
2. **Prove "the sound stays on this device".** Add a test that reads every non-test source file under `apps/web/src/lib/voice` and `apps/web/src/lib/components/Drawer` (`.ts` and `.svelte`, with `//`, `/* */`, and `<!-- -->` comments stripped, and `*.test.ts` excluded), and expects no `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `RTCPeerConnection`, or `FormData`. Do not ban `postMessage`: `live.ts:159` uses it for the audio worklet. Add the stronger pin Fable named: `engine/session.ts`, `engine/types.ts`, and `seam.ts` name no `Float32Array`, so the session hands out numbers, never audio. Name in the report every import from outside those folders that a voice file uses and that can reach the network (for example `loadNotationFont`, `score/notation-fonts.ts:56`, which fetches a font, not audio), and say why each carries no audio. A capture file the singer downloads by choice is the singer's own and does not contradict the claim.

## Leave alone

`calib.readiness.intro` and every ratified readiness string; the take ritual; the visit's rule; the summary's re-take.

## Done when

1. Step 0's report, before the first code commit, with the prompt counts and taps for both journeys.
2. Unit tests pin `mic-permission.ts` for each state, the throw, and the missing API; and the line shown for `prompt` and `unknown`, hidden for `granted` and `denied`, on both screens.
3. The test of step 2 passes, and a plant (a temporary `fetch(` in a voice file) makes it fail; the plant is removed.
4. All Playwright files that use `?capture=stub` pass unchanged.
5. Gates 3, 4, and 5 and the ratchets pass; report the counts. `CalibrationWizard.svelte` stays at or under 1,123.
6. Pictures, phone and desktop, English and French: the readiness `before` state with the line; the capture screen with the line before a first take.
7. A report, `docs/sessions/report-cloud-lane-N-microphone-step_r1_2026-12-08.md`, quoting code with file and line, with the strings table (DRAFT marked), and what was not measured.
