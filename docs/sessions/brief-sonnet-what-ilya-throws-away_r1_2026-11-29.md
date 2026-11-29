# Census: what Ilya measures and then throws away

2026-11-29, written by the Opus desk for a Sonnet helper. Read-only. Change nothing.

## What Dann asked for

A recurring fault in this build: Ilya computes a value, the value is dropped before it
reaches a surface that needs it, and that surface then guesses, re-derives, or says
something false. He asked for the whole list so it can be sewed up.

**The principle: what Ilya measures, Ilya keeps, and a surface that needs it reads it rather
than re-deriving it.**

## Your job

Find every site in the tree that fits that shape, and return a table. **No recommendations,
no designs, no opinions about what to build.** Facts with `path:line` only.

A site qualifies when all three hold:
1. Ilya computes or receives a value (a measurement, a position, an error code, a flag).
2. The value is dropped: not returned, not stored, narrowed away by a type, lost at a worker
   boundary, or overwritten.
3. A later consumer needs it and does something else instead: re-derives it, guesses, falls
   back to a default, or reports something that is not what happened.

A site does NOT qualify when the value is deliberately not stored under a ruling. Two such
rulings exist and you leave them alone: Ilya stores nothing derived, except R8's vowel glyph
and the reading of a scan (`CONTRACT.md` section 8).

## Four seeds, each already established by the desk. Verify each, then find the rest

| computed | dropped | the consumer does instead |
|---|---|---|
| homr's error code, `scan.ts:93` | `hooks.fail` takes no argument, `scan.ts:63` | `ScoreUploader.svelte:224` shows one message for every failure, including `engine_missing`, which is Ilya's own gap |
| `staffIn`'s `extent`, `underlay-prepare.ts:215` | its `x0`/`x1` at `:229` | bar edges rebuilt from note positions |
| `barLines`, `metre-windows.ts:344` | never called in the underlay read (`underlay.worker.ts:77`); its only caller is the metre worker | `kept-bands.ts:61-71` reconstructs bar edges from sounding notes, so a bar opening with a rest loses its head and a bar of only rests gets no extent at all |
| per-syllable ink positions | `underlay-recognize.ts:51-56` keeps word boxes only | `underlay-units.ts:79-85` places a cut syllable by its share of the word's letters, which `CONTRACT.md` section 0.2 forbids |

## Where to look

The repository is on Dann's Mac. Use `device_bash`; the tree is at `$HOME/mnt/ilya-rewrite`,
HEAD `5351972c`, branch `Shane`. Read it directly; stage nothing.

Sweep these, in this order, and say how far you got:
1. `apps/web/src/lib/omr/` — the scan reader, its workers, and the types crossing them.
2. `apps/web/src/lib/score/` — seating, the Loupe, Corrections, the renderers.
3. `apps/web/src/lib/analysis/` and `packages/` — the voice work and the parsers.

The seams that hide this fault:
- A function that builds a result object field by field, where a field is computed and not
  assigned. `underlay-song.ts:105` copies fields by name and would silently drop a new one.
- A `postMessage` or worker boundary where a structured result is flattened.
- A type or interface narrower than what its producer holds.
- A `catch` that swallows a reason and reports a generic one.
- A default or fallback constant standing in for a value that exists elsewhere.

## What to return

One table, one row per site, and nothing else but the two sections after it:

| # | what Ilya computes | where, `path:line` | where it is dropped, `path:line` | what the consumer does instead, `path:line` | what a singer sees, or "nothing visible" | CONFIRMED or SUSPECTED |

Rank the rows by what the singer loses, worst first. Mark a row CONFIRMED only when you read
every line in it this session. Everything else is SUSPECTED, and say what would confirm it.

Then: **"What I could not establish"**, naming every claim you could not verify and why.
Then: **"How far I got"**, naming which of the three areas you swept and which you did not.

## Rules that bind you

- Every claim carries a `path:line` you read this session. A comment, a memory file, or this
  brief's own wording is not a line read.
- **NOT ESTABLISHED beats a complete invented answer.**
- Never write with git: no `add`, `commit`, `push`, `checkout`, `reset`, `stash`, `merge`.
  Read-only git only, always as `git --no-optional-locks`.
- Change no file in the repository. Write no report file. Return the table as your final
  message.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case headings. Never
  write "should", "simply", "just", "easy", "straightforward", "genuinely", or "honestly".
