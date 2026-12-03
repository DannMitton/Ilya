# Row E: what was read, looked at, and measured, 2026-12-02 (N.255)

**Written so the next desk writes the brief instead of repeating these reads.**
Everything below was read or measured on `Shane` at `bb2bc468` on 2026-12-02
between 21:50 and 21:58 unless the line says otherwise. The brief itself is
NOT WRITTEN. Row E is plan item A4.

## What row E is

`OPEN.md:5387`, ruled by Dann 2026-11-30 20:34 and amended 2026-12-01 09:15.
The 44 px caret floor binds under a coarse pointer only; a phone and a tablet
keep it, a mouse does not. Plus the amendment: the bar is note-spaced to
Gould's rules and centred on the card's x axis.

## 0. LOOKED, and MEASURED in the running app

His dev server at `localhost:5173` was not running, so the look was taken on
the Shane preview, `ilya-git-shane-dannmittons-projects.vercel.app`, in Dann's
own Chrome, which carries his IndexedDB library. The song the page held opens
«Ночь ти-ха над»; its title was NOT CONFIRMED.

Pointer state read in the page: `(pointer: coarse)` **false** and
`(any-pointer: coarse)` **false**, window 1680 x 1152. So no touch device is
present at all, which is exactly the condition row E names.

Two bars raised, from `console.debug`:

```
[loupe] m.0 minGap 38.74 (page 14), 10 renders in 18 ms, worst 44.48 px
[loupe] m.1 minGap 31.45 (page 14), 10 renders in 15 ms, worst 44.00 px
```

**m.0 is 2.77 times the page's own spacing and m.1 is 2.25 times**, each
converging the instant the worst pair touches 44 px. Neither raised the
warning line, so both cleared every pair. **This is the evidence row E's lane
rests on: on a desktop with a mouse, Ilya stretches the engraving under the
aperture to more than twice the print's proportions to satisfy a floor that
exists for thumbs.** After row E both bars draw at minGap 14, the page's own.

Useful and not previously recorded: **`console.debug` survives in the preview
build**, so the preview is a usable measuring instrument when the dev server
is down.

## 1. READ THE CODE

- `loupe-render.ts:72` `TAP_FLOOR_PX = 44`; `:78` `TAP_FLOOR_EPS_PX = 0.001`.
- `loupe-render.ts:81-84`, `renderLoupeMeasure`'s header: `pxPerWhole` stays
  the page's, so only the floor under short gaps moves.
- `loupe-render.ts:195-240`, `deriveMinGap`, read whole.
- `loupe-render.ts:175-193`, its doc comment, which records calm-loupe slice 4.
- `Loupe.svelte:1989-2017`, `spacingFor`, the call site.
- `Loupe.svelte:1542`, `ringRooms.push({ after: m.after, room: roomAt(m.x) / caretRingFloor(armHalf) })`.
- `Loupe.svelte:2099`, `nearestTarget([...notes, ...gaps], e.clientX, e.clientY)`.
- `stop-ring.ts:40-80`, `inkRoom`, `caretRingFloor`, `caretRingHalf`.
- `input-modality.ts`, read whole (31 lines).
- Searched `docs/sessions/` for prior row E work: eleven files name it, all
  of them the lane 92 appliance briefs, the two plan revisions, the walk list,
  and `walk-lane-a_r1_2026-11-30.md`. **None carries a row E brief or design.**

## THREE FINDINGS, each with its line

### 1. The ruling's own guess about where the condition goes is wrong

`OPEN.md:5420` says the desk's reading is that the condition belongs where
`deriveMinGap` is called rather than inside it, marked NOT ESTABLISHED until a
brief reads the call site. **It cannot sit there.** That one search compares
two different kinds of pair in one list: caret-to-caret gaps from
`pairSeparations`, and each caret's ring room injected at `Loupe.svelte:2000`.
A condition at the call site drops both.

