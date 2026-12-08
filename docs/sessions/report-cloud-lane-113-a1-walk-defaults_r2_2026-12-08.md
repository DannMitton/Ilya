# Report: cloud lane 113, Dann's French rulings (r2, 2026-12-08)

Follows `report-cloud-lane-113-a1-walk-defaults_r1_2026-12-07.md`. Dann ruled the lane's French on 2026-12-08, 01:43 to 01:49 UTC, relayed by the desk. The lane merged `origin/Shane` at `73a637dc` first (lane 111's ship; no conflict), then applied the rulings. Branch `cloud-lane-113`; nothing pushed to `Shane`.

## What changed

| Key | English | French | Status |
|---|---|---|---|
| `calib.insights.lede` | unchanged: These answers shape what INSIGHTS comments on and how it presents each comment. Change them anytime. | « Ces réponses déterminent ce que les APERÇUS commentent et la façon dont ils présentent chaque commentaire. Modifiez-les à tout moment. » (was « ... et la présentation de chaque commentaire. ... ») | French RULED; English DESK DEFAULT |
| `voiceIntake.notSure` | Not sure. | « Je ne sais pas. » as drafted | French RULED; English DESK DEFAULT |
| `profile.statusSetMeasuredSingular`, `...Plural` | ... recorded. | « captée » / « captées » as drafted | French RULED; English DESK DEFAULT |
| `calib.characteristics.lede` | without "simply" | without « simplement », as drafted | French RULED; English DESK DEFAULT |
| `voiceIntake.appear.count` | Choose how many suggestions each comment shows. | « Choisissez combien de suggestions chaque commentaire affiche. » | English and French RULED (his wording) |
| `voiceIntake.topics.stem` | Choose what you would like INSIGHTS to comment on. (was "What would you like INSIGHTS to comment on?") | « Choisissez ce que vous aimeriez que les APERÇUS commentent. » (was « Qu’aimeriez-vous que les APERÇUS commentent? ») | English and French RULED; reopens his ratification of 2026-09-25 |

Every lane 113 string's comment now says RULED by Dann 2026-12-08 in place of `French: the desk's DRAFT, NOT RULED.`. Marking the English of the last two RULED as well, not DESK DEFAULT, is the lane's reading: the words are Dann's. The two legends in `InsightsShares.svelte` (`:32`, `:44`) now end with a full stop. The acoustics legend between them (`voiceIntake.acoustics.stem`) is still a question; it was not in the ruling, and the station now holds two instructions and one question. Picture `5-insights-shares-*` in `/mnt/project-files/lane-113/r2/`.

The i18n header's total is now 1,378: the merge brought one key from `Shane` while both sides had written 1,377. Lane 112 has not merged yet (`notation.heading` is still in the tree), so whichever merges second still sets the count to the merged figure.

## Files touched in this round

- `apps/web/src/lib/i18n.ts`: the six keys, their comments, and the header total.
- `apps/web/src/lib/voice/walk-defaults-strings.test.ts`: the new wording, and a row for `voiceIntake.topics.stem`.
- `apps/web/src/lib/voice/InsightsShares.svelte`: header comment only.
- `apps/web/src/lib/melody/profile-status.ts`: comment only.

A grep of `apps/`, `packages/`, `docs/house-style/`, and `PRODUCT.md`, in both languages, found no other test, e2e or phone spec, GUIDE, or interface-text passage that quotes the old wording. No Playwright spec finds these legends by their text.

## Gate lines

| Gate | `Shane` `73a637dc` | Lane `cloud-lane-113` |
|---|---|---|
| 3, check | `0 errors and 12 warnings in 5 files` | `0 errors and 12 warnings in 5 files` |
| 4, web | `389 files; 7287 passed \| 5 skipped (7292)` | `390 files; 7310 passed \| 5 skipped (7315)` |
| 5, score-parser | `47 files; 924 passed \| 5 skipped (929)` | `47 files; 924 passed \| 5 skipped (929)` |
| ratchets | `954 source files checked. ratchets: OK.` | `955 source files checked. ratchets: OK.` |

Gate 4 is up 23: the 22 of r1 and the new `voiceIntake.topics.stem` row. Playwright: `voice-stations` and `voice-pane` (chromium) 33 passed; phone `voice-stations` and `insights-links` 11 passed.

## Addendum, 2026-12-08 02:4x UTC: merged `Shane` `36ef037e` (lane 112)

One conflict, the total at `i18n.ts:19` (1,378 here, 1,376 on `Shane`). Set to the merged tree's real count, **1,377**; the `calib.` line (133) merged without conflict. The i18n parity and index tests pass (23 of 23 with the strings test).

| Gate | Lane after the merge |
|---|---|
| 3, check | `svelte-check found 0 errors and 12 warnings in 5 files` |
| 4, web | `Test Files 390 passed (390)`, `Tests 7326 passed \| 5 skipped (7331)` |
| 5, score-parser | `Test Files 47 passed (47)`, `Tests 924 passed \| 5 skipped (929)` |
| ratchets | `955 source files checked.` ... `ratchets: OK.` |

The base `36ef037e` was not measured separately in this round. Playwright: chromium `voice-stations` and `voice-pane` 33 passed; phone `voice-stations` and `insights-links` 11 passed. `e2e-phone/voice-stations.test.ts:62` ("Add your range" lands on the Range pickers, Drawer lowered and raised), `--repeat-each=10`: 20 of 20 passed, no flake seen. That this lane's shorter Describe station (r1, item 2) is why it held is INFERENCE, not measured.
