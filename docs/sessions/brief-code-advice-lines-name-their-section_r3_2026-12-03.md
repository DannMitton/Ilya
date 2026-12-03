# Brief: the advice lines name their section, not a direction

r3, written by the desk 2026-12-03 03:5x. **r1 (md5 `87b6e568`) and r2 (md5 `68233115`) are
superseded.** Plan item A2, second half.

**Reviews answered.** Fable on r1: `review-fable-brief-advice-lines_r1_2026-12-03.md`
(md5 `ec6da5ef`), SEND WITH AMENDMENTS, six blocking. Fable's delta on r2:
`review-fable-brief-advice-lines-r2_r1_2026-12-03.md` (md5 `f2122e2b`), SEND WITH AMENDMENTS, two
new blocking and the fifth of the six left PARTLY CLOSED. **All eight are applied here and each is
named where it landed.** Three figures the desk published were wrong and are corrected below.

**THE KEYS GOVERN, NOT THE LINE NUMBERS.** Every citation in this brief names a key; the line
numbers beside them were read at `100163da` and the rename lane moves them. **Find each string by its
key and verify the key before you edit.** `QUEUE.md:113` still cites the MELODY twins at
`i18n.ts:2058-2059`, where they now sit at `:2077` and `:2078`, which is what happens to a line
number in this file. (Fable r2 blocker 5, second half.)

## Sequence, and it decides when this runs

**This lane runs AFTER the rename lane.** The rename's cost was measured 2026-12-02
(`INBOX.md:1090`) and the order was set the same day as a DESK DEFAULT on his ask of 20:15, with
`STATE.md:72` recording why. **r1 had it the other way round, on `OPEN.md`'s older line that the
measure ran after this lane: tether 17 applied to r1's own author.**

**The rename lane is parked on Dann's French**, three blockers in
`review-fable-brief-controls-and-ipa-rename-r3_r1_2026-12-02.md`, so neither half of A2 ships before
his next sitting. **This brief is written and held, not sent.**

## What these lines are for

A singer whose voice is not yet personal reads one sentence on MELODY or on INSIGHTS telling her
that some of her vowels rest on placeholder values, that findings resting on them are drawn
differently, and where to go to fix it. The last clause is the only part that sends her anywhere, so
it is the only part that can be wrong about the thing in front of her. On a phone it is wrong today:
it names a surface that opens from the bottom edge and calls it the one on the left.

## The ruling this serves

**Dann 2026-11-18 22:35, transcribed as written** (`OPEN.md`, THE DRAWER ADVICE IS
DEVICE-DEPENDENT): *"Yes, I lkilke not namingthe Drqawe in the instricutsion, but rather naming the
section. That's really good. And that way the user finds themselves searching for header titles that
are apparent in the coloured section headings. I love it!"*

**Applied by him at 00:01, transcribed as written** (`OPEN.md`, item 5): *"Oh yes, my goodness. If
specific section names are the better direction (mnore clarioty, easier to find) then by all emans
update to use them!"*

**Carried out for the INSIGHTS pair, ratified by him 2026-11-20 00:33** (`INBOX.md:931`, his word
*"Ratified"*): `placeholder.line.belowCore` and `placeholder.line.belowCoreOne` lost the direction,
*"You can add new fry samples anytime in VOICE."* and « ... dans VOIX. », with « dans VOIX » adopted
from `insights.method.noScore.samples`, `insights.method.noScore.none`, and his own
`placeholder.borrowing`. **Nothing was coined then and nothing is coined here.**

**THAT RATIFICATION WAS SCOPED TO THOSE TWO KEYS, AND THE MELODY TWINS WERE LEFT ON PURPOSE.** The
commit body of `594de275` reads: *"Those two keys only; the MELODY twins keep their wording. The two
pins move with the strings."* **The twins were handed forward as a DESK DEFAULT, his to overrule**,
at `QUEUE.md:113`: his words named only the INSIGHTS keys, his stated reason covers both, so the
twins ride in the next wording lane. **This is that lane.** (Fable r1 blocker 4: r1 cited
2026-11-18 13:56, the wrong ratification. Fable r2, mis-citation: r2 then credited `INBOX.md:931`
with the twins sentence, which is in the commit body and in `QUEUE.md:113`, not there.)