**The ring clause is not a touch rule.** `caretRingFloor(armHalf)` is
`armHalf + RING_STROKE * 1.5` (`stop-ring.ts:55-57`), pure geometry, and
`grep` for `TAP_FLOOR` or `44` across `stop-ring.ts` returns nothing. The
`* TAP_FLOOR_PX` at `Loupe.svelte:2000` is a unit conversion so one comparator
serves both, which that line's own comment states: *"a caret's ring room meets
the floor exactly when it holds the ring."* A ring overlapping a neighbour's
ink is a drawing defect with a mouse too, and `stop-ring.ts:72-75` says the
spacing search is what guarantees it never happens.

**DESK DEFAULT, his to overrule:** the condition goes inside the `worstAt`
closure where `pairs` is assembled. Caret pairs are added only under a coarse
pointer; ring pairs are added always.

### 2. "What an unclearable pair does to the width" is already answered

`OPEN.md:5428` ends: *"A brief therefore settles what an unclearable pair does
to the width, which neither ruling names."* It was settled by calm-loupe slice
4 on 2026-09-28 and the code carries it. `deriveMinGap` names the pairs the
ceiling cannot clear in `stuck`, sets them aside, re-reads at `pageMinGap`,
and **returns the page's own spacing when everything else clears there**
(`:224-227`); it bisects only when the rest still fails at the page's spacing.

So at m.10 on 2026-12-01 the widening to 73.90 was bought for real caret
pairs, not for the ring it had already set aside, and `worst 24.35 px` in that
log is the all-pairs figure including the set-aside ring. **The record reads
that log the other way round and that reading is corrected here.** Caveat:
that the m.10 non-ring pairs needed 73.90 follows from the control flow read
this session; it was NOT separately measured in the running app.

### 3. The trap: `isPhone` is the wrong hook and the cache key carries it

The obvious hook at the call site is `isPhone`, which sits in the cache key at
`Loupe.svelte:1991` as `${isPhone ? 'p' : 'd'}`. It is a prop (`:143`, `:201`)
and a form factor. **E.36's sixth clause, ruled by Dann 2026-08-10
(`OPEN.md:2701`), forbids exactly that:** *"Control geometry answers to input
modality, not to form factor or brand."*

The tree already holds the right hook, written for that clause with its own
test file: `COARSE_POINTER` and `watchCoarsePointer` in
`apps/web/src/lib/input-modality.ts`, pinned by `input-modality.test.ts:35`.
**`Loupe.svelte` does not import it** (grep returns nothing). Two consequences
for the lane: it wires `watchCoarsePointer` in, and the spacing cache key must
carry the coarse state rather than `isPhone`, or a touchscreen laptop that
flips pointers is served a stale bar from `spacingCache`.

### 4. N.162 does not move

The lead at `OPEN.md:5424` asks whether this ruling touches N.162, a caret and
a note competing for the same thumb, and marks it NOT ESTABLISHED.
**It does not.** `nearestTarget` pools notes and carets at `Loupe.svelte:2099`
and resolves a tap to one winner at any spacing, so the floor is a spacing
input and not a hit-test input. Under a coarse pointer nothing changes at all,
since the floor stays.

## WHAT THE BRIEF STILL OWES

1. The centring half of the 2026-12-01 09:15 amendment. `Loupe.svelte:1882-1883`
   sizes the card around the strip, and `:1886-1890` carries the 2026-08-27
   ruling that the card centres on the page's axis. **The bar inside the card
   was NOT READ this session** and the brief needs those lines.
2. Baseline figures for gates 3, 4, and 5 at `bb2bc468`, measured before the
   lane's first edit. Gate 4 at this tip is `7123 passed | 1 skipped (7124)`
   from tonight's ship; gates 3 and 5 are `found 0 errors and 12 warnings in 5
   files` and `913 passed | 5 skipped (918)` from the same run.
3. Done-whens that a defective build cannot pass, in the shape Fable's review
   of the rename brief sets out.
4. Whether any e2e spec pins the Loupe's spacing. NOT CHECKED. Playwright is
   not one of the eight gates, which is how three specs were nearly broken by
   the rename lane tonight.
