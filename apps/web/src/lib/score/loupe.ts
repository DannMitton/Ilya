/**
 * The arithmetic behind the Loupe, as pure functions. Nothing here draws or touches the DOM: `loupe-engraver.ts` reads the
 * geometry off the drawn system and hands it to these.
 */

import { HIT_REACH, METER_RUN_IN_SP } from '@ilya/score-parser';
import { gapOfHit } from './event-ink';

/** A system's measure range, from the renderer's own `data-system` attribute. */
export interface SystemRange {
	fromMeasure: number;
	toMeasure: number;
}

/** A hit rectangle's geometry, in its system's own coordinate space. */
export interface HitRect {
	x: number;
	width: number;
}

/** The x window the loupe shows, in the system's own coordinate space. */
export interface MeasureWindow {
	left: number;
	right: number;
}

/**
 * Parse one `data-system="12-17"` attribute. Returns null on anything that is
 * not two integers, so a renderer change cannot silently produce a system
 * numbered NaN of NaN in the measure tag.
 */
export function parseSystemRange(attr: string | null | undefined): SystemRange | null {
	if (!attr) return null;
	const m = /^(\d+)-(\d+)$/.exec(attr.trim());
	if (!m) return null;
	const fromMeasure = Number(m[1]);
	const toMeasure = Number(m[2]);
	if (toMeasure < fromMeasure) return null;
	return { fromMeasure, toMeasure };
}

/**
 * Which system holds a measure, zero-based, or -1 when none does.
 *
 * The ranges are the page's own, in document order, so the index this returns
 * is the number the measure tag prints after adding one. A measure belongs to
 * exactly one system: `paginateScore` packs by measure and never splits one.
 */
export function systemIndexOf(ranges: readonly SystemRange[], measureIndex: number): number {
	return ranges.findIndex((r) => measureIndex >= r.fromMeasure && measureIndex <= r.toMeasure);
}

/** Each id's page hit rectangle, in order, and the element it was read from; an id with none is skipped. */
export function hitsFor(page: Element, ids: readonly string[]): { rects: HitRect[]; nodes: Element[] } {
	const rects: HitRect[] = [];
	const nodes: Element[] = [];
	for (const id of ids) {
		const el = page.querySelector(`[data-hit="${CSS.escape(id)}"]`);
		if (!el) continue;
		nodes.push(el);
		rects.push({ x: Number(el.getAttribute('x')), width: Number(el.getAttribute('width')) });
	}
	return { rects, nodes };
}

/**
 * The x window of one measure inside its system.
 *
 * The renderer tiles the system with hit rectangles that meet halfway between neighbouring columns. The window runs from the
 * halfway point before the measure's first note to the halfway point before the next measure's first note, so a barline stands
 * just inside each end and no neighbouring notehead is in it. A measure that ends its system runs to the system's right edge.
 *
 * Its left edge must not overlap `headBound`: see `clipToHead`.
 */
export function measureWindow(
	own: readonly HitRect[],
	next: readonly HitRect[],
	systemWidth: number,
): MeasureWindow | null {
	if (own.length === 0) return null;
	const left = Math.max(0, Math.min(...own.map((r) => r.x)));
	const rightRaw = next.length > 0 ? Math.min(...next.map((r) => r.x)) : systemWidth;
	const right = Math.min(systemWidth, Math.max(rightRaw, left + 1));
	return { left, right };
}

/** A tappable entry, with its centre in viewport coordinates. */
interface TapTarget {
	id: string;
	cx: number;
	cy: number;
	/** The band a tap must land in, if this target is bounded. See `tapBand`. */
	top?: number;
	bottom?: number;
}

