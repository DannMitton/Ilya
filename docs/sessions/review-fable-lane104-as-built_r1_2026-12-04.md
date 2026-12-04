# Review: `cloud-lane-104` as built (welcome sheet rebuild)

r1, 2026-12-04. Fable, on `brief-fable-lane104-as-built_r1_2026-12-04.md`. One agent.

## Verdict

**MERGE.** No blockers. The sheet is what Dann ratified: twelve elements measured against each board at 1280 by 800 agree to within 0.25 px in both languages, and every string equals the board's bytes.

Eight non-blocking findings and eight matters of taste follow. Three of the taste matters change what every first visitor sees (T1, T2, T3), so Dann walks them before or just after the merge.

## What I read, and where

- **Lane head `e8fc2f7d22b7a43f468d9b9ae28a02f4adea4583`**, cloned from GitHub into `/private/tmp/claude-502/s/641791624421/scratchpad/clone104/repo`, clean. One commit over its base `e014a259` (N.267), 20 files, +952 -978.
- **`Shane` at `b77cc368`** in Dann's tree, dirty: `docs/memory/QUEUE.md` and `docs/memory/STATE.md` modified, three untracked session files. I ran no git write there.
- The brief r3 (md5 `751ac0a190a8be3cc4dad9b87bddf7aa`, verified), both boards, the design file's rulings 14 and 20 to 26, the lane's report (md5 `40ba9864`), and the four screenshots.
- **The lane's base is not `Shane`'s head.** `Shane` is two commits ahead of `e014a259`: `ci.yml` and one report. A merge of `e8fc2f7d` into `b77cc368` in a second scratch clone was clean, with no conflict. The lane touches neither `STATE.md` nor `QUEUE.md`, so the dirty tree does not collide with it.

## What I ran

All on this Mac (Node 24.22.1, pnpm 10.29.2), in the scratch clones, after `pnpm install --frozen-lockfile`. The dev server ran on port 5183 from a scratch Playwright config. Nothing ran on 5173 or 4173.

| run | tree | result |
|---|---|---|
| `pnpm check` | lane head | `0 errors and 12 warnings in 5 files` |
| `apps/web` unit suite | lane head | `381 passed (381)` files, `7144 passed \| 1 skipped (7145)` |
| `packages/*` | merged tree | blurb 178, dictionary 248, score-parser `913 passed \| 5 skipped (918)`, phonology 462 |
| root integration | merged tree | 7 files, 159 passed |
| `node scripts/ratchets.mjs` | lane head | `ratchets: OK.` |
| `pnpm build` (production) | merged tree | exit 0, `stamp-sw: CACHE_VERSION is now ilya-be495b1d` |
| the two welcome Playwright files | lane head | 31 passed (25 desktop, 6 phone) |
| full Playwright desktop suite | lane head | `374 passed`, 2 failed, 2 skipped, of 378, in 51.8 minutes |
| full Playwright phone suite | lane head | `75 passed`, 5 failed, 1 skipped, of 81, in 9.1 minutes |

**The two desktop failures are not this lane's.** `loupe-aperture.test.ts:42` expects "page" where `loupe.printUnplaced` says "print", and `repertoire-recedes.test.ts:13` finds two **INPUT** buttons. Both strings are identical at `e014a259` and at the lane head, the lane touches neither file, and `QUEUE.md:35` and `:104` record both as failing on the base. I did not run the base myself.

**The five phone failures are not this lane's either.** `input-views:134`, `phrase-ends:26`, `relining:70`, and `relining:95` are the four phone tests `QUEUE.md:104` already lists as red on the tree. **The fifth is not in the record: `loupe-appliance-phone.test.ts:82`**, "the engraving window's height at reading 0", expected 102.17, received 100.5625. I ran that file at the base `e014a259` in the second scratch clone and it fails there with the same number, so it belongs to the tree or to this Mac and not to the lane. N8.

## The done-whens

