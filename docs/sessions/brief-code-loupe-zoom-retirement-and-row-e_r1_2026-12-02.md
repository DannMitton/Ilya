# Brief for Code: the engraving's zoom retires, then row E

r1, written by the desk 2026-12-02 23:0x. Plan item A4 (`plan-desk-road-to-the-walk_r2_2026-12-02.md`). One lane, one branch, two changes to one card, retirement first.

**Base:** `Shane` at `c73acdad` (2026-12-02 22:38:43-05:00, N.257). Every line cited below was read on that tree by the desk on 2026-12-02 between 22:50 and 23:0x. The prior session's reads are filed at `findings-row-e_r1_2026-12-02.md` (md5 `3036613d`) and were verified, not repeated.

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT ESTABLISHED, Code establishes it by reading or measuring, or reports that it could not and stops. Code does not fill the gap from its own sense of what is likely.

---

## 1. What the singer gets, and why this lane exists

**She opens the Loupe on a bar of her song to see one measure large, with the print beside it.** Two things about that card are wrong for her today, and both are wrong only on a desktop.

**One: the card offers her two control pairs that look alike and do different things.** A minus and a plus in the Loupe's foot step the engraving's size; a second pair in the print's own row steps the print. Dann ruled the engraving's pair out on 2026-12-01 18:54, transcribed as written: *"The Loupe only engraves one measure at a time, with proper Gould-style spacing. The engraving doesn't require a zoom control. So we can get rid of it if it is causing a problem. It serves no real purpose now that the design has evolved."* After this lane the Loupe's foot carries no zoom on a desktop, and the only pair she meets there is the print's.

**Two: the engraving she is looking at is not spaced as the print is.** Ilya stretches the bar under the aperture so that no two adjacent carets stand closer than 44 px, a floor that exists for a thumb, and it applies it to a mouse. **Measured by the desk in Dann's Chrome on the Shane preview, 2026-12-02 22:46, with `(pointer: coarse)` and `(any-pointer: coarse)` both false and the window 1680 x 1152**, on bar 2 of «Ночь тиха над рекой туман»:

```
[loupe] m.1 minGap 31.45 (page 14), 10 renders in 21 ms, worst 44.00 px
```

**That is 2.25 times the page's own spacing, bought on a machine with no touch device present, and the search stops the instant the worst caret pair reaches 44.00 px.** The night before, the same bar read 31.45 and m.0 read 38.74, which is 2.77 times (`findings-row-e_r1_2026-12-02.md`). After this lane, a desktop draws the bar at the page's own 14, so what she compares with the print keeps the print's proportions.

**On a phone and a tablet nothing changes.** The floor stays, the tight pairs still open up, and her thumb still lands where she aims it.

---

## 2. The rulings this lane carries, each quoted and dated

1. **Row E, ruled by Dann 2026-11-30 20:34** (`OPEN.md:5387-5425`). **His act was one letter, `b`, against three options.** There is no sentence of his, so every word of the ruling's wording is the desk's and is his to strike. What he ruled in, in the wording he read: *"The 44 px floor binds only under a coarse pointer. A phone and a tablet keep it, a mouse does not, because a mouse never needed 44 px. Gould's spacing on the desktop, where you were looking."* What he ruled out: the carets ceasing to drive the engraving at all, and leaving it as built.
2. **Amended by Dann 2026-12-01 09:15, his words, transcribed as written** (`OPEN.md:5426`, `INBOX.md:1084`): *"the bare should be note-spaced accordin to Gould's rules and centred on the x-axis for the use to compare"*.
3. **The engraving's zoom retires, ruled by Dann 2026-12-01 18:54**, quoted in full in section 1 (`OPEN.md`, THE ENGRAVING'S ZOOM RETIRES).
4. **E.36, ruling 4's sixth clause, ruled by Dann 2026-08-10** (`OPEN.md:2701`), the clause worded by Opus and adopted: **"Control geometry answers to input modality, not to form factor or brand."** Its hook is `(pointer: coarse)`, never a width query and never a form factor.
5. **The print strip's zoom keeps its reason, Dann 2026-11-04 13:58, transcribed as written:** *"these are all pinchable to open on mobile, right? IF a user needs to scrutinize for greater detail., this should be an option"*.
6. **Ratified strings that do not move:** the print strip's own pair, `'Show more of the print'` and `'Show the print closer'` (`e2e/loupe-appliance.test.ts:321-322`), with « Éloigner » and « Rapprocher » in French.

---

## 3. Four findings from the desk's reads, which change the shape the record expected

### Finding 1. The retirement is DESKTOP ONLY, because the phone's print strip reads the very factor the record calls retired

