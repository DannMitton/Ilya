# Brief: the French apostrophe in the Guide and Learn, and the em dashes in their prose

r1, written by the desk 2026-12-03 03:3x. **Fable review owed before this is sent**
(`CONTRACT.md` §1 item 19). **Needs a branch from Dann.** It touches no file either running lane
owns.

**Evidence.** `memo-sonnet-em-dash-sweep_r1_2026-12-03.md`, a Sonnet sweep of every U+2014 under
`apps/web/src`, 391 occurrences in 153 files, classified as 48 prose, 54 marker, 213 comment, 76
code. **Every figure the sweep reports that this brief relies on was re-measured by the desk**, and
the two apostrophe counts below are the desk's own.

## What this is for

The Guide and Learn are the two documents a colleague reads end to end. **A singer who reads either
in French today reads the wrong apostrophe in about half of its elisions.** It is the one fault in
this brief that no reader can miss and no gate can see.

## The ruling this serves

**Dann 2026-11-02 09:02 and, said again at 09:28, transcribed as written:** *"WE ALIGN WITH OQLF.
Stop making me reconfirm this and just make it so."* (`OPEN.md`, §7). The OQLF's typography governs
Ilya's French, the apostrophe included. **And house style: no em dashes, ever.**

## What the tree holds, measured by the desk at `100163da`

**The apostrophe.** Counted with a pattern that can match nothing but an elision inside a word, a
letter on each side:

| file | straight U+0027 | typographic U+2019 |
|---|---|---|
| `GuideContent.svelte` | **243** | 230 |
| `LearnContent.svelte` | **271** | 621 |

**514 wrong characters in the two documents**, and in the Guide the wrong one is now the majority.
Examples read this session: `GuideContent.svelte:27` « ouvrir l'accès au corpus du russe chanté »;
`:45` « Les origines d'<em>Ilya</em> ne sont pas aveugles à l'ensemble plus large ».

**The em dashes in prose, 48 of them**, each inside a sentence a singer reads:

| where | count | note |
|---|---|---|
| `GuideContent.svelte` | 16 | 8 French, 8 English, hard-coded |
| `LearnContent.svelte` | 28 | 14 French, 14 English, hard-coded |
| `InstallPrompt.svelte:36`, `:46` | 2 | one English, one French, in the component's own `strings` record |
| `i18n.ts:2573`, key `app.title` | 2 | both languages; drawn only as a hidden screen-reader heading at `HeaderBar.svelte:50` |

**NOT counted and NOT touched: 54 markers**, of which 52 are lone `—` table cells in
`LearnContent.svelte` standing for "none", which is correct typography and not the construct the rule
forbids; and 213 in comments and 76 in code, regular expressions and Russian fixtures among them.

**One straight apostrophe outside those two files, and three inside `i18n.ts`:**
`InstallPrompt.svelte:45` « Faites d'<em>Ilya</em> le vôtre », the lone outlier in a block whose
every other French apostrophe is U+2019; and `i18n.ts:1188` (`upload.err.pdfJbig2`), `:1609`
(`shiftLyrics.forwardAria`), `:1610` (`shiftLyrics.backAria`).

## THE SPLIT, AND IT IS WHY THIS BRIEF HAS TWO HALVES

**The apostrophe is mechanical and lands tonight's lane. The em dash is prose and does not.**
Replacing a dash means rewriting a sentence into two, or into a colon, in a document whose French is
his to rule. **A lane that rewrites 44 sentences in the Guide and Learn is the Guide and Learn
rewrite**, which is plan item B3 and waits for the interface to be final. **So this brief builds the
apostrophe repair and the four strings outside those documents, and hands the 44 to B3.**

## The repair

