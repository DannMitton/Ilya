/**
 * melody-keep.ts: PROTOTYPE ONLY (open rulings, row 56), for `cloud-lane-213`. Turned on by `?keep=1`.
 *
 * MEASURED 2026-12-25: each time the singer comes back to MELODY, though nothing has changed, the pane lays its score out THREE
 * times. The first has neither the title's measured height nor the notation font, the second has the height, the third has both.
 * This keeps those three layouts and gives each back when its inputs are the same. A singer works on one song at a time, so three
 * are enough. A release would do better to start from the final height and font, and lay out once.
 *
 * The key is the inputs written out as text, so a changed note, key, voice, or language always misses. `generatedAt`, the time the
 * analysis was made, is left out: it is new on every visit and nothing on the page is drawn from it. The font is compared by
 * identity, because its prepared form is large and one object lives for the whole session.
 */
import { paginateMelody, type MelodyPages, type MelodyPagesInput } from './melody-pages';

const on = typeof location !== 'undefined' && new URLSearchParams(location.search).get('keep') === '1';

const KEPT = 3;
let kept: { key: string; prepared: unknown; pages: MelodyPages }[] = [];

const plain = (name: string, value: unknown): unknown =>
	name === 'generatedAt' ? undefined : value instanceof Set ? ['set', ...value] : value instanceof Map ? ['map', ...value] : value;

export function keptPages(input: MelodyPagesInput): MelodyPages {
	const { font, ...rest } = input;
	const key = JSON.stringify({ ...rest, family: font?.family }, plain);
	const hit = kept.find((k) => k.key === key && k.prepared === font?.prepared);
	const entry = hit ?? { key, prepared: font?.prepared, pages: paginateMelody(input) };
	kept = [entry, ...kept.filter((k) => k !== entry)].slice(0, KEPT);
	return entry.pages;
}

export const melodyPages = on ? keptPages : paginateMelody;
