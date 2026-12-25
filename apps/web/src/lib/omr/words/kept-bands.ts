/**
 * Where each system's lyric band stood, kept with the reading (row 181, step 3; Dann 2026-11-04 10:12 items 1 and 8, and
 * 10:26: proportions, not fixed pixels; Fable's review amendments 12 and 13).
 *
 * The band's PICTURE is not kept. The scan is already kept byte for byte beside the reading (`CONTRACT.md` §8, the second
 * exception), so the Loupe's aperture can show the stored page, positioned by these numbers, when the Loupe opens (lane A: nothing is cut). What is new to keep is a few
 * numbers: for each voice system of each page, its place, its bars, why it took no words (if it took none), and the band as
 * FRACTIONS of the page, so that they hold at any dpi the page is rendered at again.
 *
 * This file makes the numbers. Their stored shape is `library/kept-reading.ts`; where the Loupe opens on them is `score/bar-placement.ts`. Pure.
 */
import type { BandFractions, BarExtent } from '$lib/library/kept-reading';

/** A bar's strip starts this many staff spaces left of its first note, where the print's first syllable may stand. JUDGEMENT, not measured. */
const BAR_LEAD = 1.5;
/** The last bar of a system ends this many staff spaces right of its last note, where its last syllable and extender end. JUDGEMENT, not measured. */
const BAR_TAIL = 4;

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
