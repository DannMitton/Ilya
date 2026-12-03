# Fable's delta review: brief for Code, the engraving's zoom retires, then row E (r2)

Reviewed 2026-12-02 by a fresh agent. Brief: `docs/sessions/brief-code-loupe-zoom-retirement-and-row-e_r2_2026-12-02.md`, md5 `bb6c0083516defadafef66e1812f774d`, 241 lines. Prior review: md5 `8164d285d4a2d5a81e5a9658aa2c34ba`. Tree: `Shane` at `c73acdad`, read through the bridge. Read-only: no build, no gate, no Playwright run.

**The working tree is not clean apart from untracked files.** `git status` shows `docs/memory/OPEN.md` (16 lines added) and `docs/memory/ENVIRONMENT.md` (one line changed) modified and uncommitted. The amendment at `OPEN.md:5530-5545` is those 16 lines, so it exists in the working copy and not at `c73acdad`.

## 1. Verdict

**DO NOT SEND**

r2 answers B5 in full and B1 in substance, and its four-cell table is right on both axes. Three things stop it. The phone spec r2 calls a survivor pins the engraving following the zoom, so a correct build turns it red. No done-when pins the 23:08 amendment where `isPhone` is true, so a build that keeps the multiplier on the phone passes all fourteen and keeps that spec green. The new step 1 frees three lines by my count and the later steps need five.

## 2. The five prior blockers

- **B1: answered.** Section 1 no longer promises the page's figure on every bar (brief `:27`), the DESK DEFAULT mark is restored (brief `:68`, `:148`), and the warning is in scope (brief `:155-163`). Read against `Loupe.svelte:1542`, `:2000`, `:2009`, `:2014-2017` and `loupe-render.ts:214-226`. Two residues sit in amendments 6 and 9.
- **B2: partly answered.** The brief names where the room comes from, and the room is too small. See N2.
- **B3: partly answered.** The assembly and the key gain a real subject for a test. Done-whens 2 to 4 ask that subject for a `minGap` it does not return, and what `Loupe.svelte` passes into it stays unpinned. See section 5.
- **B4: partly answered.** The table's pointer and `isPhone` axes hold in all four cells (`routes/+page.svelte:3636`, `LoupePrintStrip.svelte:65-71`, `:293-296`). The two `isPhone` cells say the foot pair "drives the aperture" without condition, which is false where the song has no scan. See N3. Brief `:29` and `:237` still say nothing changes under a coarse pointer, which is false for the phone's engraving and the tablet's foot pair.
- **B5: answered.** `Loupe.svelte:2009` (condition), `:2015-2017` (`console.warn`), `:1989-2020` (`spacingFor`), and `loupe-hold.ts:323-335` (`heldWindow`) all read as cited.

## 3. New blockers

**N1. The phone spec r2 calls a survivor fails on a correct build, and nothing pins the amendment on the phone.**
- `e2e-phone/loupe-appliance-phone.test.ts:76-92` expects the engraving window's height to follow six presses of the foot pair: `:86` holds `[102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64]` and `:89` asserts it. Its title says "the print, the window and the card follow the Loupe's zoom as before".
- With `Loupe.svelte:542` dropping the multiplier on every surface, `factor` no longer moves (`:862`), and the phone holds the height drawn (`loupe-hold.ts:334`). By reading, the height stays at its first figure. The post-change figures are NOT MEASURED.
- Brief `:179` says this site "survives" and "already covers the phone half of done-when 8". Step 6 schedules no edit to it. That sentence was true under r1 and r2 carried it across the amendment.
- Done-when 9 is scoped to "the `chromium` branch". So a build that writes `isPhone ? fit * loupeZoom.factor : fit` at `:542` passes all fourteen items and keeps `:76-92` green. That build is r1's design, the one Dann's 23:08 words forbid. An agent meeting a red phone spec under done-when 7 has that build as its shortest way to green.
- **Remedy:** step 6 names `:76-92` and the file's header (`:2-4`) for rewriting: the print's width column stays, the window's height column becomes one figure at every reading. Done-when 9 covers both values of `isPhone`.

