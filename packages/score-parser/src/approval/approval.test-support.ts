/**
 * What the two parser approval suites share: a parsed score made stable
 * enough to pin. Both suites normalize the same way because they call this.
 */

import type { ParsedScore } from '../types';

/** Every `syllable.id` in the score, in first-encountered order. */
export function syllableIdsInOrder(score: ParsedScore): string[] {
	const seen: string[] = [];
	for (const ev of score.vocalLine) {
		const id = ev.syllable?.id;
		if (id !== undefined && !seen.includes(id)) seen.push(id);
	}
	return seen;
}

/**
 * Replace every `syllable.id` with a stable `SYL_n` placeholder, n being
 * its position in `syllableIdsInOrder`. The only normalization this suite
 * performs (see either suite's header).
 */
export function normalizeSyllableIds(score: ParsedScore): ParsedScore {
	const order = syllableIdsInOrder(score);
	const map = new Map(order.map((id, i) => [id, `SYL_${i}`]));
	return {
		...score,
		vocalLine: score.vocalLine.map((ev) =>
			ev.syllable ? { ...ev, syllable: { ...ev.syllable, id: map.get(ev.syllable.id)! } } : ev,
		),
	};
}

/** Deterministic JSON: object keys sorted at every level. */
export function stableStringify(value: unknown): string {
	const sortKeys = (v: unknown): unknown => {
		if (Array.isArray(v)) return v.map(sortKeys);
		if (v !== null && typeof v === 'object') {
			const out: Record<string, unknown> = {};
			for (const k of Object.keys(v as object).sort()) {
				out[k] = sortKeys((v as Record<string, unknown>)[k]);
			}
			return out;
		}
		return v;
	};
	return JSON.stringify(sortKeys(value), null, 2) + '\n';
}
