# Code brief: CONTROLS, « LES COMMANDES », and the IPA row, r3, 2026-12-02

**r2 (md5 `017c4d43`) is superseded and kept.** r3 adds the GUIDE, which r1 and r2 both said
carried nothing. It carries 31 occurrences. Found by the names audit
(`audit-sonnet-names-ruled-vs-tree_r1_2026-12-02.md`, row 1), measured again by the desk.

**r1 (md5 `8704a2e2`) is superseded and kept.** r2 folds in a second ruled rename the record had
already assigned to this lane and that r1 missed, and it carries a finding that changes the work:
**the station being renamed has no record in the names table**, so no guard protects it.

**THE LANE CARRIES TWO RULED RENAMES, because the record says so.** `OPEN.md:4924`, ruled by Dann
2026-11-25 01:54: *"The row that was NOTATION becomes IPA, « API ». Ruled 01:54 (\"YEs to
IPA/API\") on the desk's recommendation of plain IPA over his own IPA PREFERENCES, the reason
being that every sibling in CONTROLS is named for a thing rather than an act. The row holds seven
toggles about how the IPA is spelled. **It rides with the CONTROLS rename lane.**"*

**Serves:** group A item A2's rename half (`plan-desk-road-to-the-walk_r2_2026-12-02.md:54`),
taken ahead of the advice-lines half by a desk default of 2026-12-02 recorded in `INBOX.md`.
**Base:** `Shane` at `8a50a784`. Every citation below was read on that commit, 2026-12-02.

---

## 1. What this is for

A singer looking at her phone reads TIROIR on the surface that holds every control. A singer
using a screen reader hears « Commandes » for the same surface. **They have disagreed since
August**, and the one that is right is the one she cannot see.

`i18n.ts:253` holds `'a11y.drawer': { en: 'Controls', fr: 'Commandes' }`, **ratified 2026-08-23**
(`i18n.ts:463` records the ratification). It is the `aria-label` on the drawer's `<aside>`
(`Drawer.svelte:436`) and on Corrections' dock (`CorrectionSurface.svelte:401`).
`docs/house-style/interface-text.md:42` has been carrying it as an open flag: *"`a11y.drawer`
names the DRAWER \"Controls\" / « Commandes ». Each needs one ruling."*

**That ruling exists.** Dann ruled the visible name on 2026-11-18, 23:41 and 23:55
(`OPEN.md:4063-4065`): CONTROLS and « LES COMMANDES », one name on every device, with the whole
tree moving with it. **So this lane does not coin a name. It brings the eye into line with the
ear, three months late.**

## 2. What the singer reads today, and what she will read

| key | line | today EN | today FR | after EN | after FR |
|---|---|---|---|---|---|
| `drawer.pull` | `i18n.ts:237` | `DRAWER` | `TIROIR` | `CONTROLS` | `LES COMMANDES` |
| `drawer.collapse` | `i18n.ts:124` | `Collapse drawer` | `Réduire le tiroir` | `Collapse controls` | `Réduire les commandes` |
| `drawer.expand` | `i18n.ts:125` | `Expand drawer` | `Ouvrir le tiroir` | `Expand controls` | `Ouvrir les commandes` |
| `cosmetic.heading` | `i18n.ts:317` | `NOTATION` | `NOTATION` | `IPA` | `API` |
| `notation.heading` | `i18n.ts:339` | `NOTATION` | `NOTATION` | see step 1b | see step 1b |

`drawer.pull` is the pull's label (`Drawer.svelte:908`, which shows `drawer.paper` when raised and
`drawer.pull` when not). The other two are accessible names, so a screen reader is the only
singer who meets them, and today they say « tiroir » while the landmark beside them says
« Commandes ».

**Untouched:** `drawer.paper` (`i18n.ts:139`) and `a11y.paper` (`:256`), both already "the page"
and « la page ». `a11y.drawer` (`:253`) keeps its ratified words; a landmark name takes no
article, where the visible label does.

## 3. The names table carries grammatical gender, and the name changes gender and number

`names.ts:68-69` defines the field: *French gender of the on-screen name, for agreement checks:
m, f, m.pl, f.pl.* The drawer's record is `names.ts:267-276`:

