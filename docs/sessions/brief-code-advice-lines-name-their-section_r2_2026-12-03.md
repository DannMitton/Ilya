# Brief: the advice lines name their section, not a direction

r2, written by the desk 2026-12-03 03:2x. **r1 (md5 `87b6e568`) is superseded.** Plan item A2,
second half. Fable's review of r1 is `review-fable-brief-advice-lines_r1_2026-12-03.md`
(md5 `ec6da5ef`), SEND WITH AMENDMENTS, six blocking; **all six are applied below and each is named
where it landed.** No further Fable review is owed unless Dann changes the wording in section 7.

**SEQUENCE, CORRECTED. This lane runs AFTER the rename lane, not before it.** r1 had it the other
way round, on `OPEN.md`'s older line that the rename's cost was unmeasured and the measure ran after
this lane. **The cost was measured 2026-12-02** (`INBOX.md:1090`) and the order was set the same day
as a DESK DEFAULT on his ask of 20:15, with `STATE.md:72` recording why: the rename ships ahead,
and Fable's review of the rename recommends a key list beside `EXEMPT_KEYS` that this lane later
empties. **This is tether 17 applied to r1's own author: I quoted a ruling without checking what had
amended it.** (Fable blocker 5.)

**The rename lane is parked on Dann's French**, three blockers in
`review-fable-brief-controls-and-ipa-rename-r3_r1_2026-12-02.md`, so neither half of A2 ships
before his next sitting. **This brief is therefore written and held, not sent.**

**Read for this brief, this session, from `Shane` at `100163da`:** `apps/web/src/lib/i18n.ts`
1031 to 1034, 1505 to 1507, 2066 to 2081; `apps/web/src/lib/analysis/placeholder-line.ts` 50, 64,
73, 97; `apps/web/src/lib/lane68-strings.test.ts` whole, 32 lines;
`apps/web/src/lib/analysis/placeholder-line.test.ts` 30 to 72;
`apps/web/src/lib/retired-names.test.ts` 35 to 44;
`apps/web/src/lib/components/Reading/GuideContent.svelte` 114, 115, 124, 125, 424, 425, 434, 435;
`docs/memory/OPEN.md` sections THE DRAWER ADVICE IS DEVICE-DEPENDENT and THE NAME OF THE CONTROL
SURFACE, whole; `docs/memory/INBOX.md` lines 931 and 1090; `docs/memory/STATE.md` line 72.

## What these lines are for

A singer whose voice is not yet personal reads one sentence on MELODY or on INSIGHTS telling her
that some of her vowels rest on placeholder values, that findings resting on them are drawn
differently, and where to go to fix it. The last clause is the only part that sends her anywhere, so
it is the only part that can be wrong about the thing in front of her. On a phone it is wrong today:
it names a surface that opens from the bottom edge and calls it the one on the left.

## The ruling this serves

**Dann 2026-11-18 22:35, transcribed as written** (`OPEN.md`, THE DRAWER ADVICE IS
DEVICE-DEPENDENT): *"Yes, I lkilke not namingthe Drqawe in the instricutsion, but rather naming the
section. That's really good. And that way the user finds themselves searching for header titles
that are apparent in the coloured section headings. I love it!"*

**Applied by him at 00:01, transcribed as written** (`OPEN.md`, item 5): *"Oh yes, my goodness. If
specific section names are the better direction (mnore clarioty, easier to find) then by all emans
update to use them!"*

**And carried out for the INSIGHTS pair already, ratified by him 2026-11-20 00:33** (`INBOX.md:931`,
his word *"Ratified"*): `placeholder.line.belowCore` and `placeholder.line.belowCoreOne` lost the
direction, *"You can add new fry samples anytime in VOICE."* and « ... dans VOIX. », with « dans
VOIX » adopted from `insights.method.noScore.samples`, `insights.method.noScore.none`, and his own
`placeholder.borrowing`. **Nothing was coined then and nothing is coined here.** That record also
says the MELODY twins ride in the next wording lane. **This is that lane.** (Fable blocker 4: r1
cited 2026-11-18 13:56, which is the wrong ratification.)

## What the tree holds today, measured

**Six keys still carry the direction.**

| line | key | the clause that has to change |
|---|---|---|
| 2069 | `placeholder.line.many` | `through the DRAWER on the left` / « depuis le TIROIR de gauche » |
| 2070 | `placeholder.line.one` | the same |
| 2077 | `placeholder.line.markup.many` | the same |
| 2078 | `placeholder.line.markup.one` | the same |
| 2079 | `placeholder.line.markup.belowCore` | the same, in the final sentence |
| 2080 | `placeholder.line.markup.belowCoreOne` | the same, in the final sentence |

