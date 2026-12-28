/**
 * The page's systems and bars as homr read them, and the bar a mark stands at (N.178).
 *
 * homr writes every part of the page, the voice's first, and beside each note its place on the page. Bars that follow each other to the
 * right are one system, and a bar that begins left of where the last one ended begins the next. The staves of a system are the ones its
 * notes stand on, so a system in which the voice's staff is left out is a system still. Between two bars stands a bar line: where the ink
 * shows it (`barLines`) the mark is held to that, and elsewhere to the space before the next bar's first note.
 *
 * Everything is in the pixels of the small page (`TEMPO_PAGE`); `scale` takes homr's places, which are in the pixels of the page it read. Pure.
 */
import { median } from '$lib/median';
import type { GreyPage } from '../grey-page';
import { placeOf } from '../join-pages';
import { barLines } from '../metre/metre-windows';
import { childElements, inner, MEASURES, NOTES } from '../score-xml';
import { inkLevels, linesBeyond, staffIn, type Staff, type StaffBoxLike } from '../staff-geometry';
import type { Found } from './tempo-list';
import { mayStandBetween } from './tempo-list';
import type { PageStaves, StaffBand } from './tempo-lift';

/** A box this many times as tall as the page's shortest is a grand staff (`metre-model.ts`). */
const GRAND_STAFF = 2;
/** A mark that begins this many spaces or fewer before a bar line belongs to the bar after it: print starts a mark a little early. */
const TOLERANCE = 3;

/** One system: its staves down the page, and its bars. */
export interface PageSystem {
	staves: StaffBand[];
	/** The bars on it, counted from 0 on the page. */
	first: number;
	/** Where each bar after the first begins, left to right, along the staves' slope. */
	begins: number[];
}

export interface PagePlaces extends PageStaves {
	systems: PageSystem[];
}

interface Note {
	x: number;
	y: number;
}

/** homr's boxes, a grand staff's as its two staves. */
function singleStaves(boxes: readonly StaffBoxLike[]): StaffBoxLike[] {
	const shortest = Math.min(...boxes.map((b) => b.h));
	return boxes
		.flatMap((b) => {
			if (b.h < GRAND_STAFF * shortest) return [b];
			return [-1, 1].map((side) => ({ ...b, cy: b.cy + (side * (b.h - shortest)) / 2, h: shortest }));
		})
		.sort((a, b) => a.cy - b.cy);
}

/** For each part of the page, for each bar, the places of its notes on each staff of the part. */
function placedNotes(musicXml: string, scale: number): Note[][][] {
	const root = childElements(musicXml).find((c) => c.name === 'score-partwise');
	if (!root) return [];
	const body = inner(musicXml, root);
	return childElements(body)
		.filter((c) => c.name === 'part')
		.flatMap((part) => {
			const measures = inner(body, part).match(MEASURES) ?? [];
			const staves = new Map<string, Note[][]>();
			measures.forEach((measure, bar) => {
				for (const note of measure.match(NOTES) ?? []) {
					const at = placeOf(note);
					// A rest's place is homr's guess at the middle of a staff, and a silent bar's stands anywhere in it.
					if (!at || /<rest[\s/>]/.test(note)) continue;
					const staff = /<staff>\s*(\d+)/.exec(note)?.[1] ?? '1';
					const own = staves.get(staff) ?? staves.set(staff, measures.map(() => [])).get(staff)!;
					own[bar].push({ x: at.x * scale, y: at.y * scale });
				}
			});
			return [...staves.values()];
		});
}

/**
 * The bars of the page in rows, one a system: `[first, last]` of each. A bar begins a row where it stands no further right than the bar
 * before it began, or well inside that bar: homr's places are out by a space or three, so a bar that only touches the one before goes on
 * the row. A bar without a note goes with the bar before it.
 */
function rowsOfBars(extents: readonly (readonly [number, number] | null)[], space: number): [number, number][] {
	const rows: [number, number][] = [];
	let last: readonly [number, number] | null = null;
	extents.forEach((e, bar) => {
		if (rows.length === 0 || (e && last && (e[0] < last[0] + 3 * space || e[0] < last[1] - 10 * space))) {
			rows.push([bar, bar]);
			last = null;
		}
		rows[rows.length - 1][1] = bar;
		if (e) last = e;
	});
	return rows;
}

