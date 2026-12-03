# Names ruled since 2026-09-30 against the tree: audit r1, 2026-12-02

Returned by a Sonnet helper on brief `brief-sonnet-names-ruled-vs-tree_r1_2026-12-02.md`
(md5 `d9dbcc53`). **Filed to disk by the desk**, in full and not condensed
(`ENVIRONMENT.md`, A HELPER'S REPORT WAS FILED CONDENSED).

Base: `Shane` at `8a50a784`, read-only, no file written, no git write. Rulings read in
`docs/memory/OPEN.md`, `PRODUCT.md`, `CONTRACT.md` (§6, §7, §1 item 6a), `OWED.md`, `INBOX.md`.
Tree read in `apps/web/src/lib/i18n.ts`, `names.ts`, `docs/house-style/interface-text.md`,
`ARCHITECTURE.md` (`## Names`, line 159), and the GUIDE and LEARN components.

## Summary and counts

**Both planted controls surfaced, so the instrument works**, with one caveat: the IPA ruling sits
inside a section titled for something else and a heading scan alone misses it; it surfaced through
a line-level grep. **9 gaps worth work, 2 record-keeping differences, 5 INBOX-only findings.**

- `names.ts` holds **17 records**. `ARCHITECTURE.md` `## Names` holds **17 rows**, in record order.
  `interface-text.md` §2 holds **22 rows**. Every record has a row in each table, and all 17 agree
  across the four places today.
- **6 interface-text rows have no record**: repertoire, export, notation, dictionary, the LOUPE,
  placement. Two stations in its stations row (DURATION, PITCH) and ACCIDENTAL · ENTRY also have
  none.
- Eleven other names ruled in the window are built and agree.
- Every row's destination is a build or a desk verification. **None is a question for Dann.**

## Gap class A: ruled, and the tree holds the old name or nothing

**1. The control surface becomes CONTROLS / « LES COMMANDES ».** `OPEN.md:4065`, ruled
2026-11-18 23:41 and 23:55. Tree: `i18n.ts:237` DRAWER / TIROIR; `:124-125` `drawer.collapse` and
`drawer.expand` still say drawer and « tiroir »; `a11y.drawer` (`:253`) already reads Controls /
« Commandes », **so `i18n.ts` disagrees with itself**. LEARN holds the words in 9 paragraphs
(`LearnContent.svelte:997, 2003, 2019, 2051, 3029, 3038, 4013, 4029, 4061`). **The GUIDE holds 26
title-case "Drawer" / "Tiroir" hits and none in capitals**, so the desk's note that the GUIDE has
none is true of capitals only. Destination: the rename lane, with `drawer.collapse`,
`drawer.expand`, the record, both table rows, and the deletion of `interface-text.md:42`'s now
stale open flag.

**2. The NOTATION row becomes IPA / « API ».** `OPEN.md:4924`, ruled 2026-11-25 01:54,
*"YEs to IPA/API"*. Tree: `i18n.ts:317` and `:339` both NOTATION. No record in `names.ts` or ARCH,
**so the two machine-checked tables cannot see the change**. Destination: the same lane, which is
what `OPEN.md:4924` itself says.

**3. The INPUT receipt's KEY row.** `OPEN.md:4928`, ruled 2026-11-26 09:35, the choice answered in
one word, *"transposed"*. KEY / « TONALITÉ », "printed" / « imprimée », "transposed" /
« transposée », and « armure » where the file states no mode. **Tree: no `intake.key.*` key exists
anywhere in `apps/web/src`.** Every key string still says « Tonalité ». The Loupe-arrows half IS
built (`loupe.stepPrev`, `loupe.stepNext`, `:747-748`). **No QUEUE or SCHEDULE row exists for
transposition lane A.** Destination: the desk opens the row, then a Code lane.

**4. The four singer's marks in CORRECTIONS' Length group.** `OPEN.md:5200` and `:5204`, ratified
2026-11-29 21:51: *"I ratify them all. We can depend on our French colleagues for good feedbvack if
our terms don't work"*. Staccato, Tenuto, Fermata, Breath / « staccato », « tenuto », « point
d'orgue », « respiration ». Tree: no key; `grep -i staccato i18n.ts` returns nothing.
**`OWED.md:1093-1095` still says the French needs a source before the lane can be briefed, which
is stale against his ratification.** Destination: the queued marks lane (`SCHEDULE.md:65`), plus
the `OWED.md` correction.

**5. The corrections review's labels**, ruled 2026-10-08/09 and 2026-10-19 (`OPEN.md:2975-2986`):
the six stations, "Compare" / « Comparer », "Matches my score", "Steady" / « Stable », "Add a
quarter rest". None is an i18n key today. Treated as an unbuilt feature rather than a rename: the
six-station rail is not drawn. Destination: QUEUE row 51 slices 5 and 6, not a new row.

**6. « Ce que le travail peut changer », an INSIGHTS section heading.** `OPEN.md:3082`, ruled
2026-10-11 04:12. English counterpart "What practice changes". Neither string exists in
`apps/web/src`; the other two headings of the same ruling are built. Destination: a desk
verification against the current INSIGHTS page. If the section is gone, strike the ruling; if it
is there, seat the key. NOT ESTABLISHED which.

## Gap class B: present in some places and not others

**7. The singer's scan is "the print" / « l'imprimé ».** `OPEN.md:5434`, ruled 2026-11-30 20:45,
*"Yes, as you recommend."* **Built in `i18n.ts`** at `:742`, `:743`, `:757-758`, `:752`, `:1011`,
`:1162`. `names.ts`, ARCH, and `interface-text.md` carry no `print` concept, and the `page`
record's retired list does not name it. Destination: a names batch adds the record and both rows.

**8. THE GUIDE STILL READS NAMES RETIRED IN `names.ts`.** Every retired pattern run over the
GUIDE: **15 patterns hit, about 44 occurrences.** "the Paper" 3, « le Papier » 2, "The Handle" 1,
« poignée du Tiroir » 1, "Metadata" 3, « Métadonnées » 4, "Inspector" 4, « Inspecteur » 4,
"Ribbon" 4, « Ruban syllabique » 3, "Transcription tab" 2, "click Transcribe" 1, and others. LEARN:
none. **`retired-names.test.ts` reads the GUIDE for the single name `Fit`**, so the gate cannot
see any of them. "the Paper" / « le Papier » was ruled out 2026-11-01 22:13. Destination: the GUIDE
and LEARN rewrite (`SCHEDULE.md:45`, QUEUE row 171), with its done-when extended to run all
retired patterns on the GUIDE surface.

**9. `interface-text.md` and ARCH hold names the `names.ts` gate does not cover**: REPERTOIRE,
EXPORT AND IMPORT, NOTATION, DICTIONARY, LOUPE. **This is why row 2 could slip.** Destination: the
rename lane adds records for the stations it touches; the rest is a desk scope decision.

**Also class A, the advice lines.** The six `placeholder.line.*` strings (`i18n.ts:2069`, `:2070`,
`:2077-2080`) still say "through the DRAWER on the left" / « depuis le TIROIR à gauche ». Ruled
`OPEN.md:4101`, 2026-11-19 00:01. **The ruling names eleven lines (`OPEN.md:4057`); the helper
confirmed six and did not locate the other five.** Destination: the advice-lines half
(`SCHEDULE.md:31`).

## Names ruled in the window that the tree already carries

CHANT / MELODY. POEM / LYRICS with « le champ ». UNDERLAY / PLACEMENT DES PAROLES (`:544`).
« Réduction ponctuelle », « Reconstitution ponctuelle » (`:2575-2576`). VOIX (`:163`). "Resonance
profile" / « Profil de résonances ». "Calibrate" / « Calibrer ». ORIG. French interval
abbreviations. "Break after this word" / « Frontière après ce mot ». WELCOME / BIENVENUE. "Which
Ilya is this?" and "How do I cite Ilya?". "Further reading" / « Lectures complémentaires ».
"Where this piece meets your voice". "Previous bar" / "Next bar".

## INBOX-only findings: ruled there, no home in the rulings files

1. **"Band" is the build's word, never the singer's; « volet » for pane.** `INBOX.md:782`, `:783`
   (2026-11-16). Only other home is `interface-text.md` §3. Tree is correct.
2. **« Reconstitution ponctuelle » everywhere.** `INBOX.md:532` (2026-11-01). Tree is correct.
3. **CORRECTIONS' "Lyric" / « Texte » becomes UNDERLAY / « Placement des paroles ».**
   `INBOX.md:550` (2026-11-01). Tree is correct.
4. **The instruction to build the CONTROLS rename.** `INBOX.md:1034` (2026-11-25 01:45).
   `OPEN.md:4063-4075` carries "Not built" and not the instruction, **which is why row 1 read as
   unscheduled**.
5. The IPA ruling also appears at `INBOX.md:1036`, with `OPEN.md:4924` as its home. Covered.

Findings 1 to 3 are rulings that never reached `OPEN.md`, with a correct tree: the destination is
a desk filing task. Findings 4 and the class A rows are rulings that reached the file and were not
built.

## What the helper could not establish

- **Full coverage.** `OPEN.md` has 301 headings and about 5,600 lines; it triaged by line-level
  grep (226 candidate lines in `OPEN.md`, 156 in `INBOX.md`) and read the sections those led to.
  A name ruled in an unread section and phrased without "name", "label", "heading", "called", or
  "term" would be missed.
- **The method hole, stated plainly.** The IPA ruling sits inside "N.94 TRANSPOSITION ON DEMAND"
  (`OPEN.md:4916`). A heading scan misses it. Both controls were found, by two different routes.
- **Scope of "name".** Places, surfaces, bands, documents, controls, and marks. Not blurbs, comment
  sentences, Guide paragraphs, or skin names.
- **Whether the IPA ruling reaches sibling strings**: `toc.guide.walk-notation` (`:2564`),
  `inspector.notationDefault` (`:807`), and 5 "Notation" hits in the GUIDE are not named by it.
- **Whether "THE PAGE" in capitals** (`OPEN.md:4670`, a desk draft awaiting his ruling) conflicts
  with the lower-case "the page" ruled 2026-11-01 22:13.
- **The ribbon's French swap label**: `key.ruler.respell` holds « Écrire plutôt {tonic} »; whether
  he ratified it is NOT ESTABLISHED.
- **The other five advice lines** of `OPEN.md:4057`'s eleven: not located.
- The desk's untracked rename brief was read by grep only, so the helper cannot say it covers every
  site in rows 1, 2, and 9.

## For `ENVIRONMENT.md`

- The `names.ts` gate sees only its 17 records, so any station name without a record (REPERTOIRE,
  NOTATION, DICTIONARY, LOUPE) is outside it.
- `retired-names.test.ts` reads the GUIDE for `Fit` alone.
- A ruling buried in a section titled for something else is missed by a heading scan and found by
  a line grep.
