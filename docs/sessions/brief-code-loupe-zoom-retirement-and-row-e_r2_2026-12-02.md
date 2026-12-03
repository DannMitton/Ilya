# Brief for Code: the engraving's zoom retires, then row E

r2, written by the desk 2026-12-02 23:2x. **Replaces r1 (md5 `73cd6f29`), which Fable refused.** Plan item A4. One lane, one branch.

**Base:** `Shane` at `c73acdad` (2026-12-02 22:38:43-05:00, N.257). Every line cited was read on that tree by the desk or by Fable's review between 22:50 and 23:2x, and the review's five blocking citations were re-read by the desk itself.

**What r2 changes, and why.** (a) **Dann amended the retirement at 2026-12-02 23:08 and 23:10** (`OPEN.md:5530`): the engraving takes no zoom on any surface. r1 had it retiring on the desktop alone, which was the desk's error. (b) **Fable's review refused r1** (`review-fable-brief-loupe-zoom-and-row-e-r1_r1_2026-12-02.md`, md5 `8164d285`): five blockers, twenty-one amendments, all applied.

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT ESTABLISHED, Code establishes it by reading or measuring, or reports that it could not and stops. Code does not fill a gap with what is likely.

---

## 1. What the singer gets, and why this lane exists

**She opens the Loupe on a bar of her song to see one measure large, with the scanned print beside it.** Two things about that card are wrong for her.

**One: the engraving has a zoom it does not need, and a second control pair that looks like it.** Dann 2026-12-01 18:54, transcribed as written: *"The Loupe only engraves one measure at a time, with proper Gould-style spacing. The engraving doesn't require a zoom control. So we can get rid of it if it is causing a problem. It serves no real purpose now that the design has evolved."* Said again 2026-12-02 23:08 and 23:10 after looking at the card himself: *"It is perfectly legible on mobile. The characters render properly and there is no mistaking what is being represented. WHat is really important to be able to zoom is the image of the scanned document via the aperture."* and *"Honestly this looks lovely to me and does not need the zoom. To my mind, a zoom here will just invite idle playing with it to reach its maximum, as curious users are prone to explore."* **His reason binds any later proposal to put one back: a zoom on a bar that already reads invites a curious singer to run it to its maximum for no gain.**

**Two: the engraving is stretched to a floor that exists for a thumb, on machines that have no thumb.** **Measured by the desk in Dann's Chrome on the Shane preview, 2026-12-02 22:46**, with `(pointer: coarse)` and `(any-pointer: coarse)` both false and the window 1680 x 1152, on bar 2 of «Ночь тиха над рекой туман»:

```
[loupe] m.1 minGap 31.45 (page 14), 10 renders in 21 ms, worst 44.00 px
```

**That is 2.25 times the page's own spacing, and the search stopped the instant the worst pair reached 44.00 px.** About an hour earlier the same bar read 31.45 and m.0 read 38.74, which is 2.77 times (`findings-row-e_r1_2026-12-02.md`, 21:50 to 21:58).

**What she gets after this lane, stated exactly.** Under a fine pointer the caret-to-caret floor no longer drives the engraving, so the bar draws at or very near the page's own spacing. **It is not guaranteed to equal the page's spacing on every bar**, because one clause of the same search survives under every pointer: a caret's selection ring must not touch its neighbour's ink. **That clause asks for about 4.87 px of room in the case `stop-ring.test.ts:5` works through, against the thumb floor's 44**, so the residue will be small, and whether any real bar still widens for it is NOT MEASURED until this lane is built.

**On a coarse pointer nothing changes.** The floor stays and the tight pairs still open up.

---

## 2. The four surfaces, because there are four and not two

**`isPhone` is a SIZE test, not a device test.** `routes/+page.svelte:3636`: `isPhone = Math.min(window.innerWidth, window.innerHeight) < 768;`. **Two Loupe briefs have now been written reading it as a device, r1 among them.** The pointer and `isPhone` are independent, so the lane has four cells and the brief names all four.