**N2. The ratchet arithmetic does not close.** Counted by reading, not built.
- Step 1 frees three lines. `Loupe.svelte:1998-2001` is four lines and becomes one call. `:1991` is one line and stays one line. Both imports already sit on single lines (`:34`, `:40`), so new names cost nothing. Result: 2,989.
- Step 2 adds two: an `{#if isPhone}` and its `{/if}` around `:2499-2500`, as `LoupePrintStrip.svelte:293` and `:296` do.
- Step 5 adds three: the `$lib/input-modality` import, the state, and the watcher with its teardown.
- Result: 2,994 against 2,992 (`scripts/ratchets.json:11`), before any comment, in a file that comments every ruling.
- The stop rule at brief `:127` does not catch it: after step 1 the file is under 2,992, so Code proceeds and meets the ceiling at step 5.
- **Remedy:** name more room in step 1. The warning block at `Loupe.svelte:2009-2018` is ten lines and step 4 rewrites it anyway. Move its message builder to `loupe-render.ts` beside `offendingPairs`. That frees about five lines and gives done-when 12 a unit-testable subject. Then state the figure step 1 must reach, 2,987 or lower.

**N3. Where `isPhone` is true and the song has no scan, the foot pair becomes two live buttons that do nothing.**
- The print strip draws only under `loupePrint.hasScan()` (`LoupePrintStrip.svelte:233`, `loupe-print.svelte.ts:88-91`).
- After step 2 the foot pair's only reader is that strip (`LoupePrintStrip.svelte:66`, `:71`). With no strip, a press changes `loupeZoom.steps` and nothing on screen.
- This is the defect class the prior review named for the tablet under B4. The table's two `isPhone` cells are false for such a song.
- **A second, smaller form exists with a scan.** `apertureScale` clamps at the scan's own pixels (`loupe-print.svelte.ts:209`), while the foot pair's `disabled` reads `loupeZoom.canIn` and `canOut` (`Loupe.svelte:2499-2500`), not the print's range. The phone rig shows it: readings 4 to 6 at `loupe-appliance-phone.test.ts:85` hold 3,598 while `steps` climbs to +2. Today the engraving moves on those presses. After step 2 nothing does, and the first two presses back are dead as well.
- **Remedy, the desk's to choose and Dann's where it is taste:** render the foot pair where `isPhone && loupePrint.hasScan()`, and say whether the dead presses at the clamp are accepted or the pair's `disabled` follows the print's range.

## 4. Amendments

