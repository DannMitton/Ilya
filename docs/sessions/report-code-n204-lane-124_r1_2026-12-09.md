# Report: N.204 lane 124, three ruled copy fixes and the Node 24 pin, r1

Cloud lane 124, 2026-12-10 (UTC). Brief: `brief-n204-lane-124-copy-and-node-pin_r2_2026-12-09.md` (project files, `audit/briefs/`). Branch `cloud-lane-124`, head `e51f8413`.

## The base

- Cut from lane 123's head, `86eaf87d` (`cloud-lane-123`), with `git checkout -B cloud-lane-124 86eaf87d`, as the brief's stacking note says.
- **`Shane` has moved past `cfec1edb`.** Its tip at lane start was `f1d6b3ac` (N.296, lane 127, three commits: the VOICE recolour). I changed nothing about the base. Lane 127 touches 11 files, none of which this lane touches, so a later rebase onto `Shane` should not conflict.

## The commits

| Commit | Part |
|---|---|
| `e2af5167` | B1, the page title and the installed app's name |
| `2e79f94c` | B2, `app.subtitle` marked unused |
| `394a188b` | B3, the Italian passaggio terms |
| `b3a534b5` | B4, the install banner |
| `e51f8413` | C, the Node 24 pin |

## Each string, before and after

**B1** (ratified 2026-12-09 18:23 to 18:24 and 18:50 UTC)

- `apps/web/src/app.html:45`, the static tab title: "Ilya — Russian Lyric Diction" becomes "Ilya: sung Russian made easier".
- `app.title` EN: "Ilya — Russian Lyric Diction" becomes "Ilya: sung Russian made easier".
- `app.title` FR: « Ilya — Diction lyrique russe » becomes « Ilya : le russe chanté, simplifié », written with the ` ` escape.
- `apps/web/static/manifest.webmanifest`, `"name"`: "Ilya — Russian Lyric Diction" becomes "Ilya: sung Russian made easier". `short_name` and `description` unchanged. The file still parses as JSON, and `colour-story.test.ts` passes.

**B2.** `app.subtitle` (EN "Russian Lyric Diction", FR « Diction lyrique russe ») has no reader: a search for `app.subtitle` and for built keys on the prefix `app.` finds only `i18n.ts` itself. Marked in place: "UNUSED SINCE lane 124 (no reader). Kept and marked in place, with its ratified French." No key deleted.

**B3** (ratified 2026-12-09 18:26 UTC)

- `calib.characteristics.passaggioPrimaryLabel`: EN "Primary passaggio" becomes "Primo passaggio"; FR « *Passaggio* primaire » becomes « *Primo passaggio* ».
- `calib.characteristics.passaggioSecondaryLabel`: EN "Secondary passaggio" becomes "Secondo passaggio"; FR « *Passaggio* secondaire » becomes « *Secondo passaggio* ».
- `voiceIntake.top.stem`: EN "...around and above your secondary passaggio?" becomes "...around and above your secondo passaggio?"; FR « ...autour et au-dessus de votre <em>passaggio</em> secondaire? » becomes « ...autour et au-dessus de votre <em>secondo passaggio</em>? ». The `<em>` markup is kept.
- `packages/score-parser/src/analysis-types.ts:116`, the comment: "secondary passaggio" becomes "secondo passaggio".

**B4** (ratified 2026-12-09 18:47 UTC), `InstallPrompt.svelte`, `body`:

- EN: "Install <em>Ilya</em> on this device for your own persistent workspace — it works offline too." becomes "Install <em>Ilya</em> on this device for your own persistent workspace. It works offline too."
- FR: « Installez <em>Ilya</em> sur cet appareil pour disposer de votre propre espace de travail persistant — fonctionne aussi hors ligne. » becomes « Installez <em>Ilya</em> sur cet appareil pour disposer de votre propre espace de travail persistant. <em>Ilya</em> fonctionne aussi hors ligne. »
- Nothing else in the component changed.

**For the audit lead, reported and not changed (B3):**

- `insights.key.why.sustained`: EN "a long note in the upper passaggio"; FR « une note longue dans le *passaggio* supérieur ».
- `insights.key.noun.primo.plain`: EN "your first passaggio"; FR « votre premier *passaggio* ».
- `insights.key.noun.secondo.plain`: EN "your second passaggio"; FR « votre second *passaggio* ».

## The test literals changed

