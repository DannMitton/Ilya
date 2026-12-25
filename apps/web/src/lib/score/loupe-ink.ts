/**
 * The loupe's readings of a system as the page drew it: ink, rests and notes,
 * barlines, the end of the header, and the page-wide survey that sets the
 * frame's height.
 *
 * MOVED OUT OF `Loupe.svelte` by the loupe remainder brief, item 1,
 * 2026-10-02 (`docs/sessions/brief-code-loupe-remainder_r1_2026-09-30.md`),
 * to make room under that file's ratchet ceiling without raising it. A move,
 * not a change: every function and comment below is the one `Loupe.svelte`
 * held at `b709012` (lines 310 to 518), dedented and exported.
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
import { loadNotationFont, NOTATION_FACE } from '$lib/score/notation-fonts';

/* ONE CANVAS, MEASURED THE WAY THE GLYPH CELLS ARE. `getBBox` on an SVG
   `<text>` returns the font's LAYOUT box, not its ink, and a survey built
   on it reported systems whose "ink" stood taller than the viewBox that
   contained them. Canvas answers with the inked bounds. */
let inkCanvas: CanvasRenderingContext2D | null = null;

export function textInk(el: Element): { top: number; bottom: number } | null {
	const ctx = (inkCanvas ??= document.createElement('canvas').getContext('2d'));
	if (!ctx) return null;
	const cs = getComputedStyle(el);
	ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
	const m = ctx.measureText(el.textContent ?? '');
	if (!(m.actualBoundingBoxAscent > 0 || m.actualBoundingBoxDescent > 0)) return null;
	const y = Number(el.getAttribute('y'));
	if (!Number.isFinite(y)) return null;
	return { top: y - m.actualBoundingBoxAscent, bottom: y + m.actualBoundingBoxDescent };
}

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
const isHitRect = (el: Element): boolean => el.hasAttribute('data-hit') || el.hasAttribute('data-verse-hit');
const isVerseLabel = (el: Element): boolean => el.hasAttribute('data-verse-label') || el.hasAttribute('data-verse-label-box');

/** A rest as the renderer draws it: a bare SMuFL rest glyph, in no note's group. */
const isRestText = (el: Element): boolean => el.tagName === 'text' && !el.closest('[data-event-id]') && isRestGlyph(el.textContent);

/* ── THREE READINGS OF A SYSTEM AS DRAWN, shared by the frame and the survey ──
   The frame effect and `pageMetrics` used to walk these each in their own
   copy. N.138 increments 2 and 3 need all three in both places, so they
   live once. */

/** What `musicInk` reads: `xs` is every counted mark's left, as it always was; `musicXs` leaves out the markings
    (`data-marking`), and `marks` holds each marking's span. Lane 110, `headEnd` below. */
export interface MusicInk {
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
		/* N.139: the page's meter is stripped from the clone, so it is not the
		   music the loupe's own meter panel stands clear of. */
		if (el.closest('[data-meter], [data-key-change]')) continue;
		const tacet = el.closest('[data-tacet]');
		if (tacet && tacet !== el) continue;
		let b: DOMRect;
		try {
			b = (el as SVGGraphicsElement).getBBox();
		} catch {
			continue;
		}
		if (!b || !(b.width || b.height)) continue;
		xs.push(b.x);
		if (el.hasAttribute('data-marking')) marks.push({ left: b.x, right: b.x + b.width });
		else musicXs.push(b.x);
	}
	return { nodes, gate, xs, musicXs, marks };
}

/** What the renderer painted BEFORE the gate, between the header and the
    music: an opening rest, a first note's ledger line, or a barline between
    opening rests (`carryBand` in `loupe.ts`). Walked over the same paint
    order as the ink walk, with the header, the stave lines, the ground, and
    the marks the clone strips all left out. MOVED from the frame effect in
    `Loupe.svelte` by lane 110, unchanged, so `headEnd` and `pageMetrics` can
    read it too. */
export function preGateBand(nodes: readonly Element[], gate: number, sysWidth: number): InkSpan[] {
	const band: InkSpan[] = [];
	for (let i = 0; i < gate; i++) {
		const el = nodes[i];
		if (el.tagName === 'g' || el.hasAttribute('data-key-signature') || el.closest('[data-clef]')) continue;
		/* A HIT RECTANGLE IS NOT INK, and it sorts before the gate: it is its
		   note group's first child, and `MUSIC_MARK` excludes it by name.
		   MEASURED on Kabalevsky T05, system 2: `data-hit="m13-0-1"` at
		   x = 56, left of the header's edge at 61.25, so without this the
		   band opened on the header and carried the whole gap back in. */
		if (el.hasAttribute('data-hit') || el.hasAttribute('data-selection-ring') || el.hasAttribute('data-bar-number')) continue;
		if (el.closest('[data-analysis]') || el.closest('[data-held-measure]')) continue;
		/* N.139: a page head meter stands in this band and is stripped from
		   the clone, so it must not open a carried band of empty stave. */
		if (el.closest('[data-meter]')) continue;
		let b: DOMRect;
		try {
			b = (el as SVGGraphicsElement).getBBox();
		} catch {
			continue;
		}
		if (!b || !(b.width || b.height) || b.width >= sysWidth / 2) continue;
		band.push({ left: b.x, right: b.x + b.width });
	}
	return band;
}