| # | status | evidence |
|---|---|---|
| 1 | MET | Check and unit figures in the table. The floor is `7158 passed \| 1 skipped (7159)`; the lane is 14 lower with the skip count unchanged at 1 on a Mac. I did not count the 14 file by file. |
| 2 | MET | The test passes. My own script read the bytes: the French board carries U+00A0 before "3" and U+2019 in « d’après », and the strings carry the same. |
| 3 | MET | `language-switch.test.ts` is not in the diff and passes. |
| 4 | MET | Passes, reading `welcome-leave.ts`; `LEAVE_MS` 260 and `SHEET_LEAVE_MS` 180 unchanged. |
| 5 | MET | 25 passed, twice (alone and inside the full suite). |
| 6 | MET | 6 passed, alone. |
| 7 | MET | The lane's assertions pass. Independently, I rendered each board with the app's own Source Sans 3 and compared bounding boxes with the live sheet: detail, pill, wordmark, tagline, caution, foot, credit, Canada paragraph, Begin, flag, licence link, and Dann's title. No difference over 0.25 px, English or French. I did not re-measure colours beyond the lane's tests. |
| 8 | MET | Four files at the lane head. Their names say 2026-12-03; they were taken 2026-12-04. |
| 9 | MET | At 1280 by 600: `scrollHeight` 560, `clientHeight` 552, Begin at 500 to 548 at open, `scrollTop` 8 after End. At 1280 by 800: 560 and 560. |
| 10 | MET | `activeElement` is the dialog; outline `solid 2px`; Tab visits the pill, the three credit links, the licence link, Begin, then wraps to the pill. |
| 11 | MET | 571 over 760 at 1280, measured. At 390 the lane's own test passes in my run; I did not measure it separately. |
| 12 | MET, with a note | Begin's top (476) is higher than the Canada paragraph's top (490). **The board has the same two numbers**, so the brief's "in that order" cannot hold by top edge, and the lane's test asserts bottom edges. Begin is at right 40, bottom 36. |
| 13 | MET | The licence link is one 15 px line in both languages; the Canada paragraph is 34 px. |
| 14 | **NOT MET as written** | `git grep -n "WelcomePlate\|welcome-plate\|welcome-motion" e8fc2f7d -- apps packages` returns one line: `apps/web/src/lib/components/Welcome/welcome-leave.ts:7`, a comment that says the constants moved from `welcome-motion.ts`. No code reads the deleted files. **The report says the grep returned nothing. It does not.** |
| 15 | MET | Both paragraphs are in `GuideContent.svelte` (French `:27`, English `:338`), verbatim, and `welcome.body` occurs once in `i18n.ts`, in a comment. |
| 16 | MET | `retired-names`, `french-italics`, `guide-licences`, and the three `ratified-*` files pass inside the full unit run. I did not run them by name. |

## The screenshots against the boards

- **1280 by 800, English and French:** the same sheet as the boards, by the measurement in done-when 7. The English credit is two lines and its first line is loosely spaced, because Dann's title cannot break and drops whole to line two. The board does the same (title top 464 on both). The French credit is three lines and the French caution three, as ruling 26 records.
- **390 by 844, both languages:** sheet 342 by 591, nothing scrolls, Begin above the hairline and on screen, the Canada paragraph lowest. Dann's title sits alone on its own line in both languages, which leaves a short line before it. In English the caution's last word, "coach.", sets alone on a third line.
- **All four show the cobalt focus ring around the whole sheet.** T1.

## The `sources.test.ts` edit

Sound. The scanner reads "(Washington, 2012)" and "(Toronto, 2020)" as author and year, and the lane added both words to `NOT_AUTHORS`, beside the existing `University` and `Université` entries that do the same job for the long form. The cost: the scan now passes any "Washington" or "Toronto" before a year in every citing file, so an author with either surname would go unregistered. I judge that small.

## The moved paragraph, the licence, and the copyright

- **Seat.** The first paragraph under `<h4 id="guide-what">`, "What does Ilya do?", which is the first subsection of `<h2 id="guide-how">`. It now stands ahead of "*Ilya* has twin purposes: to enable, and to educate." The text is verbatim in both languages and keeps its `<strong>`. T5.
- **Copyright.** `© 2026 Dann Mitton` is no longer on the first screen. The Guide carries it with the licence name at `GuideContent.svelte:298` (French) and `:610` (English). `welcome.licence` stays in `i18n.ts` and no component reads it.
- **Appropriate Legal Notices.** A search of `apps/web/src` for "warranty" or « garantie » returns no file, at the lane head as at the base. So the four-part notice of `LICENSE:91-96` was incomplete before this lane and is incomplete after it. The lane takes the copyright notice off the first screen and adds a link to the licence text. It does not settle the `NOTICES.md` thread and does not claim to.
- **The licence link opens gnu.org in a new tab.** Nothing on the sheet points at the Guide's own licences section. T3.

## Keyboard, screen reader, and the short window

Measured in Chromium at 1280 by 800 and 390 by 844.

