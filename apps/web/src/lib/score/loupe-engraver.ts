/**
 * loupe-engraver.ts: the Loupe's drawing of one measure, as panels side by side: the clef and key signature, the meter, any opening rest, the measure
 * itself, and a little bare stave after its barline.
 *
 * The music is the score renderer's own, one measure rendered at a spacing of the Loupe's own (`loupe-render.ts`), and the clef panel, the rest's panel, and
 * the body are three views of that one render. A render is a string with no layout, so it is mounted out of sight and measured there.
 *
 * `measure` answers how wide a measure is and where its carets stand; the spacing search and the song's fit call it many times. `frameOf` turns the last
 * measurement into what `Loupe.svelte` draws.
 */
import { barlineOf, drawnSpan, marksIn, ownMarks, staffOfHit, type Staff } from './event-ink';
import {
	centreOnPage,
	clipToHead,
	closingBarline,
	EXCERPT_TAIL_SP,
	firstInkIn,
	hitsFor,
	inkCrop,
	measureWindow,
	openAfterPageMeter,
	openingBarline,
	pageInset,
	ringRoom,
	stripRing,
	type Box,
	type Crop,
	type InkSpan,
	type MeasureWindow,
	type Vertical,
} from './loupe';
import { caretsMarkup, placeCarets, ringOf, type CaretPlan } from './loupe-carets';
import { fitSong, floorFactor, measureHold, singingMeasures, type MeasureHold } from './loupe-fit';
import { cardWidth, fitRoom, GrowOnlyWidth, HeldHeight } from './loupe-hold';
import { headEnd, headerRightOf, musicInk, pageMetrics, preGateBand, restOrNoteInk, staffVerticals } from './loupe-ink';
import { meterPart, pageMeterEdges, staveOf, type MeterPanel, type MeterPart, type StaveInk, type StavePanel } from './loupe-meter';
import { assemblePairs, deriveMinGap, renderLoupeMeasure, spacingKey, systemMarkup, TAP_FLOOR_EPS_PX, warnShort, type DerivedSpacing } from './loupe-render';
import type { LoupeRenderBundle } from './loupe-render-bundle';
import type { LoadedNotationFont } from './notation-fonts';
import { caretRingBox, hasUnderlay, RING_RADIUS, RING_REACH, RING_STROKE } from './selection-ring';
import { caretRingHalf } from './stop-ring';
import { TAP_FLOOR_PX } from '$lib/input-modality';

/**
 * How much larger than the page the music is drawn. No source sets this figure. The PHONE shows the page as a thumbnail, and 2.4 times that is the size in
 * the drawing Dann ruled on. The DESK aims at a stave space of 12 px, near twice a printed vocal score's, whatever size the page is; it never goes under 1.2
 * times, where the Loupe would enlarge nothing, or past the phone's 2.4.
 */
const PHONE_MAGNIFICATION = 2.4;
const DESK_STAVE_SPACE_PX = 12;
const DESK_LEAST = 1.2;
const DESK_MOST = 2.4;

/** The margin the page itself keeps (`--portrait-gutter`). */
export const GUTTER = 24;
/** The paper that shows past the card on each side, as a share of the page's width: the card rests on the page and is not part of it (Dann 2026-08-28). */
const SIDE_INSET = 1 / 16;
/** The card's padding and border across: 10 px and 1.4 px on each side, from `.loupe` in `Loupe.svelte`. The music is fitted to what is left. */
const FRAME_SIDES = 2 * (10 + 1.4);
/** The air above and below the page's highest and lowest ink, in stave spaces. */
const INK_PAD_SP = 0.5;

type Ring = Box & { radius: number; stroke: number };

/** What the drawing stands on: the page as it is on screen, and the score it was drawn from. */
export interface LoupePage {
	container: Element;
	bundle: LoupeRenderBundle;
	font: LoadedNotationFont | null;
	/** CSS pixels for one unit of the page's notation. */
	unitPx: number;
	isPhone: boolean;
	coarsePointer: boolean;
	/** What the card must stand clear of on the left: the landscape dock, or the open drawer. */
	dockInset: number;
}