1. **Commit `OPEN.md` before the lane branches, or change the base line.** Brief `:5` says every cited line was read at `c73acdad`. `OPEN.md:5530` is not in that commit.
2. **Restore the DESK DEFAULT mark on the foot pair.** `OPEN.md:5542` records "removed on the desktop and kept on the phone" as a DESK DEFAULT, his to overrule. Brief `:134` states it as settled. This is the same dropped mark B1 found on the ring clause.
3. **Strike or record "Dann saw it at 23:1x and did not overrule it" (brief `:68`).** `OPEN.md:5530-5545` holds no word of his on the ring clause. A silence is not a ruling.
4. **Correct the 4.87 figure (brief `:27`).** `stop-ring.test.ts:2-5` says "Native units" and derives 4.87 from a fixture's 5.5-unit stave space. It is not CSS pixels and it is not comparable with 44 as written. It is also room from a caret to ink on each side, not caret to caret. `OPEN.md:5428` measured 2.181 to 2.186 px per engraving unit on one desktop bar; at that scale the figure is near 10.6 px a side. That conversion is my inference from two records and is NOT MEASURED.
5. **Soften "the residue will be small" (brief `:27`).** `OPEN.md:5428` records a real bar, m.10, whose ring stood at 24.35 against 44 at 5.28 times the page's spacing. Rings do fall short on real bars.
6. **Step 4: name `WARN_RE`.** `e2e-phone/loupe-rules.ts:50` parses the warning's prefix and splits its list on `'; '` (`:74`). Brief `:163` protects the debug line's shape and is silent on this one. Under a coarse pointer the warning keeps its prefix, its separator, and its `offendingPairs` wording, or the parser changes in the same edit. A mismatch fails silently: `offending` stays empty.
7. **Step 4: say what the line reads for a ring.** A ring's entry in `pairs` is a ratio times 44 (`Loupe.svelte:2000`), not a distance. "short of the 44 px floor: ring m10-0-1 24.4 px" misstates it. Also, `DerivedSpacing` carries no pairs (`loupe-render.ts:101-117`), so "the pairs object the search actually used" is reachable only by running the extracted assembly on the attempt at `:2013`. Say so, since brief `:149` forbids changing `deriveMinGap`.
8. **Step 5: the coarse state is read synchronously before the effect's first run.** `watchCoarsePointer` calls back at once (`input-modality.ts:28`), and `IntakeCamera.svelte:12` calls it in script. A state that starts false and is set in `onMount` gives a phone one draw under the fine rule and starts a whole-song fit under the fine `songKey` (`Loupe.svelte:2029`), with extra debug lines the phone scan collects (`e2e-phone/loupe-scan.test.ts:53`).
9. **Step 5: name the live state that already exists.** `IntakeCamera.svelte:11-12` exports a reactive `pointer` fed by one watcher "for the page's life". The brief's grep (brief `:173`) lists the importer and omits the export. Say whether `Loupe.svelte` reads that state or runs a second watcher, and why.
10. **Step 1: put the key in `loupe-render.ts`, not `loupe-hold.ts`.** The key calls `fingerprint` (`loupe-render.ts:141`) and caches a `DerivedSpacing` (`:101`). `loupe-hold.ts` imports one constant from the parser (`:28`) and nothing from `loupe-render.ts`. Moving the key there adds an import edge or a pre-computed argument. Nothing the key closes over breaks either way: `h.measure`, `isPhone`, `unitPx`, `factor`, `h.positions.length`, and the page render all pass as arguments. Also, `cardWidth` (`loupe-hold.ts:309`) is not a key builder; brief `:76` calls it one.
11. **Step 2: two more stale comments in `Loupe.svelte`, and two elsewhere.** `Loupe.svelte:853-855` ("times the singer's zoom") and `:2498` ("applied to every measure"). `loupe-print.svelte.ts:198-200` ("one zoom for the picture and the notes", "the foot pair keeps the engraving"). `loupe-fit.ts:39-40` (the zoom "ignores the legibility floor").
12. **Step 6: say the centring assertion outlives the spec's wide half.** `loupe-appliance.test.ts:81` sits in the same test as the three presses at `:77`. If the wide half is reported unreachable, the narrow half and `:81` stay.
13. **Sections 1 and 16: scope "nothing changes under a coarse pointer" to the spacing floor** (brief `:29`, `:237`).
14. **Done-when rewrites**, each in section 5: items 2, 3, 4, 5, 6, 8, 9, 10, 11, 12.
15. **NOT ESTABLISHED item 6 (brief `:231`) is not settled by done-when 10.** Item 10 measures air inside `.loupe-window`. Whether the window sits symmetrically in the card is a different measurement.

## 5. The done-when stress test