- Chromium's accessibility tree gives the dialog the name "Sung Russian made easier." and the description "Ilya can make mistakes. Confirm everything with your teacher or coach.", and the French equivalents on the French sheet. The hard break reads as a space.
- `.app-shell` is `inert`. Escape leaves the sheet open. Shift+Tab from the dialog reaches Begin. After Begin by keyboard, focus is on the header's language pill, the flag is written, and `inert` is gone.
- At 1280 by 600, Arrow Down scrolls the dialog to 8 px.
- **Shorter than the brief's two sizes, Begin starts under the fold.** The sheet is 560 px tall and Begin's bottom is 524 px down it, so Begin shows whole at open only when the window is at least 572 px high (INFERENCE from the measured geometry). Measured: at 760 by 560 the sheet's edge cuts 12 px off Begin; at 1280 by 500 and at 844 by 390, a phone on its side, Begin is not visible at open. End, Tab, or a touch scroll reaches it in each case. N4.
- **On a phone, Tab reaches Begin last, though Begin is drawn above the credit links.** The report says so. N5.

## CI run 47287031403

Finished, failed in both jobs, and neither failure says anything about this lane.

- **End-to-end (desktop)** stopped at "Install Chromium for Playwright": `Cannot install dependencies for ubuntu26.04-x64 with Playwright 1.58.2!`
- **Test, type-check, and build** failed at "Run all tests": 16 failed, all in `live.test.ts`, `TypeError: Object.defineProperty called on non-object` at `:80`; `7124 passed | 5 skipped (7145)`. The build step did not run.

Both are the faults `cloud-lane-102` fixed with the runner pin and Node 22, and this lane was cut at `e014a259`, before that merge. The first CI run that can judge this change is the one on `Shane` after the merge.

## Non-blocking findings

- **N1. Done-when 14 fails on a comment.** Reword `welcome-leave.ts:7` so that it does not name the deleted file, or accept the hit.
- **N2. The report's sentence on done-when 14 is false.** Correct the report.
- **N3. Gate 4's number moves from 7158 to 7144** on a Mac. I did not find `ilya-ship.sh`, so where the baseline lives is NOT ESTABLISHED by me.
- **N4. Begin is under the fold in a window under 572 px high** on the desk layout, including a phone on its side.
- **N5. On a phone the Tab order and the drawn order disagree** for Begin.
- **N6. The short-window tests rest on a 400 ms wait.** They passed in both of my runs. The report names the weakness.
- **N7. The screenshots' names carry the wrong date.**
- **N8. Seven Playwright tests are red on the lane head, none of them this lane's.** Six are already in `QUEUE.md`. **`e2e-phone/loupe-appliance-phone.test.ts:82` is new to the record** and fails identically at `e014a259` on this Mac. It wants a row.

## Matters of taste, for Dann

- **T1. The focus ring.** Every first visitor, with a mouse or a finger as much as a keyboard, sees a 2 px cobalt ring around the whole sheet at open. The boards draw none. The brief marks it DESK DEFAULT.
- **T2. The copyright leaves the first screen**, reversing his ruling of 2026-11-15 13:20. The brief flags it for his walk.
- **T3. The licence link goes to gnu.org**, not to the Guide. The design file (`:207`) recommended a link to the Guide and he had not ruled.
- **T4. The phone layout:** Begin above the hairline; his title alone on a line; "coach." alone on a line in English.
- **T5. The paragraph's seat in the Guide.** The report offers "What are Ilya's limitations?" as the alternative.
- **T6. Two characters in the English strings, both the board's bytes:** a straight apostrophe in "Grayson's", where the French and the old key carry ’; and an ordinary space in "version 3", where the French and the old English key carry a no-break space.
- **T7. Hover.** The pill has none. Begin darkens to `--sage-ink`.
- **T8. The English credit's first line is loosely justified** at 760, as on the board.

## What I could not establish

- **A real screen reader.** I read Chromium's accessibility tree. I did not run VoiceOver or NVDA.
- **Any browser other than Chromium.** `cqw` and `@container` on Safari are untested.
- **Classic scrollbars.** Headless Chromium draws overlay scrollbars, so the report's 0.736 estimate at 1280 by 600 stands unmeasured.
- **The base's Playwright results,** except one file. I ran the suites on the lane head, and `loupe-appliance-phone.test.ts` alone at `e014a259`. That the other six red tests are red on the base rests on `QUEUE.md`, and for the two desktop ones on reading the strings at `e014a259`, not on a run. Why `loupe-appliance-phone:82` reads 100.5625 where it expects 102.17 is NOT ESTABLISHED.
- **The 14-test arithmetic,** file by file.
- **Colours against the boards,** beyond the lane's own computed-style assertions.
- **That the detail is a true crop of the chart.** I confirmed every source line the component's comment cites exists at the lane head and says what the comment says. I did not recompute the drawing.
- **Whether Ilya must display Appropriate Legal Notices.** A legal question, open on the `NOTICES.md` thread.
- **Linux.** Every run here is on a Mac; the report's are on Linux. CI could not arbitrate.
