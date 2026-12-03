# Brief: the French apostrophe in the Guide and Learn, and the em dashes a singer sees

r2, written by the desk 2026-12-03 03:5x. **r1 (md5 `8cbbb6e1`) is superseded.** **Fable review owed
before this is sent** (`CONTRACT.md` §1 item 19). **Needs a branch from Dann.**

**WHAT r2 CHANGES, AND THE DESK FOUND IT AFTER WRITING r1.** The sweep r1 rests on covered `.svelte`
and `.ts` only. **The em dash a singer actually sees is in neither.** It is in
`apps/web/src/app.html:45`, the browser tab's own label, and in
`apps/web/static/manifest.webmanifest:2`, the name under the icon of an installed Ilya. r1 said
`app.title` was the only dash outside the two reading documents and that no singer sees it; the
first half was wrong. **And `app.html:45`'s string is pinned by a test lane 100 shipped tonight**, so
the repair is no longer a free character change. Measured by the desk at `100163da`.

## What this is for

The Guide and Learn are the two documents a colleague reads end to end. **A singer who reads either
in French today reads the wrong apostrophe in about half of its elisions.** It is the one fault in
this brief that no reader can miss and no gate can see.

## The rulings this serves

**Dann 2026-11-02 09:02 and, said again at 09:28, transcribed as written:** *"WE ALIGN WITH OQLF.
Stop making me reconfirm this and just make it so."* (`OPEN.md`, §7). **And house style: no em
dashes, ever.**

## What the tree holds, measured by the desk at `100163da`

**The apostrophe**, counted with a pattern that can match nothing but an elision inside a word:

| file | straight U+0027 | typographic U+2019 |
|---|---|---|
| `GuideContent.svelte` | **243** | 230 |
| `LearnContent.svelte` | **271** | 621 |

**514 wrong characters in the two documents**, and in the Guide the wrong one is the majority.
Examples read this session: `GuideContent.svelte:27` « ouvrir l'accès au corpus du russe chanté »;
`:45` « Les origines d'<em>Ilya</em> ne sont pas aveugles à l'ensemble plus large ».

**The em dashes in prose, 48**, from `memo-sonnet-em-dash-sweep_r1_2026-12-03.md` and re-measured:

| where | count | note |
|---|---|---|
| `GuideContent.svelte` | 16 | 8 French, 8 English, hard-coded |
| `LearnContent.svelte` | 28 | 14 French, 14 English, hard-coded |
| `InstallPrompt.svelte:36`, `:46` | 2 | one English, one French, in the component's own `strings` record |
| `i18n.ts:2573`, key `app.title` | 2 | both languages; drawn only as a hidden screen-reader heading at `HeaderBar.svelte:50` |

**THREE MORE, OUTSIDE THE SWEEP'S SCOPE AND THE ONLY ONES A SINGER SEES AS A LABEL:**

| where | string | what it is |
|---|---|---|
| `src/app.html:45` | `<title>Ilya — Russian Lyric Diction</title>` | **the browser tab's label**, before anything sets `document.title` |
| `static/manifest.webmanifest:2` | `"name": "Ilya — Russian Lyric Diction"` | **the name under the icon of an installed Ilya**, and the manifest holds no French name at all |
| `src/app.css` | nine | all in comments. **Not in scope.** |

**NOT counted and NOT touched: 54 markers**, of which 52 are lone `—` table cells in
`LearnContent.svelte` standing for "none", which is correct typography; and 213 in comments and 76 in
code.

**One straight apostrophe outside those two files, and three inside `i18n.ts`:**
`InstallPrompt.svelte:45` « Faites d'<em>Ilya</em> le vôtre »; and `i18n.ts:1188`
(`upload.err.pdfJbig2`), `:1609` (`shiftLyrics.forwardAria`), `:1610` (`shiftLyrics.backAria`).

## THE COLLISION, AND IT DECIDES WHEN THIS RUNS

**`cloud-lane-100` shipped a test tonight that pins `app.html:45`'s string.** Row 137's done-when 6
reads: *"Off the studio the title is `Ilya — Russian Lyric Diction`"*
(`brief-code-row137-page-name_r5_2026-12-03.md`, done-when 6), and the lane reports its e2e spec
reading `document.title` in each state. **So the dash in the tab label cannot be repaired until lane
100 is merged, and when it is repaired that pin moves in the same commit.**

