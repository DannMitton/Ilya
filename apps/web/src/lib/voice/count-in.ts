/**
 * The take's first eight seconds, before the fry: Breathe (2 s), Sing (4 s), Shape (2 s), with a tick at the start of each second. Then the fry
 * begins, with no tick, and the session listens.
 *
 * Dann's words: 2026-11-15 18:54, "Can the Breath and Keep the shape segments be the same shorter length while the Sing and Fry match a
 * lottle longer?" (DESK DEFAULT 2, 4, 2, 4 s); 2026-11-16 00:42, "The three two one coun tdown is misleading" (the spoken count leaves the
 * take; Breathe is named). 2026-12-02 20:35: the pulse sounds in every phase except the fry, and the progress dots run through all four. The sung vowel still sets the vocal tract; nothing is captured until the fry step.
 *
 * Kept out of the component so the order and the intervals are testable without mounting it.
 */

/** DESK DEFAULT 2026-11-16: the breath before the sung vowel. */
export const BREATHE_MS = 2000;
/** The sung vowel. */
export const SING_MS = 4000;
/** The moment between the sung vowel and the fry: the singer is silent, the ticks go on (was 3 s; the pause line is shorter now, "Stop. Maintain that shape, silently."). */
export const SHAPE_MS = 2000;
/**
 * The breath between the take's two frys. It is longer than Breathe, because the singer also takes in `capture.cue.rest`: thirteen words in English and fourteen in French,
 * about 3.5 s to read and 4 to 5 s for a screen reader to say, which must be over before the fry is measured. JUDGEMENT; no singer has timed it yet. Where it proves short, lengthen it: the sentence is Dann's and stays whole.
 */
export const REST_MS = 5000;
/** One tick a second through Breathe, Sing, Shape, and the breath between the frys. */
export const TICK_MS = 1000;

/**
 * The seconds in each part of the take: the ticks and the dots both read these, so a dot always lights with a tick. Fry has dots and NO tick:
 * capture begins at the fry, and 660 Hz lies inside the band where the engine looks for fR1, so a tick there could be read as the singer's voice.
 * Fry's four are its 1 s wait for steady fry and its 3 s sweep (`capture-ritual.svelte.ts`; a test holds the two together).
 */
export const TAKE_SECONDS = { breathe: BREATHE_MS / TICK_MS, sing: SING_MS / TICK_MS, shape: SHAPE_MS / TICK_MS, fry: 4, breathe2: REST_MS / TICK_MS, fry2: 4 } as const;

export type CountInStep = 'breathe' | 'sing' | 'tick' | 'shape' | 'fry';

const ticksFrom = (start: number, count: number) => Array.from({ length: count }, (_, k) => ({ at: start + k * TICK_MS, step: 'tick' as const }));

/** When each step fires, in ms from the tap. `fry` is where capture begins. A `tick` fires at the start of each second before the fry (0 to 7 s), after its part's own step. */
export const COUNT_IN: readonly { at: number; step: CountInStep }[] = [
	{ at: 0, step: 'breathe' },
	...ticksFrom(0, TAKE_SECONDS.breathe),
	{ at: BREATHE_MS, step: 'sing' },
	...ticksFrom(BREATHE_MS, TAKE_SECONDS.sing),
	{ at: BREATHE_MS + SING_MS, step: 'shape' },
	...ticksFrom(BREATHE_MS + SING_MS, TAKE_SECONDS.shape),
	{ at: BREATHE_MS + SING_MS + SHAPE_MS, step: 'fry' }
];

/**
 * Runs the count-in. Breathe and its first tick fire at once, as the tap's own answer; the rest go through `after`, so whoever owns the timers can
 * cancel them all.
 */
export function runCountIn(onStep: (step: CountInStep) => void, after: (ms: number, fn: () => void) => void): void {
	for (const { at, step } of COUNT_IN) {
		if (at === 0) onStep(step);
		else after(at, () => onStep(step));
	}
}

/** The breath between the two frys of a take: a tick each second, the first at once, then `fry` when the singer begins again. */
export function runRest(onStep: (step: 'tick' | 'fry') => void, after: (ms: number, fn: () => void) => void, restMs: number = REST_MS): void {
	onStep('tick');
	for (let ms = TICK_MS; ms < restMs; ms += TICK_MS) after(ms, () => onStep('tick'));
	after(restMs, () => onStep('fry'));
}

/**
 * THE TEST FRY'S COUNT-IN (Dann 2026-12-19 19:03 UTC: "a visual warning and maybe a click countdown"). Breathe (`READINESS_PREP_MS`,
 * 3.0 s) carries three soft clicks, one at the start of each of its seconds, and three dots on the line that light with them. The fry begins on
 * the fourth beat, which has no click, so no click lands in the window the engine measures. The count is unspoken and unnumbered (the spoken
 * "Three. Two. One." left the takes on 2026-11-16 as misleading).
 */
export const READINESS_CLICKS = 3;
/** One click a second through Breathe. */
const READINESS_CLICK_MS = 1000;
/** When each click sounds, in ms from the start of Breathe: 0, 1000, 2000. */
export const READINESS_CLICK_TIMES: readonly number[] = Array.from({ length: READINESS_CLICKS }, (_, k) => k * READINESS_CLICK_MS);

/**
 * How many dots are lit `elapsedMs` into Breathe: one at its start, then one more at each click, never more than three. Before Breathe (negative)
 * none is lit.
 */
export function readinessDotsLit(elapsedMs: number): number {
	if (!(elapsedMs >= 0)) return 0;
	return Math.min(READINESS_CLICKS, Math.floor(elapsedMs / READINESS_CLICK_MS) + 1);
}