/** What the singer has taken: an entry, or the gap after one (`null` for the gap before the first; absent where none is taken or its caret is hidden). */
interface Taken {
	eventId: string | null;
	gapAfter?: string | null;
}

export interface Frame {
	/** The render's own markup, shown through several views. */
	inner: string;
	/** The carets, drawn over the body and outside its clip: an arrowhead may stand in the air past the measure. */
	carets: string;
	/** The part of the render that belongs to this measure. Nothing outside it is painted. */
	clip: { id: string; left: number; top: number; width: number; height: number };
	stave: StaveInk;
	/** The clef and key signature. */
	head: { width: number; viewBox: string };
	meter: MeterPanel | null;
	carry: { width: number; viewBox: string } | null;
	body: { width: number; viewBox: string };
	/** The stave past the closing barline; none after the last measure, which ends on its barline. */
	tail: StavePanel | null;
	/** A tie or slur that leaves the measure, drawn over the body and the tail. */
	runOn: { markup: string; left: number; width: number; viewBox: string } | null;
	/** The taken stop's squircle, in CSS pixels along the strip. */
	ring: Ring | null;
	stripWidth: number;
	stripHeight: number;
	/** The window onto the strip: its height is held while the singer stays on one measure. */
	windowHeight: number;
	/** The card's width and left edge; `eased` where a growth should be animated. */
	width: number;
	left: number;
	eased: boolean;
	/** The page's visible top and bottom, which the card is centred between. */
	stageTop: number;
	stageBottom: number;
}

/** One measurement of a measure, at one spacing and one size. */
interface Drawing {
	measure: number;
	markup: string;
	system: Element;
	staff: Staff;
	view: MeasureWindow;
	opening: Vertical | null;
	closing: ReturnType<typeof closingBarline>;
	carets: CaretPlan;
	stave: StaveInk;
	parts: MeterPart;
	tailSpan: number;
	/** CSS pixels for one unit of this render. */
	scale: number;
	/** The strip's panels, in CSS pixels. */
	widths: { head: number; meter: number; carry: number; body: number; tail: number };
	stripWidth: number;
	/** The widest the card may be. */
	maxWidth: number;
}

const sheetOf = (container: Element): DOMRect | undefined => container.querySelector('.score-page')?.getBoundingClientRect();

/**
 * The widest the card may be. A phone's card stays inside the page it enlarges. A desk's may use the whole room beside the drawer, so that a wide measure is
 * shown whole (Dann 2026-09-18). The page's width is measured, because the page is itself scaled to the phone.
 */
function widestCard({ container, isPhone, dockInset }: LoupePage): number {
	const room = Math.max(160, window.innerWidth - dockInset - GUTTER * 2);
	const sheet = sheetOf(container);
	const stage = isPhone && sheet && sheet.width > 0 ? Math.min(room, sheet.width) : room;
	return Math.max(160, stage - pageInset(stage, SIDE_INSET) * 2);
}

/** The magnification before the song's fit: see the figures at the top. */
function baseMagnification(isPhone: boolean, staveSpacePx: number): number {
	if (isPhone) return PHONE_MAGNIFICATION;
	return Math.min(DESK_MOST, Math.max(DESK_LEAST, staveSpacePx > 0 ? DESK_STAVE_SPACE_PX / staveSpacePx : DESK_LEAST));
}

export class LoupeEngraver {
	/* Out of sight and inert, but in the document: `getBBox` answers zeros for anything that has no layout. */
	#host: HTMLElement | null = null;
	#gone = false;
	readonly #spacings = new Map<string, DerivedSpacing>();
	/** Each page drawing's own render of a measure, kept so that the spacing key need not draw it again. */
	readonly #pageRenders = new WeakMap<LoupeRenderBundle, Map<number, string | null>>();
	readonly #width = new GrowOnlyWidth();
	readonly #height = new HeldHeight();

	dispose(): void {
		this.#gone = true;
		this.#host?.remove();
		this.#host = null;
	}