**Step 1. The apostrophe, in both reading documents.** In `GuideContent.svelte` and
`LearnContent.svelte`, replace U+0027 with U+2019 **only where a letter stands on both sides**, which
is the elision and nothing else. **Do not touch an apostrophe that bounds a string, an attribute, or
anything in a `<script>` block.** The pattern `(?<=\p{L})'(?=\p{L}|<)` is the one the desk measured
with; `<` is in the look-ahead because the Guide writes « d'<em>Ilya</em> ». **Report the count you
changed in each file and show that it equals the desk's figure above, or say why it differs.**

**Step 2. `InstallPrompt.svelte:45`.** One character: U+0027 to U+2019 in « Faites d'Ilya le vôtre ».

**Step 3. The three `i18n.ts` keys.** `upload.err.pdfJbig2` (`:1188`), `shiftLyrics.forwardAria`
(`:1609`), `shiftLyrics.backAria` (`:1610`): the same one-character repair in each French value.
**Check each against its pinned tests before and after**; two of the three are accessibility labels
and a pin on the literal will fail.

**Step 4. The two em dashes outside the reading documents, which ARE in scope because they are not
prose a singer reads end to end.**
- `InstallPrompt.svelte:36` and `:46`: split each sentence in two. English today reads *"Install
  Ilya on this device for your own persistent workspace — it works offline too."* **Draft, English:**
  *"Install Ilya on this device for your own persistent workspace. It works offline too."* **The
  French reaches Dann as a marked draft** and is not written by this lane.
- `i18n.ts:2573`, `app.title`: drawn only as a hidden screen-reader heading, so no singer sees it
  and no layout moves. Replace the dash with a comma in both languages, **and the French goes to Dann
  with the rest.**

**Step 5. The gates.** Gate 3, gate 4, gate 5, and `node scripts/ratchets.mjs`. **Neither reading
document is under the size ratchet by name; confirm that before you start**, because both are large
and a character-for-character replacement does not change a line count.

**Nothing here changes how any number is computed.**

## What is Dann's

**Two French drafts, for his sitting**, both carried by step 4: `InstallPrompt.svelte:46` and
`app.title`'s French. **The apostrophe repair needs no ruling at all**, because it changes no word
and corrects a character to the standard he has already ruled twice.

## Out of scope, by name

**The 44 prose em dashes inside the Guide and Learn**, 16 and 28. They go to plan item B3 with the
rewrite, and this brief does not touch them. **The sweep's memo lists every one with its line**, so
B3 starts from a list rather than a search.

**The Guide's and Learn's stale captions and figures**, which are `census-guide-figures_r1_2026-12-03.md`
and also B2's.

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT
ESTABLISHED, establish it by reading or measuring, or report that you could not; do not fill a gap
with what is likely.

- **NOT ESTABLISHED: whether any test pins a French string in these two components.** The desk did
  not search `e2e` or `e2e-phone` for the Guide's or Learn's French sentences. **Search before you
  edit**, because a pinned literal with a straight apostrophe fails the moment the character changes.
- **NOT ESTABLISHED: whether `routes/notation-font-lab/+page.svelte` is reachable by a singer.** The
  sweep found six hard-coded English strings there and could not settle it. Out of scope either way.
- **NOT ESTABLISHED: whether the French and English dashes in the Guide and Learn sit at the same
  clause boundaries.** The sweep counted them as equal per pair but says its test counts dashes and
  not positions. B3's concern, not this lane's.

## Done when

1. `grep -oP "(?<=\p{L})'(?=\p{L}|<)"` returns zero in `GuideContent.svelte` and
   `LearnContent.svelte`.
2. No French value in `i18n.ts` holds U+0027 between two letters.
3. `InstallPrompt.svelte` holds no U+0027 in a French string and no U+2014 in either language.
4. `app.title` holds no U+2014 in either language.
5. All four gates at their base figures, with the counts named.
6. The report gives the per-file count of characters changed and confirms no `<script>` block was
   touched.

## Report

Write to `docs/sessions/report-code-french-apostrophes_r1_2026-12-03.md` and commit it with the work.
