# Review: brief-code-advice-lines-name-their-section_r1_2026-12-03.md

**Verdict: SEND WITH AMENDMENTS.** Six blocking, eight non-blocking.

Reviewer: Fable 5.2, 2026-12-03. Brief md5 `87b6e568a5234eeeb36ae38e09f762d6`, confirmed. Tree: branch `Shane` at `100163da`, confirmed by `git --no-optional-locks log`; the brief is the only untracked file. Read-only run: nothing staged, nothing committed, no gate run. Every line number below was opened in this run.

Terms: "pin" is adopted from the tree (`lane68-strings.test.ts:2`). "Census" is adopted from the task. Nothing coined.

## Blocking amendments

**B1. Done-when 1 cannot pass after Step 3 as written.** Brief `:155` asks that a grep of `apps/web/src` for `DRAWER on the left` and `TIROIR de gauche` return nothing. Brief `:102-103` tells the lane to change only `lane68-strings.test.ts:18` and `:19` by passing a third argument. The two literals stay in that file as the builders' default values: `lane68-strings.test.ts:10` (`where = 'through the DRAWER on the left'`) and `:11` (`where = 'depuis le TIROIR de gauche'`). The brief has to say what happens to the two defaults, or the lane ships with its own done-when red or invents the answer.

**B2. Step 4 forbids the test that done-when 2 and 3 require.** Brief `:112-113`: "No test is added by this brief and none is removed, so gate 4's count does not move. If it moves, stop and report." Brief `:158`: "Assert this as a test". Brief `:160-161`: gate 4 at the baseline "plus whatever the new assertion in item 2 adds". A lane that obeys Step 4 stops on its own done-when. The brief has to pick one, and if a test is added, name the file it goes in and the expected count (one new `it` moves `7123 passed` to 7124; an `expect` added inside an existing `it` moves nothing). No file is named today.

**B3. The Step 2 French carries a straight apostrophe.** Brief `:96` writes « jusqu'à » with U+0027 (measured: one U+0027 on brief line 96, inside the proposed string). The file's string at `i18n.ts:2069` holds U+2019 there, written in source as the escape `’`, and the pin at `placeholder-line.test.ts:44` holds the literal U+2019. With the apostrophe set aside, the brief's French at `:96-98` equals `i18n.ts:2069`'s French with « depuis le TIROIR de gauche » swapped for « dans VOIX », character for character; the brief's English at `:93-94` equals the file's with the swap, with no difference at all. The brief has to carry U+2019 at `:96`, or say outright that the display block is not to be pasted and the swap alone is the instruction.

**B4. The ratification the brief cites for "in VOICE" and « dans VOIX » is the wrong one, and a competing wording in the record is not disclosed.** Brief `:51` and `:124-125` date the ending to 2026-11-18 13:56. That date is the lane 68 sentence (`i18n.ts:2071`), which at the time ended on the direction: the record's own table of 22:3x that night lists `placeholder.line.belowCore` and `.belowCoreOne` among the strings still carrying it (`OPEN.md:4051`). The ending "in VOICE" / « dans VOIX » was ratified 2026-11-20 00:33 (`INBOX.md:931`) and landed in commit `594de275`, whose body reads "Those two keys only; the MELODY twins keep their wording." Separately, the walk's worked example for MELODY's own line reads "...anytime from VOICE" and « ... à tout moment depuis VOIX » (`OPEN.md:4101`). The brief's "Step 1 reaches him as nothing" (`:120-121`) and "Nothing is coined" (`:126`) rest on this provenance, so the brief has to cite `INBOX.md:931`, name the `OPEN.md:4101` example, and say which governs and why. Which of the two governs is not mine to rule; `INBOX.md:931` is the later of the two and says it applies the 00:01 ruling.

**B5. The brief's sequencing contradicts the record.** Brief `:3` calls this "Plan item A2, first half", and `:133-136` says the rename's cost is NOT MEASURED and that the measure runs after this lane. That is true to `OPEN.md:4065` and `:4707`. It is superseded by `INBOX.md:1090` (2026-12-02 20:15, DESK DEFAULT: "A2's two halves swap order, the rename first and the advice lines second", with the cost measured that day) and by `STATE.md:72` ("the rename ships ahead of the advice lines; Fable recommends a new key list beside `EXEMPT_KEYS` that the advice lane later empties"). `STATE.md:72` also records the rename lane as parked on Dann. The brief has to state the order in force. If the rename goes first, every line number and literal this brief cites is measured against a tree that will have moved, and the key list beside `EXEMPT_KEYS` (`retired-names.test.ts:40`) is a deliverable this brief does not mention. If this lane now goes first, the brief has to say that it reverses the default at `INBOX.md:1090`.