	#mount(markup: string): Element | null {
		if (!this.#host) {
			this.#host = document.createElement('div');
			this.#host.setAttribute('aria-hidden', 'true');
			this.#host.setAttribute('inert', '');
			this.#host.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
			document.body.appendChild(this.#host);
		}
		this.#host.innerHTML = markup;
		return this.#host.firstElementChild;
	}

	/** Render the measure at a spacing and a size, and measure it. `takenId` is null for a search, whose answer must hold whichever note is taken. */
	#measure(page: LoupePage, hold: MeasureHold, minGap: number, factor: number, takenId: string | null): Drawing | null {
		const { measure } = hold;
		const rendered = renderLoupeMeasure(page.bundle, measure, minGap);
		const markup = rendered ? systemMarkup(rendered, { fromMeasure: measure, toMeasure: measure }) : '';
		const system = markup ? this.#mount(markup) : null;
		if (!system) return null;
		const own = hitsFor(system, hold.ids);
		const first = own.nodes[0];
		const staff = first ? staffOfHit(first) : null;
		const width = Number(system.getAttribute('width'));
		const win = measureWindow(own.rects, [], width);
		if (!first || !staff || !win || !(width > 0) || !(Number(system.getAttribute('height')) > 0)) return null;
		const { gap } = staff;

		/* From just after the opening barline, which the clef and meter stand in for, to the outer edge of the closing one. */
		const verticals = staffVerticals(system, staff);
		const group = first.closest('[data-event-id]');
		const firstInk = drawnSpan(ownMarks(system, group, group?.getAttribute('data-event-id') ?? ''))?.left ?? Infinity;
		const opening = openingBarline(verticals, firstInk);
		if (opening) win.left = opening.x + gap * 0.5;
		const closing = closingBarline(verticals, win.left, gap);
		if (closing && closing.right > win.left + 1) win.right = closing.right;
		const tailSpan = closing && !closing.final ? EXCERPT_TAIL_SP * gap : 0;

		/* The body opens where the clef's panel ends, and after the page's own meter, which the Loupe draws for itself. */
		const ink = musicInk(system);
		const { head, band } = headEnd(ink, preGateBand(ink.nodes, ink.gate, width));
		const restNoteXs = restOrNoteInk(system);
		const music = firstInkIn(restNoteXs, win.left, win.right);
		const view = openAfterPageMeter(clipToHead(win, head), pageMeterEdges(system, gap, page.font), Number.isFinite(music) ? music : firstInk, ink.xs, gap);

		const stave = staveOf(system, staff, page.font);
		const parts = meterPart({ system, staff, font: page.font, meter: hold.meter, headerRight: headerRightOf(system), head, band, view, restNoteXs, inkXs: ink.xs });
		const carets = placeCarets({ system, staff, positions: hold.positions, view, opening, closing, takenId });