**Two keys are already right and are not touched:** `:2072` and `:2073`, by the 2026-11-20
ratification above.

**Four keys the project record lists for this item are gone or already done**, so the ruling's
eleven lines are six: `paper.empty` and `paper.empty.mobile` were replaced 2026-11-19 by
`paper.blank` (`:1032`) and `paper.blank.ask` (`:1034`), which name INPUT and carry no direction, as
the comment at `:1031` records; `profile.provisional.sentenceSingular` (`:1506`) and
`sentencePlural` (`:1507`) already read *"set it in VOICE"* and « réglez-la dans VOIX »;
`profile.provisional.noneMessage` returns nothing from a tree-wide grep of `apps/web/src`.

**Which page draws which family.** `placeholder-line.ts:73` builds the prefix as `placeholder.line`
for INSIGHTS and `placeholder.line.markup` for MELODY.

**Fable verified this census independently**, searching nineteen pointer forms in both languages
across `src`, `e2e`, and `e2e-phone`, and found the same six and no others in `i18n.ts`.

## The asymmetry, and it is the cheapest half of the work

`lane68-strings.test.ts:10` and `:11` define ONE builder for this sentence in each language, with
the pointer as its third argument and the direction as its DEFAULT. Lines 16 and 17 pass `'in
VOICE'` and `'dans VOIX'` for INSIGHTS. Lines 18 and 19 pass nothing and take the default for
MELODY. **One sentence, one builder, two endings, on two pages he has asked to present consistently
four times**, the fourth on 2026-11-22 02:20 (`CONTRACT.md` §8, the rendered-pages bullet).

## The repair

**Step 1. The two MELODY `belowCore` keys take the ending INSIGHTS already carries.** In `i18n.ts`,
at `:2079` and `:2080`, edit the final sentence in place so each ends *"You can add new fry samples
anytime in VOICE."* and « ... à tout moment dans VOIX. ». Change nothing else in either string, the
hollow-or-dashed clause included. **Take the replacement text by copying the bytes from `:2072` and
`:2073`; do not retype it.** Those two differ from these two only by `hollow or ` / « évidés ou »
and the pointer clause, which Fable confirmed against both the decoded and the raw source.

**Step 2. The four `many` and `one` keys take the same pointer.** At `:2069`, `:2070`, `:2077`, and
`:2078`, replace `through the DRAWER on the left` with `in VOICE`, and « depuis le TIROIR de gauche »
with « dans VOIX ». **Edit in place with an anchored replacement of that clause alone. Do not retype
either sentence.** The surrounding French holds U+2019 in « jusqu'à », « l'échantillonniez » and
« qui en dépendent », and a retyped line will carry U+0027 and paste in silently. (Fable blocker 3:
r1's own quotation of the proposed French carried U+0027 in « jusqu'à ». The characters to type in
this step are only `in VOICE` and « dans VOIX »; everything else is moved, not written.)

**Step 3. The builders lose their defaults, so no call site can inherit a direction again.** In
`lane68-strings.test.ts:10` and `:11`, remove the default value of the `where` parameter, making it
required, and pass `'in VOICE'` and `'dans VOIX'` explicitly at `:18` and `:19` as `:16` and `:17`
already do. **This is what makes done-when 1 reachable**; r1 left the literals alive as defaults and
asked for a grep that would still find them. (Fable blocker 1.)

**Step 4. The eight assertions in `placeholder-line.test.ts` move with the strings**, at `:34`,
`:39`, `:44`, `:49`, `:54`, `:59`, `:64`, and `:69`. Each holds the sentence as a literal in one
language; change the clause in each and nothing else in the file.

**Step 5. One new assertion, and it is the one that keeps the two pages honest.** Add one `it` to
`lane68-strings.test.ts` asserting that `placeholder.line.markup.belowCore` and
`placeholder.line.belowCore` differ only by `hollow or ` against nothing and « évidés ou » against
nothing, and the same for the `belowCoreOne` pair. **Gate 4's count therefore moves from `7123
passed | 1 skipped (7124)` to `7124 passed | 1 skipped (7125)`**, one test, and no other movement is
accepted. (Fable blocker 2: r1 forbade adding a test and asked for this assertion in the same
breath, and named no file for it. r1's done-when 2 also named only one of the two pairs.)

**Step 6. The gates.** Gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web
test`, gate 5 `pnpm --filter @ilya/score-parser test`, and `node scripts/ratchets.mjs`. Baselines at
`100163da`: gate 3 `found 0 errors and 12 warnings in 5 files`, gate 4 as above, gate 5 `913 passed
| 5 skipped (918)`. **These baselines are the desk's reading of tonight's two lane prompts and the
ship script, NOT a gate this desk ran.** Confirm each at your own base before you trust a delta.

