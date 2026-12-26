/**
 * The card's width while the singer stays on one measure: it may grow and never shrinks (Dann 2026-09-27). Growth is eased over about 150 ms, and
 * is immediate under reduced motion. This serves the phone, where the card opens tight to its contents; on the desktop it is one width at
 * every measure.
 *
 * What grows it is a change to the drawing: an accidental, a note stepped onto a ledger line, an entry added or deleted.
 *
 * The key is the measure, the room, and the notation face. A new measure starts over. So does a new room, because the held width was clamped to
 * the old one. The face is in the key because the first frame is drawn before it loads and has no meter; the wider card that follows must land
 * at once and not ease. Closing the Loupe destroys the hold.
 */
import { CYR_FONT_SIZE } from '@ilya/score-parser';
import { glyphRise, ownMarks } from './event-ink';

export class GrowOnlyWidth {
	#key: string | null = null;
	#width = 0;

	/**
	 * The width to draw at, and whether a change to it should ease. `eased` is
	 * true on every frame after the first on the same key, so a growth eases
	 * and a first frame on a new measure lands at once.
	 */
	hold(key: string, width: number): { width: number; eased: boolean } {
		const same = this.#key === key;
		this.#width = same ? Math.max(this.#width, width) : width;
		this.#key = key;
		return { width: this.#width, eased: same };
	}
}

/**
 * Where the music window's scroll should stand so that the span `[left, right]` (strip pixels) is in view with `pad` of air, moving as little as it
 * can. A measure wider than the window scrolls sideways, and this is what brings the taken note into view. A span already in view does not move it.
 */
export function followScroll(scrollLeft: number, viewWidth: number, left: number, right: number, pad: number): number {
	if (left - pad < scrollLeft) return Math.max(0, left - pad);
	if (right + pad > scrollLeft + viewWidth) return Math.max(0, right + pad - viewWidth);
	return scrollLeft;
}

/**
 * The music window's height while the singer stays on one measure: the first height drawn, held (Dann 2026-09-27). A note stepped beyond it
 * scrolls inside the window, so the card never moves and its buttons stay under her pointer.
 */
export class HeldHeight {
	#key: string | null = null;
	#height = 0;