`OPEN.md` marks this NOT ESTABLISHED: *"whether lane 92's appliance work leans on the factor"*. **It does, and the answer makes the record's sentence "The print strip's own zoom is untouched" true on a desktop and false on a phone.**

Read 2026-12-02 22:5x:

- `LoupePrintStrip.svelte:66`, inside `openScale`: `isPhone ? apertureScale(strip, boxW, { zoom: loupeZoom.factor, pinch: 1 })`.
- `LoupePrintStrip.svelte:71`, inside `scale`: `isPhone ? apertureScale(strip, boxW, { zoom: loupeZoom.factor, pinch })`.
- Its own comment at `:16-18` states the design: *"ZOOM. ON THE PHONE, one for the picture and the notes (item 14): the Loupe's minus and plus (`loupeZoom`)... ON THE DESKTOP... the print has a zoom of its own, the pair flush right in this row, and the Loupe's foot pair keeps the engraving"*.
- `LoupePrintStrip.svelte:60-61`: *"THE PHONE reads the Loupe's zoom... THE DESKTOP reads the held scale once she has pressed the strip's pair"*. On a desktop `loupeAperture.scale` carries the print, and `loupeZoom` is not read.

**So on a phone, `loupeZoom` is the only way she enlarges the print, and deleting it would take that away, against ruling 5.** The retirement removes the engraving multiplier and the foot pair **on the desktop alone**. `loupeZoom`, `zoomFactor`, `ZOOM_STEP`, `ZOOM_LIMIT`, and `loupe-fit.test.ts`'s pins all survive, because the phone still uses them.

**Consequence for the room this lane needs.** `OPEN.md` gives the retirement a second reason: `Loupe.svelte` stands at 2,992 lines against a ceiling of 2,992, and the retirement was to free the lines row E needs. **Measured 2026-12-02 22:5x: `Loupe.svelte` is 2,992 lines.** A desktop-only retirement frees fewer lines than a whole one. **Step 1 therefore reports the file's line count after its edit, and if the lane cannot fit under 2,992, Code stops and reports rather than raising the ceiling.**

### Finding 2. On a desktop the card does not size itself to the strip, which is what gives the centring amendment its mechanism

`OPEN.md:5428` reads: *"The strip's width is the sum of those segment widths and the card is sized around it (`Loupe.svelte:1882-1883`), so the card never stretched the bar."* **That is true on a phone and false on a desktop since the appliance lane landed.**

`Loupe.svelte:1883` calls `cardWidth(isPhone, maxWidth, stripWidth + FRAME_SIDES)`, and `loupe-hold.ts:309-311` is:

```
export function cardWidth(isPhone: boolean, maxWidth: number, contentWidth: number): number {
	return isPhone ? Math.min(maxWidth, Math.max(MIN_WIDTH, contentWidth)) : Math.min(maxWidth, APPLIANCE_WIDTH);
}
```

`APPLIANCE_WIDTH` is 920 (`loupe-hold.ts:269`). **On a desktop `contentWidth` is not read at all: the card is 920 whatever the strip measures.** Measured in the running app on the bar above: card x 640, width 920, centre 1100; the engraved SVG x 865.8, width 468.3, centre 1100.

**Two things follow.** (a) Row E makes the bar narrower inside a card that does not shrink, so the centring half of Dann's amendment is what fills the difference, and it is load bearing rather than cosmetic. (b) **On the one measure the desk looked at, the bar is already centred**, the two centres reading 1100 and 1100. **NOT ESTABLISHED whether that holds at every strip width and on every measure, and by what mechanism.** Step 4 settles it by reading, and builds centring only where reading shows it absent.

### Finding 3. Thirteen e2e sites drive the pair that retires, and Playwright is not one of the eight gates

Measured 2026-12-02 23:0x by grep over `apps/web/e2e`:

- `loupe-appliance-rig.ts:157`, the helper `press(page, which: 'Zoom in' | 'Zoom out', times = 1)`, whose own comment reads *"The Loupe's foot pair: its zoom."* One site.
- `loupe-appliance.test.ts`, twelve lines naming `'Zoom in'` or `'Zoom out'`: `:77`, `:100`, `:119`, `:134`, `:166`, `:181`, `:210`, `:214`, `:253`, `:296`, `:300`, `:423`.
- No other file in `apps/web/e2e` or `apps/web/src` names those labels except `i18n.ts`.

**The print strip's own pair is a different pair and is untouched:** `MINUS = 'Show more of the print'` and `PLUS = 'Show the print closer'` (`loupe-appliance.test.ts:321-322`).