## What the tree holds today, measured

**Six keys still carry the direction**, read at `100163da`:

| key | line at `100163da` | the clause that has to change |
|---|---|---|
| `placeholder.line.many` | 2069 | `through the DRAWER on the left` / « depuis le TIROIR de gauche » |
| `placeholder.line.one` | 2070 | the same |
| `placeholder.line.markup.many` | 2077 | the same |
| `placeholder.line.markup.one` | 2078 | the same |
| `placeholder.line.markup.belowCore` | 2079 | the same, in the final sentence |
| `placeholder.line.markup.belowCoreOne` | 2080 | the same, in the final sentence |

**Two keys are already right and are not touched by step 1 or 2:** `placeholder.line.belowCore` and
`placeholder.line.belowCoreOne`, by the 2026-11-20 ratification. **Section 7 is the one case that
could reach them.**

**Four keys the project record lists for this item are gone or already done**, so the ruling's
eleven lines are six: `paper.empty` and `paper.empty.mobile` were replaced 2026-11-19 by
`paper.blank` and `paper.blank.ask`, which name INPUT and carry no direction;
`profile.provisional.sentenceSingular` and `sentencePlural` already read *"set it in VOICE"* and
« réglez-la dans VOIX »; `profile.provisional.noneMessage` returns nothing from a tree-wide grep of
`apps/web/src`.

**Which page draws which family.** `placeholder-line.ts:73` builds the prefix as `placeholder.line`
for INSIGHTS and `placeholder.line.markup` for MELODY. **Seen on the running preview this session**
(`walk-desk-blank-states_r1_2026-12-03.md`): MELODY's blank page draws a NOTES block and INSIGHTS'
does not, which is `BlankState.svelte:16` and `:40` by design, not a defect.

**Fable verified this census twice**, nineteen pointer forms in both languages across `src`, `e2e`,
and `e2e-phone`, and found the same six and no others.

## The asymmetry, and it is the cheapest half of the work

`lane68-strings.test.ts:10` and `:11` define ONE builder for this sentence in each language, with
the pointer as its third argument and the direction as its DEFAULT. Lines 16 and 17 pass `'in
VOICE'` and `'dans VOIX'` for INSIGHTS. Lines 18 and 19 pass nothing and take the default for
MELODY. **One sentence, one builder, two endings, on two pages he has asked to present consistently
four times**, the fourth on 2026-11-22 02:20 (`CONTRACT.md` §8). **Fable confirmed there is no third
call site**, so removing the default touches those four lines and nothing else.

## The repair

**Step 1. The two MELODY `belowCore` keys take the ending INSIGHTS already carries.** Edit the final
sentence of `placeholder.line.markup.belowCore` and `placeholder.line.markup.belowCoreOne` in place
so each ends *"You can add new fry samples anytime in VOICE."* and « ... à tout moment dans
VOIX. ». Change nothing else, the hollow-or-dashed clause included. **Copy the replacement bytes
from `placeholder.line.belowCore` and `placeholder.line.belowCoreOne`; do not retype them.** Fable
verified in raw bytes that each pair differs only by the key name, `hollow or ` / « évidés ou », the
escaped French insert, and the pointer clause.

