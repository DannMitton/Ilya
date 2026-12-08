# Brief: the licence notice in the GUIDE (r1, 2026-12-08)

Written by the desk (Opus 5.5). For a cloud lane on its own `cloud-lane-N` branch, cut by Dann from `Shane`. The lane commits and pushes to that branch only, opens no pull request, and never touches `Shane` or `main` (`docs/memory/CONTRACT.md` §4). Cut it after lanes 112 and 113 ship: all three change `i18n.ts`'s key count.

## Why

The AGPL asks a program with an interactive interface to show Appropriate Legal Notices: the copyright, that there is no warranty, that the user may convey the work under the licence, and how to view the licence (`LICENSE:91-96`). Ilya also conveys a modified homr-web under it (`LICENSE:218-221`). The desk looked at the running GUIDE on 2026-12-07 at 22:0x (Licences and Acknowledgments): the copyright and the licence's name are there; no warranty statement, no permission to share, and no link to the licence text or to the source.

Dann ratified one wording in both languages (`docs/memory/OPEN.md`, "THE LICENCE NOTICE, ONE WORDING FOR THE GUIDE, NOTICES.md, AND THE WELCOME SHEET'S LINK TARGET"; English 2026-12-07 22:06, French 22:08). `NOTICES.md` already carries the English (the desk, 22:1x). This lane puts it in the GUIDE.

## The work

1. **The GUIDE's first licence sentences become the ratified notice.** In `apps/web/src/lib/components/Reading/GuideContent.svelte`, the first paragraph under `id="guide-licences"` (French `:298`, English `:610`, at `2c1fd864`) opens with the old notice. Replace its first two sentences, up to and including « ... ne sont pas visés par cette licence. » and "... are not licensed under it.", with the ratified text. The paragraph's remaining sentences (« Il repose sur la générosité ... » and "It stands on the generosity ...") stay as they are.
   - **English, RATIFIED 2026-12-07 22:06:** `<em>Ilya</em> is free and open source, © 2026 Dann Mitton. You may share and change it under the GNU Affero General Public License, version 3 (<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">full text</a>, <a href="https://github.com/DannMitton/Ilya" target="_blank" rel="noopener">source code</a>). It comes with no warranty. The name <em>Ilya</em> and its icon are not licensed under it.`
   - **French, RATIFIED 2026-12-07 22:08:** `<em>Ilya</em> est gratuit et à code ouvert, © 2026 Dann Mitton. Vous pouvez le partager et le modifier selon les termes de la licence publique générale GNU Affero, version 3 (<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">texte intégral</a>, <a href="https://github.com/DannMitton/Ilya" target="_blank" rel="noopener">code source</a>). Il est fourni sans aucune garantie. Le nom <em>Ilya</em> et son icône ne sont pas visés par cette licence.`
   - The words are the record's; the markup is the file's. "version 3" and « version 3 » take U+00A0 between the word and the number, as `welcome.licence` does today (`i18n.ts:2728`). The licence link is the one `welcome.licenceShort` uses (`i18n.ts:2726`). Match how the GUIDE writes other links (attribute order, whether it uses `target`); if it uses none, keep `rel="noopener"` with `target="_blank"` as `welcome.licenceShort` does.
2. **`welcome.licence` goes.** No component reads it since the welcome sheet's rebuild of 2026-12-04 (`i18n.ts:92`, `:2727`); it was kept only "as the ratified full text until the NOTICES.md wording is settled", and it is now settled. Remove the key, its comment at `:2727`, and the `welcome.` count at `:92` (7 to 6); update the key count at `i18n.ts:19` and state both figures. Update `welcome-strings.test.ts:120` (the key list) and replace the test at `:131-134` with one that pins the GUIDE notice instead (step 3). `welcome.licenceShort` and the welcome sheet are unchanged.
3. **Pin the notice.** In `apps/web/src/lib/insights/ratified-lines.test.ts`, where the tree keeps ratified passages, add both notices as literals read from `GuideContent.svelte`, and assert: each language's paragraph contains "© 2026 Dann Mitton", a link to `https://www.gnu.org/licenses/agpl-3.0.html`, a link to `https://github.com/DannMitton/Ilya`, and the no-warranty sentence.
4. **Leave alone.** `NOTICES.md` (the desk's); `LICENSE`; the welcome sheet; every other GUIDE paragraph, including the Software paragraph and its third-party licences.

## Done when

1. The GUIDE, English and French, shows the ratified notice with two working links, seen in the running app at desktop and 390 px; the remaining sentences of the paragraph are byte-identical to before.
2. The pins of step 3 pass.
3. `welcome.licence` is gone; `welcome-strings.test.ts` passes; the key count and the `welcome.` count before and after are reported.
4. Gates 3, 4, and 5 and the ratchets pass; report the counts.
5. Pictures, desktop and phone, English and French: the GUIDE at Licences and Acknowledgments.
6. A report, `docs/sessions/report-cloud-lane-N-licence-notice_r1_2026-12-08.md`, quoting the before and after of each paragraph, and saying what was not measured.
