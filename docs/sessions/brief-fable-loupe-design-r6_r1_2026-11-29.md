# Fable review: the Loupe's aperture, design r6 (QUEUE rows 212, 213, 217)

Written by the desk 2026-11-29 20:5x. **This is a review, not a brief to build.**

## What you are judging

`docs/sessions/design-loupe-snapshot_r6_2026-11-29.md` (md5 `362419012f5c8f84ed428a50bf86ab67`, 240 lines).
**r6 is self-contained and supersedes r1 to r5.** Read it alone. Your own review of r5 is not on disk; r6's
section-by-section answers to it are the delta, and you may compare them against your memo only if the harness
carried it to you.

## The question

**May the desk write a Code brief for lane A?** Return **BRIEF** or **DO NOT BRIEF**.

## What changed since r5, and what you should attack hardest

1. **Dann ruled the vertical rule himself at 20:27 and the stretch handle at 20:28.** Sections 4 and 5. His
   words are quoted and dated. **Judge whether r6's sections 4 and 5 are faithful to his words or whether the
   desk has again turned his sentence into rules of its own and labelled them his.** That failure has happened
   twice on this design (2026-11-28 13:11; `OPEN.md`, THE SCAN STRIP FITS THE BAR AND STAYS LEGIBLE).
2. **Section 4 claims every quantity the vertical rule needs is already stored.** Verify against
   `underlay-band.ts:26`, `:31`, `:94-104`, and `kept-bands.ts:29-48`. If the staff's top line is not
   recoverable from `band.y0`, `band.space`, and `MARGIN`, that is a blocker.
3. **Section 7's third row** is the desk's answer to your blocker A. Verify the mechanism
   (`underlay-page.ts:404`, `:412`; `underlay-song.ts:104`; `kept-bands.ts:120-121`) and judge whether
   "the first kept system whose range begins after it" puts a singer in the right place or a wrong one.
4. **Section 8** is the desk's answer to your blocker C: the marker asserts "your bar is in here" and has no
   hard edges. Judge whether a soft wash is honest given note-based extents, or whether lane A should draw no
   marker at all and let the panel's line carry the claim alone.
5. **Section 6 item 5** says r5 was wrong to call the two zoom controls a departure, on your reading of
   JOINING item 14. Confirm or correct that, with the ruling quoted and dated.
6. **Section 12** claims lane A needs no stamp bump while adding one stored field (the lowest kept lyric row).
   Verify that an additive field with a stated fallback does not require a bump: read `stamp.ts:54` and
   `restore.ts:41-43` and say so from the lines.
7. **Section 10 is cited from your own review and the desk has not read those lines.** r6 says so on its face.
   Tell the desk whether that is acceptable in a design, or whether the citations must be the desk's own before
   a brief.

## How to work

- Read the tree yourself through the bridge: `~/Desktop/ilya-rewrite`, mounted at `$HOME/mnt/ilya-rewrite`.
  Load the bridge tools with ToolSearch, "select:mcp__remote-devices__device_bash".
- A claim about the code carries a line read in this session, from this tree.
- Read-only git only.
- Do not design a replacement. Judge r6.
- Dann's binding rulings are quoted in r6 section 2, with their homes in `docs/memory/OPEN.md` at lines
  5041-5069, 5128-5142, and 5143-5173. Check r6's quotations against those lines.

## What you could not establish

Carry a section with this heading. **NOT ESTABLISHED beats a complete invented answer.**

## Return a memo in this shape

1. **VERDICT**, one line.
2. **The seven questions above**, one line each.
3. **Blockers**, numbered, each with its `path:line`.
4. **Amendments**, numbered, each applicable without asking a question.
5. **What you could not establish.**
6. **Your token count.**

Under 1,000 words. Canadian spelling, Oxford comma, no em dashes.