**Step 2. The four `many` and `one` keys take the same pointer.** Replace `through the DRAWER on the
left` with `in VOICE`, and « depuis le TIROIR de gauche » with « dans VOIX », by an anchored
replacement of that clause alone. **Do not retype either sentence.** The surrounding French holds
U+2019 in « jusqu'à » and « l'échantillonniez », and a retyped line carries U+0027 and pastes in
silently. **The characters you type in this step are only `in VOICE` and « dans VOIX »; the replaced
clause holds no apostrophe, so nothing else is at risk.** (Fable r1 blocker 3. Fable r2 also
corrected r2's own list: « qui en dépendent » holds no apostrophe, and r2 printed U+0027 three times
in quoted French, which this revision does not repeat as paste targets.)

**Step 3. The builders lose their defaults.** In `lane68-strings.test.ts:10` and `:11`, make the
`where` parameter required, and pass `'in VOICE'` and `'dans VOIX'` explicitly at `:18` and `:19` as
`:16` and `:17` already do. **This is what makes done-when 1 reachable.** (Fable r1 blocker 1.)

**Step 4. The eight assertions in `placeholder-line.test.ts` move with the strings**, at `:34`,
`:39`, `:44`, `:49`, `:54`, `:59`, `:64`, and `:69`. Change the clause in each and nothing else.

**Step 5. One new assertion.** Add one `it` to `lane68-strings.test.ts` asserting that
`placeholder.line.markup.belowCore` and `placeholder.line.belowCore` differ only by `hollow or `
against nothing and « évidés ou » against nothing, and the same for the `belowCoreOne` pair.
(Fable r1 blocker 2.)

**Step 6. The list the rename may have left you, and its pin.** Fable's review of the rename
recommends that the rename ship a constant beside `EXEMPT_KEYS` holding these six keys, with **a
test pinning its length at 6**, and a comment saying this lane deletes it
(`review-fable-brief-controls-and-ipa-rename-r3_r1_2026-12-02.md:76`; the name `OWED_TO_ADVICE_LANE`
is Fable's coinage, not Dann's). **Two cases, and the report says which one it met:**

- **The list is there.** Delete the constant AND the test that pins its length. Both go, or gate 4
  fails on an empty list pinned at 6.
- **The list is not there**, because the rename shipped without Fable's recommendation. Nothing to
  delete; say so.

**Step 7. The gates, and the arithmetic of the count.** Gate 3 `pnpm --filter @ilya/web check`,
gate 4 `pnpm --filter @ilya/web test`, gate 5 `pnpm --filter @ilya/score-parser test`, and `node
scripts/ratchets.mjs`.

**Gate 4's movement depends on step 6 and it is not plus one in both cases:**

- **List present:** step 5 adds one test and step 6 deletes one, so the count returns to the base
  the rename left. **Net zero.**
- **List absent:** step 5 adds one and nothing is deleted. **Net plus one.**

**Take your own base before you trust either.** The figures the desk read tonight at `100163da` were
gate 3 `found 0 errors and 12 warnings in 5 files`, gate 4 `7123 passed | 1 skipped (7124)`, gate 5
`913 passed | 5 skipped (918)`, **and the rename lane moves all three before you start, so they are
context and not your baseline.** (Fable r2 blocker NB1, and blocker 5's remainder: r2 printed
absolute counts the rename will move.)

**Nothing here changes how any number is computed.** A grep of `CONTRACT.md` for the
computation-sites phrase returns nothing by Fable's search, so this brief states the condition
rather than citing a section: no step changes a computation, so no site list is owed.

## 7. The wording, and one word of it is his, with its true cost

**Step 1 asks him nothing.** Its text is ratified and copied.

**Step 2's clause has two ratified forms differing by one word.** `placeholder.line.belowCore` and
the 2026-11-20 ratification give *"anytime in VOICE"* and « à tout moment dans VOIX ». The walk's
worked example for MELODY's line, at `OPEN.md:4101`, reads *"anytime from VOICE"* and « à tout
moment depuis VOIX ». **This brief uses `in` and « dans », because that is the form in the file and
the form he ratified**, and it names the other so he is not choosing blind.

