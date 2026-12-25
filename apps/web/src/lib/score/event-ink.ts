/**
 * event-ink.ts: how the Loupe, its rings, and its scroll find a note's own ink, and the staff it stands on.
 *
 * Each of them used to walk a note's marks, measure a glyph on a canvas, and recover the staff in its own copy: five walks, three canvases,
 * and four recoveries (N.204, entry 25). They ask here now.
 *
 * TWO WIDTHS OF A GLYPH, AND BOTH ARE WANTED. `glyphInk` is the inked bounds, by canvas. `drawnBox` is `getBBox`, which for a `<text>` is
 * the font's layout box: its x and width are the advance, which is what the caret's spacing and the crop were ruled on, and its height is
 * the font's line box, several times the ink's. Read a glyph's height from `glyphInk` and never from `drawnBox`.
 */
import { HIT_REACH } from '@ilya/score-parser';
import type { Vertical } from '$lib/score/loupe';

/** The staff a hit rectangle was drawn around: its top line, and one space. */
export interface Staff {
	staffTop: number;
	gap: number;
}

/** One space, from a hit rectangle's height: the staff's four, and `HIT_REACH` past it at each end. */
export const gapOfHit = (height: number): number => height / (4 + 2 * HIT_REACH);

/** The staff under a hit rectangle, whatever the drawing's scale. Null where the rectangle has no height. */
export function staffOfHit(hit: Element): Staff | null {
	const gap = gapOfHit(Number(hit.getAttribute('height')));
	const staffTop = Number(hit.getAttribute('y')) + HIT_REACH * gap;
	return gap > 0 && Number.isFinite(staffTop) ? { staffTop, gap } : null;
}

/** A tap target, by any of the names one goes by: the page's, a later verse's, or the Loupe's own copy of the page's. */
export const isHitRect = (el: Element): boolean => el.hasAttribute('data-hit') || el.hasAttribute('data-verse-hit') || el.hasAttribute('data-loupe-hit');

/**
 * An event's own marks: its group's children (a notehead, its stem and flag) with the tap target left out, then whatever is tied to it by
 * `data-of-event` and drawn outside the group (an accidental, its brackets, a dot).
 */
export function ownMarks(scope: ParentNode, group: Element | null, id: string): Element[] {
	const tied = id ? scope.querySelectorAll(`[data-of-event="${CSS.escape(id)}"], [data-verse-of-event="${CSS.escape(id)}"]`) : [];
	return [...(group ? marksIn(group) : []), ...tied];
}

/** A group's children with the tap target left out: it is wider than the glyph, so a group's own box is not its ink. */
export const marksIn = (group: Element): Element[] => [...group.children].filter((c) => !isHitRect(c));

/** An element's box as laid out, or null where it draws nothing. */
export function drawnBox(el: Element): DOMRect | null {
	try {
		const b = (el as SVGGraphicsElement).getBBox();
		return b && (b.width || b.height) ? b : null;
	} catch {
		return null; // not rendered
	}
}

/** The left and right edges of several marks taken together. */
export function drawnSpan(marks: Iterable<Element>): { left: number; right: number } | null {
	let left = Infinity;
	let right = -Infinity;
	for (const el of marks) {
		const b = drawnBox(el);
		if (!b) continue;
		left = Math.min(left, b.x);
		right = Math.max(right, b.x + b.width);
	}
	return Number.isFinite(left) ? { left, right } : null;
}

let canvas: CanvasRenderingContext2D | null = null;
/** The one canvas glyphs are measured on. Null in a browser that gives none. */
export const inkCanvas = (): CanvasRenderingContext2D | null => (canvas ??= document.createElement('canvas').getContext('2d'));

/** A drawn `<text>` on the canvas, in the face it is drawn in. */
export function textMetrics(el: Element): TextMetrics | null {
	const ctx = inkCanvas();
	if (!ctx) return null;
	const cs = getComputedStyle(el);
	ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
	return ctx.measureText(el.textContent ?? '');
}

/** The top and bottom of a `<text>`'s ink, in the drawing's units. */
export function glyphRise(el: Element, m = textMetrics(el)): { top: number; bottom: number } | null {
	const y = Number(el.getAttribute('y'));
	if (!m || !Number.isFinite(y) || !(m.actualBoundingBoxAscent > 0 || m.actualBoundingBoxDescent > 0)) return null;
	return { top: y - m.actualBoundingBoxAscent, bottom: y + m.actualBoundingBoxDescent };
}

/**
 * A `<text>`'s ink on all four sides.
 *
 * THE ANCHOR PLACES THE ADVANCE, NOT THE INK. `text-anchor="middle"` centres the string's advance width on x, and the ink sits inside that
 * advance by the string's own side bearings. This used to centre the INK on x, which is only right for a string whose ink is symmetric in
 * its advance. An IPA syllable is not: its stress mark hangs left of the first letter and its superscripts trail right. Found on N.141's
 * IPA increment, 2026-09-15, where m. 15's « ˈpʲe » crossed the ring's left edge. Canvas measures from the start of the advance, so the
 * start is placed first and the ink read from it.
 */
export function glyphInk(el: Element): { top: number; bottom: number; left: number; right: number } | null {
	const m = textMetrics(el);
	const rise = glyphRise(el, m);
	const x = Number(el.getAttribute('x'));
	if (!m || !rise || !Number.isFinite(x)) return null;
	const anchor = el.getAttribute('text-anchor');
	const start = anchor === 'middle' ? x - m.width / 2 : anchor === 'end' ? x - m.width : x;
	return { ...rise, left: start - m.actualBoundingBoxLeft, right: start + m.actualBoundingBoxRight };
}

/**
 * A line read as a barline: a vertical that spans exactly the staff, with its stroke width kept so a crop can end on a line's edge. Null
 * for every other line.
 *
 * A STEM IS NOT A BARLINE, and a stem can span the staff to within the tolerance. MEASURED 2026-09-15 on Kabalevsky T05, m. 15: a stem at
 * x = 151.85 runs 85.88 to 106.95 against a staff of 85 to 107, so the closing search took it and the loupe showed 12.25 units of an
 * 80-unit measure. A barline is never inside a note's group, a stem always is, so the group is the test. Since `8bb406c`. A later verse's
 * group has its own name for the same thing, and it counts too.
 */
export function barlineOf(line: Element, { staffTop, gap }: Staff): Vertical | null {
	if (line.closest('[data-event-id], [data-verse-event-id], [data-analysis]')) return null;
	const tol = gap * 0.3;
	const x = Number(line.getAttribute('x1'));
	const y1 = Number(line.getAttribute('y1'));
	const y2 = Number(line.getAttribute('y2'));
	if (Math.abs(x - Number(line.getAttribute('x2'))) > 0.01) return null;
	if (Math.abs(Math.min(y1, y2) - staffTop) > tol || Math.abs(Math.max(y1, y2) - (staffTop + 4 * gap)) > tol) return null;
	return { x, width: Number(line.getAttribute('stroke-width')) || 0 };
}
