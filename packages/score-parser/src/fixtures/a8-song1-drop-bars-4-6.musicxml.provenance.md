# Provenance: a8-song1-drop-bars-4-6.musicxml

Placed 2026-12-08 by cloud lane 114 (brief `docs/sessions/brief-code-a8-slur-shape_r3_2026-12-07.md`, the lane's first commit). md5 `ee302886ef0ef748765a367fb6eb0cf2`, checked against the brief's prefix `ee302886` before it was placed.

**What it is.** Bars 4 to 6 of song 1 of the 1967 Mussorgsky collection («Где ты»), as homr read it: the homr drop of run 2026-10-19 (`~/Downloads/_colleague-pages/run-2026-10-19/run/drops/song1.musicxml` on Dann's Mac, md5 `4f153ee6`). The desk cut the excerpt: notes and notations unchanged, the score's opening attributes moved into bar 4, and one `<print new-system>` removed. No lyrics. Bar 5 holds the slur over a bare triplet numeral that Dann called absurd (QUEUE row 145); in this file it is the slur that starts on event `m1-0-1`.

**The song stays held out.** Song 1 is in Dann's sealed, held-out set (QUEUE row 114). Dann ruled on 2026-12-07 at 21:32 UTC ("Option 1 please") that a short excerpt, bars 4 to 6 only, may be tracked, as row 126 already took bars 9 and 10. Only these bars are in the repository. Do not add more of the song, and do not fetch it.

**Its readers.** The A8 slur tests (`packages/score-parser/src/slur-shape-a8.test.ts`) and `apps/web/src/lib/melody/strophic-byte-baseline.test.ts`. `fixture-rule.test.ts` does not read it: it has no lyrics.
