# Fable: N.204 phase 1b, unit k

Written by the desk 2026-11-30 23:4x. Cap 565000 tokens. One agent.
Tree: `Shane` at `f277288c`, working tree carrying one modified file under
`docs/memory/` and nothing in this unit. Read it through the bridge.

## Read this first, in full

`docs/sessions/plan-code-audit-maintainability_r10_2026-11-24.md`, the governing
plan: sections 1, 2, 3, 4a, and the phase 1b paragraph in section 6. It is
committed, so read it from the tree. **r9 and earlier are superseded; read r10
and nothing earlier.** Then `docs/memory/OPEN.md`, the section "WHAT ILYA DOES
FOR A SINGER: THE MODEL", which is what the code is compared against.

## The unit

`apps/web/src/lib/omr/`, every non-test source file.

**Measured by the desk this session, not read from the plan's table:** 47 files,
8,740 lines, 405,458 bytes of non-test source, plus 43 test files which belong to
unit t and are not yours to read whole.

**Every source file in it, read whole.** Dann ruled this on 2026-11-18 at 22:47
and it is never to be asked again: the read is Fable's, over all the source,
never tiered or trimmed to save a limit, because it is the last look at the code
before GUIDE and LEARN are finalized.

**Why this unit now:** `omr/` is the scan reader, and the scan reader is the
fixed need (`docs/memory/CONTRACT.md` section 1 item 13: a scan in, a melody out,
IPA seated under it and Russian seated under that). It is also where three open
faults live, which you may use as orientation and must not take as findings
already established:

- `metre-windows.ts:44`, `staffIn`'s ink test `grey < 140`, and `:208`, `:216`,
  `:210`: all sixteen staves return null on a light scan whose staff lines
  measure 173 to 184 against paper 224.
- `homr-reader.ts:393-395`: a three-page scan is refused whole when page 3 fails.
- `underlay-units.ts:79-85` places a cut syllable by its share of the word's
  letters, and `underlay-recognize.ts:51-56` keeps word boxes only, against
  `CONTRACT.md` section 0.2 (positions come from evidence, never from an
  arbitrary rule).

## The rule this unit is measured against above all others

`docs/memory/CONTRACT.md` section 0.1, ONE VOWEL PER NOTE. Russian lyric diction
sings one vowel per note, no more and no less. Unit b's six blockers were all
this rule. Any path in `omr/` that writes text to notes is read against it, and
a breach is a blocker, not a finding.

## What the read returns

Per the plan's phase 1b, for this unit:

1. **Every finding**, each carrying the name it anchors to, the smell, the
   refactoring by name, its tier, the risk, and the test or baseline that would
   prove behaviour unchanged.
2. **The paragraph a developer needs** to arrive cold and work here.
3. **The hidden relationships**: what is coupled to what in ways no import shows.
4. **The comment census for these files**, against the plan's section 3 test
   (a comment curates the code for a future developer; one that curates nothing
   for a reader arriving cold comes out). Count blocks, and count comment lines
   marked for removal separately from any added.
5. **The duplication census for this unit**: every fact with two or more homes,
   named, with each home's `path:line`. The desk's tree-wide re-count found `gcd`
   in ten homes including `omr/triplets.ts:98` and `omr/metre-witness.ts:83`, and
   the Cyrillic vowel class in eight.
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
- The homr model files are absent from sandboxes and from both reachable origins,
  so a live scan read is not available to you. Say NOT ESTABLISHED where a claim
  needs one.
- **Create no `.bak` file.** The bridge cannot delete one.
- **Check with `ls` before naming any report path**, because lane numbers are not
  unique across subjects.
- Read-only git, always `git --no-optional-locks`. Write nothing to the tree.
  Never commit, never push, never fetch into Dann's clone.
- Every claim about the code carries a `path:line` read in THIS session.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.
- **NOT ESTABLISHED beats a complete invented answer.**

## Return

The whole read as your final message, as text. The desk files it at
`docs/sessions/read-fable-n204-unit-k_r1_2026-11-30.md`. Report your own token
count, tool uses, and elapsed minutes at the end, for the estimates table.