- `:268` `nameKey: 'drawer.pull'` (unchanged; the key stays, the value moves, as with the
  2026-09-13 rename)
- `:269` `gender: 'm'` **becomes `'f.pl'`**. « le tiroir » is masculine singular; « LES
  COMMANDES » is feminine plural.
- `:271-274` `retired` **gains two patterns**, so the words can never return.

Three tests read this record (`names.ts:13-18`): `names.test.ts` checks it is well-formed;
`retired-names.test.ts` reads `retired` across `i18n.ts`, LEARN, and the contributors' legend;
`names-table.test.ts` checks it against the Names table in `ARCHITECTURE.md` and the table in
`docs/house-style/interface-text.md`.

**So the gate does the hunting.** Once the two patterns are in `retired`, anything the lane
missed fails a gate rather than reaching a singer.

## 4. Steps

### Step 0, a measure that keeps nothing

Report, with `file:line` for each: every occurrence of the words on a surface
`retired-names.test.ts` reads, by surface and language; what `retired-names.test.ts` does with a
`kind: 'bare'` pattern against a word that also appears inside another word; and whether
`\bDRAWER\b` as a bare pattern collides with any ordinary English use in the tree.

Known at writing, to confirm rather than discover: `LearnContent.svelte` carries **13
occurrences across 9 lines**, seven `DRAWER` and six `TIROIR` (`grep -o`, 2026-12-02), at `:997`,
`:2003`, `:2019`, `:2051`, `:3029`, `:3038`, `:4013`, `:4029`. `GuideContent.svelte` carries
none. The six in `i18n.ts` at `:2069`, `:2070`, `:2077`, `:2078`, `:2079`, `:2080` are the advice
strings and **belong to A2's other half, not to this lane**; the lane must not touch them, and
its retired patterns must therefore be scoped so they do not fail a gate on strings another lane
owns. **How to scope that is step 0's question**, and if the answer is that it cannot be scoped,
say so and stop: the two halves then ship together and this brief is wrong about its own size.

### Step 1, the three strings and the record

The table in section 2, plus `names.ts:269` to `'f.pl'` and two entries in `retired` at
`:271-274`, each with its `kind`, `language`, and `why` in the shape the neighbours use.

Done when: `names.test.ts`, `names-table.test.ts`, and `retired-names.test.ts` all pass, with
figures; and a test asserts `t('drawer.pull', 'fr')` is string-equal to the ratified French in
`OPEN.md`.

### Step 1b, the IPA row, and it needs a record built rather than edited

**THE STATION HAS NO RECORD IN THE NAMES TABLE.** `names.ts` holds seventeen records, and their
`nameKey` values are `tab.text`, `tab.markedScore`, `tab.insights`, `tab.learn`, `tab.guide`,
`group.piece`, `group.input`, `group.scoreMarkup`, `intake.view.poem`, `intake.view.lyrics`,
`loupe.station.corrections`, `underlay.heading`, `console.placeholder`, `drawer.pull`,
`drawer.paper`, `inspector.spot.reduction`, `inspector.spot.reconstitution` (read 2026-12-02).
**None is `cosmetic.heading`**, although `docs/house-style/interface-text.md:32` carries the row.

So **nothing would stop NOTATION returning after this rename**, where the drawer's own rename is
protected by its record. The lane builds the record: `nameKey: 'cosmetic.heading'`, the gender of
« API », the identifiers, and `retired` carrying NOTATION in both languages with its `kind`,
`language`, and `why` in the shape the neighbours use.

**`notation.heading` (`i18n.ts:339`) is drawn nowhere the desk could find.** A grep across
`apps/web/src` for both heading keys returns one draw site, `cosmetic.heading` at
`NotationFields.svelte:116`. Step 1b establishes whether `notation.heading` is dead. If it is, its
removal moves the gated key count (`i18n.ts:2719`, `stringKeys`), which the lane reports as a
figure. **Do not remove it on the desk's say-so; establish it first.**

**LEARN carries NOTATION four times**, at `:997`, `:2003`, `:3038`, `:4013`, which are the same
four lines that carry DRAWER or TIROIR. One pass covers both renames there.