**Nothing here changes how any number is computed**, so the computation-sites line (`CONTRACT.md`
§4) is omitted by its own condition.

## 7. The wording, and one word of it is his

**Step 1 asks him nothing.** Its text is ratified and copied.

**Step 2's clause has two ratified forms and they differ by one word.** `i18n.ts:2072` and the
2026-11-20 ratification give *"anytime in VOICE"* and « à tout moment dans VOIX ». The walk's own
worked example for MELODY's line, at `OPEN.md:4101`, reads *"anytime from VOICE"* and « à tout
moment depuis VOIX ». **This brief uses `in` and « dans », because that is the form in the file and
the form he ratified**, and it names the other so he is not choosing blind. **One word, at his
sitting, and the lane does not wait on it**: if he prefers `from` / « depuis », it is a second
anchored replacement in the same six strings. (Fable blocker 4, second half.)

**Nothing is coined.** Agreement checked against its referent: VOIX is the section's printed name,
standing alone without an article, so it takes no agreement, and the verb « faire » is untouched.
**Glossary source:** `i18n.ts:2072` and `:2073`, and through them
`insights.method.noScore.samples`, `insights.method.noScore.none`, and `placeholder.borrowing`, as
`INBOX.md:931` records.

## Out of scope, by name

**The CONTROLS and « LES COMMANDES » rename**, which runs first and is parked on his French.

**The Guide's own captions, and this brief records a correction the rename lane needs.**
`GuideContent.svelte` holds **28 case-insensitive occurrences of Drawer or Tiroir**, measured this
session, in alt texts, figcaptions and body paragraphs a singer reads, including `:114`, `:115`,
`:124`, `:125`, `:424`, `:425`, `:434`, and `:435`. **`INBOX.md:1090` records that
`GuideContent.svelte` has none**, which is wrong; a rename lane trusting that line would leave the
Guide calling the surface the Drawer in both languages. The same line's other figures hold:
`LearnContent.svelte` has nine, which this session confirms. **Those captions belong to the rename
lane and to plan item B2, not here**, and several of them are stale in ways no rename fixes: `:425`
still names the retired tab "Fit" and "the WYSIWYG Paper", and `:115` and `:425` still give the
three sections as Metadata, Analysis and Notation. (Fable blocker 6, widened by this desk's own
measure.)

**`EXEMPT_KEYS` and the key list beside it.** `retired-names.test.ts:39-43` holds three exempt keys
today. Fable's review of the rename recommends that the rename add a key list beside it which this
lane then empties. **If the rename lane has landed that list, empty it in this lane and say so in
the report. If it has not, there is nothing to empty and the report says that instead.** (Fable
blocker 5, second half.)

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT
ESTABLISHED, establish it by reading or measuring, or report that you could not; do not fill a gap
with what is likely.

- **NOT ESTABLISHED: whether fry sampling is reached under the VOICE heading on the screen.** The
  name exists (`i18n.ts:163`, `Drawer.svelte:560`), and VOICE is read off the ratified precedent at
  `:2072` rather than off a screen. Neither this desk nor Fable opened the running app for it. A
  lane that finds fry sampling under another heading reports it and stops.
- **NOT ESTABLISHED: whether VOICE in these page lines is drawn as a link.** `INBOX.md:931` says it
  is a link on the blank page; nothing says it is one here.
- **SETTLED since r1:** no Playwright spec asserts these sentences. Fable searched `e2e` and
  `e2e-phone`; the one hit, `core-loop.test.ts:43`, is a comment about the retired `paper.empty`.

## Done when

1. A grep of `apps/web/src` for `DRAWER on the left` and for `TIROIR de gauche` returns nothing.
2. The assertion of step 5 passes for both pairs.
3. Gate 3 at `found 0 errors and 12 warnings in 5 files`, gate 4 at exactly baseline plus one, gate
   5 unchanged, ratchets exit 0.
4. The report prints the final clause of all six keys in both languages, copied out of the file
   rather than retyped, and says whether a key list beside `EXEMPT_KEYS` existed to be emptied.

## Report

Write to `docs/sessions/report-code-advice-lines_r1_2026-12-03.md` and commit it with the work.