	hold(key: string, height: number): number {
		if (this.#key !== key) {
			this.#key = key;
			this.#height = height;
		}
		return this.#height;
	}
}

/**
 * Bring the taken entry into the window, across and down. Call it after `tick()`: a measure that has just opened has no rectangle in the DOM until
 * then.
 *
 * Across, it follows the ring, or the hit rectangle where there is none; a gap is followed by its caret's ring (`id` null). Down, it follows the
 * note's own ink. The ring runs from above the stave to the IPA line and can be taller than the window, so it cannot promise the notehead.
 * Where the ink is taller than the window too, the end farthest from the stave is kept: that is the notehead.
 *
 * On the phone this is the only thing that scrolls the window up or down: `overflow-y` is hidden there, so that a downward swipe closes the
 * Loupe. On the desktop the singer can scroll it herself.
 */
export function followEntry(
	win: HTMLElement,
	id: string | null,
	ring: { x: number; width: number } | null,
	pad: { across: number; down: number },
): void {
	const body = win.querySelector('.loupe-body');
	const strip = win.querySelector('.loupe-strip');
	if (!body || !strip) return;
	const s = strip.getBoundingClientRect();
	const hit = id === null ? null : body.querySelector(`[data-loupe-hit="${CSS.escape(id)}"]`);
	if (id !== null && !hit) return;
	const h = hit?.getBoundingClientRect() ?? null;
	/* A gap has no entry, only its caret's ring, so it is followed across by that ring and down by the caret, which spans the stave. */
	const across = ring ? [ring.x, ring.x + ring.width] : h ? [h.left - s.left, h.right - s.left] : null;
	if (across) win.scrollLeft = followScroll(win.scrollLeft, win.clientWidth, across[0], across[1], pad.across);

	/* The client box of a glyph is its font's line box and not its ink (see `event-ink.ts`), so a `<text>` is read at its own `y`, the notehead's
	   place on the staff, half a stave space either side. */
	const lines = [...body.querySelectorAll(':scope > g:first-of-type > line')].map((l) => l.getBoundingClientRect());
	const staveTop = lines.length ? Math.min(...lines.map((b) => b.top)) : h?.top;
	const staveBottom = lines.length ? Math.max(...lines.map((b) => b.bottom)) : h?.bottom;
	if (staveTop === undefined || staveBottom === undefined) return;
	const half = lines.length === 5 ? (staveBottom - staveTop) / 8 : 0;
	const group = id === null ? null : body.querySelector(`[data-event-id="${CSS.escape(id)}"]`);
	/* A caret's arrowheads stand 0.6 of a space, 1.2 half-spaces, past the stave. */
	const spans: [number, number][] =
		id === null
			? [[staveTop - 1.2 * half, staveBottom + 1.2 * half]]
			: ownMarks(body, group, id).flatMap((el): [number, number][] => {
					if (el instanceof SVGTextElement) {
						const ctm = el.getScreenCTM();
						const y = ctm ? new DOMPoint(0, Number(el.getAttribute('y'))).matrixTransform(ctm).y : NaN;
						return Number.isFinite(y) ? [[y - half, y + half]] : [];
					}
					const b = el.getBoundingClientRect();
					return b.height > 0 ? [[b.top, b.bottom]] : [];
				});
	let top = (spans.length ? Math.min(...spans.map((v) => v[0])) : h!.top) - s.top;
	let bottom = (spans.length ? Math.max(...spans.map((v) => v[1])) : h!.bottom) - s.top;
	const room = win.clientHeight - pad.down * 2;
	if (bottom - top > room) {
		const staveMid = (staveTop + staveBottom) / 2 - s.top;
		if ((top + bottom) / 2 > staveMid) top = bottom - room;
		else bottom = top + room;
	}
	const followed = followScroll(win.scrollTop, win.clientHeight, top, bottom, pad.down);
	const rows = underlayRows(body).map(([a, b]): [number, number] => [a - s.top, b - s.top]);
	win.scrollTop = cleanEdges(
		followed,
		win.clientHeight,
		[top, bottom],
		rows,
		pad.down,
		win.scrollHeight - win.clientHeight,
	);
}

/**
 * The underlay's rows, IPA and Cyrillic, each as one band of INK in client
 * pixels, top to bottom. A syllable's ink is read from the face's measured
 * glyph extents on a canvas, not from its client rect, which is the font's
 * layout box (the trap `followEntry` records above). The hyphens, extenders,
 * and withheld sigla stand on those rows and widen the band they fall in.
 */
function underlayRows(body: Element): [number, number][] {
	const spans: [number, number][] = [];
	for (const t of body.querySelectorAll('text')) {
		if (!t.hasAttribute('data-ipa-of') && Number(t.getAttribute('font-size')) !== CYR_FONT_SIZE) continue;
		const ctm = t.getScreenCTM();
		const ink = ctm && glyphRise(t);
		if (!ink) continue;
		const a = new DOMPoint(0, ink.top).matrixTransform(ctm).y;
		const b = new DOMPoint(0, ink.bottom).matrixTransform(ctm).y;
		if (b > a) spans.push([a, b]);
	}
	for (const el of body.querySelectorAll('[data-withheld], [data-hyphen], [data-extender]')) {
		const r = el.getBoundingClientRect();
		if (r.height > 0 || r.width > 0) spans.push([r.top, r.bottom]);
	}
	/* One band per row: spans whose extents overlap merge. */
	spans.sort((p, q) => p[0] - q[0]);
	const rows: [number, number][] = [];
	for (const [a, b] of spans) {
		const last = rows[rows.length - 1];
		if (last && a <= last[1]) last[1] = Math.max(last[1], b);
		else rows.push([a, b]);
	}
	return rows;
}

/**
 * Move the scroll the least it can so that the window's top or bottom edge cuts no row of text, and keep `span`, the taken entry, in view with
 * `pad` of air.
 *
 * A cut row leaves the window whole: the edge moves off it, away from the note. Where the note stands too near the row for that, the window
 * takes in the whole row. Where neither leaves `pad` of air, both are tried again with one pixel. Where even that fails, the note wins and
 * the row stays cut.
 *
 * An overhang of less than a pixel is not a cut: Chrome rounds the face's metrics to whole pixels.
 */
export function cleanEdges(
	scrollTop: number,
	viewHeight: number,
	span: readonly [number, number],
	rows: readonly (readonly [number, number])[],
	pad: number,
	maxScroll: number = Infinity,
): number {
	const holds = (st: number, air: number) =>
		st >= 0 && st <= maxScroll && span[0] >= st + air && span[1] <= st + viewHeight - air;
	const straddles = ([a, b]: readonly [number, number], edge: number) => a < edge - 1 && b > edge + 1;
	let st = scrollTop;
	for (let guard = 0; guard < rows.length * 2 + 1; guard++) {
		const bottomCut = rows.find((r) => straddles(r, st + viewHeight));
		const topCut = rows.find((r) => straddles(r, st));
		const cut = bottomCut ?? topCut;
		if (!cut) return st;
		const [a, b] = cut;
		/* A pixel of air between the edge and a row that leaves. */
		const [leave, take] = cut === bottomCut ? [a - 1 - viewHeight, b - viewHeight] : [b + 1, a];
		const next = [pad, 1].flatMap((air) => [leave, take].filter((c) => holds(c, air)))[0];
		if (next === undefined) return st;
		st = next;
	}
	return st;
}

/* The desktop card's one width, at every bar (Dann 2026-11-30), or the room where that is smaller. The engraving moves inside it: a narrower strip
   is centred, and a wider one scrolls. On the one song measured, nine bars in ten needed 914 px or less, in a room of 966. */
const APPLIANCE_WIDTH = 920;

/* The phone card's least width. What sets it is the text above the notation: the measure's name with a fill flag, and the line that says what is
   taken. The widest name measured, «m. 17 · system 6 of 6 · 14 of 12, over», is 221 px; with the card's padding and border that leaves room for a
   longer flag. */
export const MIN_WIDTH = 280;

/** The card's width: on the phone its content (the strip plus `FRAME_SIDES`) held between `MIN_WIDTH` and `maxWidth`; on the desktop `APPLIANCE_WIDTH` or the room. */
export function cardWidth(isPhone: boolean, maxWidth: number, contentWidth: number): number {
	return isPhone ? Math.min(maxWidth, Math.max(MIN_WIDTH, contentWidth)) : Math.min(maxWidth, APPLIANCE_WIDTH);
}

/* The room that the song's size is fitted to: on the desktop the card's own width, since the card does not grow to meet the notation. */
export function fitRoom(isPhone: boolean, maxWidth: number): number {
	return isPhone ? maxWidth : Math.min(maxWidth, APPLIANCE_WIDTH);
}