**THE COST OF `from` IS EIGHT STRINGS, NOT SIX, AND r2 PRICED IT WRONG.** If he prefers `from` /
« depuis », the two ratified INSIGHTS keys must move with the six, because step 5 asserts that each
MELODY key differs from its INSIGHTS twin only by `hollow or `; changing the MELODY side alone turns
that assertion red. **So the real choice is between three things, and all three are his:**

1. **`in` across all eight**, which is today's state plus the six this lane changes. No ratified text
   reopens.
2. **`from` across all eight**, which reopens the two strings he ratified on 2026-11-20 and needs
   his word on both languages again.
3. **The two pages split**, MELODY on one word and INSIGHTS on the other, which is the thing he has
   asked four times to avoid.

**The lane does not wait on this.** It builds option 1, and option 2 is a second anchored
replacement in eight strings rather than six. (Fable r2 blocker NB2.)

**Nothing is coined.** Agreement checked against its referent: VOIX is the section's printed name,
standing alone without an article, so it takes no agreement, and the verb « faire » is untouched.
**Glossary source:** `placeholder.line.belowCore` and its twin, and through them
`insights.method.noScore.samples`, `insights.method.noScore.none`, and `placeholder.borrowing`, as
`INBOX.md:931` records.

## Out of scope, by name

**The CONTROLS and « LES COMMANDES » rename**, which runs first and is parked on his French.

**The Guide's own captions, and the desk corrects its own figure here.** `GuideContent.svelte` holds
**33 occurrences of Drawer or Tiroir on 28 lines** (31 capitalized, 2 lower-case, 0 upper-case), and
`LearnContent.svelte` holds **13 on 9 lines, every one in capitals**, measured at `100163da` with
`grep -o | wc -l`. **r2 gave 28 occurrences, which is the line count**, and `INBOX.md:1090`'s "nine
occurrences in `LearnContent.svelte`" is the same error. **`INBOX.md:1090` also records that
`GuideContent.svelte` carries none, which is wrong, and the rename lane does not rely on it**:
`brief-code-controls-and-ipa-rename_r3_2026-12-02.md:154` carries "Step 3b, the GUIDE's thirty-one
occurrences", and the rename review's amendment 15 already orders the stale line struck. **So the
record line is wrong and nothing was at risk from it.** Those captions belong to the rename lane and
to plan item B2.

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT
ESTABLISHED, establish it by reading or measuring, or report that you could not; do not fill a gap
with what is likely.

- **NOT ESTABLISHED: whether fry sampling is reached under the VOICE heading on screen.** The name
  exists (`i18n.ts:163`, `Drawer.svelte:560`), and the desk saw VOICE as the DRAWER's fifth section
  on the running preview this session, but did not open it. A lane that finds fry sampling under
  another heading reports it and stops.
- **NOT ESTABLISHED: whether VOICE in these page lines is drawn as a link.** `INBOX.md:931` says it
  is a link on the blank page, and the desk saw VOICE and INPUT drawn as links inside the blank
  squircle this session. Nothing says it is one inside these six sentences.
- **NOT ESTABLISHED: the final shape of the key list and its pin**, which is the rename lane's to
  settle. Step 6 covers both outcomes.
- **SETTLED: no Playwright spec asserts these sentences.** Fable searched `e2e` and `e2e-phone`; the
  one hit, `core-loop.test.ts:43`, is a comment about the retired `paper.empty`.

## Done when

1. A grep of `apps/web/src` for `DRAWER on the left` and for `TIROIR de gauche` returns nothing.
2. Step 5's assertion passes for both pairs.
3. Gate 3 at `found 0 errors and 12 warnings in 5 files`; gate 4 at the arithmetic of step 7, with
   the case named; gate 5 unchanged; ratchets exit 0.
4. The report prints the final clause of all six keys in both languages, copied out of the file
   rather than retyped, and says which of step 6's two cases it met.

## Report

Write to `docs/sessions/report-code-advice-lines_r1_2026-12-03.md` and commit it with the work.