/* ── HOW FAR BEYOND THE STAFF A TAP STILL COUNTS, in stave spaces ─────────
   A mouse gets 2.5: two ledger lines and the notehead on the second, which covers every note on the measured page (its highest ink
   stood 2.52 spaces above the staff).

   A finger gets 7. On the portrait page one stave space is 2.57 px, so the band is 18 spaces, 46.3 px, just over the 44 px a touch
   target needs. The systems there are 49 px apart, so between two of them a tap takes the nearer staff. Taps in the title, the
   margins, and below the last system still do nothing. */
export const FINE_TAP_SPACES = 2.5;
export const COARSE_TAP_SPACES = 7;

/**
 * One target's tap band, from the hit rectangle the renderer drew for it. The rectangle is eleven stave spaces tall with the staff as
 * its middle four (`hitRect` in the renderer), so one space is an eleventh of its height.
 */
export function tapBand(
	rectTop: number,
	rectHeight: number,
	spaces: number,
): { top: number; bottom: number } {
	const space = gapOfHit(rectHeight);
	return {
		top: rectTop + (HIT_REACH - spaces) * space,
		bottom: rectTop + (4 + HIT_REACH + spaces) * space,
	};
}

/**
 * The entry nearest a tap.
 *
 * The page's own glyphs are far below the 44 px floor at thumbnail scale, and
 * item 9 exempts them. This is what makes the exemption safe: a coarse tap
 * lands somewhere in the measure and resolves to the nearest entry, rather
 * than needing to land on a 7 px notehead. Ties go to the earlier target, so
 * the same tap always resolves to the same entry.
 */
export function nearestTarget(targets: readonly TapTarget[], x: number, y: number): string | null {
	let best: string | null = null;
	let bestD = Infinity;
	for (const t of targets) {
		/* A TARGET MAY CARRY A BAND, and where it does the tap must land inside
		   it however near the centre is otherwise. A target without one is
		   unbounded on purpose: the loupe's own targets live inside a window
		   that is cropped and `overflow: hidden`, so the window is already the
		   bound and a second one would only be a place for the two to drift. */
		if (t.top !== undefined && (y < t.top || y > t.bottom!)) continue;
		const dx = t.cx - x;
		const dy = t.cy - y;
		const d = dx * dx + dy * dy;
		if (d < bestD) {
			bestD = d;
			best = t.id;
		}
	}
	return best;
}

/**
 * Whether a pointer gesture is the dismissal swipe.
 *
 * Down, and more down than sideways, and far enough that a thumb resting on
 * the dock cannot make it by accident. The threshold is 56 px, one 44 px
 * target plus a little: below that the gesture is inside the size of the
 * control the finger started on.
 */
export const SWIPE_DISMISS_PX = 56;

export function isDismissSwipe(dx: number, dy: number): boolean {
	return dy >= SWIPE_DISMISS_PX && dy > Math.abs(dx);
}

/** How far the singer has dragged the card from where the loupe seats it (row 164). */
export interface DragOffset {
	x: number;
	y: number;
}

/**
 * Where the card stands before any drag, and the header's own height: the
 * header is the part that must stay on screen, because it is the handle and
 * Close is in it.
 */
interface DragHome {
	left: number;
	top: number;
	width: number;
	headerHeight: number;
}

/**
 * The drag offset, held so the WHOLE HEADER stays on screen: its left edge no
 * further left than `inset + gutter` (the open drawer on a desk), its right edge no
 * further right than the viewport less the gutter, its top no higher than the
 * gutter, and its bottom no lower than the viewport less the gutter. The card
 * below it may run off the screen; the header may not.
 *
 * Where the room is smaller than the header the left and top edges win, the
 * same order `frame.left` clamps in (`Loupe.svelte`). Pure, so the loupe can call
 * it again when the window resizes or the drawer opens.
 */
export function clampDrag(
	offset: DragOffset,
	home: DragHome,
	view: { width: number; height: number },
	inset: number,
	gutter: number,
): DragOffset {
	const bound = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
	return {
		x: bound(offset.x, inset + gutter - home.left, view.width - gutter - (home.left + home.width)),
		y: bound(offset.y, gutter - home.top, view.height - gutter - (home.top + home.headerHeight)),
	};
}


