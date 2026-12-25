/**
 * The take line's parts (N.203 lane 59 Step 3). The arithmetic moved to the shared progress line (`components/progress-line.ts`, lane 147);
 * this keeps VOICE's own parts and weights and the old names. Lane 60's test fry reuses it with three parts (Quiet, Breathe, Fry).
 */
import { TAKE_SECONDS } from './count-in';
import type { TakeProgress } from './capture-ritual.svelte';
import type { LineDots } from '$lib/components/progress-line';

export { partFills, overallPercent, type LinePart as TakePart } from '$lib/components/progress-line';

/**
 * The vowel take's parts and weights (Dann 2026-11-15 18:54: Breathe = Shape, shorter; Sing = Fry, longer; DESK DEFAULT 2, 4, 2, 4 s). Two more fry
 * samples stand at the end of the line (Dann 2026-12-16 05:07 UTC, "Just add two more progrress stripes to the end"), each after a short silent
 * part of its own, in which she keeps the vowel's shape. The silent parts carry no name: the cue says what to do in them.
 */
export const TAKE_WEIGHTS = { breathe: 2, sing: 4, shape: 2, fry: 4, rest2: 2, fry2: 4, rest3: 2, fry3: 4 } as const;
export type TakePartId = keyof typeof TAKE_WEIGHTS;
export const TAKE_PART_IDS: readonly TakePartId[] = ['breathe', 'sing', 'shape', 'fry', 'rest2', 'fry2', 'rest3', 'fry3'];
/** The line's part for fry sample `n` (1 to 3), and for the silence before it. */
export const FRY_PARTS = ['fry', 'fry2', 'fry3'] as const satisfies readonly TakePartId[];
export const REST_PARTS = ['shape', 'rest2', 'rest3'] as const satisfies readonly TakePartId[];

/** A part's name under the line (an i18n key), or null for a silent part between two samples. */
export function takePartKey(id: TakePartId): string | null {
	if (id === 'rest2' || id === 'rest3') return null;
	return id === 'fry2' || id === 'fry3' ? 'capture.part.fry' : `capture.part.${id}`;
}

/** What a screen reader hears for the part the take is in: its name, with the count on a fry sample; a silent part is Shape. */
export function takePartSpoken(id: TakePartId): { key: string; vars?: { n: number } } {
	const n = (FRY_PARTS as readonly string[]).indexOf(id) + 1;
	if (n > 0) return { key: 'capture.part.fryOf', vars: { n } };
	return { key: takePartKey(id) ?? 'capture.part.shape' };
}

/**
 * The take's dots (Dann 2026-12-02 20:32, "each dot getting a click"; 20:35, the dots run through all four phases): one for each second of each
 * part, lit as that second begins, which is when its tick sounds. Fry's dots light in silence. While the line waits for steady fry the next dot
 * stays dark, so it lights when the sweep starts. The small allowance (a fiftieth of a second-long beat) keeps a timer that fires a few
 * milliseconds early from leaving its own dot dark.
 */
export function takeDots(take: TakeProgress | null): Record<TakePartId, LineDots> {
	const at = take ? TAKE_PART_IDS.indexOf(take.part) : -1;
	const lit = (id: TakePartId, i: number): number => {
		const n = TAKE_SECONDS[id];
		if (!take || i > at) return 0;
		if (i < at) return n;
		const beats = take.within * n;
		return Math.min(n, take.holding ? Math.ceil(beats) : Math.floor(beats + 0.02) + 1);
	};
	return Object.fromEntries(TAKE_PART_IDS.map((id, i) => [id, { count: TAKE_SECONDS[id], lit: lit(id, i) }])) as Record<TakePartId, LineDots>;
}
