/**
 * THE LOUPE'S APERTURE: where the stored scan page sits inside a fixed window, and how it moves (lane A step 3,
 * `brief-code-loupe-aperture-lane-a_r2_2026-11-29.md`; Dann 2026-11-29 20:27: "The aperture maintains its fixed dimensions as the user
 * navigates and zooms, but the aperture always serves the height of the systems own ink. the user being able to touch-drag (or
 * click-drag) will make up for any slight misalignments.").
 *
 * The whole page is drawn, and the window shows part of it, so a frame that opens imperfectly costs a drag and not the music.
 * Pure: numbers in, numbers out. Every length here is a CSS pixel unless it says it is a scan's.
 */
import { TAP_FLOOR_PX } from '$lib/input-modality';
import type { Placement } from './bar-placement';
import { ZOOM_STEP } from '$lib/score/loupe-fit';

/** Where the page's top-left corner stands in the window, in CSS pixels: `x` and `y` are zero or negative once the page is larger than the window. */
export interface Offset {
	x: number;
	y: number;
}

/** The page as drawn: its scan pixels and the CSS pixels each one takes. */
export interface Drawn {
	width: number;
	height: number;
	/** CSS pixels per scan pixel; never more than 1 (the scan's own pixels). */
	scale: number;
}

const inside = (v: number, drawn: number, window: number): number => (drawn <= window ? (window - drawn) / 2 : Math.min(0, Math.max(window - drawn, v)));

/** The offset held inside the window: where the page is larger than the window it cannot be dragged off it, and where smaller it is centred. */
export function clampOffset(o: Offset, d: Drawn, windowW: number, windowH: number): Offset {
	return { x: inside(o.x, d.width * d.scale, windowW), y: inside(o.y, d.height * d.scale, windowH) };
}

/**
 * Where the aperture opens on a placement: the bar's span centred across the window, or, where the bar is wider than the window at this
 * scale, its START at the window's left edge so she drags for its tail (DESK DEFAULT, step 5 item 4); down, the placement's top at the
 * window's top. Held inside the page.
 */
export function openOffset(p: Pick<Placement, 'x0' | 'x1' | 'top'>, d: Drawn, windowW: number, windowH: number): Offset {
	const span = (p.x1 - p.x0) * d.width * d.scale;
	const x = span <= windowW ? windowW / 2 - ((p.x0 + p.x1) / 2) * d.width * d.scale : -p.x0 * d.width * d.scale;
	return clampOffset({ x, y: -p.top * d.height * d.scale }, d, windowW, windowH);
}

/** The height of what the placement opens on, at a scale: the system's own ink, top line to foot (Dann 20:27 applied; DESK DEFAULT). */
export function inkHeight(p: Pick<Placement, 'top' | 'foot'>, pageHeight: number, scale: number): number {
	return Math.max(0, (p.foot - p.top) * pageHeight * scale);
}

/** The offset after the scale changes from `from` to `to`, holding fixed the point of the page now at the window's centre, so a zoom does not throw the music away. */
export function zoomAbout(o: Offset, from: number, to: number, windowW: number, windowH: number): Offset {
	if (!(from > 0) || !(to > 0)) return o;
	const k = to / from;
	return { x: windowW / 2 - (windowW / 2 - o.x) * k, y: windowH / 2 - (windowH / 2 - o.y) * k };
}

/** A drag shorter than this many pixels is a tap, not a drag (the strip's own pinch already refuses a tap, `LoupePrintStrip.svelte`). */
export const DRAG_SLOP_PX = 4;

/**
 * The window's least height, in CSS pixels: the coarse pointer's target (`LoupePrintStrip.svelte`), so the handle can always be found and
 * the window never closes to nothing. JUDGEMENT, not measured.
 */
export const APERTURE_MIN_PX = TAP_FLOOR_PX;
/** One arrow key on the handle moves the window this many CSS pixels. JUDGEMENT. */
export const HANDLE_KEY_PX = 24;

/** The window's height after the handle has moved `dy` from where it was taken at `start`, held between the least height and `max` (the page's own drawn height). */
export function resizedHeight(start: number, dy: number, max: number): number {
	return Math.round(Math.min(Math.max(APERTURE_MIN_PX, max), Math.max(APERTURE_MIN_PX, start + dy)));
}

/**
 * THE STRIP'S ZOOM RANGE, the print's scale as CSS pixels per scan pixel (appliance lane, step 5, `brief-code-loupe-appliance_r4_2026-11-30.md`). It runs from
 * the scale at which the page's WHOLE WIDTH fits the aperture, up to the scan's own pixels (1). It is the page's range and not the bar's: a bar's own span is
 * what the print OPENS fitted to, and the singer may go further out than that to find her place on the page (Dann 2026-11-30 00:31, "for navigating that
 * aperture"). DESK DEFAULT, his to strike. Where the page is already narrower than the aperture the range is the single value 1.
 */
export function scaleFloor(pageWidth: number, apertureWidth: number): number {
	return pageWidth > 0 && apertureWidth > 0 ? Math.min(1, apertureWidth / pageWidth) : 1;
}

/**
 * One press of the strip's pair: the scale ON SCREEN (the held scale times her pinch), stepped by `ZOOM_STEP` and held between `floor` and 1. The last press lands on
 * the end it was going to, so a press that would pass it stops there. The caller holds the result and returns her pinch to 1.
 */
export function pressedScale(onScreen: number, direction: 1 | -1, floor: number): number {
	const next = direction > 0 ? onScreen * ZOOM_STEP : onScreen / ZOOM_STEP;
	return Math.min(1, Math.max(floor, next));
}