/** A glyph's inked box, measured from the rendered face rather than declared. */
export interface InkBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

/**
 * The box every glyph in one set is drawn into: the widest and the tallest ink in the set, with each glyph's own ink centred in it.
 *
 * A SMuFL note's origin is its notehead, so characters set as text centre the head and leave the note off-centre in its cell. One box
 * for the set also means one scale, so a whole note is not drawn as tall as a sixteenth.
 */
export function commonInkBox(boxes: readonly InkBox[]): { width: number; height: number } {
	return {
		width: Math.max(0, ...boxes.map((b) => b.width)),
		height: Math.max(0, ...boxes.map((b) => b.height)),
	};
}

/**
 * One glyph's `viewBox`, its ink centred inside the set's common box.
 *
 * Returned as the attribute string, because that is the only thing the caller
 * does with it and a four-number object would just be taken apart again.
 */
export function centredViewBox(box: InkBox, common: { width: number; height: number }): string {
	const x = box.x - (common.width - box.width) / 2;
	const y = box.y - (common.height - box.height) / 2;
	return `${round(x)} ${round(y)} ${round(common.width)} ${round(common.height)}`;
}

function round(n: number): number {
	return Math.round(n * 100) / 100;
}

/**
 * Where the head's ink stops and the music's begins. The head is the clef and the key signature.
 *
 * The renderer paints a system in one order: staff lines, clef, octave 8, key signature, then the rests, the notes, and the text.
 * Everything before the first element that carries one of these handles belongs to the head:
 *
 * - `[data-event-id] > :not([data-hit])`: a notehead with its stem, flag, and ledger lines. Not the group itself, whose box
 *   contains the hit rectangle.
 * - `[data-of-event]`: an accidental or a dot, drawn outside that group. An accidental is often the leftmost music on the system.
 * - `[data-tacet]`: a multibar rest.
 *
 * Paint order does what a list of handles could not: the text under the staff carries no handle, and its first syllable often
 * begins left of the first notehead. Text is painted last, so it is never taken for the head.
 */
export const MUSIC_MARK = '[data-event-id] > :not([data-hit]), [data-verse-event-id] > :not([data-verse-hit]), [data-of-event], [data-verse-of-event], [data-tacet]';

/**
 * Where the head ends: the leftmost ink drawn from `MUSIC_MARK` on, measured as drawn. Zero when the system draws no music; the
 * Loupe never opens on one.
 *
 * `measureWindow`'s left edge must not overlap this bound: see `clipToHead`.
 */
export function headBound(inkXs: readonly number[]): number {
	const all = inkXs.filter((n) => Number.isFinite(n));
	if (all.length === 0) return 0;
	return Math.max(0, Math.min(...all));
}

/**
 * The window begins where the head ends.
 *
 * `headBound` is the leftmost music ink on the system, and `measureWindow` opens on the leftmost hit rectangle, which can stand
 * further left. The Loupe draws the two crops side by side at one scale, so any x in both is painted twice: on a measure that opens
 * a system, the last sharp of the key signature appeared twice.
 *
 * Clipping loses nothing. The head paints `[0, head]` and the window `[head, right]`, which together are what the unclipped pair
 * painted. A mark across the seam is cut by one crop and resumed by the other.
 *
 * The final clamp keeps the window at least a unit wide. No page the renderer draws reaches it.
 */
export function clipToHead(win: MeasureWindow, head: number): MeasureWindow {
	if (!Number.isFinite(head) || !(head > win.left)) return win;
	return { left: Math.min(head, win.right - 1), right: win.right };
}

/** The room from the meter to the first note, shared with the page's renderer, which draws the same meter. */
export { METER_RUN_IN_SP };

