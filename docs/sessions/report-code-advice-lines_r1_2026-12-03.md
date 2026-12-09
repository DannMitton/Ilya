# Report: the advice lines name their section

Cloud lane 119, 2026-12-08. Brief: `brief-code-advice-lines-name-their-section_r3_2026-12-03.md`. Base: `Shane` at `1c30eaab`
(N.282). Branch: `cloud-lane-119`. The report keeps the file name the brief set.

## Result

All six keys now end with the section's name, `in VOICE` and « dans VOIX », on MELODY and on INSIGHTS, on desktop and
on phone. The builders lost their defaults, the eight assertions moved, one new test pins the MELODY and INSIGHTS
twins, and `OWED_TO_ADVICE_LANE` is deleted with its tests. Wording built: option 1 of the brief's section 7, `in`
across all eight strings. The `from` alternative stays Dann's to choose.

## Drift against `1c30eaab`, checked before building

All drift was mechanical; nothing changed meaning.

1. **The six keys moved**, from `i18n.ts:2069` to `:2080` to `:2102`, `:2103`, and `:2110` to `:2113`. Each was found by
   its key, and each held the brief's clause exactly once in each language.
2. **`lane68-strings.test.ts`** matched the brief: builders at `:10` and `:11`, call sites at `:16` to `:19`.
3. **`placeholder-line.test.ts`** matched: the eight assertions at `:34` to `:69`.
4. **Step 6 met case one, the list is there, in a larger shape than the brief foresaw.** Lane 112 shipped
   `OWED_TO_ADVICE_LANE` in `retired-names.test.ts` with a companion constant, `OWED_PATTERNS`, and THREE tests, not
   one: the length pin, and an `it.each` over `en` and `fr` asserting each owed key still trips a drawer pattern. That
   second test turns red the moment the strings change, so all three had to go. The i18n scan now reads every pattern
   on every key, these six included.
5. **The gate 4 arithmetic is therefore net minus two, not net zero**: plus one (step 5), minus three (step 6).
6. **Done-when 1 is met for every string a singer reads, but not literally.** A grep of `apps/web/src` still returns
   `names.test.ts:56` and `:58`, which use "through the DRAWER on the left" and « depuis le TIROIR de gauche » as fixture
   text to prove the retired-name patterns fire. They are not copy and the brief does not scope them, so the lane left
   them. **For the desk:** keep them as fixtures, or swap in any other sentence that carries the word.
7. No new keys, so the `i18n.ts` key-count header does not move.

## The final clause of each key, copied out of the file

Copied from the source bytes, escapes as written. The sentences around them are unchanged.

- `placeholder.line.many`
  - en: `Your {vowels} use placeholder values until you sample them in vocal fry, which you can do anytime in VOICE.`
  - fr: `Vos voyelles {vowels} reposent sur des valeurs par défaut jusqu\u2019à ce que vous les échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX.`
- `placeholder.line.one`
  - en: `Your {vowels} uses a placeholder value until you sample it in vocal fry, which you can do anytime in VOICE.`
  - fr: `Votre voyelle {vowels} repose sur une valeur par défaut jusqu\u2019à ce que vous l\u2019échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX.`
- `placeholder.line.markup.many`
  - en: `Your {vowels} use placeholder values until you sample them in vocal fry, which you can do anytime in VOICE.`
  - fr: `Vos voyelles {vowels} reposent sur des valeurs par défaut jusqu\u2019à ce que vous les échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX.`
- `placeholder.line.markup.one`
  - en: `Your {vowels} uses a placeholder value until you sample it in vocal fry, which you can do anytime in VOICE.`
  - fr: `Votre voyelle {vowels} repose sur une valeur par défaut jusqu\u2019à ce que vous l\u2019échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX.`
- `placeholder.line.markup.belowCore`
  - en: `You can add new fry samples anytime in VOICE.`
  - fr: `Vous pouvez ajouter de nouveaux \u00e9chantillons en friture vocale \u00e0 tout moment dans VOIX.`
- `placeholder.line.markup.belowCoreOne`
  - en: `You can add new fry samples anytime in VOICE.`
  - fr: `Vous pouvez ajouter de nouveaux \u00e9chantillons en friture vocale \u00e0 tout moment dans VOIX.`

A raw-byte check confirmed each MELODY `belowCore` value equals its INSIGHTS twin once `hollow or ` and
`évidés ou ` are removed, so step 1's bytes match the ratified INSIGHTS strings. French stays draft for Dann: the
pointer « dans VOIX » is the one he ratified on 2026-11-20 for the INSIGHTS pair, now carried to the MELODY keys.

## What the brief left NOT ESTABLISHED

- **Fry sampling sits under VOICE: ESTABLISHED.** With a one-vowel profile, the VOICE band opens to "You have sampled 1
  of the 6 core vowels so far" and the **Carry on recording** button, in both languages and on both devices
  (`voice-section-open-with-profile-*.png`). On the phone, VOICE is the fifth band under CONTROLS.
- **VOICE inside these six sentences is plain text, not a link: ESTABLISHED.** On all 16 page shots, the sentence's
  element holds zero `a` or `button` elements.
- **The key list's shape:** case one, see drift item 4.

## Gates

Base measured in a separate worktree at `1c30eaab`; lane measured on the edited tree. One suite at a time.

| gate | base `1c30eaab` | lane 119 |
|---|---|---|
| 3 `pnpm --filter @ilya/web check` | found 0 errors and 12 warnings in 5 files | found 0 errors and 12 warnings in 5 files |
| 4 `pnpm --filter @ilya/web test` | 7358 passed, 5 skipped (7363) | **7356 passed, 5 skipped (7361)** |
| 5 `pnpm --filter @ilya/score-parser test` | 973 passed, 5 skipped (978) | 973 passed, 5 skipped (978) |
| `node scripts/ratchets.mjs` | exit 0 | exit 0 |

Expectation stated before the run: gate 4 at base minus two. Result: minus two. Gate 5 unchanged.

## Playwright

No spec asserts these sentences (the brief's census holds). The lane ran the specs that render the two pages and VOICE.

- **Desktop** (`--project=chromium`): `insights-page`, `insights-links`, `voice-links`, `voice-pane`, `core-loop`,
  `melody-no-score-count`, `borrowing-with-score`, `insights-no-score`. **81 passed, 1 failed**: `insights-page.test.ts:224`,
  recorded as failing on base since `68900f8e`.
- **Phone** (`--project=phone`, the whole project): **76 passed, 4 failed, 1 skipped.** The four are `input-views:134`,
  `phrase-ends:26`, `relining:70`, and `relining:95`, the four recorded as failing on base at `2c1fd864`.

## Pictures

In `/mnt/project-files/lane-119/`, each in `en` and `fr`, `desktop` (1440 wide) and `phone` (390 wide), at 2x, the
engraved Sunless fixture loaded:

- `below-five-melody-*`, `below-five-insights-*`: one core vowel sampled, the `belowCore` sentence.
- `personal-melody-*`, `personal-insights-*`: five core vowels sampled, the song resting on [u] and [ɨ], the `many`
  sentence.
- `voice-section-open-with-profile-*`: VOICE open, showing where fry sampling continues.
- `voice-section-open-*`: VOICE open with no profile yet.

## Overlap

Lane 116 may also touch the GUIDE and `i18n.ts`. This lane changed six values in place and added no key, so the key-count
header is untouched. Whichever lane merges second merges `origin/Shane` first.
