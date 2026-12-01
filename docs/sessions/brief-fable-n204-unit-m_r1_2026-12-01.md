# Fable: N.204 phase 1b, unit m

Written by the desk 2026-12-01 00:0x. Cap 500000 tokens. One agent.
Tree: `Shane` at `f277288c`, working tree carrying one modified file under
`docs/memory/` and three untracked briefs, nothing in this unit. Read it through
the bridge.

## Read this first, in full

`docs/sessions/plan-code-audit-maintainability_r10_2026-11-24.md`, the governing
plan: sections 1, 2, 3, 4a, and the phase 1b paragraph in section 6. It is
committed, so read it from the tree. **r9 and earlier are superseded; read r10
and nothing earlier.** Then `docs/memory/OPEN.md`, the section "WHAT ILYA DOES
FOR A SINGER: THE MODEL", which is what the code is compared against. Then
`docs/memory/CONTRACT.md` section 0.1, ONE VOWEL PER NOTE.

## The unit

`apps/web/src/lib/library/` and `apps/web/src/lib/text/`, every non-test source
file.

**Measured by the desk this session, not read from the plan's table:** 45 files
(16 under `library/`, 29 under `text/`), 8,105 lines, 364,199 bytes of non-test
source, plus 51 test files which belong to unit t and are not yours to read
whole.

**Every source file in it, read whole.** Dann ruled this on 2026-11-18 at 22:47
and it is never to be asked again: the read is Fable's, over all the source,
never tiered or trimmed to save a limit, because it is the last look at the code
before GUIDE and LEARN are finalized.

## Orientation, and its limits

**The desk offers no list of known faults for this unit, deliberately.** The
orientation notes in the unit k brief were stale against this tree, and two of
the three sent the reader to lines that now hold other code. Find this unit's
faults by reading it.

Two anchors the desk read itself this session, offered as seams rather than as
findings:

- `apps/web/src/lib/text/poem-join.ts:48` imports `vowelsPerNote` from
  `$lib/omr/vowels-per-note`, so the one-vowel-per-note rule crosses into this
  unit from the scan reader.
- `apps/web/src/lib/library/driver.ts:19` imports `KeptReading` from
  `$lib/omr/stamp`, so the stored shape of a scan's reading crosses in too.

**One finding from the unit k read, filed this session at
`docs/sessions/read-fable-n204-unit-k_r1_2026-11-30.md`, bears on your unit and
is yours to check rather than to accept:** that read holds that the scan path
writes two vowels under one note and that the check which counts it changes
nothing. Whatever the typed and pasted text paths in `text/` do with the same
rule is this unit's to establish, with its own `path:line`.

## What the read returns

Per the plan's phase 1b, for this unit:

1. **Every finding**, each carrying the name it anchors to, the smell, the
   refactoring by name, its tier, the risk, and the test or baseline that would
   prove behaviour unchanged.
2. **The paragraph a developer needs** to arrive cold and work here.
3. **The hidden relationships**: what is coupled to what in ways no import shows.
   Storage is this unit's subject, so name anything that depends on a stored
   shape, a key, or a version stamp surviving a change.
4. **The comment census for these files**, against the plan's section 3 test
   (a comment curates the code for a future developer; one that curates nothing
   for a reader arriving cold comes out). Count blocks, and count comment lines
   marked for removal separately from any added.
5. **The duplication census for this unit**: every fact with two or more homes,
   named, with each home's `path:line`.
6. **The token table** for section 4a: every colour literal and `font-family`
   classified MIGRATE, NEEDS A TOKEN, or LOCAL BY RIGHT, with its reason.
7. **Behaviour defects** are tier 4 and are ranked by what a singer meets, not by
   tier. Dann widened the purpose on 2026-11-19 at 14:54 to eliminating errors
   and resolving contradictions, so a defect is in scope, not merely noted.

Also answer the plan's four composition questions for this unit, so the sixteen
reads compose rather than standing as sixteen opinions.

## Permissions and constraints

- **You may run code to settle a claim you cannot settle by reading.** Mark each
  such claim "ran".
- **Create no `.bak` file.** The bridge cannot delete one.
- **Check with `ls` before naming any report path**, because lane numbers are not
  unique across subjects.
- Read-only git, always `git --no-optional-locks`. Write nothing to the tree,
  never commit, never push, never fetch into Dann's clone.
- Every claim about the code carries a `path:line` read in THIS session.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.
- **NOT ESTABLISHED beats a complete invented answer.**

## Return

The whole read as your final message, as text. The desk files it at
`docs/sessions/read-fable-n204-unit-m_r1_2026-12-01.md`. Report your own token
count, tool uses, and elapsed minutes at the end, for the estimates table, and
say plainly if your own count is an estimate rather than a meter reading.