| | `isPhone` true (smallest side under 768) | `isPhone` false |
|---|---|---|
| **pointer coarse** | phone. Foot pair present, drives the aperture. Caret floor binds. | tablet, for example 768 x 1024. Foot pair absent; the print strip's own pair draws. Caret floor binds. |
| **pointer fine** | a short desktop window. Foot pair present, drives the aperture. Caret floor does not bind; the ring clause does. | desktop. Foot pair absent; the strip's own pair draws. Caret floor does not bind; the ring clause does. |

**The engraving multiplier is gone from every cell.** That is Dann's 23:08 ruling and it is what makes this table safe: r1 keyed the multiplier on `isPhone`, which would have left a short desktop window with an engraving zoom and a tablet with two dead buttons.

**Every cell keeps a way to enlarge the scanned print**, which is his 2026-11-04 13:58 ruling (*"these are all pinchable to open on mobile, right? IF a user needs to scrutinize for greater detail., this should be an option"*) and his 23:08 words. Where `isPhone` is true the foot pair does it; where it is false the strip's own pair does (`LoupePrintStrip.svelte:65-71`, pinned at 44 by 44 by `e2e/loupe-appliance.test.ts:450-467`).

---

## 3. The rulings this lane carries, each quoted and dated

1. **Row E, ruled by Dann 2026-11-30 20:34** (`OPEN.md:5387-5425`). **His act was one letter, `b`, against three options the desk worded.** There is no sentence of his, so the ruling's wording is the desk's and is his to strike. What he ruled in, as he read it: *"The 44 px floor binds only under a coarse pointer. A phone and a tablet keep it, a mouse does not, because a mouse never needed 44 px. Gould's spacing on the desktop, where you were looking."*
2. **Amended 2026-12-01 09:15, his words** (`OPEN.md:5426`, `INBOX.md:1084`): *"the bare should be note-spaced accordin to Gould's rules and centred on the x-axis for the use to compare"*.
3. **The engraving's zoom retires, 2026-12-01 18:54, amended 2026-12-02 23:08 and 23:10** (`OPEN.md:5518-5545`), quoted in section 1.
4. **E.36, ruling 4's sixth clause, 2026-08-10** (`OPEN.md:2701`): **"Control geometry answers to input modality, not to form factor or brand."**
5. **The print's zoom keeps its reason, 2026-11-04 13:58** (`OPEN.md:3468`, `:5524`), quoted in section 2.

**Strings that do not move:** `loupe.zoomOut` and `loupe.zoomIn` (`i18n.ts:551-552`), which stay for the `isPhone` branch, and the strip's own ratified pair, « Éloigner l'imprimé » and « Rapprocher l'imprimé » (`i18n.ts:757-758`). **No string changes in this lane, so no French is owed.**

---

## 4. The five things Fable's review of r1 refused, and what r2 does about each

### B1. The pairs object is never empty, so a fine pointer does not clear on the first attempt as a matter of control flow

**Verified by the desk at `Loupe.svelte:1542`:** `for (const m of derivationSets[0] ?? []) ringRooms.push({ after: m.after, room: roomAt(m.x) / caretRingFloor(armHalf) });` **One ring room per caret, unconditionally**, and `Loupe.svelte:2000` writes each into `pairs`. So under a fine pointer `worst` is the smallest ring ratio times 44, a finite figure, and the first attempt clears only where every ring holds at the page's spacing.

**What r2 fixes.** Section 1 no longer promises the page's own figure on every bar. Done-when 9 requires equality with the figure the console prints in its own parentheses, not the literal 14. **And the warning line is now in scope**, which r1 forbade: on a stuck ring under a fine pointer the search returns `converged: false` (`loupe-render.ts:222-226`), the condition at `Loupe.svelte:2009` is true, and `console.warn` at `:2015-2017` prints "short of the 44 px floor" with a list from `offendingPairs` (`loupe-render.ts:130-138`) naming every caret pair under 44 px. **Under a fine pointer those are not offences and the line reports a retired rule.** Step 4 repairs it.

**The ring clause's status is a DESK DEFAULT and the mark travels with it.** `findings-row-e_r1` marked "ring pairs are added always" as the desk's, his to overrule; r1 stated it as settled and dropped the mark. **It is restored here.** Dann saw it at 23:1x and did not overrule it.