/**
 * The same room in the Loupe: 1 stave space, where the page keeps Gould's 2 (p. 42). Ruled by Dann, 2026-09-19: the Loupe is for
 * finding your way, so it may engrave a measure differently. `renderLoupeMeasure` gives it to the renderer, and `meterLayout`
 * uses it where the Loupe draws the meter itself.
 */
export const LOUPE_METER_RUN_IN_SP = 1;


/**
 * The air between the key signature and the meter, in stave spaces: the one space the renderer leaves between the clef and the key signature
 * (Gould, p. 41). Our own choice for the meter: Gould's figure for it was not read.
 */
export const METER_LEAD_SP = 1;

/** One time-signature digit's SMuFL box, in stave-spaces. */
interface MeterDigit {
	char: string;
	bBoxSW: readonly [number, number];
	bBoxNE: readonly [number, number];
}

/** The meter panel, in page units, with x measured from the panel's own left edge. */
interface MeterLayout {
	/** The panel's width: the air the head lacks, the wider digit group, and the run-in the body lacks. */
	span: number;
	/** Each digit's `<text>` origin: its x, and its baseline. */
	glyphs: { char: string; x: number; y: number }[];
}

/**
 * The meter in force, laid out as a panel between the head and the body. Every measure shows it, whether or not the score prints one
 * there (Dann, 2026-09-14).
 *
 * The digits stand as SMuFL draws them: two stave spaces tall and centred on their baseline, the count on the second line from the
 * top and the unit on the second from the bottom. The wider of the two groups sets the ink's width, from the font's own boxes.
 *
 * Each side adds only the air its neighbour lacks. `headAir` is the space between the head's last glyph and its right edge, and is 0
 * where the head's crop ends on that glyph. `bodyAir` is the space the body opens with before its first ink: none on a measure that
 * opens its system, about half a gap after a barline.
 *
 * Null for a signature that digits cannot spell: no panel rather than a wrong one.
 */
export function meterLayout(
	beats: number,
	beatType: number,
	digit: (d: number) => MeterDigit,
	lineGap: number,
	staffTop: number,
	headAir: number,
	bodyAir: number,
): MeterLayout | null {
	const valid = (n: number) => Number.isInteger(n) && n > 0;
	if (!valid(beats) || !valid(beatType) || !(lineGap > 0) || !Number.isFinite(staffTop)) return null;

	const group = (n: number) =>
		[...String(n)].map((c) => {
			const g = digit(Number(c));
			return { g, width: (g.bBoxNE[0] - g.bBoxSW[0]) * lineGap };
		});
	const count = group(beats);
	const unit = group(beatType);
	const widthOf = (gs: { width: number }[]) => gs.reduce((a, b) => a + b.width, 0);
	const ink = Math.max(widthOf(count), widthOf(unit));

	const gapBefore = (want: number, have: number) =>
		Math.max(0, want * lineGap - (Number.isFinite(have) ? Math.max(0, have) : 0));
	const lead = gapBefore(METER_LEAD_SP, headAir);

	const glyphs: MeterLayout['glyphs'] = [];
	const place = (gs: { g: MeterDigit; width: number }[], baseline: number) => {
		let x = lead + (ink - widthOf(gs)) / 2;
		for (const { g, width } of gs) {
			glyphs.push({ char: g.char, x: x - g.bBoxSW[0] * lineGap, y: baseline });
			x += width;
		}
	};
	place(count, staffTop + lineGap);
	place(unit, staffTop + 3 * lineGap);

	return { span: lead + ink + gapBefore(LOUPE_METER_RUN_IN_SP, bodyAir), glyphs };
}

/**
 * Where the body opens on a measure that changes meter in the middle of a system: where the page's own meter ink ends.
 *
 * The Loupe removes the page's meter and draws its own panel, so a body opened on the measure's window would keep the meter's
 * room as empty stave. The page already stands the first note the right distance after its meter, so the panel then adds nothing.
 *
 * `meterRights` holds the right edge of every meter on the system. This measure's ends at or before its first note, within
 * `METER_RUN_IN_SP + METER_LEAD_SP` of it; an earlier measure's is further left than that.
 *
 * Nothing the body draws is cut: the edge never passes the leftmost of `inkXs`, the music's ink with its text. Where a long syllable
 * reaches left of the meter, the body opens on the syllable and the note stands further from the panel. No measured score has one.
 *
 * Returns `view` unchanged where no meter on the page belongs to the measure.
 */
