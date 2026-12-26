/**
 * What a bar is called: the number the score prints on it, never `index + 1`
 * where the score says otherwise. A bar with no printed number, or a blank one
 * (a pickup may carry `''`), is called by its place.
 *
 * Every message, list, and label that names a bar asks here, so two screens can
 * never call one bar by two names (N.204, entry 14).
 */
import type { Measure } from './types';

export function barNumberOf(score: { readonly measures: readonly Measure[] } | null | undefined, index: number): string {
	const measures = score?.measures ?? [];
	const m = measures[index]?.index === index ? measures[index] : measures.find((x) => x.index === index);
	return m?.number?.trim() ? m.number : String(index + 1);
}