### B2 and B3. The file is full, and the rule has no seam a test can reach

**`Loupe.svelte` is 2,992 lines and its ceiling is 2,992** (`wc -l`, this session; `scripts/ratchets.json:11`). Every step of r1 added lines. **So r1's NOT ESTABLISHED item 5 was in fact establishable by reading, and the answer is that it does not fit.**

**And the rule has nowhere to be tested.** `spacingFor` is a closure inside the component's effect (`Loupe.svelte:1989`), `spacingCache` is component-local (`:494`), and no unit test mounts `Loupe.svelte`. **A test written against the condition where it stands today would re-implement it beside the product code and pass on any build, broken ones included.** That is four of r1's ten done-whens.

**One change answers both, and it adds no file.** The grep this brief owes (`CONTRACT.md` §4, search before proposing an addition): `loupe-render.ts` already exports `pairSeparations`, `offendingPairs`, and `deriveMinGap`, and `loupe-hold.ts` already exports the key builders `heldWindow` and `cardWidth`. **Nothing new is proposed. Two existing modules each gain one exported function**, and `Loupe.svelte` shrinks by what moves.

### B4. Four surfaces, not two

Answered in section 2.

### B5. Three citations in r1 pointed at other lines

Corrected throughout, and re-read by the desk: the warning's condition is `Loupe.svelte:2009` and the `console.warn` is `:2015-2017` (r1 said `:2011`, a comment line); `spacingFor` runs `:1989-2020` (r1 said `:2017`); `heldWindow` is `loupe-hold.ts:323-335` (r1 said `:321-333`).

---

## 5. The number this lane changes, and every site that computes it

**Required by `CONTRACT.md` §4.** The number is the Loupe's derived `minGap`, computed in `spacingFor`. **Fable verified across `apps/web/src`, `apps/web/e2e`, and `packages` that it has exactly two callers and `deriveMinGap` one product caller:**

- `Loupe.svelte:2021`, the bar she is looking at, which reports to the console.
- `Loupe.svelte:2037`, inside `fitSong`'s `widthAt`, which measures every singing measure so the song's one notation size can be chosen.
- `Loupe.svelte:1995`, the only product call of `deriveMinGap`.

**What depended on them agreeing.** The song's fit measures strip widths through this same search, so both callers must see one rule. **That is why the condition goes inside the pair assembly and not at a caller.**

**And the fit has a cache of its own that r1 missed.** The fit is held for the session under `songKey` (`loupe-fit.ts:192-193`, `Loupe.svelte:541`, `:2029`, `:2045`), whose key carries `isPhone` and no pointer state. **After a pointer flip the held fit stands as computed under the other rule**, which is the same staleness step 5 treats as not optional for `spacingCache`. **DESK DEFAULT: the coarse state joins `songKey`.** It touches `loupe-fit.ts` and `loupe-fit.test.ts:155-160`.

**Marked inferred, direction unknown:** whether the song's fit settles larger. Desktop bars measure narrower, and density is relative to the song's own median strip (`loupe-fit.ts:26-28`), which falls too. **Code reports what the fit does and does not treat a change as a defect.**

---

## 6. Step 0. Baselines, before the first edit

Run on `c73acdad` and record:

- **Gate 3, `svelte-check`:** expected `found 0 errors and 12 warnings in 5 files`.
- **Gate 4, web unit tests:** expected `7123 passed | 1 skipped (7124)`.
- **Gate 5, score-parser:** expected `913 passed | 5 skipped (918)`.
- **Playwright, both projects, counts quoted.** The projects are named `chromium` and `phone` (`playwright.config.ts:27`, `:46`). **There is no "desktop project".** `e2e/` runs under `chromium` alone, including its two coarse 768 x 1024 blocks (`loupe-appliance.test.ts:242-244`, `:450-452`); `e2e-phone/` runs under `phone`.
- **`wc -l apps/web/src/lib/score/Loupe.svelte`**, expected 2992, against its ceiling of 2992 (`scripts/ratchets.json:11`).

**Gate 3 is in this list deliberately:** it covers test files and gate 4 cannot see a type error (`ENVIRONMENT.md:6524-6526`). A missing type-check figure is NOT ESTABLISHED, never a pass.