**This is the failure that nearly shipped tonight on the rename lane**, where five e2e sites broke and the eight gates could not see it (`STATE.md`, close of 2026-12-02 evening). Step 5 repairs these, and the done-when names a Playwright run that the eight gates do not cover.

### Finding 4. The condition's place, and the trap in the cache key

Carried from `findings-row-e_r1`, each line re-read this session.

**The condition cannot sit at the call site.** One search clears two different kinds of pair in one list. `Loupe.svelte:1998` is `const pairs = pairSeparations(a.derivationSets, a.scale);`, the caret-to-caret gaps; `Loupe.svelte:2000` is the loop over `a.ringRooms` that writes each caret's ring room into the same `pairs` object, under a key naming the caret it follows, as `r.room * TAP_FLOOR_PX`. A condition wrapped round the call would drop both.

**The ring clause is not a touch rule and stays under every pointer.** `caretRingFloor(armHalf)` is `armHalf + RING_STROKE * 1.5` (`stop-ring.ts:55-57`), pure geometry; a grep of `stop-ring.ts` for `TAP_FLOOR` or `44` returns nothing. The `* TAP_FLOOR_PX` at `:2000` is a unit conversion so one comparator serves both, which that line's own comment states.

**The trap: `isPhone` is in the spacing cache key and is a form factor**, which ruling 4 forbids. `Loupe.svelte:1991`:

```
const key = `${h.measure}|${isPhone ? 'p' : 'd'}|${unitPx.toFixed(3)}|${factor.toFixed(3)}|${h.positions.length}|${pageRender ? fingerprint(pageRender.svg) : ''}`;
```

**The hook the tree already holds, and the grep that says so.** `watchCoarsePointer` and `COARSE_POINTER` live in `apps/web/src/lib/input-modality.ts` (31 lines, read whole), written for ruling 4 and naming it in its own doc comment, pinned by `input-modality.test.ts`. A grep of `apps/web/src` for `input-modality` returns two importers, `input-modality.test.ts:7` and `components/Drawer/IntakeCamera.svelte:2`. **`Loupe.svelte` is not among them.** Nothing new is added to the tree by this lane; an existing module gains its third reader.

**N.162 does not move.** `Loupe.svelte:2099` pools notes and carets in one `nearestTarget` call and resolves a tap to one winner at any spacing, so the floor is an input to spacing and not to hit testing. Under a coarse pointer nothing changes at all.

**No exemption is created, so none needs naming.** E.36's exemption rule (*"Every exemption is named in the record with its justification"*) binds on a control that falls below the floor under a coarse pointer. This lane changes nothing under a coarse pointer.

---

## 4. The number this changes, and every other site that computes it

**Required by `CONTRACT.md` §4.** The number is the Loupe's derived `minGap`, computed in `spacingFor` (`Loupe.svelte:1989-2017`). **It has two callers, and they must keep agreeing:**

- `Loupe.svelte:2021`, `spacingFor(held, sizeFactor, true)`: the bar she is looking at, which reports to the console.
- `Loupe.svelte:2037`, inside `fitSong`'s `widthAt` callback: `attempt(spacingFor(h, f, false).minGap, true, h, f)`, which measures every singing measure's strip width so the song's one notation size can be chosen.

**What depended on them agreeing.** The song's fit picks a size at which the song's ordinary measures fit the room without scrolling, and it measures those widths through this same search. **When a desktop's bars stop being stretched to the floor, they measure narrower, so the fit may settle at a larger notation size than it does today, and fewer measures will be judged dense.** That is a desirable consequence of the ruling and not a defect, and it is the reason the condition goes inside `spacingFor` rather than at one of its callers: both callers must see the same rule, or the fit would be chosen against spacings the Loupe never draws. `loupe-fit.ts:35-38` records that a strip is not linear in the factor precisely because the floor is in pixels; removing the floor on a desktop makes that non-linearity vanish there.

**Step 2's done-when therefore pins both callers**, not the reported one alone.

---

## 5. Step 0. The baselines, before the first edit

Run the eight gates on `c73acdad` before changing anything and record the three that this lane can move. **Expected, from Dann's ship of N.255 on his Mac:**

- Gate 3, `svelte-check`: `found 0 errors and 12 warnings in 5 files`.
- Gate 4, web unit tests: `7123 passed | 1 skipped (7124)`.
- Gate 5, score-parser: `913 passed | 5 skipped (918)`.

**Gate 3 is in this list deliberately.** It covers test files and gate 4 cannot see a type error, measured both ways on 2026-12-01 (`ENVIRONMENT.md`). A later as-built read treats a missing type-check figure as NOT ESTABLISHED and never as a pass.

