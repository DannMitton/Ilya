/** Which verse each lyric line of an MNX part is (`mnx-parser.ts`). */

import type { ParseWarning } from './types';
import { forEachEvent, type MnxDocument, type MnxPart } from './mnx-shapes';

export interface VerseLines {
	verseOf: (lineId: string) => number;
	labelOf: (lineId: string) => string | undefined;
}

/**
 * Two stages (Patterson corrections, 2026-05-15).
 * STAGE 1: the maximum count of distinct lineIds on any single event decides
 * whether this is a verse structure at all. A maximum of 1 is a single lyric
 * line: every syllable is verse 1 regardless of how many lineIds appear.
 * STAGE 2: put the verse slots in order. lineIds are arbitrary per the MNX
 * spec, so never parse numbers out of them (the Patterson sample's four verses
 * were v2, v4, v6, v8).
 */
export function readVerseLines(doc: MnxDocument, part: MnxPart, warnings: ParseWarning[]): VerseLines {
	const seen: string[] = [];
	let maxLinesPerEvent = 0;
	forEachEvent(part, (item) => {
		const lines = item.lyrics?.lines;
		if (!lines || typeof lines !== 'object') return;
		const ids = Object.keys(lines);
		maxLinesPerEvent = Math.max(maxLinesPerEvent, ids.length);
		for (const id of ids) if (!seen.includes(id)) seen.push(id);
	});

	const order = maxLinesPerEvent > 1 ? orderLines(doc.global?.lyrics?.lineOrder, seen, warnings) : [];
	const lineMetadata = doc.global?.lyrics?.lineMetadata;
	return {
		verseOf: (lineId) => Math.max(order.indexOf(lineId) + 1, 1),
		labelOf: (lineId) => {
			const label = lineMetadata?.[lineId]?.label;
			return typeof label === 'string' && label.length > 0 ? label : undefined;
		},
	};
}

/** `global.lyrics.lineOrder` where the file has it (denigma always writes it, Patterson confirms), and the order of first appearance where not. */
function orderLines(rawOrder: unknown, seen: string[], warnings: ParseWarning[]): string[] {
	if (!Array.isArray(rawOrder) || !rawOrder.every((x) => typeof x === 'string')) {
		warnings.push({
			code: 'lineorder-missing',
			message: 'global.lyrics.lineOrder is absent; verse numbers use document order of first appearance.',
		});
		return seen;
	}
	// A lineId listed in lineOrder but never seen on an event (a verse slot in
	// Finale that nobody filled in) would claim a number and shift every real
	// verse after it. Number only the ids that occur.
	const listed = [...new Set((rawOrder as string[]).filter((id) => seen.includes(id)))];
	const unlisted = seen.filter((id) => !listed.includes(id));
	for (const id of unlisted) {
		warnings.push({
			code: 'verse-count-mismatch',
			message: `Lyric line '${id}' appears on events but not in global.lyrics.lineOrder; appended after the ordered lines.`,
		});
	}
	return [...listed, ...unlisted];
}
