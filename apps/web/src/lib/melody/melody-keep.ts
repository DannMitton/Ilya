/**
 * MELODY's last layouts, kept (open rulings, row 56).
 *
 * MEASURED 2026-12-25: each time the singer comes back to MELODY, though nothing has changed, the pane lays its score out THREE
 * times: before the title's height is known, with that height, and with the notation font. This module keeps those three layouts
 * and gives each one back when its inputs are the same. A singer works on one song at a time, so three are enough.
 *
 * A STALE PAGE IS WORSE THAN A SLOW ONE, so every doubt lays the page out again:
 * - The key is every input written out in full, with no list of fields to fall behind. A new field joins the key by itself.
 * - `undefined`, `NaN`, and the infinities are written as themselves, because JSON would drop them or turn them into null.
 * - An input that holds a function can't be compared, so that layout is never kept.
 * - The font and the dictionary are compared by identity: both are large, and each is one object for the whole session. The
 *   dictionary is an input that no caller passes. A later verse is transcribed inside `paginateMelody`, so a layout made before
 *   the dictionary arrived must not outlive its arrival. `loader.ts` gives every package its dictionary in one step.
 * One input is left out: `generatedAt`, the time the analysis was made. It is new on every visit, and the page doesn't draw it.
 *
 * The pages are shared between visits, so a caller must not change them.
 *
 * Agrees with: `melody-pages.ts` (the layout) and `MelodyPane.svelte` (the one caller).
 */
import { dictionaryInUse } from '@ilya/dictionary';
import { paginateMelody, type MelodyPages, type MelodyPagesInput } from './melody-pages';

interface Kept {
	key: string;
	prepared: unknown;
	dictionary: unknown;
	pages: MelodyPages;
}

const KEPT = 3;
let kept: Kept[] = [];

/** The inputs as text, or null when they hold something that text can't compare. */
function keyOf(input: MelodyPagesInput): string | null {
	const { font, analyzed, ...rest } = input;
	const { generatedAt: _madeAt, ...analysis } = analyzed;
	let comparable = true;
	const key = JSON.stringify({ ...rest, analysis, family: font?.family }, (_name, value: unknown) => {
		if (typeof value === 'function') comparable = false;
		if (value === undefined || (typeof value === 'number' && !Number.isFinite(value))) return `\u0000${value}`;
		if (value instanceof Set) return ['\u0000set', ...value];
		if (value instanceof Map) return ['\u0000map', ...value];
		return value;
	});
	return comparable ? key : null;
}

/** `paginateMelody`, or the layout it gave for these same inputs a moment ago. */
export function keptPages(input: MelodyPagesInput): MelodyPages {
	const key = keyOf(input);
	if (key === null) return paginateMelody(input);
	const prepared = input.font?.prepared;
	const dictionary = dictionaryInUse();
	const hit = kept.find((k) => k.key === key && k.prepared === prepared && k.dictionary === dictionary);
	const entry = hit ?? { key, prepared, dictionary, pages: paginateMelody(input) };
	kept = [entry, ...kept.filter((k) => k !== entry)].slice(0, KEPT);
	return entry.pages;
}
