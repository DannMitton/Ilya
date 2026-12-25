/**
 * The Loupe's readings of a system as the page drew it: ink, rests and notes, barlines, the end of the header, and the survey of the page
 * that sets the frame's height.
 */
import {
	headBound,
	isRestGlyph,
	MUSIC_MARK,
	type InkBox,
	type InkSpan,
	type PageInk,
	type Vertical,
} from '$lib/score/loupe';
import { barlineOf, drawnBox, glyphRise, isHitRect, staffOfHit, type Staff } from '$lib/score/event-ink';
import { loadNotationFont, NOTATION_FACE } from '$lib/score/notation-fonts';

/** The size glyphs are measured at, and the SVG `font-size` that draws them: the two must be equal. */
export const MEASURE_PX = 100;

/**
 * Each glyph string's inked box, by canvas `measureText`'s `actualBoundingBox*`,
 * relative to the origin and baseline `<text x="0" y="0">` uses. Moved out of
 * `CorrectionSurface.svelte` (row 128) so the tempo control's chips measure the
 * way the duration cells do. A glyph whose box is zero is left out, so the
 * caller draws its fallback.
 */
export function measureGlyphInk(
	glyphs: readonly string[],
	ctx: Pick<CanvasRenderingContext2D, 'font' | 'measureText'>,
): Record<string, InkBox> {
	ctx.font = `${MEASURE_PX}px '${NOTATION_FACE}'`;
	const next: Record<string, InkBox> = {};
	for (const glyph of glyphs) {
		const m = ctx.measureText(glyph);
		const left = m.actualBoundingBoxLeft ?? 0;
		const right = m.actualBoundingBoxRight ?? 0;
		const ascent = m.actualBoundingBoxAscent ?? 0;
		const descent = m.actualBoundingBoxDescent ?? 0;
		const width = left + right;
		const height = ascent + descent;
		// A browser without the inked bounds reports zeros, and a cell with
		// no box draws its word instead. Nobody meets an empty square.
		if (width > 0 && height > 0) {
			next[glyph] = { x: -left, y: -ascent, width, height };
		}
	}
	return next;
}

/**
 * The browser's measurement: waits for the notation face, then for the browser
 * to be ready to shape with it, then measures on a canvas. Resolves to an empty
 * record where there is no canvas. Rejects where the face never loads.
 */
export async function measureGlyphInkInBrowser(glyphs: readonly string[]): Promise<Record<string, InkBox>> {
	await loadNotationFont();
	// The FontFace is registered by now; this waits for the browser to have it
	// ready to SHAPE with, so the canvas measures the real face and not the
	// fallback serif.
	try {
		await document.fonts.load(`${MEASURE_PX}px '${NOTATION_FACE}'`);
	} catch {
		// A browser that refuses the check still has the face registered.
	}
	const ctx = document.createElement('canvas').getContext('2d');
	return ctx ? measureGlyphInk(glyphs, ctx) : {};
}

/* STROPHIC LANE A, D6. A later pass's events are inert: every handle on them carries a `data-verse-` prefix (render-seam.ts),
   so a lookup by `data-hit` or `data-event-id` sees verse 1 only. The walks below look at EVERY element of a system, so
   they name the renamed rectangle and the label out as well, as they name the hit rectangle and the bar number out. */
const isVerseLabel = (el: Element): boolean => el.hasAttribute('data-verse-label') || el.hasAttribute('data-verse-label-box');

/** A rest as the renderer draws it: a bare SMuFL rest glyph, in no note's group. */
const isRestText = (el: Element): boolean => el.tagName === 'text' && !el.closest('[data-event-id]') && isRestGlyph(el.textContent);

/* ── THREE READINGS OF A SYSTEM AS DRAWN, shared by the engraver and the survey ── */

/** What `musicInk` reads: `xs` is every counted mark's left, as it always was; `musicXs` leaves out the markings
    (`data-marking`), and `marks` holds each marking's span. Lane 110, `headEnd` below. */
interface MusicInk {
	nodes: Element[];
	gate: number;
	xs: number[];
	musicXs: number[];
	marks: InkSpan[];
}

/** The system's paint order, the `MUSIC_MARK` gate in it, and the music's
    ink from the gate on. The frame effect's ink-walk comment says what is
    skipped and why; this is that walk, moved and unchanged. Lane 110 adds
    `musicXs` and `marks` beside `xs`, which it leaves as it was. */
