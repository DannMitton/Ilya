# Fable delta review: the Loupe's aperture, design r5 (QUEUE row 212, lane A)

Written by the desk 2026-11-29 20:1x, on Dann's word "Proceed". **This is a review, not a brief to build.**
r5 has never been reviewed. r4 came back **DO NOT BRIEF** with six blockers, and r5 claims to answer them.

## What you are judging

`docs/sessions/design-loupe-snapshot_r5_2026-11-28.md` (md5 `a1a1f4676b63a5c32278e09fbfe65be3`, 164 lines,
verified by the desk this session). **r5 is a delta file: it holds only what changed.** The premise, the fault,
the measurements 1 to 3 and the departures live in r4, `docs/sessions/design-loupe-snapshot_r4_2026-11-28.md`
(md5 `a76b4ad6`). Read r4 first, then r5. r3 (`..._r3_2026-11-28.md`) holds measurements 1 to 3 in full.

## The question

**Does r5 answer r4's six blockers well enough that the desk may write a Code brief for lane A?**
Return **BRIEF** or **DO NOT BRIEF**, with each blocker named and marked answered or not.

## What the desk added tonight, after r5 was written, and it is evidence r5 does not carry

Looked at in Dann's own Chrome, 2026-11-29 20:0x, on `ilya-git-shane-dannmittons-projects.vercel.app`,
build `5a05ad57` (read from `/_app/version.json`), song «Средь шумного бала», Loupe opened by tapping the
pickup note. Viewport 1680 by 1152.

1. **The cut is 109 by 145 scan pixels and Ilya draws it at 584 by 777 CSS pixels: 5.4 times life size.**
   Measured in the page from `img.naturalWidth` / `naturalHeight` against `getBoundingClientRect()`.
   The tag read `m. 8 · system 1 of 13`. The picture holds four letters of «ведь» and no staff, no notes,
   no barline, no clef.
2. **The strip occupies 778 px of the Loupe card's 1199 px, 64.9 per cent of its height, on a DESKTOP.**
   Dann's DESK DEFAULT of 2026-11-25 18:01 proposed at most a third, and it was never measured anywhere but
   his phone. **r5 says nothing about the region's share of the card.** Judge whether lane A can ship without
   a rule for it.
3. **No stepper arrows were drawn**, because the row renders only `{#if listed}` (`LoupePrintStrip.svelte:133`,
   read by the desk this session). This is row 217, merged into this lane, and it confirms tether 23.

## What the desk most wants your judgement on

1. **Blocker 2, the positioning rule.** r5's table has seven rows. Is any ordinary case missing, and does the
   "bar has no extent" row actually serve a singer, given that no marker is drawn there and only the panel's
   own line names the bar?
2. **Blocker 5, the two zoom controls.** r5 departs from Dann's JOINING item 14 (one zoom for the strip and
   the notes) under `CONTRACT.md` tether 19. Is the departure justified by the measured ranges
   (`loupe-fit.ts:50-55` spans 0.51 to 1.95; an aperture needs about eight times on a phone), and is it
   stated so Dann can strike it without re-deriving it?
3. **Blocker 4, the drag against the dismiss.** "A gesture that BEGINS inside the aperture never dismisses
   the Loupe" against `loupe.ts:203-207` and `Loupe.svelte:2593` (`touch-action: none`). Is that
   implementable as written, or does it need the card's own handler changed?
4. **The lane split.** r5 claims lane A needs **no stamp bump**. Verify that against the tree: the soft marker
   rests on `kept-bands.ts:39-40` (`barXs`, marked absent in readings made before row 181 step 6). **Tonight's
   reading of «Средь шумного бала» was checked by the desk and its `reading.bands` has no `systems` array
   under the key the desk probed, so whether stored readings actually carry `barXs` is NOT ESTABLISHED.**
   If they do not, r5's marker and its positioning table both lose their footing, and that is a blocker.
5. **Open item 1, the 97 MB resident page.** r5 puts it to Dann as a one-off test on his phone. Is that the
   right thing to ask him for, or can it be settled from the tree?
6. **Section 2's "legible wins".** Measurement 4 says the conflict is nearly dead letter on this edition
   (0 of 128 bars need a drag at 390 px). Does that measurement survive your reading of
   `kept-bands.ts:61-70`, and is one edition enough to drop the ranking?

## How to work

- **Read the tree yourself through the bridge.** The repository is at `~/Desktop/ilya-rewrite` on Dann's Mac,
  reachable with `device_bash`; the connected folder is mounted at `$HOME/mnt/ilya-rewrite`. No citation
  packet is provided, by design (`ENVIRONMENT.md`, the 2026-11-18 evening learning).
- **The alpha rule governs you:** a claim about the code carries a line read in this session, from this tree.
- **The alpha law governs you:** look, read, measure, report. You cannot open the running app; say so where
  it matters rather than reasoning from the source about what a singer sees.
- **Read-only git, never write:** `git --no-optional-locks log/status/diff/show` only.
- Rulings of Dann's that bind this design: `docs/memory/OPEN.md`, THE SCAN STRIP FITS THE BAR AND STAYS
  LEGIBLE (5041-5069), THE LOUPE'S CUT RUNS BARLINE TO BARLINE (5128-5142), THE LOUPE'S CLIP IS ONE MEASURE
  (5143-5173); `docs/memory/PRODUCT.md:380-410`, the page and the loupe answer to different things.
- **Do not design a replacement.** Judge r5. Where it is wrong, say what is wrong and what the evidence is.

## What you could not establish

Carry a section with this heading in your memo, and leave it empty only if it is.
**NOT ESTABLISHED beats a complete invented answer.**

## Return a memo in this shape

1. **VERDICT:** BRIEF or DO NOT BRIEF, one line.
2. **The six blockers,** one line each: answered, or not, with the reason.
3. **Blockers you are adding,** numbered, each with its `path:line`.
4. **Amendments,** numbered, each one a change the desk can apply without asking you a question.
5. **What you could not establish.**
6. **Your token count.**

Keep the memo under 1,200 words. House style: Canadian spelling, Oxford comma, no em dashes.
