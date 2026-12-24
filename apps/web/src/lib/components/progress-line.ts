/**
 * The progress line's arithmetic (lane 147), kept out of the component so a test reads it without mounting anything. It began as VOICE's take
 * line (N.203 lane 59 Step 3, `voice/take-line.ts`): a list of named parts with weights; the wait is in one of them, a fraction of the way
 * through it. Score reads, the model download, and the dictionary's first load use it too (Dann 2026-12-14 05:46 UTC, "Named parts").
 */
export interface LinePart {
	id: string;
	label: string;
	/** Proportion of the whole line: 2, 4, 2, 4 for a vowel's take; 1 for each page of a score. */
	weight: number;
}

/** A part's dots, above its track: `count` of them, the first `lit` filled, joined by a thin wire. */
export interface LineDots {
	count: number;
	lit: number;
}

/** The five hues the line takes: the track is the hue's `-desk`, the fill its `-jewel`. */
export type LineTone = 'sage' | 'lavender' | 'rose' | 'cobalt' | 'ochre';

/** Where each part's fill stands, 0 to 1: full before the current part, `within` in it, empty after. */
export function partFills(parts: readonly LinePart[], current: string | null, within: number): number[] {
	const at = current === null ? -1 : parts.findIndex((p) => p.id === current);
	const w = Math.min(1, Math.max(0, within));
	return parts.map((_, i) => (at < 0 ? 0 : i < at ? 1 : i === at ? w : 0));
}

/** The whole line's progress, 0 to 100 (the progressbar's value). */
export function overallPercent(parts: readonly LinePart[], current: string | null, within: number): number {
	const total = parts.reduce((s, p) => s + p.weight, 0);
	if (total <= 0) return 0;
	const fills = partFills(parts, current, within);
	return Math.round((parts.reduce((s, p, i) => s + p.weight * fills[i], 0) / total) * 100);
}

/**
 * Equal parts placed from one overall fill, 0 to 1: the current part is the first one not yet full, and how far into it. A score read keeps one
 * number that only rises, and its pages are drawn from it.
 */
export function placeFill(parts: readonly LinePart[], fill: number): { current: string | null; within: number } {
	if (parts.length === 0) return { current: null, within: 0 };
	const f = Math.min(1, Math.max(0, fill)) * parts.length;
	const i = Math.min(parts.length - 1, Math.floor(f));
	return { current: parts[i].id, within: f - i };
}

/**
 * The grid's columns. `whole`: every part is at least as wide as its own label, so a narrow part grows past its share rather than clip its
 * word (VOICE: French labels stay whole at 390 px). `shrink`: parts keep their share and a label too long for it ends in an ellipsis (pages).
 */
export function lineColumns(parts: readonly LinePart[], columns: 'whole' | 'shrink'): string {
	const min = columns === 'whole' ? 'min-content' : '0';
	return parts.map((p) => `minmax(${min}, ${p.weight}fr)`).join(' ');
}
