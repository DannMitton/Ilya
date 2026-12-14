/**
 * The take line's parts (N.203 lane 59 Step 3). The arithmetic moved to the shared progress line (`components/progress-line.ts`, lane 147);
 * this keeps VOICE's own parts and weights and the old names. Lane 60's test fry reuses it with three parts (Quiet, Breathe, Fry).
 */
export { partFills, overallPercent, type LinePart as TakePart } from '$lib/components/progress-line';

/** The vowel take's parts and weights (Dann 2026-11-15 18:54: Breathe = Shape, shorter; Sing = Fry, longer; DESK DEFAULT 2, 4, 2, 4 s). */
export const TAKE_WEIGHTS = { breathe: 2, sing: 4, shape: 2, fry: 4 } as const;
export type TakePartId = keyof typeof TAKE_WEIGHTS;
export const TAKE_PART_IDS: readonly TakePartId[] = ['breathe', 'sing', 'shape', 'fry'];