Done when: the record exists and `names.test.ts`, `names-table.test.ts`, and
`retired-names.test.ts` all pass with figures; both documentation tables carry the new row; and
the key count is reported before and after.

### Step 2, the two documentation tables

- `ARCHITECTURE.md:185`, the Names row: `| drawer | drawer.pull | DRAWER | TIROIR | Drawer | | The Handle, poignée du Tiroir |`
  takes the new names and the two new retired words.
- `docs/house-style/interface-text.md:24`: `| the panel of controls | drawer.pull | DRAWER | TIROIR | m. | yes (Dann 22:12) |`
  takes the new names and **`f. pl.`** in the gender column, in the form its neighbours use
  (`:21` reads `m. pl.`).
- `docs/house-style/interface-text.md:42`'s open flag is struck: the ruling it waits for is
  Dann's of 2026-11-18, and this lane applies it.

Done when `names-table.test.ts` passes against both files, with its figure.

### Step 3, LEARN's thirteen occurrences

English is mechanical: DRAWER to CONTROLS at the seven sites. **French is not**, because the
article and the contraction move with the gender and number. The drafts are section 5's and they
are marked: **nothing in French reaches the tree until Dann rules them.**

Done when: `retired-names.test.ts` passes with LEARN in its surfaces; the French matches the
ratified table string for string; and `svelte-check` reports errors AND warnings both at
baseline, each figure reported.

### Step 3b, the GUIDE's thirty-one occurrences

**r1 and r2 said the GUIDE carried none. That was true of capitals only.** Measured 2026-12-02 by
the desk: `GuideContent.svelte` holds **16 "Drawer" and 15 "Tiroir" in title case**, plus one
lowercase of each. (The audit counted 26 on the `names.ts` retired patterns; the difference is the
pattern, not the file. The lane counts for itself and reports the figure.) The lowercase pair is
checked for ordinary use before it is touched.

**DESK DEFAULT, Dann's to overrule: the GUIDE's names move with THIS lane, not with the GUIDE
rewrite.** The rewrite (`SCHEDULE.md:45`, QUEUE row 171) rewrites weak passages; a name
substitution is mechanical and belongs with the name. His condition of 2026-11-18 is that the
whole tree moves with the name, and a pull reading CONTROLS beside a GUIDE reading "the Drawer"
is the state that condition forbids.

**A GOOD SHARE OF THEM ARE FIGURE CAPTIONS AND ALT TEXT**, at `:424`, `:425`, `:430`, `:434` in
English and `:114`, `:115`, `:120` in French, among others. **Those sentences describe pictures
that currently show the word DRAWER on screen.** Changing the words makes each caption disagree
with its own image until the pictures are retaken.

**That window is accepted and is not this lane's to close.** Dann ruled on 2026-12-02 00:27 that
every picture a colleague sees comes from one frozen build in one pass, after the last looks land
(`plan-desk-road-to-the-walk_r2_2026-12-02.md`, rule 2). Every Guide figure is already owed to
that pass. **What this lane owes is one line in its report naming the captions it changed**, so
the capture pass knows which pictures carry a word that moved.

**The guard will not catch a miss here.** `retired-names.test.ts` reads the GUIDE for the single
name `Fit` (`interface-text.md` §8), so the retired patterns this lane adds are invisible on that
surface. **Extending the guard to the whole GUIDE is the audit's row 8 and belongs to the GUIDE
rewrite, not here.** Until then the lane's own count is the only check, and the report carries it.

Done when: the count is reported before and after; `svelte-check` reports errors AND warnings at
baseline; and the report lists every figcaption and alt string whose words changed.

### Step 3c, the stale open flag

`docs/house-style/interface-text.md:42` reads that `a11y.drawer` names the DRAWER "Controls" /
« Commandes » and that it needs one ruling. **That ruling exists** (Dann 2026-11-18, `OPEN.md:4063-4065`)
and this lane applies it, so the flag is struck in the same commit. Leaving it would leave a
settled question standing open in a house-style document.

### Step 4, the gates

Gates 3, 4, and 5 and the ratchets, each with its figure. Gate 3 is done when errors and warnings
both equal the baseline.

## 5. The French, as marked drafts. DANN RULES THESE; the lane builds none of them

