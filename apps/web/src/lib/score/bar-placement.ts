/**
 * Where the Loupe's aperture opens on the stored scan for a bar of the song, from the numbers the reading kept (`library/kept-reading.ts`).
 * The whole page is kept and shown, and nothing is cut. Pure.
 */
import type { KeptSystem } from '$lib/library/kept-reading';
import { MARGIN } from '$lib/omr/words/underlay-band';

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/**
 * The clearance above the staff's top line, in staff spaces: how far above it the aperture opens, so a high note, a ledger line, or a
 * dynamic above the staff is inside the frame. **DESK DEFAULT, not a measured figure** (the desk, 2026-11-30, closing lane A step 1): two
 * measurement rounds failed, because the stored reading keeps no position for the piano staves, so nothing in it says where the system above
 * ends. Dann may overrule it; she drags for anything above (the whole page is kept).
 */
export const CLEARANCE_SPACES = 3;

/** The system that holds a song bar and has a band, preferring one whose extents name the bar; null where none. */
export function systemOfBar(systems: readonly KeptSystem[], bar: number): KeptSystem | null {
	const mine = systems.filter((s) => s.band && bar >= s.bars[0] && bar <= s.bars[1]);
	return mine.find((s) => s.barXs?.some((b) => b.bar === bar)) ?? mine[0] ?? null;
}

/** How a placement came by its span across: the bar's own stored extent; borrowed from the bar before it; or found by no extent at all (step 4). */
export type PlacedHow = 'extent' | 'borrowed' | 'unplaced';

/** Where to put the page inside the aperture, as fractions of the page: the bar's span across, and the system's own ink down (lane A step 3). Nothing is cut. */
export interface Placement {
	x0: number;
	x1: number;
	/** The top of what the aperture opens on: the staff's top line, less `CLEARANCE_SPACES`. */
	top: number;
	/** The foot of what it opens on: the lowest lyric row (`KeptSystem.foot`, step 2), else the band's lower edge, the farthest the lyric can reach. */
	foot: number;
	/** The system's staff space as a fraction of the page's height. */
	space: number;
	/** `'extent'` only where `x0` and `x1` are this bar's OWN stored extent: the marker (step 7) is drawn then and never otherwise. `'unplaced'` carries the line "Ilya could not place this bar on the page." */
	how: PlacedHow;
}

/** The staff's top line less the clearance, to the foot, for a system with a band; null without one. The staff's top line is `band.y0 − (MARGIN + 4)·space`, its value at the staff's centre column (`underlay-band.ts:98`), and on a skewed page it moves along the staff. */
function vertical(system: KeptSystem): { top: number; foot: number; space: number } | null {
	const b = system.band;
	if (!b) return null;
	return { top: clamp01(b.y0 - (MARGIN + 4) * b.space - CLEARANCE_SPACES * b.space), foot: clamp01(system.foot ?? b.y1), space: b.space };
}

/**
 * Where the aperture opens on a bar of a system that HOLDS it (step 4 rows 1 and 2): the bar's stored extent; else the extent of the
 * bar before it, whose ink contains it (`barExtents` ends a bar where the next begins), borrowed; else the band's whole width. A position,
 * not a cut: the whole page is kept and she drags it (Dann 2026-11-29 20:27). As fractions of the page, so it holds at any dpi.
 */
export function stripRect(system: KeptSystem, bar: number): Placement | null {
	const v = vertical(system);
	const b = system.band;
	if (!v || !b) return null;
	const xs = system.barXs ?? [];
	const own = xs.find((x) => x.bar === bar);
	if (own) return { ...v, x0: own.x0, x1: own.x1, how: 'extent' };
	const before = xs.filter((x) => x.bar < bar).sort((p, q) => q.bar - p.bar)[0];
	return { ...v, x0: before ? before.x0 : b.x0, x1: before ? before.x1 : b.x1, how: 'borrowed' };
}

const median = (xs: number[]): number => {
	const s = [...xs].sort((p, q) => p - q);
	return s.length === 0 ? 0 : s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/**
 * The system and placement for any song bar (lane A step 4's table). Mechanism: a system is kept only where it holds a sounding note
 * (`underlay-song.ts`), so a bar of voice rests outside every kept range has no system, and `systemOfBar` finds none.
 *
 * 1 and 2: a system holds the bar (`stripRect`). 6: a system with no band holds it: the page at its top. 4: no system holds it and one ends
 * before it: the LAST such system, at its last bar, "those rests are printed there"; this wins over 3 wherever both could match. 3: none ends
 * before it: the first system that begins after it, at its start (the opening bars of «Средь шумного бала»). 7: no system at all: null.
 * Rows 3, 4 and 6 are `'unplaced'`. Page and system breaks (rows 8 and 9) are `systemOfBar`'s order: the system whose extents name the bar, then the earlier.
 */
export function placeBar(systems: readonly KeptSystem[], bar: number): { system: KeptSystem; placement: Placement } | null {
	const own = systemOfBar(systems, bar);
	if (own) {
		const placement = stripRect(own, bar);
		return placement ? { system: own, placement } : null;
	}
	const banded = systems.filter((s) => s.band);
	if (banded.length === 0) return null;
	const noBand = systems.find((s) => !s.band && bar >= s.bars[0] && bar <= s.bars[1]);
	if (noBand) {
		// Its page at the top, over a span like the other systems': there is no band to say how tall its own ink is.
		const spans = banded.map((s) => vertical(s)!);
		return { system: noBand, placement: { x0: 0, x1: 1, top: 0, foot: clamp01(median(spans.map((v) => v.foot - v.top))), space: median(spans.map((v) => v.space)), how: 'unplaced' } };
	}
	const ends = banded.filter((s) => s.bars[1] < bar);
	if (ends.length > 0) {
		const last = ends.reduce((a, c) => (c.bars[1] >= a.bars[1] ? c : a));
		const xs = last.barXs ?? [];
		const tail = xs.length ? xs.reduce((a, c) => (c.x1 >= a.x1 ? c : a)) : null;
		return { system: last, placement: { ...vertical(last)!, x0: tail ? tail.x0 : last.band!.x0, x1: tail ? tail.x1 : last.band!.x1, how: 'unplaced' } };
	}
	const starts = banded.filter((s) => s.bars[0] > bar);
	if (starts.length === 0) return null;
	const first = starts.reduce((a, c) => (c.bars[0] < a.bars[0] ? c : a));
	const xs = first.barXs ?? [];
	const head = xs.length ? xs.reduce((a, c) => (c.x0 <= a.x0 ? c : a)) : null;
	return { system: first, placement: { ...vertical(first)!, x0: head ? head.x0 : first.band!.x0, x1: head ? head.x1 : first.band!.x1, how: 'unplaced' } };
}