export function musicInk(sys: Element): MusicInk {
	const nodes = [...sys.querySelectorAll('*')];
	/* A bar of rests has no such mark, so its music opens at its first rest; without this the head was cut at nothing and the clef went undrawn. */
	const marked = nodes.findIndex((el) => el.matches(MUSIC_MARK));
	const gate = marked >= 0 ? marked : nodes.findIndex(isRestText);
	const xs: number[] = [];
	const musicXs: number[] = [];
	const marks: InkSpan[] = [];
	for (let i = gate; i >= 0 && i < nodes.length; i++) {
		const el = nodes[i];
		if (isHitRect(el) || el.hasAttribute('data-event-id') || el.hasAttribute('data-verse-event-id') || isVerseLabel(el)) continue;
		if (el.hasAttribute('data-selection-ring') || el.hasAttribute('data-bar-number')) continue;
		if (el.closest('[data-analysis]') || el.closest('[data-held-measure]')) continue;
		/* The engraver removes the page's meter, so it is not the music that the Loupe's own meter stands clear of. */
		if (el.closest('[data-meter], [data-key-change]')) continue;
		const tacet = el.closest('[data-tacet]');
		if (tacet && tacet !== el) continue;
		const b = drawnBox(el);
		if (!b) continue;
		xs.push(b.x);
		if (el.hasAttribute('data-marking')) marks.push({ left: b.x, right: b.x + b.width });
		else musicXs.push(b.x);
	}
	return { nodes, gate, xs, musicXs, marks };
}

/**
 * What the renderer painted before the first music handle, between the header and the music: an opening rest, a first note's ledger line,
 * or a barline between opening rests (`carryBand` in `loupe.ts`). The header, the stave lines, and every mark the Loupe does not draw
 * are left out.
 */
export function preGateBand(nodes: readonly Element[], gate: number, sysWidth: number): InkSpan[] {
	const band: InkSpan[] = [];
	for (let i = 0; i < gate; i++) {
		const el = nodes[i];
		if (el.tagName === 'g' || el.hasAttribute('data-key-signature') || el.closest('[data-clef]')) continue;
		/* A hit rectangle is not ink. It is its note group's first child, so it sorts before the first handle, and it can stand left of the
		   header's edge: counted here, it opened the band on the header. */
		if (el.hasAttribute('data-hit') || el.hasAttribute('data-selection-ring') || el.hasAttribute('data-bar-number')) continue;
		if (el.closest('[data-analysis]') || el.closest('[data-held-measure]')) continue;
		/* The Loupe removes the page's meter, so it must not open a carried band of empty stave. */
		if (el.closest('[data-meter]')) continue;
		const b = drawnBox(el);
		if (!b || b.width >= sysWidth / 2) continue;
		band.push({ left: b.x, right: b.x + b.width });
	}
	return band;
}

/**
 * Where the head ends, and the band it carries. A marking (`data-marking`) is painted after the first music handle, so `musicInk` counts
 * it. Whether it belongs to the band or the body is decided for each marking, by `musicXs`, the music's bound with the markings left out:
 *
 * - One that ends at or left of that bound stands over an opening rest. It joins the band, so the carried panel draws it with its rest.
 *   Counted as music, a fermata there moved the head's end left of the rests, and neither was drawn anywhere.
 * - One that reaches past the bound stands over the first note. It still counts where the head ends, so the body draws it whole. Left
 *   out, a fermata wider than its notehead was split between the band and the body.
 *
 * With no marking the head is `headBound(xs)`. The engraver and `pageMetrics` both read this, so the survey and the frame agree.
 */
export function headEnd(ink: Pick<MusicInk, 'musicXs' | 'marks'>, band: readonly InkSpan[]): { head: number; band: InkSpan[] } {
	const music = headBound(ink.musicXs);
	const over = ink.marks.filter((m) => m.right <= music);
	const counted = ink.marks.filter((m) => m.right > music).map((m) => m.left);
	const head = headBound([...ink.musicXs, ...counted]);
	/* A first note's ledger line is painted early and reaches left of its notehead, so it straddles the head. The head gives way to it, and
	   the body draws it whole. */
	const straddling = band.filter((b) => b.left < head && b.right > head).map((b) => b.left);
	return { head: Math.min(head, ...straddling), band: [...band, ...over] };
}

