/** The move between screens (`blend.ts`). A stand-in browser runs the change a moment after the call, as a real one does. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blend, LONGEST_WAIT } from './blend';

let reduced = false;
let moves: Promise<void>[] = [];

beforeEach(() => {
	reduced = false;
	moves = [];
	vi.stubGlobal('addEventListener', () => {});
	vi.stubGlobal('removeEventListener', () => {});
	vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
	vi.stubGlobal('document', {
		startViewTransition(update: () => Promise<void>) {
			const done = Promise.resolve().then(update);
			moves.push(done);
			return { ready: done, finished: done, skipTransition() {} };
		},
	});
});
afterEach(() => {
	vi.unstubAllGlobals();
	vi.useRealTimers();
});

describe('blend', () => {
	it('changes the screen inside the browser’s own transition', async () => {
		const change = vi.fn();
		blend(change);
		expect(change).not.toHaveBeenCalled();
		await moves[0];
		expect(change).toHaveBeenCalledTimes(1);
	});

	it('changes at once, with no transition, for reduced motion', () => {
		reduced = true;
		const change = vi.fn();
		blend(change);
		expect(change).toHaveBeenCalledTimes(1);
		expect(moves).toHaveLength(0);
	});

	it('changes at once in a browser with no view transitions', () => {
		vi.stubGlobal('document', {});
		const change = vi.fn();
		blend(change);
		expect(change).toHaveBeenCalledTimes(1);
	});

	it('joins the blend that is running, in order', async () => {
		const seen: string[] = [];
		blend(() => {
			blend(() => seen.push('screen'));
			seen.push('what follows it');
		});
		await moves[0];
		expect(seen).toEqual(['screen', 'what follows it']);
		expect(moves).toHaveLength(1);
	});

	it('waits for what is arriving, a joined part included, and no longer than the longest wait', async () => {
		vi.useFakeTimers();
		let here = () => {};
		blend(() => blend(() => {}, () => new Promise<void>((go) => (here = go))));
		let over = false;
		void moves[0].then(() => (over = true));
		await vi.advanceTimersByTimeAsync(LONGEST_WAIT - 10);
		expect(over).toBe(false);
		here();
		await vi.advanceTimersByTimeAsync(1);
		expect(over).toBe(true);

		blend(() => {}, () => new Promise(() => {}));
		over = false;
		void moves[1].then(() => (over = true));
		await vi.advanceTimersByTimeAsync(LONGEST_WAIT + 1);
		expect(over).toBe(true);
	});

	it('still changes the screen when a part does not arrive, and blends again after a change that throws', async () => {
		const change = vi.fn();
		blend(change, () => Promise.reject(new Error('offline')));
		await moves[0];
		expect(change).toHaveBeenCalledTimes(1);
		blend(() => {
			throw new Error('no');
		});
		await expect(moves[1]).rejects.toThrow('no');
		blend(change);
		expect(moves).toHaveLength(3);
		await moves[2];
	});
});
