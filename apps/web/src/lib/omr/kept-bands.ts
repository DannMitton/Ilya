/**
 * Where each system's lyric band stood, kept with the reading (row 181, step 3; Dann 2026-11-04 10:12 items 1 and 8, and
 * 10:26: proportions, not fixed pixels; Fable's review amendments 12 and 13).
 *
 * The band's PICTURE is not kept. The scan is already kept byte for byte beside the reading (`CONTRACT.md` §8, the second
 * exception), so the Loupe's aperture can show the stored page, positioned by these numbers, when the Loupe opens (lane A: nothing is cut). What is new to keep is a few
 * numbers: for each voice system of each page, its place, its bars, why it took no words (if it took none), and the band as
 * FRACTIONS of the page, so that they hold at any dpi the page is rendered at again.
 *
 * Pure. It imports one constant, `MARGIN`, from `underlay-band.ts` (itself pure); the reading's stamp (`stamp.ts`) and the song (`underlay-song.ts`) both import this.
 */
import { MARGIN } from './underlay-band';

/** A band as fractions of its page: `x0`, `x1` over the page's width, `y0`, `y1` over its height; `space` is the system's staff space over the page's height. */
export interface BandFractions {
	x0: number;
	x1: number;
	y0: number;
	y1: number;
	space: number;
}

/** Why a system took no words: `null` where it did. */
export type SystemWhy = null | 'no ink' | 'no Russian row' | 'no band';

/**
 * One voice system of one page of the scan, as the reading found it (amendment 12). The join reads option C's inputs from this,
 * never from the banner's merged ranges; the Loupe reads `band` and `foot` to place its aperture.
 */
export interface KeptSystem {
	/** 1-based page of the stored scan (a picture is page 1). A cover left out of the song does not shift it. */
	page: number;
	/** 1-based, top to bottom among the page's voice systems. */
	system: number;
	/** The song's first and last bar of it. */
	bars: readonly [number, number];
	why: SystemWhy;
	/** The band; absent where the system had none (`why` is `'no band'`). */
	band?: BandFractions;
	/** Where each bar of the system stands across the page, as fractions of its width (row 181 step 6: the strip is cut to the bar). Absent in a reading kept before step 6. */
	barXs?: BarExtent[];
	/**
	 * Where the system's lowest lyric row ends, as a fraction of the page's height (lane A step 2). ADDITIVE and optional: a reading
	 * kept before it has none, and the Loupe then falls back to the band (`UNDERLAY_READER` is not bumped, so such a reading is never
	 * re-read, `restore.ts:53`). Absent too where the system had no row.
	 */
	foot?: number;
}

/** One bar's horizontal extent across its page, as fractions of the page's width; `bar` is the song's. */
export interface BarExtent {
	bar: number;
	x0: number;
	x1: number;
}

/** A bar's strip starts this many staff spaces left of its first note, where the print's first syllable may stand. JUDGEMENT, not measured. */
export const BAR_LEAD = 1.5;
/** The last bar of a system ends this many staff spaces right of its last note, where its last syllable and extender end. JUDGEMENT, not measured. */
export const BAR_TAIL = 4;

/**
 * Where each bar of a system stands across the page, from its notes' x (the ink: `CONTRACT.md` §0.2, a position from evidence).
 * A bar begins `BAR_LEAD` spaces left of its first note and ends where the next bar in the system begins; the last ends
 * `BAR_TAIL` spaces right of its last note. Both are kept inside the band. Bars are the page's own numbers here; the song
 * adds its offset (`underlay-song.ts`).
 */
