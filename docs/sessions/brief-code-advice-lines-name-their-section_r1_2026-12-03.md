# Brief: the advice lines name their section, not a direction

r1, written by the desk 2026-12-03 02:4x. Plan item A2, first half. **Fable review owed before this
is sent to a lane** (`CONTRACT.md` §1 item 19). **Needs a branch from Dann**; it touches no file
either running lane owns.

**Read for this brief, this session, from `Shane` at `100163da`:** `apps/web/src/lib/i18n.ts`
lines 1031 to 1034, 1505 to 1507, and 2066 to 2081; `apps/web/src/lib/analysis/placeholder-line.ts`
lines 50, 64, 73, 97; `apps/web/src/lib/lane68-strings.test.ts` whole, 32 lines;
`apps/web/src/lib/analysis/placeholder-line.test.ts` lines 30 to 72; `docs/memory/OPEN.md`
sections THE DRAWER ADVICE IS DEVICE-DEPENDENT and THE NAME OF THE CONTROL SURFACE, whole.

## What these lines are for

A singer whose voice is not yet personal reads one sentence on MELODY or on INSIGHTS telling her
that some of her vowels rest on placeholder values, that findings resting on them are drawn
differently, and where to go to fix it. The last clause is the only part of the sentence that sends
her anywhere, so it is the only part that can be wrong about the thing in front of her. On a phone
it is wrong today: it names a surface that opens from the bottom edge and calls it the one on the
left.

## The ruling this serves

**Dann 2026-11-18 22:35, transcribed as written** (`OPEN.md`, THE DRAWER ADVICE IS
DEVICE-DEPENDENT): *"Yes, I lkilke not namingthe Drqawe in the instricutsion, but rather naming the
section. That's really good. And that way the user finds themselves searching for header titles
that are apparent in the coloured section headings. I love it!"*

