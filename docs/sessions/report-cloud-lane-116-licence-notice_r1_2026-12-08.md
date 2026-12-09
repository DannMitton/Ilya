# Report: cloud lane 116, the licence notice in the GUIDE (r1, 2026-12-08)

Brief: `docs/sessions/brief-code-licence-notice-in-the-guide_r2_2026-12-08.md`. Review applied: `docs/sessions/review-fable-brief-licence-notice_r1_2026-12-08.md`. Cut from `Shane` `1c30eaab`. Branch `cloud-lane-116`. No pull request. Model: Opus 5.5.

## Result

All six done-when items are met, with one gap: the gnu.org link could not be opened from this container (the proxy refused it). Details under "Not measured".

## What changed (4 files, plus this report and its pictures)

1. `apps/web/src/lib/components/Reading/GuideContent.svelte`: the first two sentences of the first paragraph under `id="guide-licences"` became the ratified notice, French and English. "version 3" and « version 3 » carry a literal U+00A0, written as the character. Exactly two lines changed (`git diff -U0` shows two `-` and two `+` lines).
2. `apps/web/src/lib/i18n.ts`: `welcome.licence` and its comment removed. Key count 1,377 to 1,376 (`:19`). `welcome.` count 7 to 6 (`:92`), and the gloss's clause naming `welcome.licence` dropped.
3. `apps/web/src/lib/welcome-strings.test.ts`: "seven keys" became "six keys"; `welcome.licence` left the key list and joined the "have left" list; the test "`welcome.licence` stays as the full notice" deleted.
4. `apps/web/src/lib/components/Reading/guide-licences.test.ts`: a new `describe`, "GUIDE, Licences: the licence notice", with six tests. It pins each notice whole in rendered text, followed directly by the kept sentence; the full literal with markup exactly once in source at the head of its paragraph; the old clause absent; `version<U+00A0>3 (<a href=` present and no `&nbsp;` or `\u00a0` in either paragraph; both `<a>` tags with exact `href`, `target="_blank"`, and `rel="noopener"` in the rendered body, both languages. This is the one home for the pins (Fable B1). `ratified-lines.test.ts` also reads the GUIDE but was not touched.

**Control:** with the base `GuideContent.svelte` restored and the new tests kept, all six new tests fail (6 failed, 6 passed). With the lane's file, all twelve pass.

## Before and after

French, before:

> <p><em>Ilya</em> est gratuit et à code ouvert, © 2026 Dann Mitton, et publié selon les termes de la licence publique générale GNU Affero, version 3. Le nom <em>Ilya</em> et son icône ne sont pas visés par cette licence. Il repose sur la générosité des contributrices et contributeurs qui font la recherche, créent les polices, entretiennent les données et maintiennent les logiciels libres. Chaque composante distribuée avec <em>Ilya</em> est reconnue ici, en un seul endroit, afin qu’aucune reconnaissance due ne soit enfouie.</p>

French, after:

