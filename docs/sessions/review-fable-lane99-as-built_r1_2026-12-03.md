MERGE. No blocker found. One finding (check 2) is a shortfall against the ruling's recorded wording, caused by a desk default Dann has not ruled on, and it goes to him with the count below; it does not need to hold the merge.

# Review: lane 99 as built

r1, Fable, 2026-12-03. Brief: `brief-fable-lane99-as-built_r1_2026-12-03.md` (md5 `39883b05`), against `brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md` (md5 `5d188365`).

**Where the reading was done.** A shallow clone of `DannMitton/Ilya` at `cloud-lane-99` in my own container (`5177e3e` the report, `c45cb7f` the work, on `f775c53`), plus a worktree of `f775c53` for controls. `gh repo clone` returned HTTP 403 (GraphQL is closed there); `git clone` over HTTPS worked. Every line number below is at `c45cb7f` unless it says base. The desk narrowed the Playwright scope while the full chromium project was running, so that run was stopped part-way and is reported as partial.

**On your machine,** `Shane` stands at `100163da`, two commits past `f775c53`; `git --no-optional-locks diff --stat f775c53 HEAD -- apps packages scripts` returned nothing, so the base I controlled against carries the same code as your `Shane`.

## Blockers

None.

## Gates, my runs on the lane

| Gate | Returned | Lane's figure |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | `svelte-check found 0 errors and 12 warnings in 5 files` | same |
| 4, `pnpm --filter @ilya/web test` | `381 files; 7136 passed | 1 skipped (7137)` | same |
| 5, `pnpm --filter @ilya/score-parser test` | `913 passed | 5 skipped (918)` | same |
| `node scripts/ratchets.mjs` | `ratchets: OK.`; offers `Loupe.svelte: 2992 -> 2987` | same |
| `wc -l Loupe.svelte` | 2987 | same |
| Playwright `phone`, full | `72 passed, 5 failed, 1 skipped` (78) | same counts, a DIFFERENT fifth failure (check 3) |
| Playwright `chromium`, PARTIAL | stopped after 202 of 366 listed: 196 passed, 4 failed, 2 skipped | 164 tests NOT MEASURED |

My container had `scipy`, so gate 4 read the brief's figure with no step taken. Gates 3, 4, and 5 on the base were NOT MEASURED by me; the "before" column is the lane's alone.

**The 21 tests of `e2e/loupe-appliance.test.ts` all passed in my run,** and its recorded figures match the lane's report to the digit: 11 of 16 measures above the page's `minGap` under a fine pointer (nine at 16.34, m.5 at 29.89, m.7 at 19.47), 5 equal, no warning line; the flip on bar 2 reads 704.42, 638.14, 704.42; the listener delta is 3 added and 3 removed.

## The eight checks

### 1. Where the extra line came from. READ.

**It is the comment at `Loupe.svelte:486`,** the row E note above the state declaration. It is an added comment. **No statement is joined and no comment is deleted in any of the seven hunks.**

The arithmetic, from the diff's hunks:
- Step 1 freed 12: the pair assembly 3 (base `:1998-2001`, four lines to one), the warning block 9 (base `:2009-2018`, ten lines to one at `:2011`). 2992 less 12 is 2980.
- Later steps added 7 against r4's 6: the `{#if}` and `{/if}` at `:2492` and `:2495` (2), and five for the watcher: the import `:38`, the comment `:486`, the state `:487`, the watcher `:488`, the teardown call `:490`.
- r4 does not itemise its "4", so naming the fifth is an attribution. Four of the five are code the step cannot do without; the comment is the one that is not.

**Two things to know, neither a blocker.** The lane's report says the warning block freed 7; the tree says 9, and 7 does not reach the report's own 2,980. And `:2011` is an `if` with its call on one line; r4 section 6 item 3 asked for exactly that ("one guarded call"), so it is sanctioned. Every comment removed from `Loupe.svelte` either travelled to `loupe-render.ts` (`:274`, `:293-295`) or was on r4's list of comments made false.

### 2. The ring clause under a fine pointer. READ and MEASURED (rig only).