export function barExtents(notes: readonly { x: number; bar: number }[], space: number, band: { x0: number; x1: number }, width: number): BarExtent[] {
	if (!(width > 0) || notes.length === 0) return [];
	const byBar = new Map<number, number[]>();
	for (const n of notes) byBar.set(n.bar, [...(byBar.get(n.bar) ?? []), n.x]);
	const bars = [...byBar.entries()].map(([bar, xs]) => ({ bar, first: Math.min(...xs), last: Math.max(...xs) })).sort((a, b) => a.first - b.first);
	return bars.map((b, i) => {
		const start = Math.max(band.x0, b.first - BAR_LEAD * space);
		const end = Math.min(band.x1, i + 1 < bars.length ? Math.max(start + 1, bars[i + 1].first - BAR_LEAD * space) : b.last + BAR_TAIL * space);
		return { bar: b.bar, x0: fixed(clamp01(start / width)), x1: fixed(clamp01(end / width)) };
	});
}

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
/** Five decimals: under a fiftieth of a pixel on a page of 3,500, and a stored band of about 100 bytes, not 170. */
const fixed = (n: number): number => Math.round(n * 1e5) / 1e5;

/**
 * The lowest foot among a system's lyric rows, as a fraction of the page's height: a row's foot is its top on the page (`offsetY`)
 * plus the height of the crop that was framed (`transform.height`, `underlay-frame.ts`). Null where there is no row or the page has no height.
 */
export function rowsFoot(rows: readonly { offsetY: number; transform: { height: number } }[], pageHeight: number): number | null {
	if (!(pageHeight > 0) || rows.length === 0) return null;
	return fixed(clamp01(Math.max(...rows.map((r) => r.offsetY + r.transform.height)) / pageHeight));
}

/** A band in page pixels as fractions of the page. Null where the page has no size. */
export function bandFractions(band: { x0: number; x1: number; y0: number; y1: number }, staffSpace: number, width: number, height: number): BandFractions | null {
	if (!(width > 0) || !(height > 0)) return null;
	return { x0: fixed(clamp01(band.x0 / width)), x1: fixed(clamp01(band.x1 / width)), y0: fixed(clamp01(band.y0 / height)), y1: fixed(clamp01(band.y1 / height)), space: fixed(staffSpace / height) };
}

/** The band's rectangle in the pixels of a page `width` by `height`: edges floored and ceiled outward, inside the page. Null where it holds no pixel. */
export function bandRect(band: BandFractions, width: number, height: number): { x: number; y: number; width: number; height: number } | null {
	const x0 = Math.max(0, Math.floor(band.x0 * width));
	const x1 = Math.min(width, Math.ceil(band.x1 * width));
	const y0 = Math.max(0, Math.floor(band.y0 * height));
	const y1 = Math.min(height, Math.ceil(band.y1 * height));
	return x1 > x0 && y1 > y0 ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : null;
}

/** True where the value is a `KeptSystem` list the reading can carry (every field the right shape); a malformed list is read as no list. */
export function isKeptSystems(value: unknown): value is KeptSystem[] {
	if (!Array.isArray(value)) return false;
	const num = (n: unknown): boolean => typeof n === 'number' && Number.isFinite(n);
	return value.every((s) => {
		if (typeof s !== 'object' || s === null) return false;
		const k = s as Record<string, unknown>;
		const bars = k.bars;
		const band = k.band as Record<string, unknown> | undefined;
		return (
			num(k.page) &&
			num(k.system) &&
			Array.isArray(bars) &&
			bars.length === 2 &&
			num(bars[0]) &&
			num(bars[1]) &&
			(k.why === null || k.why === 'no ink' || k.why === 'no Russian row' || k.why === 'no band') &&
			(band === undefined || (typeof band === 'object' && band !== null && ['x0', 'x1', 'y0', 'y1', 'space'].every((f) => num(band[f])))) &&
			(k.foot === undefined || num(k.foot)) &&
			(k.barXs === undefined || (Array.isArray(k.barXs) && k.barXs.every((b: unknown) => typeof b === 'object' && b !== null && num((b as BarExtent).bar) && num((b as BarExtent).x0) && num((b as BarExtent).x1))))
		);
	});
}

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
