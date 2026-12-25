/**
 * The page's systems as the Loupe counts them (strophic lane A follow-up, fix 2).
 *
 * The Loupe tag prints "system S of T". Each system on the page is one entry, in document order: a system that holds notated
 * bars carries `data-system` and gives the range of them; a system of later-pass bars only carries `data-verse-system`
 * (`render-seam.ts`) and holds no notated bar, so it takes the range -1 to -1, which no measure falls in. It is still a
 * system on the page, so S and T count it. `loupe.ts` owns `parseSystemRange` and `systemIndexOf`, which read these ranges.
 */
import { derivedId } from '@ilya/score-parser';
import { parseSystemRange, systemIndexOf, type SystemRange } from './loupe';
import type { LoupeRenderBundle } from './loupe-render-bundle';

/** One entry per system element, each given as its `data-system` value, or null where it has none (a later-pass-only system). */
export function pageSystemRanges(systems: ReadonlyArray<string | null>): SystemRange[] {
	const out: SystemRange[] = [];
	for (const own of systems) {
		const r = own === null ? { fromMeasure: -1, toMeasure: -1 } : parseSystemRange(own);
		if (r) out.push(r);
	}
	return out;
}

/**
 * Which system holds the measure in the verse being corrected, zero-based: a later verse's copies carry `data-verse-hit`, often on
 * another system than verse 1's notes. A measure with no copy in that verse is where it is notated.
 */
export function pageSystemOf(
	page: Pick<Element, 'querySelectorAll'>,
	ranges: readonly SystemRange[],
	measureIndex: number,
	bundle: Pick<LoupeRenderBundle, 'place' | 'readingScore'> | null,
): number {
	const place = bundle?.place ?? 1;
	if (bundle && place > 1) {
		const copies = new Set(bundle.readingScore.vocalLine.filter((ev) => ev.measureIndex === measureIndex).map((ev) => derivedId(ev.id, place)));
		const at = [...page.querySelectorAll('[data-system], [data-verse-system]')].findIndex((s) => [...s.querySelectorAll('[data-verse-hit]')].some((h) => copies.has(h.getAttribute('data-verse-hit')!)));
		if (at >= 0) return at;
	}
	return systemIndexOf(ranges, measureIndex);
}