**B6. The census is silent on four Guide captions a singer reads that point at the control surface by a direction.** `GuideContent.svelte:425` ("opens with the Drawer on the left"), `:435` ("the semicircle at the centre left of the screen. Click it to collapse the Drawer"), `:115` (« le Tiroir déployé à gauche »), `:125` (« le demi-cercle au centre gauche de l'écran. Cliquez dessus pour replier le Tiroir »), with the same words in the `alt` text at `:424` and `:114`. The Guide is mounted (`routes/+page.svelte:4418`). The brief's census is scoped to `i18n.ts` keys (`:38`) and its done-when grep is the exact capitalized phrase (`:155`), so neither sees them, and "Out of scope, by name" (`:131-136`) does not name them. Whether they belong to this lane, the rename lane, or the Guide rewrite is not mine to decide; the brief has to name them and say in or out, so a lane that finds them does not decide for itself.

## Non-blocking amendments

**N1. "Character for character the text at `:2072` and `:2073`" is true of the final sentence only.** Brief `:84-86`. The whole strings differ by "hollow or " and « évidés ou » as well (see item 4 below). The sentence before it (`:84`) guards against copying the whole string, so the lane can follow it; saying "the final sentence" removes the trap.

**N2. The two families are written differently in source.** `i18n.ts:2072`, `:2073`, `:2079`, `:2080` spell every accent as an escape (`à tout moment`). `i18n.ts:2069`, `:2070`, `:2077`, `:2078` hold literal accented letters and escape only the apostrophe (`jusqu’à`). A copy between families changes nothing a singer reads and does change the source convention of the line. Worth one sentence in Step 2.

**N3. Done-when 2 names one pair of two.** Brief `:156-158` names `belowCore` only. `belowCoreOne` (`i18n.ts:2073` against `:2080`) stands in the same relation and is not named.

**N4. `paper.blank` does not name INPUT.** Brief `:57` says `paper.blank` (`:1032`) and `paper.blank.ask` (`:1034`) "name INPUT". Only `:1034` does; `:1032` names TEXT and IPA.

**N5. The count sentence at brief `:53-54` does not add up as written.** The record's table lists twelve keys (`OPEN.md:4046-4053`) under a line that says "Eleven keys" (`OPEN.md:4055`). The brief says four are gone or done and then names five (`:56-63`), one of which, `paper.empty.mobile`, is not in the record's table. The arithmetic that holds: twelve in the table, four of those gone or done, eight left, two already right, six to change.

**N6. "Change nothing else in the file" leaves stale headers.** Brief `:106`. After the change, `placeholder-line.test.ts:3-6` still says the strings are "Dann's ratified words of 2026-10-11 ... pinned here character for character", and `:42` and `:47` still label the French tests "ratified". `i18n.ts:2063-2066` and `:2071` carry the same dates. The brief can say whether those comments move.

**N7. The brief's two NOT ESTABLISHED items can be closed in the brief.** Playwright: see item 3 below; no spec asserts these sentences. VOICE as the section name: `group.scoreMarkup` is VOICE / VOIX (`i18n.ts:163`), drawn as the band's name (`Drawer.svelte:560`), and `sectionNames` reads the same key (`blank-state.ts:44`).

**N8. "Dann has asked four times" (brief `:75`) carries no citation.** `CONTRACT.md:170` (item 19) asks that a constraint carry its source.

## 1. Citations, each opened

| brief cites | says what the brief says? |
|---|---|
| `i18n.ts:2069`, `:2070`, `:2077`, `:2078` hold "through the DRAWER on the left" / « depuis le TIROIR de gauche » | Yes. One occurrence of each phrase per string, counted. |
| `i18n.ts:2079`, `:2080` hold it in the final sentence | Yes. |
| `i18n.ts:2072`, `:2073` end "You can add new fry samples anytime in VOICE." / « ... à tout moment dans VOIX. » | Yes. |
| the same, "ratified 2026-11-18 13:56" | **No.** See B4. |
| `i18n.ts:1031` comment records the replacement of `paper.empty` and `paper.empty.mobile`; quote "sent the singer to a DRAWER by a direction" | Yes, verbatim. |
| `i18n.ts:1032` `paper.blank`, `:1034` `paper.blank.ask` | Yes for the keys. See N4. |
| `i18n.ts:1505` comment, `:1506`, `:1507` "set it in VOICE" / « réglez-la dans VOIX », dates 2026-11-19 09:25 and 2026-11-20 17:17 | Yes. |
| `profile.provisional.noneMessage` absent from `apps/web/src` as a key | Yes. Its only hit is the RETIRED list at `blank-states.test.ts:63`. |
| `i18n.ts:237` `drawer.pull` | Yes: DRAWER / TIROIR. |
| `placeholder-line.ts:73` builds the prefix | Yes. |
| `lane68-strings.test.ts:10`, `:11` one builder per language, pointer third, the direction as default | Yes. |
| `lane68-strings.test.ts:16`, `:17` pass `'in VOICE'`, `'dans VOIX'`; `:18`, `:19` take the default | Yes. The file is 32 lines. |
| `placeholder-line.test.ts:34`, `:39`, `:44`, `:49`, `:54`, `:59`, `:64`, `:69`, each one literal in one language | Yes, all eight. |
| `OPEN.md` 22:35 quotation | Yes, `OPEN.md:4057`, verbatim. |
| `OPEN.md` 00:01 quotation, "item 5 of the walk's rulings" | Yes, `OPEN.md:4101`, verbatim. |
| `OPEN.md`: rename cost NOT MEASURED, measure after this lane | Yes at `OPEN.md:4065` and `:4707`. Superseded elsewhere; see B5. |
| `core-loop.test.ts:43` is a comment about the retired `paper.empty` | Yes, `e2e/core-loop.test.ts:43-44`. |

No citation points at other code. One points at the wrong ratification (B4).

## 2. Census: what I searched and what came back

Searched `apps/web/src`, `apps/web/e2e`, and `apps/web/e2e-phone` (the second Playwright `testDir`, `playwright.config.ts:47`), case-insensitive, for: "on the left", "on the right", "at the bottom", "at the top", "DRAWER", "TIROIR", "à gauche", "a gauche", "de gauche", "à droite", "de droite", "en bas", "en haut", "left-hand", "from the bottom", "du bas", "bottom edge", "sidebar", "panneau". Then a combined pattern: a surface word (DRAWER, TIROIR, Drawer, Tiroir, CONTROLS, COMMANDES) within 80 characters of a direction word, either order.

- **In `i18n.ts`, the brief's six are the whole set.** "on the left" and "de gauche" hit `:2069`, `:2070`, `:2077`, `:2078`, `:2079`, `:2080` and nothing else. "on the right", "at the bottom", "à gauche", "a gauche", "à droite", "de droite", "left-hand", "from the bottom", "du bas", "bottom edge", "sidebar", "panneau": nothing in `i18n.ts`. "en bas" and "en haut" hit only `i18n.ts:559` and `:558`, which place the Loupe, not the control surface. "at the top" hits `:1887`, `:1888`, `:2334`, `:2335`, which are about vocal range.
- **Outside `i18n.ts`, singer-read:** the four Guide captions in B6. `LearnContent.svelte:997`, `:2003`, `:2019`, `:3038`, `:4013`, `:4029` name the DRAWER / TIROIR with no direction; they belong to the rename (`INBOX.md:1090`). Every other "gauche" hit in `LearnContent.svelte` is about palatalization or voicing spreading leftward (for example `:1383`, `:1795`). `InstallPrompt.svelte:50-51` point at the browser's Share button, not at Ilya's surface.
- **Outside `i18n.ts`, not singer-read:** code comments (`one-action.ts:15`, `Drawer.svelte:20`, `routes/+page.svelte:292`, `e2e/core-loop.test.ts:12` and `:43`), and two guards that forbid the words and keep working (`melody/blank-notes.test.ts:54`, `components/Paper/blank-states.test.ts:95`).
- **Uppercase `DRAWER` or `TIROIR` in `GuideContent.svelte`:** nothing came back.

## 3. Pins

The brief's two files are the whole set of tests that fail when the six strings change.

- `lane68-strings.test.ts:18`, `:19`: exact match through `:28-29`. Named by the brief.
- `placeholder-line.test.ts:34`, `:39`, `:44`, `:49`, `:54`, `:59`, `:64`, `:69`: exact match. Named by the brief.
- Tests that touch these lines and survive: `placeholder-line.test.ts:100` and `:101` (`toContain` on text that stays), `:118-119` (compare two calls), `insights/placeholder-profile-pages.test.ts:46` (`toContain('placeholder value')`), `stand-in-borrowing.test.ts:171` (source shape).
- Whole-table scans read and found indifferent to this change: `retired-names.test.ts:153-157`, `blank-states.test.ts:95` (runs over its own KEYS list), `roberge-guard.test.ts:35`, `i18n.test.ts:157-160`, `i18n-index.test.ts:29-56` (key counts; no key is added or removed).
- Playwright: a search of `e2e` and `e2e-phone` for the key names, for "which you can do anytime", « ce que vous pouvez faire à tout moment », "fry samples anytime", "through the DRAWER", and « depuis le TIROIR » returned nothing but the comment at `e2e/core-loop.test.ts:43`.

No unnamed pin. The red gate the lane would meet comes from B1 and B2, not from a missed pin.

## 4. The ratified text against the MELODY pair

Compared after decoding the escapes, and again on the raw source text.

- `i18n.ts:2072` against `:2079`, English: two differences, "hollow or " inserted, and "in VOICE." against "through the DRAWER on the left." French: two differences, « évidés ou » inserted, and « dans VOIX. » against « depuis le TIROIR de gauche. »
- `i18n.ts:2073` against `:2080`: the same two differences in each language, and no other.
- The raw source shows the same and nothing more: both families of `belowCore` use the same escapes, U+00A0 before the colon and U+2019 for each apostrophe included.
- Also measured: `i18n.ts:2069` against `:2077`, and `:2070` against `:2078`, differ by "hollow or " / « évidés ou » alone, in decoded and raw text.

The strings differ only in the ways the brief claims. The lane can copy the final sentence as instructed. See N1 for the wording of the instruction.

## 5. The French

- Step 1's sentence, « Vous pouvez ajouter de nouveaux échantillons en friture vocale à tout moment dans VOIX. » (brief `:83-84`), is a substring of `i18n.ts:2072` and of `:2073`, character for character.
- « à tout moment dans VOIX » is in the file at `i18n.ts:2072` and `:2073`. « dans VOIX » is also at `:1506`, `:1507`, and `:1914`.
- Step 2's display string (brief `:96-98`) fails on one character, U+0027 for U+2019. See B3. None of the six strings holds a guillemet or needs a no-break space the brief omits; the four `many` and `one` strings hold no U+00A0 at all, and U+2019 is their only typographic character.
- The brief's own guillemets are set with U+0020, not U+00A0. That is the brief's prose and reaches no string.
- "Nothing is coined": true of the words. The provenance stated for them is wrong; see B4.

## 6. Done-when 2

Writable as stated, once Steps 1 and 3 land. After the change the two English strings differ by the inserted "hollow or " and the two French by « évidés ou », which is the brief's "hollow or dashed against dashed" and « évidés ou en pointillé » against « en pointillé ». Each of "dashed" and « en pointillé » occurs once per string (`i18n.ts:2072`, `:2079`), so replacing the longer phrase with the shorter in the MELODY string and comparing for equality is exact. It is not writable today, before the change, because the pointer clause also differs. Two gaps: it covers one pair of two (N3), and Step 4 forbids adding it (B2). After Step 3 the same consistency is already held by `lane68-strings.test.ts:16-19`, where one builder is called with the same third argument; the brief can say whether that is the assertion or whether a separate one is wanted.

## 7. What the tree makes impossible, and what the lane would have to invent

Impossible as written:
- Done-when 1 with Step 3 (B1).
- Step 4's "stop if the count moves" with done-when 2 and 3 (B2).

Left for the lane to invent:
- What to do with the default arguments at `lane68-strings.test.ts:10-11` (B1).
- Where the new assertion lives and what count to expect (B2).
- Whether the Guide captions are in scope (B6).
- Whether the comments and test names that date the old wording move (N6).
- Whether this lane runs before or after the rename, and whether it owes the key list beside `EXEMPT_KEYS` (B5).

## What I could not establish

- **The gate baselines at `100163da`.** `STATE.md:7` records `found 0 errors and 12 warnings in 5 files`, `7123 passed | 1 skipped (7124)`, and `913 passed | 5 skipped (918)` against the push of `8a50a784`. I ran no gate, so whether they hold at `100163da` is NOT ESTABLISHED. Running gates 3, 4, and 5 on `100163da` settles it.
- **Whether fry sampling is reached under the VOICE heading on screen.** The name is established (N7). I did not trace the pane from the band to the fry capture. Reading `Drawer.svelte` from `:560` to the mounted voice pane, or one look at the running app, settles it.
- **Whether "VOICE" in these two page lines is drawn as a link or as plain text.** The lines reach the page through a `note` array (`MarkupPane.svelte:977`, `InsightsPane.svelte:497`); I did not read the component that draws the array. The brief does not say which it expects. Reading that component settles it.
- **Which wording governs MELODY's line, "in VOICE" / « dans VOIX » (`INBOX.md:931`) or "from VOICE" / « depuis VOIX » (`OPEN.md:4101`).** The record holds both. Dann, or a ruling the desk can cite, settles it.
- **Which order of A2's halves is in force today.** `INBOX.md:1090` and `STATE.md:72` say rename first; the brief says advice lines first; the rename is parked. The desk settles it.
- **"Dann has asked four times" (brief `:75`).** I did not search the record for the four. A grep of `OPEN.md` and `INBOX.md` for the consistency ruling settles it.
- **`CONTRACT.md` §4's computation-sites condition (brief `:115-116`).** I did not open §4. No number's computation is touched by a string change in `i18n.ts`; the citation itself is unverified.