**Also record, before the first edit:** `wc -l apps/web/src/lib/score/Loupe.svelte` (expected 2992) and the ratchet ceiling the repository holds for that file.

---

## 6. Step 1. The engraving's zoom retires, on the desktop only

**What goes.**

1. `Loupe.svelte:542`, `const sizeFactor = songSizes.get(fitKey) * loupeZoom.factor;` becomes the song's fit alone on a desktop, and keeps the multiplier on a phone. **Code decides the spelling; the behaviour is that a desktop's `sizeFactor` is `songSizes.get(fitKey)` and nothing else.**
2. `Loupe.svelte:2499-2500`, the two `loupe-zoom` buttons in `loupe-bar-right`, render on a phone only. They are rendered unconditionally today.
3. `Loupe.svelte:855`, the comment describing the base size times the singer's zoom, is corrected to say which surface still does that.

**What stays, and the lane does not touch any of it.** `loupeZoom`, `loupe-fit.svelte.ts`, `zoomFactor`, `ZOOM_STEP`, `ZOOM_LIMIT`, `loupe-fit.test.ts`, the strings `loupe.zoomOut` and `loupe.zoomIn` (`i18n.ts:551-552`) with their French, and `LoupePrintStrip.svelte` entire. **The phone reads all of it.**

**No French is owed by this step**, because no string changes. **No string Dann has not seen appears anywhere in this lane.**

**What `factor` still keys.** `factor` stays in three keys and each keeps it: the width hold at `Loupe.svelte:1884`, `heldWindow` at `:1912` through `loupe-hold.ts:321-333`, and the spacing cache at `:1991`. On a desktop the factor will simply stop varying.

**Report at the end of this step:** the new `wc -l` of `Loupe.svelte`, and whether the lane fits under 2,992 with step 2 still to come. **If it does not, stop and report. Do not raise the ratchet.**

---

## 7. Step 2. Row E, the condition

**Inside the callback passed to `deriveMinGap` (`Loupe.svelte:1995-2002`), caret pairs are added only under a coarse pointer, and ring pairs are added always.**

- `:1998`'s `pairSeparations(a.derivationSets, a.scale)` contributes its pairs only when the pointer is coarse. Where it is not, the pairs object starts empty.
- `:2000`'s ring rooms are added in every case, unconditionally.
- `:2001`'s `worst` is then `Math.min(Infinity, ...Object.values(pairs))` over whatever the two clauses contributed. **Where the object is empty, `Math.min(Infinity)` is `Infinity`, the first `g` tried clears, and the search returns the page's own `minGap`.** Code confirms that `deriveMinGap` (`loupe-render.ts:195-240`) behaves that way by reading it, and if it does not, Code reports what it does instead rather than working around it.

**`TAP_FLOOR_PX` itself does not change**, nor `TAP_FLOOR_EPS_PX`, nor `loupe-render.ts`, nor the console lines at `:2006` and `:2011`.

**The warning line keeps its meaning.** Under a fine pointer the search clears on its first attempt, so `derived.worst` is `Infinity` and `derived.converged` is true. **Code checks that the `console.warn` at `:2011` cannot fire spuriously on a desktop**, since its condition is `!derived.converged || derived.worst < TAP_FLOOR_PX - TAP_FLOOR_EPS_PX`, and reports what it found.

---

## 8. Step 3. The cache key answers to the pointer, not to the form factor

`Loupe.svelte:1991` carries `${isPhone ? 'p' : 'd'}`. **Replace that segment with the coarse state**, wired through `watchCoarsePointer` from `$lib/input-modality`, with its unsubscribe run when the component is destroyed.

**Why this is not optional.** A touchscreen laptop can be fine and coarse in one session. With `isPhone` in the key and the pointer out of it, she gets a bar served from `spacingCache` under a rule that no longer applies to her. This is ruling 4 applied to the cache rather than to the control.

**`isPhone` keeps every other job it has in the file**, including `cardWidth` and `heldWindow`, which are about the room on the screen and not about her hand. **Code does not sweep `isPhone` out of `Loupe.svelte`.**

---

## 9. Step 4. The bar is centred on the card's x axis

**Read first, build second.** `Loupe.svelte:1886-1905` carries Dann's ruling of 2026-08-27 that the card centres on the page's own axis, and the desk measured the engraved SVG's centre equal to the card's on one measure. **Code reads how the strip is placed inside the card, names the mechanism, and reports it.**