- `apps/web/e2e/page-name.test.ts:12`, `STATIC`: the new English title.
- `apps/web/src/lib/page-name.test.ts:176`, `STATIC`: the new English title. This is the unit test that the brief's grep finds.
- `apps/web/src/lib/french-italics.test.ts:66`: `'*Passaggio* primaire'` becomes `'*Primo passaggio*'`.
- B4: no test pins the banner's text (searched `src`, `e2e`, and `e2e-phone`).

## The proof

Lane 122's harness at `b3a534b5`, built in a fresh clone with `VERCEL_GIT_COMMIT_SHA=cfec1edb…` (lane 123's stamp), `TZ=UTC`, node v22.23.5, compared with `docs/sessions/n204-baseline_lane123/`. Every differing file, and its cause:

- Families 1, 2, and 3: none.
- Family 4: the six PDFs, in their dates only. The `*.sheets.html` files are identical, and the page counts are equal.
- Family 5: the two binders and their `members.txt`, by the random song id only. Member names and sizes are equal, and `saved-voice.{en,fr}.json` is identical.
- Family 6 (`i18n-table.jsonl` and its `.sha256`): four keys, `app.title` (B1), `calib.characteristics.passaggioPrimaryLabel`, `calib.characteristics.passaggioSecondaryLabel`, and `voiceIntake.top.stem` (B3). Key count 1,448 in both.
- Family 7 and 9: `index.html` and `notation-font-lab.html` (B1, the static title), `manifest.webmanifest` (B1), the one content chunk `Bw-B8B3i.js`, which holds every changed string (B1, B3, B4), and seven chunks renamed at the same size because they import it. `buildDirBytes` is 1 byte smaller.
- `environment.txt` and `live-capture.log`: timestamps.
- Family 10: a targeted chromium run of `page-name`, `voice-stations`, `voice-links`, `voice-pane`, and `welcome-sheet`: 68 passed, 0 failed. The full two-project run (about 1.4 h) was not run.
- Unit tests touched by the strings (`page-name`, `i18n`, `i18n-index`, `colour-story`, `french-italics`): all pass.

B2 changes a comment only and moves no captured file.

## Part C under Node 24

`pnpm test` at `b3a534b5` under Node v24.22.1 (first on `PATH`), exit 0:

| Suite | Passed | Failed | Skipped |
|---|---:|---:|---:|
| `apps/web` (395 files) | 7,439 | 0 | 5 |
| `packages/score-parser` (51 files) | 983 | 0 | 5 |
| `packages/phonology` | 462 | 0 | 0 |
| `packages/dictionary` | 248 | 0 | 0 |
| `packages/blurb` | 178 | 0 | 0 |
| root integration (7 files) | 159 | 0 | 0 |

Nothing failed, so part C went ahead: `.nvmrc` holds `24`, `engines.node` is `"24.x"`, and `ci.yml` lines 31 and 131 read `node-version: 24`.

`pnpm install --frozen-lockfile` under Node 22.23.5 after the change exits 0, in the lane tree and in a fresh clone, with `WARN Unsupported engine: wanted: {"node":"24.x"}`. Cloud lanes keep working on Node 22, with that warning.

`docs/memory/ENVIRONMENT.md:6125` is now stale: it says `ci.yml` pins Node 22. Not edited, as the brief says.

The CI run after the push is the desk's to read.

## The next rolling reference

`docs/sessions/n204-baseline_lane124/` with `REFERENCE.md`, taken at `b3a534b5`. Part C changes no file that any family captures.

## What was left untouched, and why

- **The tab title does not follow the language.** `page-name.ts` captures and restores the served title, so the French title is heard by a screen reader (the hidden `<h1>` at `HeaderBar.svelte:50`) and seen in no tab. A French singer on LEARN or GUIDE, or printing the vowel sheet, gets the English title.
- `page-name.ts:5`: a comment that quotes the old title as history ("all proposed `Ilya — Russian Lyric Diction`"). It describes the past, so I left it.
- `note-picker.test.ts:37`: a comment that says "a bass's secondary passaggio". Outside the brief's list.
- The manifest's `short_name` and `description`, by the brief.
- The three INSIGHTS keys above, by the brief.
- `docs/memory/`, by the brief.

## For the desk before Dann's ship

The served title is the proposed file name when the vowel sheet prints (`print-sheet.ts:32`), and it now holds a colon. Print once in Chrome and once in Safari, and look at the proposed file name.

## Token spend

About 90,000 tokens, estimated from the session; not measured.

## What I could not establish

- The full Playwright run (family 10, both projects) at the lane head. Only the five targeted chromium specs ran.
- How the phone project's specs fare with the new strings. None of them names these strings in a search, but none ran.
- How Chrome and Safari turn the colon into a file name on print.
- The CI run under Node 24 on GitHub's runners.