**Plainly: it is a shortfall against the ruling as recorded, it is not a defect against the brief, and it is not a build defect.**

- **Against the brief: none.** r4 section 1 promises the page's spacing "on any bar where every caret's selection ring clears there, and wider where one does not"; section 3 marks the ring clause a DESK DEFAULT he has not ruled on; section 8 prescribes "ring pairs are added always". `loupe-render.ts:273-275` is that, to the letter.
- **Against the ruling: yes, in outcome.** `OPEN.md` ROW E records what he ratified with `b`, in the desk's words: "On a desktop the Loupe's bar draws at the page's own spacing, tight pairs included, so the engraving under the aperture keeps the print's proportions throughout." His own words at 09:15: "note-spaced accordin to Gould's rules". On the rig, 11 of 16 bars do not draw at the page's spacing under a mouse, and tight pairs are where the ring clause acts. `OPEN.md` itself says of the ring pair "which neither ruling names".
- **The ring floor is not a thumb in disguise.** `caretRingFloor` is `armHalf + RING_STROKE * 1.5` (`stop-ring.ts:55-57`), with `armHalf = lineGap * 0.34` (`Loupe.svelte:1379`), in native units. The `* TAP_FLOOR_PX` at `loupe-render.ts:275` is a unit conversion. r4's reading holds.
- **The 16.34 is real to within a quarter unit.** The bisection runs from 14 to a ceiling of four times `44 / scale` (`loupe-render.ts:216`) and stops at 0.5; nine bars landing on one grid point means their thresholds lie between 16.08 and 16.34. That bracket is my arithmetic on the search, an inference, not a printed figure.

**Why the merge need not wait.** The fine pair set is a subset of the coarse one (`:273`), and the base applies the coarse rule under every pointer (base `Loupe.svelte:1998-2001`). MEASURED in my run: on all 17 bars the fine strip is no wider than the coarse strip, 13 narrower and 4 equal. So the lane moves every measured bar toward the ruling and none away, and the clause sits on one line that a later ruling can reach without reopening this lane.

**What Dann needs to see with it.** m.5 reads 29.89 under a fine pointer, 2.13 times the page's 14. The complaint he measured was 31.45, 2.25 times. **Whether his bar (m.1 of «Ночь тиха над рекой туман») was bound by a ring or by a caret pair is NOT ESTABLISHED;** r4 section 16 item 2 named the method and the lane could not run it without his song. If a ring bound it, that bar looks the same to him after the merge. One read of the `[loupe] m.1 minGap` line on that song under the lane's build settles it.

### 3. The phone count and the flake claim. MEASURED, and the claim stands on structure.

- **Nothing this lane changed is reachable from `e2e-phone/insights-links.test.ts`.** The spec never taps a `[data-hit]` (`:12-47`), and `<Loupe>` mounts only under `{#if loupeAvailable && loupeOpen && cursor}` (`routes/+page.svelte:4513`). `LoupePrintStrip` is imported by `Loupe.svelte:39` alone. What loads without the Loupe is declarations only: three new exports in `loupe-render.ts`, one new field at `loupe-print.svelte.ts:71`, a wider signature at `loupe-fit.ts:194`, and comments.
- **Runs.** `insights-links.test.ts:32` passed both cases on the lane (inside the full phone run) and both on the base (in a four-file run).
- **The fifth failure moved.** In my full phone run it was `e2e-phone/voice-stations.test.ts:62`, the Range pickers at y `-0.09375` against `>= 0`. That spec holds no `data-hit` and no `loupe` either (grep). It is the same family as `insights-links:32`: a Drawer landing read for `y >= 0`. **No base control was run for it, so "predates the lane" is NOT ESTABLISHED for that spec by a run;** it stands on structure alone.
- **The four others are controlled.** `input-views.test.ts:134`, `phrase-ends.test.ts:26`, `relining.test.ts:70`, and `relining.test.ts:95` failed on the base `f775c53` in my run and on the lane.

### 4. The two Loupe specs on chromium. MEASURED on the base. The lane's claim holds.