		/* The size is the song's, and a measure too wide for the card scrolls: no measure is drawn smaller than its neighbours (Dann 2026-09-28). */
		const scale = page.unitPx * (baseMagnification(page.isPhone, gap * page.unitPx) * factor);
		const widths = {
			head: parts.headEnd * scale,
			meter: (parts.meter?.span ?? 0) * scale,
			carry: parts.carry ? (parts.carry.right - parts.carry.left) * scale : 0,
			body: (carets.right - carets.left) * scale,
			tail: tailSpan * scale,
		};
		return {
			measure,
			markup,
			system,
			staff,
			view,
			opening,
			closing,
			carets,
			stave,
			parts,
			tailSpan,
			scale,
			widths,
			stripWidth: widths.head + widths.meter + widths.carry + widths.body + widths.tail,
			maxWidth: widestCard(page),
		};
	}

	/**
	 * The smallest spacing at which every caret can be tapped, for one measure at one size (`deriveMinGap`). Kept, because the search renders the measure up
	 * to fourteen times and the cursor must step at once. The key is the measure as the page draws it, which changes exactly when the search's answer can.
	 */
	#spacing(page: LoupePage, hold: MeasureHold, factor: number, report: boolean): DerivedSpacing {
		const { bundle, coarsePointer: coarse, isPhone, unitPx } = page;
		let renders = this.#pageRenders.get(bundle);
		if (!renders) this.#pageRenders.set(bundle, (renders = new Map()));
		let pageSvg = renders.get(hold.measure);
		if (pageSvg === undefined) renders.set(hold.measure, (pageSvg = renderLoupeMeasure(bundle, hold.measure, bundle.spacing.minGap)?.svg ?? null));
		const key = spacingKey({ measure: hold.measure, isPhone, coarse, unitPx, factor, stops: hold.positions.length, pageSvg });
		const known = this.#spacings.get(key);
		if (known) return known;
		const began = performance.now();
		const at = (minGap: number) => {
			const drawing = this.#measure(page, hold, minGap, factor, null);
			return drawing && { derivationSets: drawing.carets.placements, ringRooms: drawing.carets.ringRooms, scale: drawing.scale };
		};
		const derived = deriveMinGap(bundle.spacing.minGap, (minGap) => {
			const pairs = at(minGap);
			return pairs && { ...assemblePairs(pairs, coarse), scale: pairs.scale };
		});
		if (this.#spacings.size > 400) this.#spacings.clear();
		this.#spacings.set(key, derived);
		if (report) {
			console.debug(
				`[loupe] m.${hold.measure} minGap ${derived.minGap.toFixed(2)} (page ${bundle.spacing.minGap}), ${derived.iterations} renders in ${(performance.now() - began).toFixed(0)} ms, worst ${derived.worst.toFixed(2)} px`,
			);
			if (!derived.converged || derived.worst < TAP_FLOOR_PX - TAP_FLOOR_EPS_PX) warnShort(hold.measure, derived, at(derived.minGap), coarse);
		}
		return derived;
	}

	/** The held measure's frame, at the song's `factor`, or null where it cannot be drawn. */
	draw(page: LoupePage, hold: MeasureHold, factor: number, taken: Taken): Frame | null {
		const { minGap } = this.#spacing(page, hold, factor, true);
		const drawing = this.#measure(page, hold, minGap, factor, taken.eventId);
		return drawing && this.#frame(page, drawing, factor, taken);
	}

	/**
	 * The song's one size (`loupe-fit.ts`), worked out in the page's idle turns from every measure it sings; null where the Loupe closed first. `hold` is the
	 * measure on screen, whose stave gives the smallest size that can be read.
	 */
	async fit(page: LoupePage, hold: MeasureHold): Promise<number | null> {
		const shown = this.#measure(page, hold, page.bundle.spacing.minGap, 1, null);
		if (!shown) return null;
		const score = page.bundle.readingScore;
		const staveSpacePx = shown.staff.gap * page.unitPx;
		return fitSong({
			measures: singingMeasures(score.vocalLine),
			widthAt: (measure, factor) => {
				const other = measureHold(score, measure);
				if (other.ids.length === 0) return null;
				const drawing = this.#measure(page, other, this.#spacing(page, other, factor, false).minGap, factor, null);
				return drawing && drawing.stripWidth + FRAME_SIDES;
			},
			room: fitRoom(page.isPhone, shown.maxWidth),
			floor: floorFactor(staveSpacePx * baseMagnification(page.isPhone, staveSpacePx)),
			yieldTurn: () => new Promise((done) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => done(), { timeout: 100 }) : setTimeout(done, 0))),
			alive: () => !this.#gone,
		});
	}

	#frame(page: LoupePage, drawing: Drawing, factor: number, taken: Taken): Frame {
		const { measure, carets, parts, scale, staff, stave, system, tailSpan, widths, stripWidth, maxWidth } = drawing;
		const crop = this.#crop(page, drawing);
		const box = (left: number, width: number) => `${left} ${crop.top} ${width} ${crop.height}`;
		const bodySpan = carets.right - carets.left;
		const bodyLeft = widths.head + widths.meter + widths.carry;

		const { inner, runOns } = this.#music(drawing);

		const entryRing = taken.eventId === null ? null : ringOf(system, taken.eventId);
		const ring = entryRing ?? this.#caretRing(drawing, taken.gapAfter);
		/* An entry in the opening rest's own strip is ringed there; a caret stands always in the body. */
		const carried = entryRing && parts.carry && { ...parts.carry, leftPx: widths.head + widths.meter };

		/* The width grows and never shrinks on one measure; the notation face lands a moment after the first frame, and that is not a growth. */
		const { width, eased } = this.#width.hold(
			`${measure}|${maxWidth.toFixed(1)}|${page.font ? 'face' : ''}|${factor.toFixed(3)}`,
			cardWidth(page.isPhone, maxWidth, stripWidth + FRAME_SIDES),
		);
		const stripHeight = crop.height * scale;
		const sheet = sheetOf(page.container);
		return {
			inner,
			carets: caretsMarkup(carets.carets, staff, stave.lineWidth, scale),
			clip: { id: `loupe-body-clip-${measure}`, top: crop.top, height: crop.height, ...this.#clip(page, drawing) },
			stave,
			head: { width: widths.head, viewBox: box(0, parts.headEnd) },
			meter: parts.meter && { ...stave, ...parts.meter, width: widths.meter, viewBox: box(0, parts.meter.span) },
			carry: parts.carry && { width: widths.carry, viewBox: box(parts.carry.left, parts.carry.right - parts.carry.left) },
			body: { width: widths.body, viewBox: box(carets.left, bodySpan) },
			tail: tailSpan > 0 ? { ...stave, span: tailSpan, width: widths.tail, viewBox: box(0, tailSpan) } : null,
			runOn: tailSpan > 0 && runOns ? { markup: runOns, left: bodyLeft, width: (bodySpan + tailSpan) * scale, viewBox: box(carets.left, bodySpan + tailSpan) } : null,
			ring: ring && stripRing({ ...ring, radius: RING_RADIUS, stroke: RING_STROKE }, carets.left, bodyLeft, crop.top, scale, carried),
			stripWidth,
			stripHeight,
			windowHeight: this.#height.hold(`${measure}|${maxWidth.toFixed(1)}|${page.unitPx.toFixed(3)}|${factor.toFixed(3)}`, stripHeight),
			width,
			left: this.#left(page, sheet, width),
			eased,
			stageTop: Math.max(sheet?.top ?? 0, 0),
			stageBottom: sheet ? Math.min(sheet.bottom, window.innerHeight) : window.innerHeight,
		};
	}

	/** Centred on the page it enlarges, but never over the drawer or the dock. */
	#left({ dockInset }: LoupePage, sheet: DOMRect | undefined, width: number): number {
		const least = dockInset + GUTTER;
		if (!sheet) return least;
		return Math.min(Math.max(sheet.x + sheet.width / 2 - width / 2, least), Math.max(least, window.innerWidth - GUTTER - width));
	}

	/**
	 * The strip's top and height: the page's highest and lowest ink, laid around this stave, so that every measure is cropped alike and the card holds still.
	 * The squircle needs more room than that above, and below too where the page has no words.
	 */
	#crop({ container }: LoupePage, { system, staff }: Drawing): Crop {
		const { staffTop, gap } = staff;
		const wordless = [...container.querySelectorAll('[data-system]')].some((s) => !hasUnderlay(s));
		const band = ringRoom(pageMetrics(container), gap, INK_PAD_SP, RING_REACH, wordless ? RING_REACH : 0);
		return inkCrop(band, staffTop, gap, INK_PAD_SP, {
			top: Number((system.getAttribute('viewBox') ?? '0 0 0 0').split(/\s+/)[1] ?? 0),
			height: Number(system.getAttribute('height')),
		});
	}

	#caretRing({ measure, carets, system, staff }: Drawing, after: string | null | undefined): Box | null {
		const caret = after === undefined ? undefined : carets.carets.find((c) => c.after === after);
		if (!caret) return null;
		const { half, short } = caretRingHalf(carets.roomAt(caret.x), carets.armHalf);
		if (short) console.warn(`[loupe] m.${measure} caret ring after ${after ?? 'head'} is short of its room, to ink or the body's edge`);
		return caretRingBox(system, caret.x, half, staff.staffTop, staff.gap);
	}

	/**
	 * The render as the Loupe shows it, parsed apart from the document. Left out: the analysis marks, which nothing here can change (Dann 2026-08-27); the
	 * page's meter, key change, and bar number, which the Loupe draws or states itself; and any mark of selection. Tap rectangles take a name of their own, so the page's
	 * listener never answers a tap inside the Loupe. A tie that leaves the measure comes off, to be drawn over the seam.
	 */
	#music({ markup, staff, opening, closing, carets }: Drawing): { inner: string; runOns: string } {
		const template = document.createElement('template');
		template.innerHTML = markup;
		const music = template.content.firstElementChild!;
		for (const el of music.querySelectorAll('[data-analysis], [data-meter], [data-key-change], [data-bar-number], [data-selection-ring]')) el.remove();
		for (const el of music.querySelectorAll('[data-note-selected]')) el.removeAttribute('data-note-selected');
		const runOns = [...music.querySelectorAll('[data-tie-runon], [data-slur-runon]')];
		for (const el of runOns) el.remove();
		for (const el of music.querySelectorAll('[data-hit]')) {
			el.setAttribute('data-loupe-hit', el.getAttribute('data-hit') ?? '');
			el.removeAttribute('data-hit');
		}
		/* By place and not by identity: the last measure's barline is two lines, and both move. */
		const moveBarline = (from: number, by: number): void => {
			for (const line of music.querySelectorAll('line')) {
				const bar = barlineOf(line, staff);
				if (!bar || Math.abs(bar.x - from) > 0.5) continue;
				for (const end of ['x1', 'x2']) line.setAttribute(end, String(Number(line.getAttribute(end)) + by));
			}
		};
		if (carets.openingNudge > 0 && opening) moveBarline(opening.x, -carets.openingNudge);
		if (carets.closingNudge > 0 && closing) moveBarline(closing.right, carets.closingNudge);
		return { inner: music.innerHTML, runOns: runOns.map((el) => el.outerHTML).join('') };
	}

	/**
	 * What of the render may be painted: this measure and nothing of its neighbours (Dann 2026-09-18). The body is wider than that, to hold the carets, so
	 * without a clip it would show whatever stood beside the measure, a sharp cut in half for one.
	 *
	 * The opening barline is left out: the clef and meter already begin the measure. The closing one is kept whole. A long syllable of the next measure can
	 * reach back past the barline, so any mark that is not this measure's narrows the clip, though never past the closing barline.
	 */
	#clip({ bundle }: LoupePage, { measure, system, staff, view, opening, closing, carets }: Drawing): { left: number; width: number } {
		const pad = staff.gap * 0.15;
		const nudge = carets.closingNudge;
		let left = opening ? opening.x + pad : view.left;
		let right = closing ? closing.right + nudge + (nudge > 0 ? pad : 0) : view.right;
		const own = new Set(bundle.readingScore.vocalLine.filter((e) => e.measureIndex === measure).map((e) => e.id));
		for (const el of system.querySelectorAll('[data-event-id], [data-of-event], [data-ipa-of], [data-withheld], [data-key-signature], [data-clef]')) {
			const id = ['data-event-id', 'data-of-event', 'data-ipa-of', 'data-withheld'].map((name) => el.getAttribute(name)).find((value) => value !== null);
			const header = el.hasAttribute('data-key-signature') || el.hasAttribute('data-clef');
			if (!header && (id === undefined || own.has(id!))) continue;
			/* A note's group holds its tap rectangle, which is wider than its ink. */
			const ink = drawnSpan(el.tagName === 'g' && el.hasAttribute('data-event-id') ? marksIn(el) : [el]);
			if (!ink || ink.right <= left || ink.left >= right) continue;
			if (ink.left >= (left + right) / 2) right = Math.max(closing ? closing.right + nudge : left, Math.min(right, ink.left - pad));
			else left = Math.max(left, ink.right + pad);
		}
		return { left, width: right - left };
	}
}