1. **Gates.** A defective build fails this.
2. **Coarse, carets crowd, rings clear.** Survives: wrong wiring. The assembly returns pairs and a worst, not a `minGap`; the test must compose it with `deriveMinGap` through a reading function of its own. A build where `Loupe.svelte` passes a constant, or `isPhone`, as the coarse state passes. Also survives: a build that drops the ring clause under a coarse pointer. Add a fourth case: coarse, carets clear, one ring short, answer above the page's.
3. **Fine, same fixture, equality.** Same wiring defect survives. Otherwise sound.
4. **Fine, one ring short.** A correct build can fail it: a ring short at every spacing returns the page's `minGap` (`loupe-render.ts:226`). Name the fixture as a ring short at the page's spacing and clear at a wider one.
5. **The key function.** Survives: a `songKey` that takes the coarse state and ignores it. No item covers `songKey`. Add: `songKey` differs when the coarse state differs, in `loupe-fit.test.ts`.
6. **A pointer flip redraws.** Survives: a spacing key called without the coarse state. The effect re-runs through `songKey` at `:541`, the cache answers stale, and "redraws" is met. Require a changed `minGap` or strip width on a bar whose carets crowd. Name the mechanism too: no test mounts `Loupe.svelte`, and Playwright's `emulateMedia` has no pointer option. A stubbed `matchMedia` in an init script is one route; NOT ESTABLISHED that it is the only one.
7. **Playwright passes.** A defective build fails this, once N1 is fixed. Before that, it steers Code toward the N1 build.
8. **Foot pair by `isPhone`.** Survives: a gate of `isPhone && coarse`. The phone and tablet assertions pass, and a short desktop window loses every print zoom control. Assert the fine, `isPhone` true cell by name, for example 1440 by 700 under `chromium`, and that a press there changes the print's drawn width.
9. **`sizeFactor` ignores `steps`.** Survives: the N1 build. Also unreachable as written: `sizeFactor` is a local in an effect, and the foot pair is absent where `isPhone` is false. Name the observable (strip width or window height) and the route: press the pair in a window under 768 px tall, then resize. Require it for both values of `isPhone`.
10. **Equal air.** A defective build fails this. A correct build can fail it too: a widest bar that overflows starts at its left end (`Loupe.svelte:2665-2668`). Say "the widest bar that fits the window".
11. **A quoted console line.** Survives: wrong wiring on the tablet. One `chromium` line at 1440 by 900 says nothing about a coarse pointer with `isPhone` false. Add a quoted line from the 768 by 1024 coarse block showing `minGap` above the page's on a crowded bar.
12. **The warning does not fire on caret-only bars.** Survives: step 4 skipped whole. Once step 3 lands, `:2009` is already false on such a bar. On a ring-short bar the unrepaired line fires and lists caret pairs under 44 px. Require: on a ring-short bar under a fine pointer, the list names the ring and no caret pair.
13. **`wc -l`.** A defective build fails this. See N2 for whether a correct one passes.
14. **No string changed.** A defective build fails this.

## 6. What I could not establish

1. **The exact line count after each step.** My count is a reading. Code's `wc -l` after step 1 settles it.
2. **The phone's window height after step 2.** Read from `:542`, `:862`, and `loupe-hold.ts:334`; a `phone` run settles it.
3. **Whether real scans reach the clamp at `loupe-print.svelte.ts:209` on a phone.** The rig does. A walk on a real song settles it.
4. **Whether rings clear at the page's spacing on ordinary bars.** Done-when 11 settles it after the build.
5. **The gate baselines and Playwright counts in step 0.** Not run.
6. **Whether a song with no scan reaches the Loupe on a phone in ordinary use.** `hasScan()` can answer false by reading; how often is a product fact I did not trace.

**Section 13, centring: confirmed.** `.loupe-window` at `Loupe.svelte:2661-2664`, `.loupe-strip` at `:2930-2934`, `safe` at `:2665-2668`, and the pin at `e2e/loupe-appliance.test.ts:81` all read as cited. No code is owed.

**The amendment: r2's quotations match `OPEN.md:5532`** as excerpts, and step 2's unconditional drop at `:542` matches `:5540`.

**Re-checked this session:** every `Loupe.svelte`, `loupe-render.ts`, `loupe-hold.ts`, `loupe-fit.ts`, `loupe-fit.svelte.ts`, `stop-ring.ts`, `input-modality.ts`, `LoupePrintStrip.svelte`, `i18n.ts`, `playwright.config.ts`, and e2e citation in r2, plus `OPEN.md:5387-5400`, `:5426`, `:5518-5545`. All correct apart from the findings above. **Taken from the prior review:** `OPEN.md:2701` and `:3468`, `INBOX.md:1084`, `ENVIRONMENT.md:6524-6526`, `CONTRACT.md` section numbers, `Loupe.svelte:2099`, and the two-caller grep for `spacingFor`.

*Terms: "wiring" (which value `Loupe.svelte` passes into an extracted function) and "dead press" are mine. "Seam" is the prior review's. Every other name is the tree's or the brief's.*
