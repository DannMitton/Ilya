/**
 * The take line's parts (N.203 lane 59 Step 3). The arithmetic moved to the shared progress line (`components/progress-line.ts`, lane 147);
 * this keeps VOICE's own parts and weights and the old names. Lane 60's test fry reuses it with three parts (Quiet, Breathe, Fry).
 */
import { TAKE_SECONDS } from './count-in';
import type { TakeProgress } from './capture-ritual.svelte';
import type { LineDots } from '$lib/components/progress-line';

export { partFills, overallPercent, type LinePart as TakePart } from '$lib/components/progress-line';

/** The vowel take's parts and weights (Dann 2026-11-15 18:54: Breathe = Shape, shorter; Sing = Fry, longer; DESK DEFAULT 2, 4, 2, 4 s). */
export const TAKE_WEIGHTS = { breathe: 2, sing: 4, shape: 2, fry: 4 } as const;
export type TakePartId = keyof typeof TAKE_WEIGHTS;
export const TAKE_PART_IDS: readonly TakePartId[] = ['breathe', 'sing', 'shape', 'fry'];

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