Both fail on `f775c53` and on the lane, in separate eleven-test runs of the two files (9 passed, 2 failed, each tree).
- `e2e/loupe-aperture.test.ts:42` fails at `:46`: the spec expects "Ilya could not place this bar on the page." and the app says "...on the print." A spec the 2026-11-30 rename did not reach. Identical on both trees.
- `e2e/loupe-header.test.ts:47` fails at `:60`: a drag expected to move the card -60 moved it **-54 on the base and -55 on the lane.** The failure predates the lane. The one-pixel difference says the lane's geometry reaches this spec; why the drag falls short is NOT ESTABLISHED.

Also controlled on the base: `insights-key-lines.test.ts:780` and `insights-page.test.ts:224` fail there and on the lane. **Not confirmed:** `repertoire-recedes.test.ts:13` PASSED on the base in my four-file run, where the lane says it fails on the clean base; on the lane it was NOT MEASURED (the partial run stopped before it). It types two words and reloads and never raises the Loupe, by my read of `:13-45` only.

### 5. What the stash could have left. READ. Nothing found.

- All seven hunks of `Loupe.svelte` read in full. No block is duplicated and no edit lands twice: `watchCoarsePointer` appears at `:38` and `:488`, `unwatchPointer` at `:488` and `:490`, `coarsePointer` at `:487`, `:488`, `:546`, `:1996`, `:2003`, `:2011`, and nowhere else.
- No hunk is lost against r4: steps 1, 2, 3, 4, and 5 each have their lines, and every comment on r4's list is corrected.
- Gate 3 at 0 errors and the 21 passing appliance tests agree with the read.
- **`git stash list` in a clone proves nothing,** because a stash is never pushed; mine was empty and that is not evidence. The lane's sandbox is not readable from here.

### 6. Which done-whens rest on a synthetic page only. READ.

Two different synthetics are in play, and the desk's expectation is half right.
- **Wholly synthetic attempts, no bar engraved:** done-whens 2, 3, 4, 5, 6, and 16 (`loupe-row-e.test.ts:17-32`, a two-caret, one-ring object), and 7 (a two-measure made score).
- **Source text only:** 8, and half of 9.
- **The synthetic SCAN** (`loupe-appliance-rig.ts:49-90`, a canvas of five lines and one word, bar spans chosen by the rig): every print figure (3598, 2878.39, 2302.72), done-when 12, done-when 13, and the phone half of 11. **Done-when 13's "plus is grey at open" is a property of this scan,** which opens at its own pixels; r4 section 16 item 6 stays NOT ESTABLISHED.
- **The widening counts are NOT from a synthetic page.** Done-whens 10, 14, and 15 read Ilya's own engraving of `sunless-01-engraved.musicxml`, a real score. They are true of that song at 1680 by 1152 and say nothing of the two songs Dann measured. Whether attaching the scan moves those figures is NOT ESTABLISHED; I wrote a probe for it and did not run it.
- **Pinned from one run, as r4 directed:** `WIN_H = 102.17` and the card at 299.25 (`loupe-appliance-phone.test.ts:45`, `:96`).

### 7. The `isPhone` cell at 700 by 1000. READ.

**On r4's two axes it is the cell asked for:** a fine pointer and `isPhone` true (`Math.min(700, 1000) < 768`, `routes/+page.svelte:3636`). The Loupe's readers of the size are `isPhone` alone; it never reads `isMobile` (grep of `Loupe.svelte`).

**It is not the window r4 pictured.** r4 calls the cell "a short desktop window", which is the desk layout. At 700 wide `isMobile` is true (`+page.svelte:3634`, `isDeskLayout` in `components/Drawer/layout.ts:62`), so the spec presses the pair in the phone's layout, in portrait. **The comment at `e2e/loupe-appliance.test.ts:394-396` and the lane's report both say "`isMobile` false"; by the page's own variable that is wrong.** If they meant Playwright's context option, the comment does not say so.