/** The x of every RESTS-OR-NOTES mark on the system, and of nothing else.
    A note is its event group's own marks (notehead, stem, flag) and what is
    tagged `data-of-event` (accidentals, courtesy parentheses, dots); a rest
    is a bare SMuFL rest glyph, or a multibar rest's group. Underlay, ties,
    slurs and ledger lines carry neither handle and are left out, which is
    the point: the meter panel's run-in is measured to the music, as the
    page measures it (desk ruling, 2026-09-16). */
export function restOrNoteInk(sys: Element): number[] {
	const xs: number[] = [];
	for (const el of sys.querySelectorAll('*')) {
		if (el.closest('[data-analysis]') || el.closest('[data-held-measure]') || el.closest('[data-meter], [data-key-change]')) continue;
		if (isHitRect(el) || isVerseLabel(el) || el.hasAttribute('data-selection-ring') || el.hasAttribute('data-bar-number')) continue;
		const tacet = el.closest('[data-tacet]');
		const isNote = !!el.parentElement?.hasAttribute('data-event-id') || el.hasAttribute('data-of-event') || !!el.parentElement?.hasAttribute('data-verse-event-id') || el.hasAttribute('data-verse-of-event');
		const isRest = tacet ? tacet === el : isRestText(el);
		if (!isNote && !isRest) continue;
		const b = drawnBox(el);
		if (b) xs.push(b.x);
	}
	return xs;
}

/** The barlines, found as drawn (`barlineOf`). Slice 3 §11's test. */
export function staffVerticals(sys: Element, staff: Staff): Vertical[] {
	return [...sys.querySelectorAll('line')].flatMap((el) => barlineOf(el, staff) ?? []);
}

/** Where the header ends: the right edge of the clef and of the key signature's last accidental, as drawn. `-Infinity` where neither is marked. */
export function headerRightOf(sys: Element): number {
	let right = -Infinity;
	for (const el of sys.querySelectorAll('[data-clef], [data-key-signature]')) {
		const b = drawnBox(el);
		if (b) right = Math.max(right, b.x + b.width);
	}
	return right;
}

/** Remembered per page, so a step does not re-survey the whole score. */
const surveys = new WeakMap<Element, { signature: string; metrics: PageInk }>();

export function pageMetrics(container: Element): PageInk | null {
	const systems = [...container.querySelectorAll('[data-system]')];
	const signature = systems.map((el) => el.getAttribute('viewBox') ?? '').join('|');
	const held = surveys.get(container);
	if (held && held.signature === signature) return held.metrics;

	let above = -Infinity;
	let below = -Infinity;
	for (const sys of systems) {
		const hit = sys.querySelector('[data-hit]');
		if (!hit) continue;
		const staff = staffOfHit(hit);
		if (!staff) continue;
		const { staffTop } = staff;
		for (const el of sys.querySelectorAll('*')) {
			if (el.tagName === 'g') continue;
			/* What the Loupe does not draw cannot set its frame: hit rectangles, the held rectangle, and the analysis layer, whose
			   phonation breaks stand above the staff. */
			if (el.closest('[data-analysis]') || el.closest('[data-held-measure]')) continue;
			/* The page's selection ring is not engraving, and the Loupe removes it. */
			if (el.hasAttribute('data-selection-ring')) continue;
			/* So are the measure numbers. */
			if (el.hasAttribute('data-bar-number')) continue;
			if (el.tagName === 'rect' && isHitRect(el)) continue;
			if (isVerseLabel(el)) continue;
			let top: number;
			let bottom: number;
			if (el.tagName === 'text') {
				const ink = glyphRise(el);
				if (!ink) continue;
				({ top, bottom } = ink);
			} else {
				const b = drawnBox(el);
				if (!b) continue;
				top = b.y;
				bottom = b.y + b.height;
			}
			above = Math.max(above, staffTop - top);
			below = Math.max(below, bottom - staffTop);
		}
	}
	if (!Number.isFinite(above) || !Number.isFinite(below)) return null;
	const metrics = { above, below };
	surveys.set(container, { signature, metrics });
	return metrics;
}
