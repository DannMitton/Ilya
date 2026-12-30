/**
 * THE TEST FRY (wizard spec v1 §2 Phase 1; Dann 2026-11-16 00:31 to 00:35): the Getting ready screen's one run, from Start to a verdict. It holds which step the screen
 * shows and nothing the screen says. The line's clock is `readiness-line.svelte.ts`, the numbers are `engine/readiness.ts`, and the verdict is
 * `readiness-view.ts`: accepted only when a fry was heard AND the detector accepted it. A refusal offers Try again and Continue: the gate never blocks.
 *
 * Nothing listens until Start. The ratio needs a quiet reference and a fry is not quiet, so Quiet comes first, and it lasts until the engine's
 * `onQuiet` (on a first run that includes the browser's permission prompt).
 */
import type { CaptureSession } from './engine/session';
import type { ReadinessRecord } from './profileStore';
import { createReadinessLine, type ReadinessLine } from './readiness-line.svelte';
import { fryView } from './readiness-view';
import { createFryCues } from './circle/fry-cues.svelte';

/** `no-mic`: there was no microphone to listen with. `refused`: it listened, and heard no fry. */
export type FryStep = 'before' | 'quiet' | 'breathe' | 'fry' | 'done' | 'no-mic' | 'refused';

export interface TestFryDeps {
	session: CaptureSession;
	/** Inside the Start tap, before the session is asked: the visit opens, or a suspended context resumes. */
	atStart: () => void;
	/** The finding, for the voice's record. A run the singer left has none. */
	record: (record: ReadinessRecord) => void;
	line?: ReadinessLine;
}

export function createTestFry(deps: TestFryDeps) {
	let step = $state<FryStep>('before');
	/** Of an accepted run only: a refused run's room is not a finding, because a rustle is not a room. */
	let roomLively = $state(false);
	let marginal = $state(false);
	const cues = createFryCues();
	const line = deps.line ?? createReadinessLine();
	const running = () => step === 'quiet' || step === 'breathe' || step === 'fry';

	function finish(run: Parameters<typeof fryView>[0]) {
		const view = fryView(run, new Date().toISOString());
		if (!view) return; // the singer left: nothing to say, and nothing to record
		line.stop(view.kind === 'accepted' ? 1 : undefined);
		deps.record(view.record);
		if (view.kind !== 'accepted') {
			if (view.kind === 'refused') cues.miss();
			step = view.kind;
			return;
		}
		roomLively = view.record.roomLively;
		marginal = view.marginal;
		step = 'done';
	}

	/** To the screen before Start, with nothing kept of the last run. */
	function reset() {
		line.stop(0);
		step = 'before';
		roomLively = false;
		marginal = false;
	}

	return {
		get step() {
			return step;
		},
		/** A run is on: Quiet, Breathe, or Fry. */
		get running() {
			return running();
		},
		get roomLively() {
			return roomLively;
		},
		/** Accepted, but near an edge of the fry range or past it. */
		get marginal() {
			return marginal;
		},
		line,
		/** Which way into a fry a miss offers, here and for the vowels after it. */
		cues,
		/** Start, and Try again. Call it inside the tap. */
		start() {
			reset();
			step = 'quiet';
			line.quiet();
			deps.atStart();
			deps.session.startReadiness({
				onQuietAgain: () => line.quietAgain(),
				onQuiet: () => {
					step = 'breathe';
					line.countIn(() => (step = 'fry'));
				},
				onComplete: (result) => finish({ result }),
				onError: (error) => finish({ error })
			});
		},
		reset,
		/** The takeover was left, or the page hidden: a run in progress ends, and nothing of it is kept. */
		leave() {
			if (!running()) return;
			deps.session.cancel();
			reset();
		},
		destroy: () => line.destroy()
	};
}