**The lane's own finding is the larger one.** At 1440 by 700 the pair sits at y 861 to 893 under a 700 px viewport and a click is refused. r4 section 2 says every cell keeps a way to enlarge the print, "the foot pair where `isPhone` is true". In the wide, short window that pair is out of reach of a mouse, and the strip's own pair does not draw there. Whether the card can be scrolled to it, and whether the base behaves the same, are NOT ESTABLISHED; my probe for it was not run.

### 8. The 13 new tests. READ, every one.

**With the row E condition removed** (carets added under every pointer), three fail and ten pass:
- FAIL: test 4 (`:45`, equality with the page's `minGap`), the pairs test (`:63`), and 16 fine (`:88`, which would list `head>n1`).
- PASS regardless: 2, 3, 5, the never-clears test, 6, 16 coarse, and all four source-text tests.

That is the right three. An inverted condition fails test 2.

What each misses:
- **2, 3, 5** assert "above the page's" and not which pair bound.
- **6** (`:72`): its third assertion compares a key with itself and can never fail.
- **16 coarse** (`:96`) pins the set-aside tail riding on the last entry, an existing behaviour made permanent by a test.
- **The source-text tests** (`:110-128`) prove the call sites pass a name. They pass if `coarsePointer` were a plain `let`; only the browser flip (done-when 10) catches that. `:116`, `'coarsePointer);\n'`, matches almost anything. Any reformat of `Loupe.svelte` fails all four on a correct build.
- **Nothing tests the guard at `Loupe.svelte:2011`,** `warnShort` with a null attempt, or `reach` (the phone spec covers the grey in the browser).
- **No unit test engraves a bar,** so none can say a real ring clears at the page's spacing.

## Other findings, none a blocker

1. **Comments the retirement leaves false and r4's list did not name:** `Loupe.svelte:557`, `:1022`, `:1682`, `:2674-2675`, and `loupe-print.svelte.ts:202` ("one zoom for the picture and the notes").
2. **`e2e/loupe-appliance.test.ts:88` pins "no bar overflows" as an assertion.** r4 asked for it to be reported unreachable; pinned, a later change that widens one bar fails this spec on a correct build.
3. **`e2e/loupe-appliance.test.ts:489` asserts only that at least one bar equals the page's spacing.** The 11 of 16 is recorded and not pinned, so the count can drift unseen in either direction.
4. **Five pointer listeners were live before the dismiss loop** (`done9.listeners`, `before.live 5`). One is the Loupe's. The other four are not this lane's code path by the delta (3 added, 3 removed); whose they are is NOT ESTABLISHED.
5. **The ratchet:** the figure is 2,987, as the lane says. No ceiling is recommended.

## What I could not establish

- **Chromium tests 203 to 366 on the lane,** 164 of them, including `repertoire-recedes.test.ts:13` and `time-signature-card.test.ts:78`. The lane's `359 passed, 5 failed, 2 skipped` is unconfirmed as a total.
- **Any full Playwright project on the base.** Controls were by file: two Loupe files, four chromium files, four phone files.
- **Whether `voice-stations.test.ts:62` fails on the base,** and the flake rate of it or of `insights-links.test.ts:32`. No repeat runs were made.
- **Whether `repertoire-recedes.test.ts:13` fails on the base in a full run.** It passed there in a four-file run.
- **Gates 3, 4, and 5 on the base.**
- **Which pair bound Dann's m.1 at 44.00 and m.0 at 44.48,** and so whether his own bar changes under a mouse after the merge.
- **How many pixels wider a bar at 16.34 draws than at 14.** I have widths under fine and coarse, none at the page's spacing for a ring-held bar.
- **Whether the synthetic scan moves the engraving's figures,** and **whether the foot pair at 1440 by 700 can be reached by scrolling, on either tree.** The probe exists in my container and was not run.
- **Whether the song's fit settles larger or smaller.** The lane did not measure it and neither did I.
- **Why `loupe-header.test.ts:47` falls 5 or 6 px short.**
- **What the lane's stash held.**

## Terms

Coined here: none. Adopted from the briefs: the ring clause, the foot pair, the strip's own pair, the four cells.