/**
 * WHERE THE HEAD ENDS, AND THE BAND IT CARRIES. Cloud lane 110,
 * `docs/sessions/brief-code-loupe-mark-on-a-first-entry_r2_2026-12-07.md`.
 *
 * A marking (`data-marking`, `packages/score-parser/src/markings.ts`) is painted after the gate, so `musicInk`
 * counts it, and `headBound` takes the least counted x. MEASURED on the base `a6ae4644`, «Средь шумного бала»,
 * bar 11, the Loupe's own one-bar render: with no mark `headBound` is 121.02 (the syllable «слу») and the band
 * between the header (38.26) and it holds both opening rests, from 52.84, so the carry panel draws them. A fermata
 * on the first rest is counted at 48.47, `headBound` falls to it, the band holds nothing, no carry panel is drawn,
 * and the rests and the fermata stand in no panel. All 19 bars of the fixture that open on a rest did the same.
 *
 * THE RULE, DECIDED PER MARKING (r2). A marking that ends at or left of the MUSIC's own bound (`musicXs`, the
 * markings left out) stands over something the head does not reach, an opening rest, so it joins the band and the
 * carry panel draws it whole with that rest: bar 11's carry opens on the fermata (48.47). A marking that reaches
 * past the music's bound stands over the first note, so it still counts where the head ends, as on the base, and
 * the body draws it whole. With no marking the head is `headBound(musicXs)`, which is `headBound(xs)`, unchanged.
 *
 * r1 DECIDED PER BAR, and that split a fermata on the first NOTE after opening rests: the bar had pre-gate ink, so
 * every marking joined the band. MEASURED on `docs/sessions/measure-set3-four-below_2026-10-11/after/drops/V.musicxml`,
 * bars 13 and 22: the fermata stood 7 px in the carry panel and 20 px in the body, where the base drew it whole in the
 * body. Fable's review of r1, relayed by the desk, 2026-12-07; a ledger stub left of a first note would have
 * tripped the same per-bar test.
 *
 * WHY NOT ONLY LEAVE MARKINGS OUT OF `xs`. Two measured reasons. (1) The band is walked before the gate, so a
 * carry would open on the rest at 52.84 and cut the fermata's left 4.4 units (the brief, step 2). (2) On a bar
 * that opens on a NOTE whose fermata is the least ink (bars 26, 58, and 93 of the fixture: the fermata at 48.47,
 * the notehead at 52.25 on bar 58), a counted marking is what keeps the fermata whole in the body today. Leaving
 * it out opened a carry of 48.47 to 52.25 and split the fermata between that panel and the body, with the body's
 * caret room between the two halves: MEASURED in this lane's first build, 8.2 px in the carry and 23.8 px in the
 * body of a 32 px glyph.
 *
 * BOTH CALLERS read this: the frame in `Loupe.svelte` and `pageMetrics` below, so the survey's lower bound and
 * the frame's head agree.
 */
export function headEnd(ink: Pick<MusicInk, 'musicXs' | 'marks'>, band: readonly InkSpan[]): { head: number; band: InkSpan[] } {
	const music = headBound(ink.musicXs);
	const over = ink.marks.filter((m) => m.right <= music);
	const counted = ink.marks.filter((m) => m.right > music).map((m) => m.left);
	const head = headBound([...ink.musicXs, ...counted]);
	/* A first note's ledger line is painted before the gate and reaches left of its notehead, so it straddles the head: the head
	   gives way to it and the body draws it whole, where the carry panel used to take its left end (N.204 unit e, delta 2). */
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
		try {
			const b = (el as SVGGraphicsElement).getBBox();
			if (b && (b.width || b.height)) xs.push(b.x);
		} catch {
			/* not rendered */
		}
	}
	return xs;
}

/** The barlines, found as drawn: every vertical that spans exactly the
    staff, the staff's extent taken from the hit rectangle. Slice 3 §11's
    test, with the stroke width kept so a crop can end on a line's edge. */
export function staffVerticals(sys: Element, staffTop: number, gap: number): Vertical[] {
	const staffBottom = staffTop + 4 * gap;
	const tol = gap * 0.3;
	const out: Vertical[] = [];
	for (const el of sys.querySelectorAll('line')) {
		/* A STEM IS NOT A BARLINE, and a stem can span the staff to within
		   the tolerance. MEASURED 2026-09-15 on Kabalevsky T05, m. 15: a stem
		   at x = 151.85 runs 85.88 to 106.95 against a staff of 85 to 107,
		   so the closing search took it and the loupe showed 12.25 units of
		   an 80-unit measure. A barline is never inside a note's group, a
		   stem always is, so the group is the test. Since `8bb406c`. */
		if (el.closest('[data-event-id]') || el.closest('[data-analysis]')) continue;
		const x1 = Number(el.getAttribute('x1'));
		if (Math.abs(x1 - Number(el.getAttribute('x2'))) > 0.01) continue;
		const y1 = Number(el.getAttribute('y1'));
		const y2 = Number(el.getAttribute('y2'));
		if (Math.abs(Math.min(y1, y2) - staffTop) > tol) continue;
		if (Math.abs(Math.max(y1, y2) - staffBottom) > tol) continue;
		out.push({ x: x1, width: Number(el.getAttribute('stroke-width')) || 0 });
	}
	return out;
}