**Applied by him at 00:01, transcribed as written** (`OPEN.md`, item 5 of the walk's rulings): *"Oh
yes, my goodness. If specific section names are the better direction (mnore clarioty, easier to
find) then by all emans update to use them!"*

The rule those two settle: a line that tells the singer where to go names the labelled section,
which is printed on screen in its own coloured heading. No position word, on any device.

## What the tree holds today, measured

**Six keys still carry the direction.** Each is one `i18n.ts` entry holding English and French.

| line | key | the clause that has to change (EN / FR) |
|---|---|---|
| 2069 | `placeholder.line.many` | `through the DRAWER on the left` / « depuis le TIROIR de gauche » |
| 2070 | `placeholder.line.one` | the same |
| 2077 | `placeholder.line.markup.many` | the same |
| 2078 | `placeholder.line.markup.one` | the same |
| 2079 | `placeholder.line.markup.belowCore` | the same, in the final sentence |
| 2080 | `placeholder.line.markup.belowCoreOne` | the same, in the final sentence |

**Two keys are already right and are not touched:** `placeholder.line.belowCore` (`:2072`) and
`placeholder.line.belowCoreOne` (`:2073`) end *"You can add new fry samples anytime in VOICE."* and
« ... à tout moment dans VOIX. », ratified 2026-11-18 13:56.

**Four of the twelve keys the record lists for this item are gone or already done**, so the
ruling's eleven lines are six:

- `paper.empty` and `paper.empty.mobile` do not exist in the tree. They were replaced 2026-11-19 by
  `paper.blank` (`:1032`) and `paper.blank.ask` (`:1034`), which name INPUT and carry no direction;
  `i18n.ts:1031`'s own comment records the replacement and says the pair it replaced "sent the
  singer to a DRAWER by a direction".
- `profile.provisional.sentenceSingular` (`:1506`) and `sentencePlural` (`:1507`) already read
  *"set it in VOICE"* and « réglez-la dans VOIX », ratified 2026-11-19 09:25 and 2026-11-20 17:17,
  per the comment at `:1505`.
- `profile.provisional.noneMessage` returns nothing from a tree-wide grep of `apps/web/src`.

**Which page draws which family.** `placeholder-line.ts:73` builds the key prefix as
`placeholder.line` for INSIGHTS and `placeholder.line.markup` for MELODY, so the `.markup` four are
MELODY's and the other two are INSIGHTS'.

## The asymmetry this exposes, and it is the cheapest half of the work

`lane68-strings.test.ts:10` and `:11` define ONE builder for this sentence in each language, with
the pointer as its third argument and `through the DRAWER on the left` / « depuis le TIROIR de
gauche » as the default. Lines 16 and 17 pass `'in VOICE'` and `'dans VOIX'` for INSIGHTS. Lines 18
and 19 pass nothing and take the default for MELODY. **One sentence, one builder, two endings, on
the two pages Dann has asked four times to present consistently.** The repair for that pair is to
pass the arguments the INSIGHTS pair already passes: no new English, no new French, nothing coined.

## The repair

**Step 1. The two MELODY `belowCore` keys take the ending INSIGHTS already uses.** In `i18n.ts`,
`placeholder.line.markup.belowCore` (`:2079`) and `placeholder.line.markup.belowCoreOne` (`:2080`):
replace the final sentence's ending so that each reads *"You can add new fry samples anytime in
VOICE."* and « Vous pouvez ajouter de nouveaux échantillons en friture vocale à tout moment dans
VOIX. ». Change nothing else in either string, the hollow-or-dashed clause included. **The target
text is character for character the text at `:2072` and `:2073`, which is ratified**; take it from
there rather than retyping it.

**Step 2. The four `many` and `one` keys take the drafted clause.** In `i18n.ts` at `:2069`,
`:2070`, `:2077`, and `:2078`, replace `through the DRAWER on the left` with `in VOICE`, and
« depuis le TIROIR de gauche » with « dans VOIX ». Each sentence otherwise stands as written,
including the trailing clause about dashed or hollow findings. The result at `:2069` reads:

> Your {vowels} use placeholder values until you sample them in vocal fry, which you can do anytime
> in VOICE. Findings that rest on a placeholder are drawn dashed.

« Vos voyelles {vowels} reposent sur des valeurs par défaut jusqu'à ce que vous les échantillonniez
en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui en dépendent
sont tracés en pointillé. »

**Step 3. The pins move in the same commit.** Two files hold the literal and both fail otherwise.

- `src/lib/lane68-strings.test.ts:18` and `:19`: give the `.markup.belowCore` pair the same third
  argument the pair above it uses, `'in VOICE'` and `'dans VOIX'`.
- `src/lib/analysis/placeholder-line.test.ts`, eight assertions at `:34`, `:39`, `:44`, `:49`,
  `:54`, `:59`, `:64`, and `:69`: each holds the sentence as a literal in one language. Change the
  clause in each to match the new strings, and change nothing else in the file.

**Step 4. The gates.** Gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test`,
gate 5 `pnpm --filter @ilya/score-parser test`, and `node scripts/ratchets.mjs`. Baselines at
`100163da`, read tonight from the ship script and this session's measures: gate 3 `found 0 errors
and 12 warnings in 5 files`, gate 4 `7123 passed | 1 skipped (7124)`, gate 5 `913 passed | 5
skipped (918)`. **No test is added by this brief and none is removed, so gate 4's count does not
move.** If it moves, stop and report.

**Nothing in this brief changes how any number is computed**, so the computation-sites line
(`CONTRACT.md` §4) is omitted by its own condition.

## The French, and what is Dann's

**Step 1 reaches him as nothing.** Its French is already in the file and already ratified; the step
copies it from `:2072` and `:2073`.

**Step 2 reaches him as a marked draft**, built from the file's existing French as `CONTRACT.md` §7
requires. The phrase « à tout moment dans VOIX » is taken from `i18n.ts:2072`, ratified by him
2026-11-18 13:56; the only act is swapping « depuis le TIROIR de gauche » for « dans VOIX » inside
a sentence he has already read. **Nothing is coined.** Agreement checked against its referent: VOIX
is the section's printed name, standing alone without an article, so it takes no agreement, and the
verb « faire » is untouched. **Glossary source:** the file's own ratified strings, named above; no
outside glossary was opened.

## Out of scope, by name

**The CONTROLS and « LES COMMANDES » rename.** Plan item A2's second half. `OPEN.md` records that
the rename's cost is NOT MEASURED and that the measure runs after this lane, because this lane cuts
what the rename has to touch. This brief does not rename the surface, does not touch
`drawer.pull` (`i18n.ts:237`), and does not touch `components/Drawer/`.

## What the lane could not establish

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT
ESTABLISHED, establish it by reading or measuring, or report that you could not; do not fill a gap
with what is likely.

- **NOT ESTABLISHED: whether VOICE is the right section for all six.** All six send the singer to
  fry sampling, and the two ratified keys at `:2072` and `:2073` send her to VOICE for exactly that,
  so VOICE is read off the ratified precedent rather than off the screen. A lane that finds fry
  sampling living under another heading reports it and stops rather than writing a section name
  that is not there.
- **NOT ESTABLISHED: whether any Playwright spec asserts these sentences.** A grep of `apps/web/e2e`
  for the literal returns one hit, `core-loop.test.ts:43`, and it is a comment about the retired
  `paper.empty`, not an assertion. Confirm with your own grep before you commit.

## Done when

1. A grep of `apps/web/src` for `DRAWER on the left` and for `TIROIR de gauche` returns nothing.
2. `t('placeholder.line.markup.belowCore', 'en')` and `t('placeholder.line.belowCore', 'en')` differ
   only in the words `hollow or dashed` against `dashed`, and their French differs only in
   « évidés ou en pointillé » against « en pointillé ». Assert this as a test, since it is the
   consistency the two pages owe each other.
3. Gate 3 at `found 0 errors and 12 warnings in 5 files`, gate 4 at `7123 passed | 1 skipped
   (7124)` plus whatever the new assertion in item 2 adds, gate 5 unchanged, ratchets exit 0.
4. The report names the clause as it stands in all six keys after the change, in both languages,
   copied out of the file rather than retyped.

## Report

Write to `docs/sessions/report-code-advice-lines_r1_2026-12-03.md` and commit it with the work.
