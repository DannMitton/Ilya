# Report: lane 103, A3, the Loupe's hyphen on a syllable that continues a word

Brief: `brief-code-loupe-tells-her-what-she-cannot-see_r2_2026-12-01.md` (md5 `1f3955a70851537fca4bae445e5c4dbc`, 179 lines). Branch `cloud-lane-103`, cut from `Shane` at `12240884` (N.265). Read from a fresh clone, working tree clean at the start.

## Step 1: the mark, and the exports (commit `5700f2d`)

**What changed.** A new module, `apps/web/src/lib/score/loupe-lead-hyphen.ts`, adds one `<line data-hyphen>` to the string `renderLoupeMeasure` returns, when the bar's first Cyrillic-bearing entry is `middle` or `end`. The type is read as the renderer reads it (`sylTypePreview` over the file's own type), and a melisma continuation is skipped. The mark sits at `cyrY - 4`, centred `LINE_END_HYPHEN_OFFSET_PX` left of the syllable's ink (`estimateCyrillicWidthPx`), with `HYPHEN_HALF` either side, `stroke="#1a1612" stroke-width="1"`. Where the first Cyrillic `<text>` is not the syllable the score names, nothing is drawn. The `viewBox` is not touched.

**DESK DEFAULT, mine, not in the brief:** where the room to the left is tighter than the mark, `x1` is held at 0 rather than going negative or omitting the mark. The mark then sits nearer the ink. Wave it off if you would rather it be omitted.

**Call sites touched.** One: `renderLoupeMeasure` in `loupe-render.ts`. `renderLoupeSystem` (the stage 3a path the page-equality tests use) is not changed. Nothing on the page's render path runs this code.

**Paths differ from the brief.** The Loupe files are in `apps/web/src/lib/score/`, not `melody/`. `loupe-render.ts` was 346 lines at the base (the brief said 280), now 355, under the 1,000 limit for a file with no ceiling.

`git diff --stat 12240884 HEAD`:

```
 apps/web/src/lib/score/loupe-lead-hyphen.test.ts | 127 +++++++++++++++++++++++
 apps/web/src/lib/score/loupe-lead-hyphen.ts      |  73 +++++++++++++
 apps/web/src/lib/score/loupe-render.ts           |  13 ++-
 packages/score-parser/src/index.ts               |   3 +
 4 files changed, 212 insertions(+), 4 deletions(-)
```

No file under `packages/score-parser/src` changes but `index.ts`, and there only three export lines (`HYPHEN_HALF` and `LINE_END_HYPHEN_OFFSET_PX` in the existing staff-renderer block, `estimateCyrillicWidthPx` from `./underlay-widths`). `staff-renderer.ts` and `Loupe.svelte` are unchanged.

## Done-when, item by item

- `middle` draws a raised hyphen before the first entry, and so does `end`: one test each, passing.
- `start` and `whole` draw no leading mark: one test each, passing.
- IPA row unchanged: a test asserts the IPA texts are identical with and without the mark, and that no hyphen sits at the IPA baseline.
- `x1` not negative, and the `viewBox` identical with and without the mark: tested. A synthetic tight case is tested for `x1 = 0`.
- Ratchets: `pnpm ratchets` exits 0. No ceiling raised, none lowered. It prints that lane 99 left room to lower several ceilings, `Loupe.svelte` 2992 to 2987 among them. Not mine to move.
- Type check: `svelte-check` 0 errors, 12 warnings in 5 files.
- Build: `pnpm build` exit 0.

## Gates, measured on the base first

Both baselines were measured at `12240884` in a clean second checkout. The brief's figures were not used.

| Gate | Base `12240884` | After `5700f2d` |
|---|---|---|
| 4, `apps/web` vitest | 7154 passed, 5 skipped (7159), 382 files | 7162 passed, 5 skipped (7167), 383 files |
| 5, `packages/score-parser` vitest | 913 passed, 5 skipped (918), 45 files | 913 passed, 5 skipped (918), 45 files |

Gate 4 moves by +8, the eight tests in `loupe-lead-hyphen.test.ts`. Gate 5 does not move. Playwright was not run.

## What could not be established

**Room on the narrowest measure.** On the engraved Sunless no. 1 fixture, forcing `middle` on the first entry of each of its 17 sung measures, the smallest unclamped `x1` was 43.42 and none needed clamping. That is one fixture, so tight cases elsewhere, such as a first syllable at the clef's edge, are NOT ESTABLISHED. The clamp is the floor.

**The type is forced in the tests, not drawn from a real mid-word bar.** The fixture's own first entries were not mid-word, so the tests set `sylTypePreview`. A forced type also changes the renderer's column spacing, so the tests compare the string with itself under the mark, never two renders.

**First-entry lookup.** It walks `vocalLine` for the measure in order and cross-checks the first Cyrillic `<text>` against the syllable's text. It was not checked against a score with several voices or hidden events. On a mismatch it draws nothing.

## Desk line

Open m. 17 of «Средь шумнаго бала случайно,» in the running app after the merge and look at «бя».

## Not done

No pull request opened, `Shane` and `main` untouched, no `.bak` file created.