/** Where the header ends: the right edge of the clef and of the key
    signature's last accidental, as drawn. `-Infinity` where neither is
    marked. The key signature's handle is `data-key-signature`, N.138
    increment 2. */
export function headerRightOf(sys: Element): number {
	let right = -Infinity;
	for (const el of sys.querySelectorAll('[data-clef], [data-key-signature]')) {
		let b: DOMRect;
		try {
			b = (el as SVGGraphicsElement).getBBox();
		} catch {
			continue;
		}
		if (b && (b.width || b.height)) right = Math.max(right, b.x + b.width);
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
	let minTotalSpan = Infinity;
	for (const sys of systems) {
		const hit = sys.querySelector('[data-hit]');
		if (!hit) continue;
		const hitH = Number(hit.getAttribute('height'));
		const gap = hitH / 11;
		const staffTop = Number(hit.getAttribute('y')) + 3.5 * gap;
		const sysWidth = Number(sys.getAttribute('width'));
		if (!(gap > 0) || !Number.isFinite(staffTop)) continue;
		for (const el of sys.querySelectorAll('*')) {
			if (el.tagName === 'g') continue;
			/* WHAT THE LOUPE DOES NOT DRAW CANNOT SET ITS FRAME. The hit
			   rectangles, the page's own held rectangle and the analysis
			   layer are all stripped from the clone, so a phonation break
			   standing above the staff must not push the frame open for ink
			   the loupe then removes. The paper behind the system was skipped
			   here by its width until N.133 took it out of the renderer. */
			if (el.closest('[data-analysis]') || el.closest('[data-held-measure]')) continue;
			/* The page's selection ring is the pane's mark, not engraving, and
			   the clone drops it — so it must not size the frame either. */
			if (el.hasAttribute('data-selection-ring')) continue;
			/* N.126's measure numbers are stripped from the clone too. */
			if (el.hasAttribute('data-bar-number')) continue;
			if (el.tagName === 'rect' && isHitRect(el)) continue;
			if (isVerseLabel(el)) continue;
			let top: number;
			let bottom: number;
			if (el.tagName === 'text') {
				const ink = textInk(el);
				if (!ink) continue;
				({ top, bottom } = ink);
			} else {
				let b: DOMRect;
				try {
					b = (el as SVGGraphicsElement).getBBox();
				} catch {
					continue;
				}
				if (!b || (!b.width && !b.height)) continue;
				top = b.y;
				bottom = b.y + b.height;
			}
			above = Math.max(above, staffTop - top);
			below = Math.max(below, bottom - staffTop);
		}

		/* The system's measures, off its barlines. The same vertical test
		   the held measure's own boundary search uses: a barline is the
		   vertical that spans the staff exactly. */
		const bars = staffVerticals(sys, staffTop, gap).map((v) => v.x);
		const heads = [...sys.querySelectorAll('[data-hit], [data-verse-hit]')].map((el) => Number(el.getAttribute('x')));
		const head = heads.length > 0 ? Math.max(0, Math.min(...heads)) : 0;
		const edges = [head, ...bars.sort((a, b) => a - b), sysWidth];
		/* N.138 INCREMENT 2 SHORTENS THE HEAD, so this has to stay a LOWER
		   bound on what the frame draws or a narrow measure would draw taller
		   than the window cut for it. The frame draws the header up to its last
		   glyph, then a meter, then any carried band, then the body from the
		   head's bound or the barline, then the tail: at least the header plus
		   the body. The first measure's body opens where `clipToHead` opens it,
		   at the later of its hit rectangle and the head's bound. */
		const headerRight = headerRightOf(sys);
		const ink = musicInk(sys);
		const bound = headEnd(ink, preGateBand(ink.nodes, ink.gate, sysWidth)).head;
		const headTerm = Number.isFinite(headerRight) ? Math.min(headerRight, head) : head;
		for (let i = 0; i < edges.length - 1; i++) {
			/* The window's left edge sits half a gap inside the barline it
			   opens on, as the crop does; the first measure of a system
			   opens on the head and moves nothing. */
			const left = i === 0 ? Math.max(edges[0], bound) : edges[i] + gap * 0.5;
			const span = edges[i + 1] - left;
			if (span < gap) continue;
			minTotalSpan = Math.min(minTotalSpan, headTerm + span);
		}
	}
	if (!Number.isFinite(above) || !Number.isFinite(below)) return null;
	const metrics = { above, below, minTotalSpan };
	surveys.set(container, { signature, metrics });
	return metrics;
}
