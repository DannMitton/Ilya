/**
 * Which notes the print joins with a beam, found in the page's ink.
 *
 * In vocal music engraved the older way, a beam joins the notes of ONE syllable, and a note with a syllable of its own has its own flag. homr
 * writes no beam, and it misses slurs, so a melisma of seven notes under one beam looked like seven notes that each want a syllable
 * (Mussorgsky, «Где ты, звёздочка», bar 5).
 *
 * HOW. Between two neighbouring heads a beam is a thick straight stroke, level or sloping, dark in every column. A staff line, a slur, a
 * bracket, and a hairpin are thinner.
 *
 * Pure.
 */
import type { GreyPage } from '../grey-page';
import { linesBeyond, type Staff } from '../staff-geometry';
import { median } from '$lib/median';

/** The measures, in staff spaces, but for the shares and slopes. JUDGEMENT, tried on 38 scanned and typeset songs (2026-12-28). */
const BEAM = {
	/** The thinnest stroke that is a beam. */
	thick: 0.33,
	/** And it is this many times as thick as the staff's own lines, which a bold print sets thick. */
	overLines: 1.8,
	/** How much of each head, from its middle, is not looked at: the stem stands there. */
	head: 0.75,
	/** How far above the staff's top line and below its bottom line a beam stands. */
	reach: 4,
	/** The steepest beam, as a rise over a run. */
	slope: 0.7,
	/** The share of the columns that must be dark. */
	share: 0.94,
};

/** How thick the staff's lines are printed between two columns, in pixels: the middle one of the dark runs that stand on them. */
function lineThickness(page: GreyPage, ink: number, staff: Staff, x0: number, x1: number): number {
	const runs: number[] = [];
	for (let x = x0; x <= x1; x++)
		for (const line of linesBeyond(staff, x)) {
			const dark = (y: number): boolean => y >= 0 && y < page.height && page.data[y * page.width + x] < ink;
			const y = [0, -1, 1].map((d) => Math.round(line) + d).find(dark);
			if (y === undefined) continue;
			let [from, to] = [y, y];
			while (dark(from - 1)) from--;
			while (dark(to + 1)) to++;
			runs.push(to - from + 1);
		}
	return runs.length > 0 ? median(runs) : 0;
}

/** Is there a beam between the heads at `a` and `b`, the left one first? */
export function beamBetween(page: GreyPage, ink: number, staff: Staff, a: number, b: number): boolean {
	const space = staff.space;
	const cut = Math.min(BEAM.head * space, (b - a) * 0.3);
	const [x0, x1] = [Math.ceil(a + cut), Math.floor(b - cut)];
	if (x1 - x0 < 3) return false;
	const lines = linesBeyond(staff, (x0 + x1) / 2);
	const top = Math.max(0, Math.round(lines[0] - BEAM.reach * space));
	const foot = Math.min(page.height - 1, Math.round(lines[4] + BEAM.reach * space));
	const height = foot - top + 1;
	const width = x1 - x0 + 1;
	// 1 where a pixel is in a dark run as thick as a beam.
	const thick = new Uint8Array(width * height);
	const least = Math.max(BEAM.thick * space, BEAM.overLines * lineThickness(page, ink, staff, x0, x1));
	for (let c = 0; c < width; c++) {
		for (let r = 0, from = -1; r <= height; r++) {
			const dark = r < height && page.data[(top + r) * page.width + x0 + c] < ink;
			if (dark && from < 0) from = r;
			if (!dark && from >= 0) {
				if (r - from >= least) for (let k = from; k < r; k++) thick[k * width + c] = 1;
				from = -1;
			}
		}
	}
	const steps = Math.max(1, Math.round(2 * BEAM.slope * width / Math.max(2, least / 2)));
	for (let s = 0; s <= steps; s++) {
		const rise = (-1 + (2 * s) / steps) * BEAM.slope;
		for (let r = 0; r < height; r += Math.max(1, Math.floor(least / 3))) {
			let dark = 0;
			let missing = 0;
			for (let c = 0; c < width && missing <= (1 - BEAM.share) * width; c++) {
				const y = Math.round(r + rise * (c - width / 2));
				if (y >= 0 && y < height && thick[y * width + c]) dark++;
				else missing++;
			}
			if (dark >= BEAM.share * width) return true;
		}
	}
	return false;
}