**Consequence for the order: steps 1 to 3 can run at any time. Steps 4 and 5 wait for lane 100's
merge.** The lane splits there or it runs after the merge; either is fine and the desk takes the
second, DESK DEFAULT, because the whole brief is small.

## The repair

**Step 1. The apostrophe, in both reading documents.** In `GuideContent.svelte` and
`LearnContent.svelte`, replace U+0027 with U+2019 **only where a letter stands on both sides**.
**Do not touch an apostrophe bounding a string, an attribute, or anything in a `<script>` block.**
The pattern the desk measured with is `(?<=\p{L})'(?=\p{L}|<)`; `<` is in the look-ahead because the
Guide writes « d'<em>Ilya</em> ». **Report the count changed per file and show it equals the figures
above, or say why it differs.**

**Step 2. `InstallPrompt.svelte:45`.** One character, U+0027 to U+2019, in « Faites d'Ilya le vôtre ».

**Step 3. The three `i18n.ts` keys.** `:1188`, `:1609`, `:1610`: the same one-character repair in
each French value. **Check each against its pinned tests before and after**; two are accessibility
labels and a pin on the literal will fail.

**Step 4. The two em dashes in the install prompt.** `InstallPrompt.svelte:36` and `:46`: split each
sentence in two. **Draft, English:** *"Install Ilya on this device for your own persistent
workspace. It works offline too."* **The French reaches Dann as a marked draft** and is not written
by this lane.

**Step 5, AFTER LANE 100 MERGES. The three labels a singer sees.**
- `src/app.html:45`: replace the dash. **Move row 137's done-when 6 pin in the same commit**, and
  name the test file you changed.
- `static/manifest.webmanifest:2`: replace the dash. **Say in the report whether a changed manifest
  name requires a reinstall to take effect on an already-installed Ilya**; the desk does not know and
  it bears on whether anyone sees the repair.
- `i18n.ts:2573`, `app.title`: replace the dash in both languages. **The French goes to Dann with
  step 4's.**

**Step 6. The gates.** Gate 3, gate 4, gate 5, and `node scripts/ratchets.mjs`. **Confirm before you
start that neither reading document is under the size ratchet by name**, because both are large and a
character-for-character replacement does not change a line count.

**Nothing here changes how any number is computed.**

## What is Dann's

**Three French drafts for his sitting:** `InstallPrompt.svelte:46`, `app.title`'s French, and
whatever French name the manifest should carry if he wants one. **The apostrophe repair needs no
ruling**, because it changes no word and corrects a character to a standard he has ruled twice.

**One question the desk is NOT putting to him and has decided instead**, DESK DEFAULT, his to
overrule: the manifest gets no French name in this lane. A web app manifest carries one name per
file, and serving a French one needs a second manifest and a language-aware link, which is a row of
its own and not a character repair.

## Out of scope, by name

**The 44 prose em dashes inside the Guide and Learn**, 16 and 28. They go to plan item B3 with the
rewrite; the sweep's memo lists every one with its line, so B3 starts from a list.

**The Guide's stale captions and figures**, which are `census-guide-figures_r1_2026-12-03.md` and B2's.

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.**

- **NOT ESTABLISHED: whether any test pins a French sentence in the two reading components.** The
  desk did not search `e2e` or `e2e-phone` for them. **Search before you edit**: a pinned literal with
  a straight apostrophe fails the moment the character changes.
- **NOT ESTABLISHED: whether a changed manifest name reaches an already-installed Ilya.** Step 5 asks
  for the answer rather than assuming it.
- **NOT ESTABLISHED: whether `routes/notation-font-lab/+page.svelte` is reachable by a singer.** Six
  hard-coded English strings there; out of scope either way.

## Done when

1. `grep -oP "(?<=\p{L})'(?=\p{L}|<)"` returns zero in `GuideContent.svelte` and `LearnContent.svelte`.
2. No French value in `i18n.ts` holds U+0027 between two letters.
3. `InstallPrompt.svelte` holds no U+0027 in a French string and no U+2014 in either language.
4. After step 5: `app.html`, `manifest.webmanifest`, and `app.title` hold no U+2014, and row 137's
   done-when 6 pin names the new string.
5. All four gates at their base figures, with the counts named.
6. The report gives the per-file count of characters changed and confirms no `<script>` block was
   touched.

## Report

Write to `docs/sessions/report-code-french-apostrophes_r1_2026-12-03.md` and commit it with the work.