export function openAfterPageMeter(
	view: MeasureWindow,
	meterRights: readonly number[],
	firstNoteInk: number,
	inkXs: readonly number[],
	lineGap: number,
): MeasureWindow {
	if (!Number.isFinite(firstNoteInk) || !(lineGap > 0)) return view;
	const reach = (LOUPE_METER_RUN_IN_SP + METER_LEAD_SP) * lineGap;
	let edge = -Infinity;
	for (const r of meterRights) {
		if (!Number.isFinite(r) || r > firstNoteInk + 1e-6 || r < firstNoteInk - reach) continue;
		edge = Math.max(edge, r);
	}
	if (!Number.isFinite(edge)) return view;
	for (const x of inkXs) if (Number.isFinite(x) && x >= view.left && x < view.right) edge = Math.min(edge, x);
	if (!(edge > view.left) || !(edge < view.right - 1)) return view;
	return { left: edge, right: view.right };
}

/** One mark's horizontal extent, in its system's coordinates. */
export interface InkSpan {
	left: number;
	right: number;
}

/**
 * What stands between the head's last glyph and the body, and whether the Loupe carries it as a panel.
 *
 * The head's crop ends on the clef or the last accidental, and the body opens at `headBound`. Three things can be painted between
 * them, all before the music's first handle: a rest that opens the system, a ledger line of the first note (wider than its notehead),
 * and a barline between two opening measures of rests.
 *
 * `band` holds the extent of each. The carried panel opens on the leftmost that reaches past the header and closes at `headBound`,
 * so it meets the body exactly. A ledger line across the seam moves the seam (`headEnd` in `loupe-ink.ts`), and the body draws it whole.
 *
 * Null on a measure further along the system: the band is then an earlier measure's ink, which the body already leaves out.
 */
export function carryBand(
	headerRight: number,
	head: number,
	viewLeft: number,
	band: readonly InkSpan[],
): InkSpan | null {
	if (![headerRight, head, viewLeft].every(Number.isFinite) || !(headerRight < head)) return null;
	if (Math.abs(viewLeft - head) > 1e-6) return null;
	let left = Infinity;
	for (const b of band) {
		if (!(b.right > headerRight) || !(b.left < head)) continue;
		left = Math.min(left, Math.max(b.left, headerRight));
	}
	return Number.isFinite(left) ? { left, right: head } : null;
}

/** How far the stave runs on past a measure's closing barline: one stave space. Our own figure, not Gould's. */
export const EXCERPT_TAIL_SP = 1;

/**
 * The room past the closing barline, in stave spaces: `CARET_ROOM_SP` and `SQUIRCLE_CLEARANCE_SP` make the engraver's caret margin,
 * and `EXCERPT_TAIL_SP` is the stave's run past the line. A tie that leaves the measure runs the whole of it and tapers, as if it
 * reached a note that is not shown (Dann, 2026-09-19). Declared once so that the margin and the tie cannot disagree.
 */
export const CARET_ROOM_SP = 2;
export const SQUIRCLE_CLEARANCE_SP = 1.6;
export const RUN_ON_SP = CARET_ROOM_SP + SQUIRCLE_CLEARANCE_SP + EXCERPT_TAIL_SP;

/** A staff-spanning vertical as drawn: its centre x and its stroke width. */
export interface Vertical {
	x: number;
	width: number;
}

