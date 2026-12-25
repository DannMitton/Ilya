/**
 * What a scan's reading is as the song keeps it: the joined MusicXML, the reader's stamp, and where each system's lyric band stood.
 *
 * The reader makes it (`omr/stamp.ts`, `omr/words/kept-bands.ts`), the library stores it, and the Loupe opens the stored scan by it
 * (`score/bar-placement.ts`). A stored shape: a field may be added, and none is renamed or removed. Pure, with no import.
 */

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

/** A scan's reading, kept with the song: homr's joined MusicXML and the reader that made it. */
export interface KeptReading {
	musicXml: string;
	stamp: string;
	/**
	 * Row 181 step 3, ADDITIVE: where each voice system's lyric band stood on the scan's pages, as fractions (`kept-bands.ts`).
	 * A reading without it reads as before. The band's picture is not kept; it is cut from the stored scan when it is asked for.
	 */
	bands?: KeptSystem[];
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
