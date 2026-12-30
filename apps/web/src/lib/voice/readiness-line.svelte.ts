/**
 * THE TEST FRY'S LINE (out of `CalibrationWizard.svelte`, which is at its size ceiling). The clock behind the Quiet, Breathe, Fry line on
 * the Getting ready screen: how far through the current part (`within`), the dots lit on Breathe (`beatsLit`), and the count-in's clicks. It owns
 * no step: the wizard says when each part begins.
 *
 * Dann 2026-12-19 19:03 UTC: "still feels abrupt ... a visual warning and maybe a click countdown ... signalling the breather portion active on the
 * progress bars". So: Quiet fills toward 90 % over the engine's settle and room window, then pulses until `onQuiet` (it no longer pulses an empty
 * fill); Breathe carries three clicks and three dots (`count-in.ts`); the fry begins on the fourth, silent beat.
 */
import { READINESS_CAPTURE_MS, READINESS_PREP_MS } from './engine/readiness';
import { READINESS_CLICK_TIMES, readinessDotsLit } from './count-in';
import { createSoftTicks, type SoftTicks } from './soft-tick';

/** Quiet fills toward this, then pulses: the engine's 0.25 s settle and 1.0 s room window (`engine/live.ts` QUIET_SETTLE_S, QUIET_S). */
const QUIET_FILL_TO = 0.9;
const QUIET_FILL_MS = 1250;
/** The time a singer has to stop before the room is measured again (`engine/live.ts`, QUIET_AGAIN_S). */
const QUIET_AGAIN_MS = 500;

export interface ReadinessLine {
	readonly within: number;
	readonly beatsLit: number;
	/** Quiet has filled as far as it goes and waits on the room: the line pulses. */
	readonly waiting: boolean;
	/** Inside the Start tap: make the clicks' context, and start Quiet's fill. */
	quiet(): void;
	/** At `onQuietAgain`: Quiet's fill starts again. The clicks' context is the tap's, and stays. */
	quietAgain(): void;
	/** At `onQuiet`: Breathe, counted, then `onFry` and the Fry part's 3.0 s. */
	countIn(onFry: () => void): void;
	/** Stop the clock and silence the clicks. `within` is left as it is; `at` sets it. */
	stop(at?: number): void;
	destroy(): void;
}

export function createReadinessLine(ticks: SoftTicks = createSoftTicks()): ReadinessLine {
	let within = $state(0);
	let beatsLit = $state(0);
	let raf = 0;

	const cancelRaf = () => {
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
	};
	/** One part over `ms`, filling to `to`, then `done`; `each` sees the elapsed ms. */
	function ramp(ms: number, to: number, done?: () => void, each?: (elapsed: number) => void) {
		cancelRaf();
		const t0 = performance.now();
		const step = (t: number) => {
			// A frame's timestamp is when the frame began, which can come before `t0`: clamped, or the first dot goes out for a frame
			// (desk, N.325 live check, 2026-12-20).
			const elapsed = Math.max(0, t - t0);
			each?.(elapsed);
			within = Math.min(to, (elapsed / ms) * to);
			if (within < to) raf = requestAnimationFrame(step);
			else {
				raf = 0;
				done?.();
			}
		};
		raf = requestAnimationFrame(step);
	}

	return {
		get within() {
			return within;
		},
		get beatsLit() {
			return beatsLit;
		},
		get waiting() {
			return within >= QUIET_FILL_TO;
		},
		quiet() {
			ticks.close();
			ticks.prepare(); // inside the tap, so the clicks can sound on iOS
			beatsLit = 0;
			within = 0;
			ramp(QUIET_FILL_MS, QUIET_FILL_TO);
		},
		quietAgain() {
			ramp(QUIET_FILL_MS + QUIET_AGAIN_MS, QUIET_FILL_TO);
		},
		countIn(onFry) {
			within = 0;
			beatsLit = 1;
			// On the audio clock, from the context made in the tap (a context made now, from the engine's callback, may not run on iOS).
			for (const at of READINESS_CLICK_TIMES) ticks.tick(at / 1000);
			ramp(
				READINESS_PREP_MS,
				1,
				() => {
					beatsLit = 0;
					within = 0;
					onFry();
					ramp(READINESS_CAPTURE_MS, 1);
				},
				(elapsed) => {
					beatsLit = readinessDotsLit(elapsed);
				}
			);
		},
		stop(at) {
			cancelRaf();
			beatsLit = 0;
			ticks.close(); // a click still scheduled is silenced with its context
			if (at !== undefined) within = at;
		},
		destroy() {
			cancelRaf();
			ticks.close();
		}
	};
}
