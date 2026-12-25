/**
 * Where the scan page sits inside its fixed window, and how it moves. The whole page is drawn and the window shows part of it, so a bar found
 * a little off costs a drag and no music. Lengths are CSS pixels unless they say they are the scan's.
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
 * Where the window opens on a placement: the bar centred across, or its start at the left edge where the bar is wider than the window; down, the
 * placement's top at the window's top. Held inside the page.
 */
export function openOffset(p: Pick<Placement, 'x0' | 'x1' | 'top'>, d: Drawn, windowW: number, windowH: number): Offset {
	const span = (p.x1 - p.x0) * d.width * d.scale;
	const x = span <= windowW ? windowW / 2 - ((p.x0 + p.x1) / 2) * d.width * d.scale : -p.x0 * d.width * d.scale;
	return clampOffset({ x, y: -p.top * d.height * d.scale }, d, windowW, windowH);
}

/** The height of what the placement opens on, at a scale: the system's own ink, top line to foot. */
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

/** The window's least height, in CSS pixels: a touch target, so that the handle can always be found. */
export const APERTURE_MIN_PX = TAP_FLOOR_PX;
/** One arrow key on the handle moves the window this many CSS pixels. A judgement. */
export const HANDLE_KEY_PX = 24;

/** The window's height after the handle has moved `dy` from where it was taken at `start`, held between the least height and `max` (the page's own drawn height). */
export function resizedHeight(start: number, dy: number, max: number): number {
	return Math.round(Math.min(Math.max(APERTURE_MIN_PX, max), Math.max(APERTURE_MIN_PX, start + dy)));
}

/**
 * The print's least scale: the page's whole width fits the window, so the singer can go out past the bar and find her place on the page. Its
 * most is 1, the scan's own pixels. A page already narrower than the window has the one scale, 1.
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