Each line's existing French is quoted, then the draft. The change is always the article or the
contraction, never the surrounding sentence.

| where | today | draft |
|---|---|---|
| `LearnContent.svelte:997` | « Dans le panneau du TIROIR, sous NOTATION » | « Dans le panneau des COMMANDES, sous NOTATION » |
| `:997` | « sous la pile de mots dans le TIROIR » | « sous la pile de mots dans LES COMMANDES » |
| `:2003` | « dans la section NOTATION du TIROIR » | « dans la section NOTATION des COMMANDES » |
| `:2003` | « dans les entrées pertinentes du TIROIR » | « dans les entrées pertinentes des COMMANDES » |
| `:2019` | « Ouvrez le TIROIR et repérez les contrôles de géminées. » | **RULED, see below** |
| `:2051` | « Les sélecteurs de notation d'Ilya, dans le TIROIR » | « Les sélecteurs de notation d'Ilya, dans LES COMMANDES » |

**Glossary source:** « commande » is Ilya's own French (`i18n.ts:1567`, « les commandes SYLLABES
de la loupe ») and the OQLF GDT (« bouton de commande », « interface de commande »). Nothing is
coined. The agreements above were checked against the referent « les commandes », feminine
plural.

**RULED BY DANN 2026-12-02 21:04, so nothing in this lane is owed to him but the five drafts
above.** `LearnContent.svelte:2019` read « Ouvrez le TIROIR et repérez **les contrôles** de
géminées », which after the rename would have opened LES COMMANDES and then named the same kind
of object « les contrôles » in one sentence. The paragraph at `:2003` already carries the precise
term, « **Le basculeur** de géminées, dans la section NOTATION ».

**His words, transcribed as written:** *"« Ouvrez LES COMMANDES et repérez le basculeur de
géminées, sous NOTATION. » is perfection, thank you Claude"* **and, on the English, 21:05:** *"YEs
to: \"Open CONTROLS and look for the geminate toggle, under NOTATION.\" :)"*

- **French, RULED:** « Ouvrez LES COMMANDES et repérez le basculeur de géminées, sous API. »
- **English, DESK DEFAULT, his to overrule:** "Open CONTROLS and look for the geminate toggle,
  under IPA." The English at `:4029` carries the identical collision ("Open CONTROLS and look
  for the geminate controls"), and he ratified the French of the pair he was shown. The English is
  its direct parallel and uses `:4013`'s own term, "the geminate toggle".

**What it costs, stated because it is a narrowing.** `:2003` and `:4013` introduce a toggle and a
checkbox and call them « ces contrôles » together. The new sentence sends her to the toggle alone.
That is deliberate: the toggle is the global control and the checkbox is met at a word rather than
hunted for.

## 6. The same-number clause (`CONTRACT.md:155`)

This lane changes no computed number. The clause is answered and the line is here so its absence
is a decision.

## 7. What the lane could not establish

Fill this in, by name, for anything you could not settle by reading or running.

**NOT ESTABLISHED beats a complete invented answer.**

Known open at writing:
- **Whether the retired patterns can be scoped off the six advice strings** that A2's other half
  owns. Step 0's question, and it decides whether this lane can ship alone.
- **Whether `\bDRAWER\b` as a bare pattern is safe.** The record's own header warns that a bare
  word is safe only where no ordinary word spells it the same (`names.ts:26-30`).
- **What a screen reader says today on the drawer**, where the landmark is « Commandes » and the
  collapse control is « Réduire le tiroir ». Read, never heard.
- **Whether `notation.heading` (`i18n.ts:339`) is dead.** One draw site was found for
  `cosmetic.heading` and none for it. Step 1b's question.
- **The gender of « API ».** `interface-text.md:32` records the station as `f.` under NOTATION
  (« la notation »). « API » is an initialism of « alphabet phonétique international », which is
  masculine. The lane establishes it and does not guess.
- **Whether the GUIDE's two lowercase uses are ordinary words**, at the one `drawer` and one
  `tiroir` the desk measured. Checked before they are touched.
- **Whether `names-table.test.ts` requires every `interface-text.md` row to have a record.** If it
  does, the table has been out of step with the names table while passing, and that is its own
  finding.