---

## 7. Step 1. The seam, so the rest can be built and tested

**Move two things out of `Loupe.svelte`, each to the module that already holds its neighbours.**

1. **The pair assembly, to `loupe-render.ts`, beside `pairSeparations`.** It takes the derivation sets, the scale, the ring rooms, and the coarse state, and returns the pairs object and its worst. **Today it is `Loupe.svelte:1998-2001`.**
2. **The spacing cache key, to `loupe-hold.ts`, beside `heldWindow` and `cardWidth`.** **Today it is `Loupe.svelte:1991`.**

**`Loupe.svelte` then calls both.** No new file. No behaviour change in this step: **the step is complete when gates 3, 4, and 5 read exactly their step 0 figures** and the extracted functions reproduce today's results.

**Report the new `wc -l` of `Loupe.svelte`.** **Do not meet the line count by joining statements onto one line.** `Loupe.svelte:38` already carries three imports on one line and that is not a pattern to follow. **If the file does not come under 2,992 with steps 2 to 5 still to come, stop and report. Do not raise the ratchet.**

---

## 8. Step 2. The engraving's zoom retires, on every surface

1. **`Loupe.svelte:542`**, `const sizeFactor = songSizes.get(fitKey) * loupeZoom.factor;` **drops the multiplier unconditionally.** The engraving draws at the song's own fit on every surface.
2. **`Loupe.svelte:2499-2500`**, the two `loupe-zoom` buttons, render **only where `isPhone` is true**, where they then drive the aperture alone. They render unconditionally today.
3. **Nothing else about `loupeZoom` changes.** `loupe-fit.svelte.ts`, `zoomFactor`, `ZOOM_STEP`, `ZOOM_LIMIT`, `loupe-fit.test.ts`, and `LoupePrintStrip.svelte`'s reads at `:66` and `:71` all stay. **Verified: the only readers of `loupeZoom` in `apps/web/src` are `LoupePrintStrip.svelte:66`, `:71` and `Loupe.svelte:542`, `:2499`, `:2500`.**

**Three comments this makes false, corrected in the same edit:** `i18n.ts:756`, `loupe-fit.ts:35-38`, and `LoupePrintStrip.svelte:16-18` (*"the Loupe's foot pair keeps the engraving"*). **Section 13's "does not touch `LoupePrintStrip.svelte`" is loosened to its comment alone.**

**NOT ESTABLISHED, settled by Code reading it:** with the multiplier gone, `sizeFactor` equals the song's fit, and `heldWindow` keys the phone branch on `factor` and the desktop branch on `fit` (`loupe-hold.ts:323-335`). **Whether the phone's held window still behaves as intended when those two are the same quantity.** Report what the reading shows; change nothing unless it is broken.

---

## 9. Step 3. Row E, the condition

**Inside the extracted pair assembly: caret pairs are added only under a coarse pointer; ring pairs are added always.**

