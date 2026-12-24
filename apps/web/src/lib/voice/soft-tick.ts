/**
 * THE SOFT TICK (lane 170, out of `capture-ritual.svelte.ts`). One short 660 Hz sine, the sound of the vowel take's pulse and of the test fry's
 * count-in. Its own audio context (never the capture session's), made and resumed inside a tap, because a context made later, from a timer,
 * may not run on iOS. Audio is optional: a failure anywhere here never blocks a take.
 */

/** The tick's pitch and envelope, as the vowel take has sounded them since N.203 lane 59. */
const TICK_HZ = 660;
export const TICK_PEAK = 0.12;
/**
 * The vowel take's level (Dann 2026-12-02 20:35: a level that carries over the singer's own voice). DESK DEFAULT, about 11 dB over the soft tick;
 * not yet heard over singing on a phone. The test fry's clicks lead in to silence and keep the soft level.
 */
export const TAKE_TICK_PEAK = 0.45;

export interface SoftTicks {
	/** Make or resume the context. Call it inside the tap. */
	prepare(): void;
	/** One tick, `delayS` seconds from now on the audio clock (0: now). */
	tick(delayS?: number): void;
	/** Close the context: any tick still scheduled is silenced. A later `prepare()` makes a new one. */
	close(): void;
}

export function createSoftTicks(enabled: () => boolean = () => true, peak = TICK_PEAK): SoftTicks {
	let ctx: AudioContext | undefined;

	function prepare() {
		if (!enabled()) return;
		try {
			if (!ctx || ctx.state === 'closed') ctx = new AudioContext();
			if (ctx.state === 'suspended') void ctx.resume();
		} catch {
			// Audio is optional.
		}
	}

	function tick(delayS = 0) {
		if (!enabled()) return;
		try {
			prepare();
			if (!ctx) return;
			const t0 = ctx.currentTime + Math.max(0, delayS);
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = 'sine';
			osc.frequency.value = TICK_HZ;
			gain.gain.setValueAtTime(0.0001, t0);
			gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
			gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
			osc.connect(gain).connect(ctx.destination);
			osc.start(t0);
			osc.stop(t0 + 0.1);
		} catch {
			// Audio is optional.
		}
	}

	function close() {
		try {
			void ctx?.close();
		} catch {
			// Already closed.
		}
		ctx = undefined;
	}

	return { prepare, tick, close };
}
