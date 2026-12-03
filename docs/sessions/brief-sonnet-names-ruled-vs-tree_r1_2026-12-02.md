# Sonnet brief: every name ruled since 2026-09-30, against the tree, r1, 2026-12-02

**Why this exists.** On 2026-12-02 two ruled renames were found unbuilt within an hour, one of
them ruled 2026-11-18 and one 2026-11-25 with the record naming the very lane it was to ride in.
The last audit of rulings against the tree is `audit-rulings_r1_2026-09-30.md`, with its ledger
`ledger-rulings-vs-tree_r1_2026-09-30.md`. **Nothing ruled since has been through that check.**

**Scope: NAMES ONLY.** Not every ruling. A name is what a singer reads for a place, a surface, a
band, a document, a control, or a mark. Names have a mechanical check that other rulings do not,
which is what makes this job verifiable.

**Base:** `Shane` at `8a50a784`, read-only.

## The four places that must agree

1. `apps/web/src/lib/i18n.ts`, the value a singer actually reads.
2. `apps/web/src/lib/names.ts`, the names table: one record per concept, with `nameKey`,
   `gender`, `identifiers`, `retired`, `retiredIdentifiers`. Its own header (`:1-30`) says what
   it is for and which three tests read it.
3. `docs/house-style/interface-text.md`, the singer-facing names table.
4. `ARCHITECTURE.md`, under `## Names`, one row per record in record order.

**A name ruled in the record and absent from all four is a defect. A name present in some and
not others is a defect of a different kind, and you report which.**

## Where the rulings live

- `docs/memory/OPEN.md` (the rulings file)
- `docs/memory/PRODUCT.md`
- `docs/memory/CONTRACT.md` §6
- `docs/memory/OWED.md`
- `docs/memory/INBOX.md` **(a separate pass, see step 3)**

## Steps

**Step 1. Build the register of what the tree holds.** For every record in `names.ts` and every
row in the two tables, report the concept, the `nameKey`, the English and French values as
`i18n.ts` holds them today, the gender, and the retired list. Report any record present in one
place and missing from another. Report the count of records and the count of rows in each table.

**Step 2. Find every name ruled on or after 2026-09-30 in the four rulings files.** A ruling is
Dann's words naming a thing, usually quoted and dated. For each, report: the date and time, his
words verbatim as the file carries them, the file and line, the concept named, the English form,
the French form, and **whether the tree carries it**, checked by grep.

**Step 3. A narrower pass over `INBOX.md`.** That file is append-only and is where his words land
first. Report any name he ruled there that has no home in `OPEN.md`, because a ruling that never
reached the rulings file is a different failure from one that reached it and was not built.

**Step 4. The ledger.** One row per gap: the concept, his words and their date, what the tree
holds today, which of the four places disagree, and **a destination that is work rather than a
note**. The 2026-09-30 ledger's own fault, recorded in its header, was filing a gap as a question
owed by Dann instead of a build owed by Code. Do not repeat it.

## Two known gaps, as controls on your instrument

Both were found by the desk on 2026-12-02. **If your pass does not find both, your method has a
hole and you say so.**

1. **CONTROLS, « LES COMMANDES »**, ruled 2026-11-18 23:41 and 23:55 (`OPEN.md:4063-4065`).
   `i18n.ts:237` still holds `DRAWER` and `TIROIR`.
2. **The row that was NOTATION becomes IPA, « API »**, ruled 2026-11-25 01:54 (`OPEN.md:4924`).
   `i18n.ts:317` and `:339` still hold `NOTATION`.

## Constraints

- **Read-only.** Never write with git. Any git command is `git --no-optional-locks`. Allowed:
  `status`, `log`, `diff`, `show`, `ls-files`, `grep`.
- **Write no file.** Return the ledger as your final message; the desk files it.
- The tree is on a connected device, not in your container. Reach it only with
  `mcp__remote-devices__device_bash`, as `cd "$HOME/mnt/ilya-rewrite" && <command>`.
- **Quote Dann only by copying from a file.** Never type a sentence of his from inference. If you
  cannot find the words, say the ruling exists without them.

## What you could not establish

A section of its own, by name.

**NOT ESTABLISHED beats a complete invented answer.**