> <p><em>Ilya</em> est gratuit et à code ouvert, © 2026 Dann Mitton. Vous pouvez le partager et le modifier selon les termes de la licence publique générale GNU Affero, version 3 (<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">texte intégral</a>, <a href="https://github.com/DannMitton/Ilya/tree/Shane" target="_blank" rel="noopener">code source</a>). Il est fourni sans aucune garantie. Le nom <em>Ilya</em> et son icône ne sont pas visés par cette licence. Il repose sur la générosité des contributrices et contributeurs qui font la recherche, créent les polices, entretiennent les données et maintiennent les logiciels libres. Chaque composante distribuée avec <em>Ilya</em> est reconnue ici, en un seul endroit, afin qu’aucune reconnaissance due ne soit enfouie.</p>

English, before:

> <p><em>Ilya</em> is free and open source, © 2026 Dann Mitton, and released under the GNU Affero General Public License, version 3. The name <em>Ilya</em> and its icon are not licensed under it. It stands on the generosity of scholars, font designers, data curators, and open-source maintainers. Every component <em>Ilya</em> ships with is acknowledged here, in one place, so that nothing owed is buried.</p>

English, after:

> <p><em>Ilya</em> is free and open source, © 2026 Dann Mitton. You may share and change it under the GNU Affero General Public License, version 3 (<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">full text</a>, <a href="https://github.com/DannMitton/Ilya/tree/Shane" target="_blank" rel="noopener">source code</a>). It comes with no warranty. The name <em>Ilya</em> and its icon are not licensed under it. It stands on the generosity of scholars, font designers, data curators, and open-source maintainers. Every component <em>Ilya</em> ships with is acknowledged here, in one place, so that nothing owed is buried.</p>

**The kept sentences are byte-identical.** Method (Fable N5): a script took the span from « Il repose sur la générosité » and from "It stands on the generosity" to the first `</p>` in `git show 1c30eaab:apps/web/src/lib/components/Reading/GuideContent.svelte` and in the lane's file, and compared them. Both `True` (French 320 bytes, English 214 bytes).

One visible change outside the words: the base had a plain space in "version 3"; the lane has U+00A0, as the brief asks.

## Gates (on the lane tree, one suite at a time)

- Gate 3, `pnpm --filter @ilya/web check`: `svelte-check found 0 errors and 12 warnings in 5 files`.
- Gate 4, `pnpm --filter @ilya/web test`: `Test Files 392 passed (392)`, `Tests 7363 passed | 5 skipped (7368)`.
- Gate 5, `pnpm --filter @ilya/score-parser test`: `Test Files 50 passed (50)`, `Tests 973 passed | 5 skipped (978)`.
- Ratchets, `pnpm ratchets`: `ratchets: OK.` (four files reported shrinking, none touched by this lane: pipeline.ts, Loupe.svelte, ScoreUploader.svelte, pairings.ts.)

Expected gate 4 before the run: the recorded baseline after lane 114 (7,358) minus one deleted test plus six new ones, 7,363. Measured 7,363. Gate 5 unchanged at 973, as expected. I did not re-measure the base in a separate worktree; the base figures are the project's record for lane 114 merged, and the arithmetic matches exactly.

## Running app (dev server, Playwright Chromium, signed out, welcome sheet suppressed)

Desktop 1280 x 900 and phone 390 x 844 (iPhone 13 profile), English and French. In all four, the paragraph reads the notice, and its two links read:

- English: "full text" -> `https://www.gnu.org/licenses/agpl-3.0.html`; "source code" -> `https://github.com/DannMitton/Ilya/tree/Shane`; both `target=_blank rel=noopener`.
- French: « texte intégral » and « code source », same addresses and attributes.

Pictures, in `report-cloud-lane-116-licence-notice_r1_2026-12-08/`: `guide-licences-{en,fr}-{desktop,phone}.png`. At 390 px the English breaks the line between "full text," and "source code"; "version 3" stays together in both languages.

**Links opened, signed out (curl, no cookies):** `https://github.com/DannMitton/Ilya/tree/Shane` returned HTTP 200, page title "GitHub - DannMitton/Ilya at Shane · GitHub", and the page lists `third_party`. So the repository is public and the branch link shows the tree that carries the modified homr-web.

## Not measured

1. **The gnu.org link.** The container's proxy refused `www.gnu.org` (`CONNECT tunnel failed, response 403`). The address is the one `welcome.licenceShort` already ships; it was not opened here.
2. Playwright suites were not run: the lane touches no component a spec drives, only GUIDE prose and string tables. No e2e spec names `welcome.licence` (Fable, item 6).
3. The base gates were not re-run in a separate worktree (see Gates).
4. Whether the notice satisfies the AGPL as a matter of law.

## Seen in passing, not changed (outside the brief)

- In the French pictures, the section's band subtitle reads « qu'aucune » with a straight apostrophe, while the paragraph below uses « qu’aucune » (U+2019). The project's rule is U+2019 in French.
- On both forms the sticky TEXT / MELODY / INSIGHTS and LEARN / GUIDE row sits over the page's text as it scrolls (seen at the top of each picture). Pre-existing.

## French

The French notice is Dann's ratified wording of 2026-12-07 22:08, copied, not drafted. This lane wrote no new French.

## Overlap

Lane 119 may also touch the GUIDE and `i18n.ts`. Whichever merges second merges `origin/Shane` first and restates the key count at `i18n.ts:19`.
