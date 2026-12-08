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
