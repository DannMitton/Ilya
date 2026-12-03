# Brief for Fable: read lane 100 as built

r1, written by the desk 2026-12-03 04:2x from the lane's own hand-back in Dann's Chrome. **Cap 300k.
Expect about 30 minutes, most of it waiting on gates.**

**NOT ESTABLISHED beats a complete invented answer.**

## What you are reading

`cloud-lane-100`, cut from `Shane` at `8432496d`, Sonnet 5.5, built against
`brief-code-row137-page-name_r5_2026-12-03.md` (md5 `6c1d44e2`), which you cleared as a delta on r4.
**Two commits:** the code as `37a1a05` and the report as `6b7197e`,
`report-code-row137-page-name_r1_2026-12-03.md`.

Read, in this order: the lane's report; then the branch's tree; then r5. **The tree beats the report
and the report beats this brief.**

Return one of MERGE, MERGE WITH FIXES, or DO NOT MERGE, with every blocker by `path:line`.

## What this lane was ruled to deliver

**The final shape is `<composer> - <title> - <document>`, the composer spelled in the PAGE'S
language, and no identifier at all.** Three rulings of Dann's inside one hour on 2026-12-03, all
homed in `OPEN.md`: the identifier to the end in parentheses (00:30), the filename follows the page's
language (00:36), the identifier struck entirely (00:40). **English gives `Mussorgsky - Sunless 1 -
MELODY`; French gives `Moussorgski - Sunless 1 - CHANT`; the song's own title is not translated.**
**He settled the singer's agency at 00:39:** she can overwrite the proposed name.

## Nine things to check, and the first two are the ones the lane itself could not close

1. **GATE 5 WAS NOT RUN. RUN IT.** The report's "Gate 5" line gives `361 passed, 6 failed, 2 skipped
   (369 tests)` and says it "does not compare with the brief's 918, and I cannot say why". **The
   reconciliation is that those are two different suites.** Gate 5 is
   `pnpm --filter @ilya/score-parser test`, whose baseline is `913 passed | 5 skipped (918)`; what
   the lane ran and reported under that name is the Playwright chromium project. **So gate 5 has no
   figure at all on this branch.** Run it and report what it returns. **This is a blocker unless it
   is at baseline.**

2. **GATE 4'S MATCH IS ARITHMETIC, NOT A MEASUREMENT, AND THE LANE SAYS SO.** It reports `7141
   passed and 5 skipped (7146)` as the baseline 7124 plus its 22 tests, and states: "I did not get a
   clean baseline run of gates 3 or 4 before editing." **Measure gate 4 on the branch yourself**, and
   on the base `8432496d` if the two do not reconcile. The record's standing rule is that gate 4 is
   measured on the real tree and never derived.

3. **`time-signature-card` IS THE WEAKEST FLAKE CLAIM IN EITHER LANE TONIGHT.** It failed on the
   branch, passed on the baseline, and then passed on a second rerun on the branch. The lane calls it
   a flake and says it cannot prove it. **Check whether anything this lane changed is reachable from
   that spec**, and say whether the claim stands on structure. `repertoire-recedes` is the softer
   case and already fails on the base in other runs.

4. **THE PAGE HAS ONE LINE OF SPARE IN THE WHOLE FILE.** `routes/+page.svelte` is reported at 5,532
   against a ceiling of 5,533. **Read the count yourself**, and confirm the lane's own account of how
   it got there: 2 lines added, an import and one effect, and 3 removed with `handlePrint`. **r5's
   done-when 10 and the lane's prompt both forbid a deleted comment and joined statements. Verify
   both by reading the diff, not by trusting the claim.**

5. **`handlePrint` WAS DELETED AND REPLACED WITH AN INLINE `onclick={() => window.print()}`.** The
   lane says it had one caller. **Confirm that by grep**, and say whether anything is lost: a guard,
   an await, a focus move, or an analytics call that lived in the function. **A print path is a
   singer-facing path and this is the only structural change the page took.**

6. **WHERE `document.title` IS SET, AND WHY IT SURVIVES A LANGUAGE SWITCH WITH NO RELOAD.** The
   report proves the behaviour in e2e: three documents read `Mussorgsky - Without Sun, no. 1 Within
   Four Walls - TEXT`, `- MELODY`, `- INSIGHTS`, and after the switch `Moussorgski - … - TEXTE`,
   `- CHANT`, `- APERÇUS`, with LEARN and GUIDE on the static title. **Name the mechanism and say
   whether it can run on a server render or only in the browser**, and whether anything else in the
   tree also writes `document.title`.

7. **THE 22 UNIT TESTS AGAINST r5'S OWN LIST.** r5's done-when 9 names what the unit test must cover:
   three documents by two languages all six different; items 2a, 2b, 2c, 2d and 2e; the four cases of
   item 4; item 5's literal; and the tie test of the surname sibling. **Check each is present and
   says what r5 asked.** Two deserve particular attention because r5 explains why: **2b asserts
   `Stravinsky` as a LITERAL and never as "the same as each other"**, which would pass when both
   languages are wrong alike; and **2e loops over all of `COMPOSERS`** comparing the surname sibling
   with `personNameForDisplay(...).split(',')[0].trim()`, which r5 says exercises only the last-word
   branch today.

8. **TWO DONE-WHENS WERE NOT DELIVERED AND THE LANE NAMES BOTH.** Done-when 8, the screenshot of the
   browser tab's label, could not be taken because headless Chrome has no tab strip. Done-when 7, the
   vowel-space sheet's print keeping the static title with a song open, is unit-tested only.
   **Say whether either can be met inside a lane at all.** The desk's reading is that both belong to a
   real browser and are the desk's or Dann's; say if you disagree.

9. **THE BRIEF AND THE PROMPT DISAGREED ABOUT COMMITTING, AND THE LANE FOLLOWED THE PROMPT.** r5 says
   "commit nothing"; the session prompt told it to write the report and commit it with the work. It
   committed. **Say which it should have followed**, so the next brief does not carry the same
   contradiction. This is not a defect in the code.

## What is NOT yours to decide

**Anything about the name's shape.** Three rulings of his settled it inside one hour and
`CONTRACT.md` §1 item 6a forbids reopening a ratified decision. **If the built name differs from the
ruled shape, that is a blocker; if you merely prefer another shape, that is out of scope.**

**The ratchet.** `scripts/ratchets.json` is untouched and stays untouched.

## What you owe in the report

Your verdict; every blocker by `path:line`; the nine answers above, each marked read, measured, or
NOT ESTABLISHED; and a section headed "What I could not establish". **Do not report a token count for
yourself.** House style: Canadian spelling, the Oxford comma, no em dashes, sentence case headings.

Write to `docs/sessions/review-fable-lane100-as-built_r1_2026-12-03.md`.