- **Where reading shows the strip already centres at every width**, this step is a test and a line in the report, and no code changes.
- **Where it shows the strip flush to one side at some widths**, Code centres it on the card's x axis and says what it changed.

**NOT ESTABLISHED and settled by this step:** whether centring holds across strip widths from a short measure to one wider than the card. **It is measured at a minimum on a short bar and a dense bar, in the same song.**

---

## 10. Step 5. The e2e specs

**Repair all thirteen sites from finding 3.** On a desktop project the foot pair no longer exists, so a spec that presses it is asserting against a control Dann retired.

- `loupe-appliance-rig.ts:157`, `press()`: **Code decides whether it moves to the phone project, is renamed to name the print's pair, or is removed.** Its doc comment is corrected either way.
- The twelve sites in `loupe-appliance.test.ts`: each is read for what it was testing. **A spec that was testing the engraving's zoom is removed with a line in the report saying which ruling retired it. A spec that was using the zoom to reach some other state is rewritten to reach that state another way.** Neither is done silently.
- **Nothing touches `MINUS`, `PLUS`, or step 5's navigation-strip block.**

---

## 11. Done when

Each of these is a measurement a defective build cannot pass.

1. **Gates 3, 4, and 5 at or above the step 0 baselines**, with gate 3's figure quoted in the report. A missing gate 3 figure is NOT ESTABLISHED, not a pass.
2. **A unit test proves the pointer rule on both sides of the condition**, standing in for `matchMedia` as `input-modality.test.ts` does: with the pointer coarse, a measure whose carets crowd returns a `minGap` above the page's; with the pointer fine, the same measure returns the page's own `minGap` exactly. **Equality with the page's value, not "close to" and not "less than before".**
3. **A unit test proves the ring clause survives a fine pointer:** a measure whose ring room alone is short still widens under a fine pointer. **Without this test, a build that deleted both clauses passes test 2.**
4. **A unit test proves both callers of `spacingFor` see the same rule**, so the song's fit is measured at the spacings the Loupe draws.
5. **A test proves the cache key changes when the coarse state changes and the measure does not.** Flip the stand-in `matchMedia` and show the second call is not served the first call's answer.
6. **Playwright passes on the desktop project and on the phone project**, with the counts quoted. **This is not one of the eight gates and is run deliberately.**
7. **On a phone project, the Loupe's foot pair is present and steps the print strip**, and on a desktop project it is absent. Both asserted.
8. **`wc -l apps/web/src/lib/score/Loupe.svelte` is at or under 2,992**, quoted in the report. The ratchet is not raised.
9. **The report quotes a desktop `[loupe]` console line showing `minGap` equal to the page's**, taken from a real run, in the shape `[loupe] m.N minGap 14.00 (page 14)`. **A figure Code did not see printed is NOT MEASURED.**
10. **No string changed, so no French is owed.** The report says so explicitly, or names what changed.

---

## 12. What this brief could not establish

**NOT ESTABLISHED beats a complete invented answer.** Code establishes each of these by reading or measuring, or reports that it could not.

1. **Whether the engraved strip already centres in the card at every width, and by what mechanism.** The desk measured one bar in one song at one window size and found the centres equal. Step 4 settles it.
2. **Whether the song's fit settles at a larger notation size on a desktop once the floor stops binding there.** The desk reasons it will from the control flow and has not measured it. Step 2's done-when 4 pins the agreement, not the size. **Any size change is reported as an observation and is not treated as a defect.**
3. **What the twelve `loupe-appliance.test.ts` sites were each testing.** The desk read their line numbers and not their bodies. Step 5 reads each one.
4. **Whether a desktop's `derived.worst` of `Infinity` prints acceptably in the `console.debug` line at `:2006`.** `Infinity.toFixed(2)` is the string `"Infinity"`. **Code reads what that line will print and, where it reads badly, says so and proposes a wording rather than changing it unasked.** No string a singer reads is involved; this is the console.
5. **Whether the lane fits under the 2,992 ratchet.** Step 1 reports it. If it does not fit, Code stops.

---

## 13. What this lane does not touch

The aperture, the print strip's own zoom and its ratified strings, `loupeAperture`, `TAP_FLOOR_PX`, `loupe-render.ts`, `stop-ring.ts`, N.162's hit testing, the Drawer's two named 44 px exemptions, the controls' own CSS tap targets, and anything on a phone or a tablet apart from the e2e repairs of step 5.

---

*Written by the desk 2026-12-02 from `Shane` at `c73acdad`. Reads filed at `findings-row-e_r1_2026-12-02.md` were verified by md5 and not repeated. Fable's review is owed before this goes to a branch (`CONTRACT.md` §1 item 19).*
