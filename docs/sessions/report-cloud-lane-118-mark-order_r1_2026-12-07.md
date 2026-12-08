# Report: cloud lane 118, two marks on one note, the order and the spacing (r1)

Written 2026-12-08 by cloud lane 118 (Opus 5.5). The file name keeps the brief's date, as done-when 9 names it.

- **Brief:** `docs/sessions/brief-code-mark-order_r3_2026-12-07.md`, with Fable's reviews `review-fable-brief-mark-order_r1` and `_r2_2026-12-07.md` and the critique `review-fable-combined-marks-critique_r1_2026-12-07.md`.
- **Base:** `origin/Shane` at `1c30eaab` (N.282, lane 114's A8). **Branch:** `cloud-lane-118`, also pushed to the harness branch `claude/project-thread-lvws3z`. No pull request. Working tree clean at each push.
- **Before figures** were measured in a separate worktree at `1c30eaab` with a fresh `pnpm install --frozen-lockfile`; after figures on the lane tree.

Tags: SOURCED, MEASURED, INFERENCE, JUDGEMENT.

## Outcome

Every step of the brief is built in `packages/score-parser/src/markings.ts`. The marks beside a head are sorted smallest first; staccato, staccatissimo, tenuto, and accent centre in a space where they land on the stave, one mark to a space; a further mark stands at Finale Maestro's pair gap from the mark beneath; a printed detached-legato is drawn as a dot and a line through the same stack. All gates pass. One n188 hash moved (one accent, 0.24 sp); **no strophic hash moved**.

| Gate | Base `1c30eaab` | Lane |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | (ship baseline) 0 errors, 12 warnings | `svelte-check found 0 errors and 12 warnings in 5 files` |
| 4, `apps/web` vitest | `7358 passed \| 5 skipped (7363)` | `7360 passed \| 5 skipped (7365)`: +2, the two new tests in `melody/singer-marks.test.ts` |
| 5, `packages/score-parser` vitest | `973 passed \| 5 skipped (978)` | `986 passed \| 5 skipped (991)`: +12 in `mark-order.test.ts`, +1 in `slur-no-s-bend.test.ts`, which runs once per fixture and now meets the new one |
| Ratchets, `pnpm ratchets` | | `ratchets: OK.` No ceiling raised. It lists eight ceilings that could be lowered; none is in a file this lane touched, and I left them. |

MEASURED, not a gate: `tsc --noEmit -p packages/score-parser` reports the same 2 errors on base and lane (`row141-tacet-run.test.ts:80`, `staff-renderer.test.ts:1852`), both in files this lane did not touch.

## What changed, by step

Quoted from `markings.ts` on the lane head.

1. **Order.** `RANK` (`:65`) ranks staccato and staccatissimo 0, tenuto 1, stress and unstress 2, accent 3, strong accent 4. `besideOrder` (`:112`) sorts with `Array.prototype.sort`, which is stable, so two marks of one rank keep the file's order (tested). It is applied to the filtered list at `:275`: `const beside = besideOrder((ev.articulations ?? []).filter((a) => PAIRS[a] && drawsOnEvent(c.parsed, ev, a)));`. The print's marks and hers go through it alike.
2. **On the stave.** `CENTRES_ON_STAVE` (`:83`) is `IN_SPACE` plus accent. `onStave` (`:205`) is the brief's definition: ink overlapping the band from the top line's ink to the bottom line's ink, with half `staffLineThickness` from the font. `toSpace` (`:219`) moves a mark outward to the nearest space centre, by the same arithmetic as `lay`'s snap, never inward, and further out while an earlier mark's ink stands in that space.
3. **Off the stave, and every further mark.** `stack` (`:239`). The first mark is `lay` as today, snap included; then, at `:247`, `if (CENTRES_ON_STAVE.has(art) && onStave(l) && (prev !== undefined || !IN_SPACE.has(art))) l = toSpace(l, dir, laid);`. So a first staccato or tenuto is exactly today's, a first accent moves only if it lands on the stave, and a further mark is laid at its pair gap unsnapped and centred only if that lands on the stave. `pairGapSp` (`:95`) holds the table: dot then accent 0.124, dot then tenuto 0.312, tenuto then accent 0.208, every other pair `MARK_STACK_GAP_SP` (0.25). The comment tags the table SOURCED to Maestro and JUDGEMENT under Bravura and Leland.
4. **Strong accent.** Rank 4 only. Its crossings are listed below.
5. **Detached-legato.** `besideOrder` expands it after the `drawsOnEvent` filter into a staccato and a tenuto, both tagged `detached-legato`. If the note also carries a drawn plain staccato or tenuto, that part is not added, so the one glyph keeps the plain kind. `PAIRS['detached-legato']` is untouched and is now only the filter's "has a glyph" test; the combined glyph is drawn nowhere.
6. **Left alone:** the four toggles, `AFTER_NOTE`, fermatas, and the fallback at `:279-281`. Its code is unchanged, but its input is now the sorted, centred stack; see "A change the brief did not name" below.
7. **A8.** See "The n188 viewBox".

## Lone accents that moved

MEASURED with Maestro, `lineGap` 12, on `fixtures/mark-order.musicxml`, every stem forced each way. Figures are the accent's ink in stave spaces, up from the middle line (top line at 2, bottom at -2). "crosses" means more than 0.02 sp over a line's ink. Every stem-down lone accent from C4 to D5, and every stem-up one from B4 to A5, moved. E5 to A5 stem down, and C4 to A4 stem up, did not.

| Stem | Head | Before | After |
|---|---|---|---|
| down | C4 | above the stave, 2.500 to 3.420 (the fallback) | -1.960 to -1.040, the bottom space |
| down | D4 | -1.696 to -0.776, crosses | -0.960 to -0.040 |
| down | E4 | -1.196 to -0.276, crosses | -0.960 to -0.040 |
| down | F4 | -0.696 to 0.224, crosses | 0.040 to 0.960 |
| down | G4 | -0.196 to 0.724, crosses | 0.040 to 0.960 |
| down | A4 | 0.304 to 1.224, crosses | 1.040 to 1.960 |
| down | B4 | 0.804 to 1.724, crosses | 1.040 to 1.960 |
| down | C5 | 1.304 to 2.224, crosses | 2.040 to 2.960 |
| down | D5 | 1.804 to 2.724, crosses | 2.040 to 2.960 |
| up | B4 | -1.748 to -0.828, crosses | -1.960 to -1.040 |
| up | C5 | -1.248 to -0.328, crosses | -1.960 to -1.040 |
| up | D5 | -0.748 to 0.172, crosses | -0.960 to -0.040 |
| up | E5 | -0.248 to 0.672, crosses | -0.960 to -0.040 |
| up | F5 | 0.252 to 1.172, crosses | 0.040 to 0.960 |
| up | G5 | 0.752 to 1.672, crosses | 0.040 to 0.960 |
| up | A5 | 1.252 to 2.172, crosses | 1.040 to 1.960 |

These agree with Fable's figures for B4, C5, and D5 stem down (1.04, 2.04, 2.04). Each after figure touches a line's ink by 0.0055 sp, under the tolerance. The clear air is 0.536 sp from a head on a line and 1.04 sp from a head in a space, as the brief expects.

**A change the brief did not name: stem-down C4.** Today a lone accent there is laid from 0.3 sp over the head, hangs below the bottom line, and the fallback sends it above the stave (2.5 sp up, about five spaces from its head). Now the accent is centred in the bottom space first, so it no longer hangs below and the fallback does not fire. The same holds for several pairs on low stem-down heads and high stem-up heads; for example stem-up C5 with staccato and accent went above the stave before and now stays under the head. The fallback's code is unchanged; only what it tests changed. INFERENCE: this is item 14's "they may come onto it when they would otherwise be far from the note". The desk may rule otherwise; it is one line to test the fallback on the unsnapped stack instead.

## Strong accent crossings (step 4)

MEASURED, same method. A marcato is 1.294 sp tall and cannot fit a space, so it crosses a line wherever it is on the stave. The lone rows are unchanged from base; the rows with staccato are after the sort, which puts the dot first.

- Stem down, with staccato: C4, D4, E4, F4, G4, A4, B4, C5 (for example B4, 1.952 to 3.248, across the top line, as Fable measured).
- Stem down, lone: D4, E4, F4, G4, A4, B4, C5, D5.
- Stem up, with staccato: E5, F5, G5, A5. Stem up, lone: C5, D5, E5, F5, G5, A5.

Item 11 ("usually goes above the stave whatever the stems") would settle these; it is out of this lane's scope, as the brief says.

## The n188 viewBox (step 7)

- **Unit render** (`renderAnalyzedStaff`, `lineGap` 12): the one changed byte run is n188's stem-down D5 accent, `y="38.35"` before and `y="35.52"` after, 1.80 to 2.04 sp up. The viewBox top is `0` before and after (clamped).
- **Live app**, desktop and phone, MELODY sheet, the same harness shape as A8's: system 0-3 `0 64 624 111` before and after; system 4-7 `0 55 624 120` before and after. **A8's after figures stand unchanged.** INFERENCE: the higher ink in bar 2 is the A4 accent above the stave, so the D5 accent's 0.24 sp rise does not reach the top.

## Hashes

- `key-change.test.ts`, n188-markings: was `1a0b909ed5c10040c51f13de0b860761`, now `a88d02a5140209ed3a97e950bdd5890c`. Commented in place. Diffing the two SVGs gives exactly the one accent `y` above.
- `strophic-byte-baseline.json` and `melody/strophic-melody-unchanged.test.ts`: **no hash moved**; both pass unedited in gate 4. INFERENCE: no strophic fixture puts two marks on a note or an accent on the stave.

## Existing engraving tests

All pass unedited, apart from the hash above. `n188-markings.test.ts:302`'s accent test still holds (the D5 accent is still above its head).

## Tests added (done-when 1 to 5)

- `packages/score-parser/src/fixtures/mark-order.musicxml` plus `.provenance.md`: C4 to A5, five notes a bar (staccato and accent, staccato and tenuto, tenuto and accent, detached-legato, lone accent), far mark written first.
- `packages/score-parser/src/mark-order.test.ts`, 12 tests: the order at all 130 notes (65 each way); the same SVG with every `<articulations>` reversed; the rank sort, including that it is stable; no staccato, tenuto, or accent on the stave crossing a line (Maestro, 0.02); each of those centred in a space; never two in one space, and no two marks of a note touching; every pair wholly off the stave at its table gap within 0.01 (the test asserts it met more than 40 such pairs); a lone off-stave accent still 0.3 sp from its head; no stem-up mark below the bottom line's ink; detached-legato drawn as two glyphs, centred where on the stave; the four ways a detached-legato meets a plain staccato or tenuto; and `out.top` and `out.bottom` bounding every mark of every note, called on `drawMarkings` directly.
- `apps/web/src/lib/melody/singer-marks.test.ts`, 2 tests through `withMarks` and the page's wiring: her staccato on a printed accent on D5, A4, and F4 draws one of each, the dot nearer the head; her staccato beside a printed detached-legato draws one dot, tagged `staccato`, and one line, tagged `detached-legato`.

The stems are forced through the analysis's timbre (`stemUpFor`: close is up, open is down), with a minimal analysed event per note. The fixture's own analysis has no events, so without that every stem would be positional.

## Playwright

`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`, `--trace off`, one suite at a time, lane tree only.

- Desktop (`chromium`): `loupe-mark-on-first-entry`, `loupe-rest-bars`, `loupe-head-caret`, `markup-pages-lose-no-bars`: **8 passed, 1 skipped**. The skip is `loupe-rest-bars.test.ts:22`, a `test.fixme` in the tree.
- Phone: `loupe-scan`, `loupe-header`, `loupe-appliance-phone`: **12 passed, 1 skipped**. The skip is `loupe-scan.test.ts:414-417`, which skips when the scan finds no unconverged measure.
- The full suite was not run.

## Pictures

In `docs/sessions/report-cloud-lane-118-mark-order_r1_2026-12-07/` and `/mnt/project-files/lane-118/`. Before is a dev server on `1c30eaab`, after the lane tree; Playwright Chromium, English, `ilya:welcomeSeen=1`, service workers blocked. The note crops are desktop 1440 by 900 at 4x; the Loupe is desktop at 2x and phone 390 by 844 at 3x. The picture fixture is `pictures-fixture.musicxml` in the same folder (8 notes, Russian «да» each, no voice measured, so stems are positional: B4 and up are stem down).

| File | What it shows |
|---|---|
| `6-accent-plus-staccato-loupe-en-{desktop,phone}-{before,after}.png` | Fable's lane 108 case: her staccato on n188's accented D5 (`m1-1-2`). Before: accent nearest, dot outside it. After: dot at 2.30 to 2.70, accent 0.124 sp above it. |
| `b4-staccato-accent-…` | Stem-down B4 on the middle line, staccato and accent. Before: the accent across the fourth line, the dot above the stave. After: the dot in the third space, the accent in the space above the stave. |
| `c5-lone-accent-…` | Stem-down C5, lone accent. Before: across the top line. After: 2.04 to 2.96, above the top line. |
| `b4-detached-legato-…`, `c5-detached-legato-…` | The printed detached-legato. Before: one combined glyph, on a line. After, on both: the dot centred in the fourth space (1.30 to 1.70) and the line centred in the space above the stave (2.43 to 2.57). Laid at Finale's 0.312 gap the line would touch the top line's ink, so it moves to the next space out, as step 3 says. |
| `pics-system-zoom-…` | The whole picture fixture. Also: D5 with staccato and accent, D5 lone accent (unchanged), stem-up A4 with tenuto and accent (above the stave, now at Finale's 0.208 gap, smallest nearest), and G4 lone accent (unchanged). |

Each `*-before-after-en-desktop.png` is the two side by side, before on the left. A drawer card overlaps the top edge of the crops; no note or mark is under it.

JUDGEMENT, for the desk's eye: where the accent sits in the space above the top line (B4 and C5 stem down), it reads as resting on the line at this size. It is 0.0055 sp into the line's ink, which the brief allows. The tenuto-then-accent pair above the stave, at Finale's 0.208 gap, reads as one sign (≥) at sheet size.

## Not measured

- The full Playwright suite on either tree.
- Any render under Bravura or Leland. The table and the space rule run there unchanged, and the brief claims nothing for them.
- French pictures: the brief asks for English desktop only. The Loupe was shot on the phone too.
- Page breaks on real songs. No strophic hash moved, so INFERENCE: no system or page moved on those fixtures.
- Strong accent with anything other than staccato, and stress or unstress in a stack: covered by the code path (0.25 gap, unsnapped), not by a fixture.
- Stems above the stave on stem-up notes: they depend on the stem tip, and the fallback case was tested only as "nothing below the stave".