/** The systems of a page, or null where homr's answer places none. `page` is the small one. */
export function placesOnPage(page: GreyPage, musicXml: string, boxes: readonly StaffBoxLike[], scale: number): PagePlaces | null {
	if (boxes.length === 0) return null;
	const single = singleStaves(boxes);
	const ink = inkLevels(page, boxes);
	const found = single.map((b) => staffIn(page, b, ink));
	const seen = found.filter((s): s is Staff => s !== null);
	if (seen.length === 0) return null;
	const space = median(seen.map((s) => s.space));
	const slope = median(seen.map((s) => (s.ls[s.ls.length - 1][2] - s.ls[0][2]) / Math.max(1, s.xs[s.xs.length - 1] - s.xs[0])));
	const bands: StaffBand[] = single.map((b, i) => {
		const x = b.cx * page.width;
		const staff = found[i];
		const [top, bottom] = staff ? [linesBeyond(staff, x)[0], linesBeyond(staff, x)[4]] : [b.cy * page.height - 2 * space, b.cy * page.height + 2 * space];
		return { top: top - slope * x, bottom: bottom - slope * x };
	});
	const parts = placedNotes(musicXml, scale);
	const level = (n: Note) => n.y - slope * n.x;
	const along = (x: number, y: number) => x + slope * y;
	const bars = Math.max(0, ...parts.map((p) => p.length));
	const extents = Array.from({ length: bars }, (_, bar): [number, number] | null => {
		const xs = parts.flatMap((p) => (p[bar] ?? []).map((n) => along(n.x, n.y)));
		return xs.length > 0 ? [Math.min(...xs), Math.max(...xs)] : null;
	});
	const lines = found.map((s) => (s ? barLines(page, s, ink).map((l) => along((l.x0 + l.x1) / 2, linesBeyond(s, (l.x0 + l.x1) / 2)[2])) : []));
	const systems = rowsOfBars(extents, space).flatMap(([first, last]): PageSystem[] => {
		// Each staff of each part stands where the middle of its notes does; one low chord does not move it to the next staff.
		const on = new Set<number>();
		for (const part of parts) {
			const heights = part.slice(first, last + 1).flat().map(level);
			if (heights.length === 0) continue;
			const at = median(heights);
			const away = bands.map((b) => Math.abs(at - (b.top + b.bottom) / 2));
			on.add(away.indexOf(Math.min(...away)));
		}
		if (on.size === 0) return [];
		// The staves between two of them are the system's too: a silent one holds no note.
		const own = bands.map((_, i) => i).filter((i) => i >= Math.min(...on) && i <= Math.max(...on));
		const begins: number[] = [];
		for (let bar = first + 1; bar <= last; bar++) {
			const next = extents[bar];
			const before = extents.slice(first, bar).findLast((e) => e !== null);
			if (!next) {
				begins.push(Infinity);
				continue;
			}
			const inGap = own.flatMap((i) => lines[i].filter((x) => x > (before?.[1] ?? -Infinity) && x < next[0]));
			begins.push(inGap.length > 0 ? median(inGap) : next[0] - 1.5 * space);
		}
		return [{ staves: own.map((i) => bands[i]), first, begins }];
	});
	// A silent voice above the first staff that holds a note is found by its box: it belongs to the system under it.
	systems.sort((a, b) => a.staves[0].top - b.staves[0].top);
	systems.forEach((s, k) => {
		const from = k === 0 ? -Infinity : systems[k - 1].staves[systems[k - 1].staves.length - 1].bottom;
		const above = bands.filter((b) => b.top > from && b.bottom < s.staves[0].top);
		if (above.length === 1) s.staves.unshift(above[0]);
	});
	return systems.length > 0 ? { staves: bands, space, slope, systems } : null;
}

/** Where a mark stands: its system, how many of the system's staves are over it, and its bar, counted from 0 on the page. */
export interface Place {
	system: number;
	over: number;
	bar: number;
	/** Along the staves' slope, in the small page's pixels. */
	x: number;
}

/** The mark's place, or null where it stands under the last system or where no tempo is printed. */
export function placeMark(mark: Found, page: PagePlaces): Place | null {
	const { systems, space: sp, slope } = page;
	const y = (mark.y0 + mark.y1) / 2 - (slope * (mark.x0 + mark.x1)) / 2;
	const x = mark.x0 + (slope * (mark.y0 + mark.y1)) / 2;
	if (mark.y1 - mark.y0 > 6 * sp) return null;
	for (let k = 0; k < systems.length; k++) {
		const { staves, first, begins } = systems[k];
		const before = k > 0 ? systems[k - 1].staves[systems[k - 1].staves.length - 1].bottom : -Infinity;
		if (y >= staves[staves.length - 1].bottom + 0.5 * sp || y <= before + 0.2 * sp) continue;
		const over = staves.filter((s) => y >= (s.top + s.bottom) / 2).length;
		const gap = over < staves.length ? (staves[over].top - y) / sp : 0;
		if (over > 0) {
			if (!mayStandBetween(mark)) return null;
			// Under the voice stand its words: a bare « rit » there, with no full stop, is a syllable.
			if (over === 1 && staves.length === 3 && gap > 3.2 && mark.words.join() === 'rit' && !mark.raw.includes('.')) return null;
		} else {
			// Far over the first system stand the title and the names, and close under a system stands what belongs to it.
			if (k === 0 && gap > 30) return null;
			if (k > 0 && (y - before) / sp < 3 && gap > 9) return null;
		}
		return { system: k, over, bar: first + 1 + begins.findLastIndex((b) => b < x + TOLERANCE * sp), x };
	}
	return null;
}