/**
 * The held measure's opening barline, found as drawn: the rightmost staff-high vertical left of its first note's ink.
 *
 * `measureWindow` alone is not enough. A rest has no hit rectangle, so on a measure that opens with one the window begins between the
 * rest and the note, and the rest was lost. A measure has no barline inside it, so the nearest one left of its first note is its own.
 * One to the right of the note never is: a run of rests later in the window can close with a barline.
 *
 * Null on a system's first measure, which has no barline before it, and where the first note's ink is unknown.
 */
export function openingBarline(verticals: readonly Vertical[], firstNoteInk: number): Vertical | null {
	if (!Number.isFinite(firstNoteInk)) return null;
	let found: Vertical | null = null;
	for (const v of verticals) {
		if (!Number.isFinite(v.x) || !(v.x < firstNoteInk)) continue;
		if (found === null || v.x > found.x) found = v;
	}
	return found;
}

/**
 * Whether a `<text>` holds a SMuFL rest glyph: one character in the Rests range,
 * U+E4E0 to U+E4FF. The renderer draws a rest as a bare glyph with no handle,
 * so the glyph is the only thing that says it is a rest.
 */
export function isRestGlyph(text: string | null | undefined): boolean {
	if (!text) return false;
	const chars = [...text];
	if (chars.length !== 1) return false;
	const cp = chars[0].codePointAt(0) ?? 0;
	return cp >= 0xe4e0 && cp <= 0xe4ff;
}

/** The leftmost x in `[left, right)`, or `Infinity` where none falls there. */
export function firstInkIn(xs: readonly number[], left: number, right: number): number {
	let first = Infinity;
	for (const x of xs) if (Number.isFinite(x) && x >= left && x < right && x < first) first = x;
	return first;
}

/**
 * The held measure's closing barline, found as drawn: the first staff-high line right of the window's opening edge.
 *
 * The stave runs a little past it on every measure but the last, which ends flush right, so the singer reads an excerpt from the
 * middle of a piece (Dann, 2026-09-14). A second line within a stave space of the first is a final barline, thin then thick, and
 * the crop takes both.
 *
 * `right` is the outer edge of the closing stroke, where the crop ends. `inner` is the edge that faces the measure, where the last
 * caret's space ends. Null when no line is found; the caller keeps the edge it had.
 */
export function closingBarline(
	verticals: readonly Vertical[],
	after: number,
	lineGap: number,
): { right: number; inner: number; final: boolean } | null {
	const lines = verticals.filter((v) => Number.isFinite(v.x) && v.x > after).sort((a, b) => a.x - b.x);
	if (lines.length === 0 || !(lineGap > 0)) return null;
	const pair = lines.filter((v) => v.x - lines[0].x <= lineGap);
	const right = Math.max(...pair.map((v) => v.x + Math.max(0, v.width) / 2));
	const inner = lines[0].x - Math.max(0, lines[0].width) / 2;
	return { right, inner, final: pair.length >= 2 };
}

/** A rectangle, in whatever units the caller names. */
export interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

/**
 * The page's selection ring, placed on the Loupe's strip at the page's own shape, only scaled.
 *
 * The panels stand side by side at one `scale`. The body's left edge is `viewLeft` in page units and `bodyLeftPx` along the strip, so
 * one linear map places the ring anywhere, even left of the body over the meter. The strip's top is the crop's top.
 *
 * An entry that the carried panel draws is placed by that panel's own map: the two panels share some x, and the ring's centre says
 * which one it belongs to.
 */
export function stripRing(
	ring: Box & { radius: number; stroke: number },
	viewLeft: number,
	bodyLeftPx: number,
	cropTop: number,
	scale: number,
	carry: (InkSpan & { leftPx: number }) | null = null,
): Box & { radius: number; stroke: number } {
	const cx = ring.x + ring.width / 2;
	const [from, at] = carry && cx >= carry.left && cx < carry.right ? [carry.left, carry.leftPx] : [viewLeft, bodyLeftPx];
	return {
		x: at + (ring.x - from) * scale,
		y: (ring.y - cropTop) * scale,
		width: ring.width * scale,
		height: ring.height * scale,
		radius: ring.radius * scale,
		stroke: ring.stroke * scale,
	};
}

