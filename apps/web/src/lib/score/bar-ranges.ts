/**
 * Runs of the song's bars, and how a sentence names them. The banner lists the bars Ilya could not read, and each bar number there is a
 * link (row 181 step 6; Dann 2026-11-04 12:02 item 8: "the banner that lists the bars Ilya could not read makes each bar number tappable").
 *
 * A piece that is a bar number carries the bar; the words and commas between do not. A range of two numbers has two links, the first
 * and the last bar (the bars between are reached with Next). Pure.
 */
import type { Language } from '$lib/i18n';
import type { RunEvent } from '$lib/text/poem-join-wire';
import { listSep, rangeWord } from '$lib/phrasing';

/** A run of bars, first and last, both inclusive and both the song's numbers. */
export type BarRange = readonly [number, number];

export interface BarPiece {
	text: string;
	/** The bar this piece links to; absent for the words and punctuation between. */
	bar?: number;
}

/** «4, 9 to 12, and 39» or «4, 9 à 12 et 39», piece by piece: a range of one bar is the bar alone; no comma before «et». */
export function barPieces(ranges: readonly BarRange[], language: Language): BarPiece[] {
	const out: BarPiece[] = [];
	const push = (piece: BarPiece): void => void out.push(piece);
	ranges.forEach(([a, b], i) => {
		if (i > 0) push({ text: listSep(i, ranges.length, language) });
		push({ text: String(a), bar: a });
		if (b !== a) {
			push({ text: rangeWord(language) });
			push({ text: String(b), bar: b });
		}
	});
	return out;
}

/** The same, as one line of text. */
export const barsText = (ranges: readonly BarRange[], language: Language): string =>
	barPieces(ranges, language)
		.map((piece) => piece.text)
		.join('');

/** Every bar the ranges name, once each, in order: the walk's list (`Bar 14, 1 of 3`). */
export function barsOf(ranges: readonly BarRange[]): number[] {
	const out: number[] = [];
	for (const [a, b] of ranges) for (let bar = a; bar <= b; bar++) if (!out.includes(bar)) out.push(bar);
	return out;
}

/** The parts of the page's ingested score that say which bars were read. */
export interface IngestedLend {
	result: {
		score: { vocalLine: readonly RunEvent[]; measures: readonly { index: number; number: string }[] };
		warnings: readonly { code: string; bars?: readonly BarRange[] }[];
	};
}

/** The bars whose words were read only in part, as the banner lists them. */
export const unreadBarsOf = (ingested: IngestedLend | null): readonly BarRange[] => ingested?.result.warnings.find((w) => w.code === 'words-partly-read')?.bars ?? [];
