# Lane 148: phone fixes for 2027a, report r1

Cloud lane, Opus 5.5, 2026-12-14. Branch `cloud-lane-148`, cut from `Shane` `b09b9477` (N.307), with `Shane` `430ac8fa` (N.308, lane 142) merged in. Brief: `/mnt/project-files/mobile-critique/brief-code-phone-fixes-2027a_r2_2026-12-14.md` (Fable-reviewed r2). Dann ruled every item; the GUIDE PDF line was ruled yes as drafted at 06:10 UTC. Every string below is used character for character. Node 24.22.1, pnpm 10.28.0.

Screenshots: `/mnt/project-files/mobile-critique/lane-148/`.

## Merge order

Lane 147 (the progress pill) merges first. This lane does not touch its files (`ScoreUploader.svelte`, `ReadingWait.svelte`, `omr/wait.ts`, `reading-wait.svelte.ts`, `AnalysisStation.svelte`). Both lanes change the `i18n.ts` header totals: after this lane the total is **1,460** and the `aid.` count is **3**. Recount on the conflict; `i18n-index.test.ts` checks it.

## What changed, fix by fix

1. **CONTROLS steps aside after an arrival.** A real paste (`insertFromPaste` that changes the text) or a score read that succeeds lowers the drawer wherever the pull exists (under 1400 wide), and focus moves to the open tab. Typing does not. `lib/arrival-close.svelte.ts`, `IntakeViews.svelte`, `+page.svelte`.
2. **TEXT opens in the reading view on a phone held upright**, once there is text. The singer's choice holds until they leave TEXT; the stage not shown is `inert`. The label reads READING VIEW / VUE DE LECTURE, with the ruled phone notice under it. The raised drawer's pull names the open tab (`tab.text`, `tab.markedScore`, `tab.insights`, `tab.guide`, `tab.learn`); `drawer.paper` stays as the fallback. `reading-aid.ts` (`readingViewDefault`), `ReadingAid.svelte`, `Drawer.svelte`, `destinations.ts`.
3. **The install banner waits for the first success.** Stored flag `ilya:firstSuccessAt`; a library with songs counts as past it. Its accessible name carries no markup (`plainLabel`), and the phone-only reason line uses the ruled EN and FR. Under 1400 wide the banner sits mid-screen: the top holds the reading view's way back, and the bottom holds the pull and PRINT. Checked with `elementFromPoint` on both. `first-success.ts`, `InstallPrompt.svelte`.
4. **Empty INSIGHTS starts with the voice.** The ruled sentence and the Open VOICE / Ouvrir VOIX button, which calls `links.voice` and is hidden in print. `insights.silence.unmeasured` and `.findings` are replaced by `.begins` and `.openVoice`. The INSIGHTS byte baseline was retaken: exactly the 426 no-voice hashes moved; every other hash held.
5. **Back stays inside *Ilya*.** GUIDE and LEARN push one entry, with the destination and tab in `history.state`; GUIDE to LEARN replaces it, so entries never stack. Raising the drawer adds an entry, and closing consumes it. Tabs stay out of history. This uses SvelteKit's `pushState` and `replaceState` from `$app/navigation`, because a raw `history.pushState` strips SvelteKit's own state. `lib/app-history.ts`, `reading-screens.svelte.ts` (one popstate listener, extending `onReadingPopstate`).
6. **Hit areas of 44 by 44, no visual change.** A transparent `::after` on GUIDE, LEARN, the language pill, and the tabs. Measured before and after (CSS px): Français 70×22 to 70×44; GUIDE and LEARN 38×18 to 44×45; tabs about 25 tall to 44. Pixel diff of the empty state: no change at 1440; at 390 only the footer differs, which is fix 11.
7. **French browsers open in French** on a first visit with no saved language. The choice is not saved. `lib/first-language.ts`.
8. **PRINT keeps its name.** The ruled GUIDE PDF line is added inside the existing print paragraphs, EN and FR. GuideContent stays at 1,639 lines (net zero).
9. **MELODY's clef chooser sits in the page flow** under the tabs, not floating; it no longer recedes on scroll, and it is hidden in print. The clef hit areas are measured again after the chip goes.
10. **VOICE first screen:** Begin sits below the voice-type choice on every device (lane 75's touch-only reordering is gone), and *Ilya* is italicized in the hint, the wizard's lede, and the fry answer. No wording changed.
11. **Footer version label** matches the small caps around it: the figures in all-small-caps, the letter at 0.78 em.

### Also in this lane

- **MELODY focus ring on the first system (desk item).** The ring lost its top edge because the note's hit area rises past the system's and the page's SVG frames. While a note has focus, those frames and the score window let it show (`:focus-within { overflow: visible }`). Making the frames always visible moved one sunless page, so it is scoped to focus.
- **INSIGHTS hidden copies take no Tab stop (from lane 151).** When an observation breaks across two pages, the copy clipped off each page is now `tabindex="-1"` and `aria-hidden`. `insights/part-focus.ts`. Checked in the browser on the sunless fixture: 2 parts, 1 clipped copy marked.

## Ratchets

| File | Lines | Ceiling |
|---|---|---|
| `+page.svelte` | 5,519 | lowered 5,524 to 5,519 |
| `MarkupPane.svelte` | 1,193 | 1,193 |
| `InsightsPane.svelte` | 645 | 650 |
| `GuideContent.svelte` | 1,639 (net zero) | 1,639 |
| `CalibrationWizard.svelte` | 1,116 (unchanged) | |

No ceiling was raised. `pnpm ratchets`: OK.

## Gates

Base measured in a separate worktree at `Shane` `430ac8fa`, same container.

| Gate | Base `430ac8fa` | Lane |
|---|---|---|
| Unit, apps/web | 7,560 passed, 5 skipped | **7,582 passed**, 5 skipped (+22 new) |
| score-parser / phonology / dictionary / blurb / integration | 1,004 + 5 / 471 / 240 / 180 / 159 | unchanged |
| svelte-check | | 0 errors, 3 warnings |
| Ratchets | | OK |
| `pnpm build` | | exit 0, tree clean after |
| Playwright `chromium` (desktop) | | 387 passed, 6 failed, 1 skipped (1.2 h) |
| Playwright `phone` | 5 failures on the patched specs | 16 of 16 new; see below |

**Desktop failures, each rerun:**

- `insights-links:57` and `voice-pane:342` asserted the old heading "Nothing is claimed about your voice", which fix 4 replaced as ruled. Both now assert "INSIGHTS begins with your voice", with a reason comment, and pass.
- `heic-offline:43` fails the same way on base (rebuilt to run it). Known since lane 107.
- `repertoire-recedes:13` fails the same way on base: a strict-mode clash between two INPUT buttons. Not this lane's.
- `loupe-appliance:99` and `welcome-sheet:400` passed on rerun on the lane (unstable, as noted in lanes 136 and 141).

No lane-only failure remains.

**Phone suite:** the five base failures on the patched specs (`grace-corrections:19`, `input-views:134`, `phrase-ends:26`, `relining:70`, `relining:95`) fail the same way on the lane. Every spec this lane patched (gloss-offer, word-tap, text-witness, relining, one-frame, grace:41, wizard-begin) passes. `phone-fixes` 16 of 16 (EN and FR); `phone-fixes-desk` 3 of 3, including a tablet at 820 by 1180.

## For Dann

1. **GUIDE PDF line: the iOS and Android button names are only partly confirmed.** Apple's iPhone guide confirms **Save to Files** from the Share sheet for a Safari PDF (support.apple.com/guide/iphone/ipha9ed5131c). I found no official page that confirms a share button inside Print Options. Google's Chrome help confirms **Save as PDF** only for the computer version (support.google.com/chrome/answer/1069693); I could not reach Android steps from here. Nothing must change on present evidence, but a 30-second check on a real iPhone and Android phone during the C7 walk would settle it.
2. **The GUIDE's "Read the words larger on a phone" entry no longer matches the app** (EN line 1024, FR line 258). It says to choose Read to open "the reading aid". Now the reading view opens by itself on a phone held upright, and its label says Reading view. A draft to rule, EN: "On a phone held upright, TEXT opens in the reading view, so that you can read the words and their IPA at a size that suits a small screen. The reading view shows the same transcription without the page around it. Choose The page to see the page, and Read to return." FR: « Sur un téléphone tenu à la verticale, TEXTE s’ouvre dans la vue de lecture, pour que vous puissiez lire les mots et leur transcription en API à une taille adaptée à un petit écran. La vue de lecture montre la même transcription sans la page autour. Choisissez La page pour voir la page, et Lire pour revenir. » It is not in this lane, because it is new wording.

3. **Seen, not changed:** in the VOICE band, "This browser may delete Ilya’s storage after a period of disuse" does not italicize *Ilya*. It is outside fix 10's first screen. A one-word follow-up if wanted.

## Design choices made in the lane

- The banner sits mid-screen under 1400 wide (reasons in fix 3).
- The clef chip in the flow no longer recedes on scroll: it scrolls away with the page.
- History uses SvelteKit shallow routing (reasons in fix 5).