- The contribution from `pairSeparations` is conditional on the coarse state.
- The ring rooms are added in every case. **DESK DEFAULT, his to overrule:** a ring overlapping a neighbour's ink is a drawing defect with a mouse too, `caretRingFloor(armHalf)` is `armHalf + RING_STROKE * 1.5` (`stop-ring.ts:55-57`), pure geometry, and a grep of `stop-ring.ts` for `TAP_FLOOR` or `44` returns nothing. The `* TAP_FLOOR_PX` at `Loupe.svelte:2000` is a unit conversion so one comparator serves both.
- **`TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, and `deriveMinGap` itself do not change.**

**Where every ring clears at the page's spacing, `deriveMinGap` returns `pageMinGap` with `converged: true` on its first reading** (`loupe-render.ts:214-215`). **Where one does not, it returns `converged: false` with `worst` under the floor** (`:222-226`). **Both are correct outcomes under a fine pointer**, and step 4 makes the console say so.

---

## 10. Step 4. The console line tells the truth under a fine pointer

**The warning at `Loupe.svelte:2015-2017` says a measure is "short of the 44 px floor" and lists pairs from `offendingPairs` (`:2014`, `loupe-render.ts:130-138`), which names every caret pair under 44 px.** Under a fine pointer those pairs are not offences.

**Requirement: the warning fires only on a pair that still binds, and lists only those pairs.** **Recommended shape, Code's to better:** build the list from the pairs object the search actually used rather than re-deriving it, so the two can never disagree.

**No string a singer reads is involved.** This is the console, and `CONTRACT.md` §8 forbids any mark on the page for it.

**The `console.debug` at `:2006` keeps its shape**, because `e2e-phone/loupe-rules.ts:49` already parses it, `Infinity` included.

---

## 11. Step 5. The cache keys answer to the pointer as well

**Add the coarse state to the spacing key; do not replace `isPhone`.** r1 said replace, and that was wrong: the search itself reads `isPhone` through `baseMagnification` (`Loupe.svelte:856-860`), `magnification` (`:862`), `cardWidth` (`:1883`), and `fitRoom` (`:1919`), and `isPhone` changes on a resize while the Loupe is open. **A key without it would serve a phone-branch search to the desktop branch.** E.36 governs control geometry, not what a cache key discriminates.

**Add the coarse state to `songKey` too** (`loupe-fit.ts:192-193`), for the reason in section 5.

**Wire the coarse state through `watchCoarsePointer` from `$lib/input-modality`**, with its teardown on destroy. **The grep this owes:** `apps/web/src` has two importers of that module, `input-modality.test.ts:7` and `components/Drawer/IntakeCamera.svelte:2`; `Loupe.svelte` is not among them. **Nothing is added to the tree; an existing module gains its third reader.** **It must be reactive state, not a plain variable, or the effect will be right on first draw and never again.**

---

## 12. Step 6. The e2e specs

**Fourteen sites name the retiring pair.** Thirteen on the `chromium` side, which lose it: `loupe-appliance-rig.ts:157` (the `press()` helper) and `loupe-appliance.test.ts:77`, `:100`, `:119`, `:134`, `:166`, `:181`, `:210`, `:214`, `:253`, `:296`, `:300`, `:423`. **One on the `phone` side, which survives: `e2e-phone/loupe-appliance-phone.test.ts:79`**, which already covers the phone half of done-when 8 at `:76-92`.

**Read each of the thirteen bodies.** From their titles alone, `:100`, `:119`, `:134`, `:210`, `:214`, and `:423` test the engraving's zoom itself; `:77` uses it to reach a wide strip; `:166`, `:181`, `:253`, `:296`, and `:300` sit in tests with a half that survives. **A spec testing the retired control is removed with a line naming the ruling that retired it. A spec using it to reach some other state is rewritten to reach that state another way. Neither is done silently.**

**One spec may have no other route.** `loupe-appliance.test.ts:54-86` reaches "a wider one scrolls sideways" by three presses of the plus at `:77`. With no zoom and narrower bars, no bar on the rig may overflow 920 px. **If so, Code reports it unreachable on the rig and does not invent a route.**

**`:240-253` is the tablet case**, coarse at 768 x 1024 under `chromium`, and its own comment calls it the desktop branch. **It loses the foot pair and keeps the print's own pair.** Rewrite it to assert that.

**Nothing touches `MINUS`, `PLUS`, or the navigation-strip block at `:320` onward.**

**After step 3 alone, run the `chromium` suite and report what moved.** Row E changes every strip width that project reads through `sweep` and `read` (`loupe-appliance.test.ts:38`, `:58`). Fable's grep found no `chromium` spec asserting a spacing figure and did not read every body, so this is a measurement and not an assumption.

---

## 13. Step 7. Centring is a pinned read, not a build

**It is already built, and `OPEN.md:5426`'s amendment is satisfied by the tree.** Read by the desk this session: `.loupe-window` is `display: flex` with `align-items: safe center` and `justify-content: safe center` (`Loupe.svelte:2661-2664`); `.loupe-strip` is `flex: 0 0 auto` (`:2930-2934`); `safe` starts an overflowing strip at its left end (`:2665-2668`); and `e2e/loupe-appliance.test.ts:81` already asserts *"the narrower strip is centred, to a pixel"*.

**So this step changes no code unless its done-when fails.** Its done-when is in section 14 item 10.

---

## 14. Done when

Each item is a measurement a defective build cannot pass.

1. **Gate 3 reads 0 errors and no more than 12 warnings**, quoted. **Gates 4 and 5 pass with counts no lower than the step 0 baselines, plus the tests this lane adds, less any it removes by name.** A missing gate 3 figure is NOT ESTABLISHED.
2. **A unit test of the extracted pair assembly, pointer coarse:** a measure whose carets crowd and whose rings all clear returns a `minGap` above the page's.
3. **The same fixture, pointer fine: the answer equals the page's own `minGap` exactly.** Equality, not "close to" and not "less than before". **The fixture is named as one whose rings all clear at the page's spacing**, or equality is unreachable for a correct build.
4. **A third case: carets crowd, one ring is short, pointer fine. The answer is above the page's.** **Without this, a build that deleted both clauses passes items 2 and 3.**
5. **A unit test of the extracted key function:** the key changes when the coarse state changes and the measure does not, and it still changes when `isPhone` changes and the pointer does not.
6. **A component-level check that a pointer flip redraws the open bar**, which fails if the coarse state is not reactive.
7. **Playwright passes on `chromium` and on `phone`**, counts quoted against step 0. **Not one of the eight gates, run deliberately.**
8. **The foot pair is absent where `isPhone` is false, including at 768 x 1024 under a coarse pointer, and present where `isPhone` is true.** Both asserted.
9. **On the `chromium` branch, `sizeFactor` ignores a non-zero `loupeZoom.steps`.** **Without this an unchanged `:542` passes every other item**, because `steps` starts at 0 (`loupe-fit.svelte.ts:33`).
10. **The strip's left and right air inside `.loupe-window` are equal to a pixel, on the narrowest and on the widest bar, under a fine pointer.**
11. **A `chromium` console line is quoted from a real run showing `minGap` equal to the figure in its own parentheses**, with **the count of bars where the ring clause held `minGap` above the page's, and those bars named.** **A figure Code did not see printed is NOT MEASURED.**
12. **The warning at `:2015` does not fire on a bar whose only sub-44 px pairs are caret pairs under a fine pointer.**
13. **`wc -l apps/web/src/lib/score/Loupe.svelte` is at or under 2,992**, quoted, **with no two statements joined onto one line to achieve it.**
14. **No string changed, so no French is owed.** The report says so, or names what changed.

---

## 15. What this brief could not establish

**NOT ESTABLISHED beats a complete invented answer.**

1. **Whether any real bar still widens under a fine pointer for the ring clause, and by how much.** Settled by done-when 11.
2. **Which pair bound at 44.00 px on m.1 and 44.48 px on m.0.** The debug line does not name it. Settled by logging the pairs once at the returned `minGap`.
3. **The bodies of the thirteen `chromium` zoom sites.** Read by title only. Step 6 reads each.
4. **Whether the phone's held window still behaves as intended once `sizeFactor` equals the fit.** Step 2 reads it.
5. **Whether `(pointer: coarse)` flips within a session on a touchscreen laptop.** `input-modality.ts:6-8` asserts such a laptop is coarse; a browser fact neither the desk nor Fable tested. **It does not block: the watcher is correct either way.**
6. **Whether `.loupe-window` spans the card symmetrically.** Done-when 10 settles it.

---

## 16. What this lane does not touch

The aperture's own machinery, `loupeAperture`, the print strip's behaviour and its ratified strings, `TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, `deriveMinGap`'s algorithm, `stop-ring.ts`, N.162's hit testing (`Loupe.svelte:2099` pools notes and carets and resolves a tap to one winner at any spacing), the Drawer's two named 44 px exemptions, and the controls' own CSS tap targets. **No 44 px exemption is created, so none needs naming under E.36**: nothing under a coarse pointer changes.

---

*Written by the desk 2026-12-02 from `Shane` at `c73acdad`. r1's reads are in `findings-row-e_r1_2026-12-02.md`; r1's refusal is `review-fable-brief-loupe-zoom-and-row-e-r1_r1_2026-12-02.md` (md5 `8164d285`), all twenty-one amendments applied. A Fable delta review is owed before this goes to a branch (`CONTRACT.md` §1 item 19).*
