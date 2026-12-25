/**
 * loupe-meter.ts: the parts of the Loupe's strip that it draws itself, beside its copies of the render: the meter between the clef and the music, and the
 * short run of bare stave after the barline. Both take their lines, ink, and face from the render, so the strip reads as one stave.
 *
 * A measure lifted out of its system must carry the meter that counts it, whether or not its own system prints one (Dann 2026-09-14).
 */
import { STAVE_INK, type RequiredGlyphName } from '@ilya/score-parser';
import type { Staff } from './event-ink';
import { carryBand, firstInkIn, METER_LEAD_SP, meterLayout, type InkSpan, type MeasureWindow } from './loupe';
import type { LoadedNotationFont } from './notation-fonts';

/** The five stave lines, as the render draws them. */
export interface StaveInk {
	lines: number[];
	lineStroke: string;
	lineWidth: number;
}

/** A panel of stave: its width in the render's units, then in CSS pixels. */
export interface StavePanel extends StaveInk {
	span: number;
	width: number;
	viewBox: string;
}

export interface MeterPanel extends StavePanel {
	glyphs: { char: string; x: number; y: number }[];
	fontFamily: string;
	fontSize: string;
	fill: string;
}

const DIGIT_GLYPHS: readonly RequiredGlyphName[] = ['timeSig0', 'timeSig1', 'timeSig2', 'timeSig3', 'timeSig4', 'timeSig5', 'timeSig6', 'timeSig7', 'timeSig8', 'timeSig9'];

/** The widest level line at each of the five heights, so that a beam along a line is never taken for it; the renderer's own figures where five are not found. */
export function staveOf(system: Element, { staffTop, gap }: Staff, font: LoadedNotationFont | null): StaveInk {
	const width = Number(system.getAttribute('width'));
	const found = new Map<number, { el: Element; length: number }>();
	for (const el of system.querySelectorAll('line')) {
		const y = Number(el.getAttribute('y1'));
		if (Math.abs(y - Number(el.getAttribute('y2'))) > 0.01) continue;
		const length = Math.abs(Number(el.getAttribute('x2')) - Number(el.getAttribute('x1')));
		if (!(length >= width / 2)) continue;
		const step = (y - staffTop) / gap;
		if (step < -0.3 || step > 4.3 || Math.abs(step - Math.round(step)) > 0.3) continue;
		const held = found.get(Math.round(step));
		if (!held || length > held.length) found.set(Math.round(step), { el, length });
	}
	const lines = found.size === 5 ? [...found.values()].map((l) => l.el) : [];
	const sample = lines[0];
	return {
		lines: sample ? lines.map((el) => Number(el.getAttribute('y1'))).sort((a, b) => a - b) : [0, 1, 2, 3, 4].map((i) => staffTop + i * gap),
		lineStroke: sample?.getAttribute('stroke') ?? STAVE_INK,
		lineWidth: sample ? Number(sample.getAttribute('stroke-width')) : font ? font.prepared.engravingDefaults.staffLineThickness * gap : 1,
	};
}

/** The right edge of each meter the page prints in this render: by the face's own digit widths, or by the drawn box where the face is not loaded. */
export function pageMeterEdges(system: Element, gap: number, font: LoadedNotationFont | null): number[] {
	return [...system.querySelectorAll('[data-meter]')].flatMap((group) => {
		let right = -Infinity;
		for (const text of group.querySelectorAll('text')) {
			const digit = font ? DIGIT_GLYPHS.map((name) => font.prepared.glyph(name)).find((g) => g.char === text.textContent) : undefined;
			if (digit) {
				right = Math.max(right, Number(text.getAttribute('x')) + digit.bBoxNE[0] * gap);
				continue;
			}
			try {
				const box = text.getBBox();
				if (box.width) right = Math.max(right, box.x + box.width);
			} catch {
				/* not rendered */
			}
		}
		return Number.isFinite(right) ? [right] : [];
	});
}

interface MeterInput {
	system: Element;
	staff: Staff;
	font: LoadedNotationFont | null;
	meter: { beats: number; beatType: number } | null;
	/** Where the clef and key signature end, and where the music begins. */
	headerRight: number;
	head: number;
	/** What is painted between the two. */
	band: readonly InkSpan[];
	view: MeasureWindow;
	/** The left edges of the measure's rests and notes, and of all its music's ink. */
	restNoteXs: readonly number[];
	inkXs: readonly number[];
}

export interface MeterPart {
	/** The meter's drawing, or null where none can be drawn. */
	meter: { span: number; glyphs: MeterPanel['glyphs']; fontFamily: string; fontSize: string; fill: string } | null;
	/** The ink that stands between the header and the music, an opening rest for one: a strip of the render, after the meter. */
	carry: InkSpan | null;
	/** Where the first panel, the clef and the key signature, stops. */
	headEnd: number;
}

/**
 * The meter, and what moves to make room for it. With a meter, the first panel stops at the last sign of the key signature, so that the meter stands where an
 * engraver sets it (Dann 2026-09-14), and whatever ink stood in the space after it is carried in a strip of its own.
 *
 * The meter takes the face and size of the page's clef. Where that face is not loaded, or the page draws plain shapes, there is no meter, rather than one in
 * the wrong face.
 */
export function meterPart({ system, staff, font, meter, headerRight, head, band, view, restNoteXs, inkXs }: MeterInput): MeterPart {
	const { staffTop, gap } = staff;
	const none: MeterPart = { meter: null, carry: null, headEnd: head };
	const clef = system.querySelector('[data-clef] text');
	const family = clef?.getAttribute('font-family') ?? '';
	if (!meter || !font || !clef || family.replace(/['"]/g, '') !== font.family) return none;
	const shortened = Number.isFinite(headerRight) && headerRight < head;
	const carry = shortened ? carryBand(headerRight, head, view.left, band) : null;
	/* The air before the first rest or note. A syllable or a ledger line that starts earlier does not count, as it does not on the page. */
	const from = carry ? carry.left : view.left;
	const music = firstInkIn(restNoteXs, from, view.right);
	const anyInk = firstInkIn(inkXs, view.left, view.right);
	const air = Number.isFinite(music) ? music - from : !carry && Number.isFinite(anyInk) ? anyInk - view.left : 0;
	const layout = meterLayout(meter.beats, meter.beatType, (d) => font.prepared.glyph(DIGIT_GLYPHS[d]), gap, staffTop, shortened ? 0 : METER_LEAD_SP * gap, air);
	if (!layout) return none;
	return {
		meter: {
			span: layout.span,
			glyphs: layout.glyphs,
			fontFamily: family,
			fontSize: clef.getAttribute('font-size') ?? `${4 * gap}px`,
			fill: clef.getAttribute('fill') ?? STAVE_INK,
		},
		carry,
		headEnd: shortened ? headerRight : head,
	};
}
