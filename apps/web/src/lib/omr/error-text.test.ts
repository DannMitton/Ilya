/**
 * N.204 lane 125, step 4 (entry 31, step 2, second half): a failed scan's error text names its cause. The idiom
 * `String((err as Error)?.message ?? err)` gave `[object Object]` for an event and `undefined` for `undefined`; the seven
 * sites now call `describeError`. Pinned at one site, `probeAdapter`.
 */
import { describe, expect, it } from 'vitest';
import { probeAdapter, type GpuLike } from './path-choice';

const rejecting = (reason: unknown): GpuLike => ({ requestAdapter: () => Promise.reject(reason) }) as unknown as GpuLike;

describe('step 4: the error text names its cause', () => {
	it('an event-shaped value gives "error event"', async () => {
		expect((await probeAdapter(rejecting({ type: 'error' }))).error).toBe('error event');
	});
	it('undefined gives "no reason was given"', async () => {
		expect((await probeAdapter(rejecting(undefined))).error).toBe('no reason was given');
	});
	it('an Error gives its message, unchanged', async () => {
		expect((await probeAdapter(rejecting(new Error('adapter lost')))).error).toBe('adapter lost');
	});
});