/**
 * The ink band the Loupe crops to, widened so that the ring fits. `inkCrop` pads the page's ink by half a stave space, and the ring
 * stands `reach` above the highest ink it encloses, which is more. The band grows by the difference. It is one figure for the page, so
 * the frame does not change size between notes.
 *
 * Below, only a system with no text needs it: there the ring closes past the lowest ink by `reachBelow`. With text, the ring closes on
 * the IPA line, inside the band, and the caller passes 0.
 */
export function ringRoom(
	page: PageInk | null,
	lineGap: number,
	padSpaces: number,
	reach: number,
	reachBelow = 0,
): PageInk | null {
	if (!page) return page;
	const pad = lineGap * padSpaces;
	return {
		...page,
		above: page.above + Math.max(0, reach - pad),
		below: page.below + Math.max(0, reachBelow - pad),
	};
}

/**
 * What the loupe needs to know about the page as a whole, in staff units.
 *
 * Gathered by measuring the rendered page once, so it holds for every measure
 * on it. See `Loupe.svelte`'s `pageMetrics`.
 */
export interface PageInk {
	/** How far the highest ink on the page rises above the staff's top line. */
	above: number;
	/** How far the lowest ink falls below it. */
	below: number;
}

/** The loupe's vertical crop, in the system's own coordinates. */
export interface Crop {
	top: number;
	height: number;
}

/**
 * The crop, cut to the page's ink band: the furthest any measure reaches above the staff, and the furthest any reaches below it. One
 * height for the page, so the frame does not change size as the singer steps (a height for each measure swung by 13 units on one song).
 *
 * Anchored to `staffTop`, the one landmark every system shares. Where the page cannot be measured, the crop is the system's own box.
 */
export function inkCrop(
	page: PageInk | null,
	staffTop: number,
	lineGap: number,
	padSpaces: number,
	fallback: Crop,
): Crop {
	if (!page || !Number.isFinite(page.above) || !Number.isFinite(page.below)) return fallback;
	const pad = lineGap * padSpaces;
	return { top: staffTop - page.above - pad, height: page.above + page.below + pad * 2 };
}

/**
 * How far the Loupe stands inside the page's edges: a sixteenth of the page's width. It must read as an appliance resting on the page, not
 * as a footer of it (Dann, 2026-08-28). The page itself stands inside the desk by 6.28% of its width in portrait and 7.14% in
 * landscape, and a sixteenth repeats that rhythm.
 */
export function pageInset(stageWidth: number, fraction: number): number {
	return Math.max(0, stageWidth) * fraction;
}

/**
 * The y of the Loupe's centre in the viewport: the centre of the page (Dann, 2026-08-28).
 *
 * `stageTop` and `stageBottom` bound the part of the page that the singer can see, beside the dock and above it. The caller hangs the
 * frame on its centre with `translateY(-50%)`, so the frame's own height does not enter.
 *
 * `height` serves the clamps only. A frame taller than the room is kept on screen rather than centred, so the tag that names the measure
 * and the top of the staff stay in view.
 */
export function centreOnPage(
	stageTop: number,
	stageBottom: number,
	viewportHeight: number,
	height: number,
	gutter: number,
): number {
	const centre = stageTop + (stageBottom - stageTop) / 2;
	/* Never so low that the frame crosses the stage's floor, which on a phone
	   is the dock's top edge. */
	const lowest = stageBottom - height / 2;
	/* Never so high that its own top leaves the screen. */
	const highest = gutter + height / 2;
	return Math.min(Math.max(Math.min(centre, lowest), highest), viewportHeight - height / 2);
}

/** The Loupe's two modes: Syllables draws no carets; Corrections draws them and holds the correction cells. */
export type LoupeMode = 'syllables' | 'corrections';
