/**
 * Lane 171: the count-in's first dot stays lit from its first frame. A frame's timestamp is when the frame began, which can come before the
 * moment the ramp started; unclamped, that elapsed time read negative and the first dot went out for one frame (desk, N.325 live check).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReadinessLine } from './readiness-line.svelte';
import type { SoftTicks } from './soft-tick';

const silent = { prepare() {}, tick() {}, close() {} } as unknown as SoftTicks;

describe('the readiness line’s count-in', () => {
	let frames: ((t: number) => void)[] = [];
	beforeEach(() => {
		frames = [];
		vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => (frames.push(cb), frames.length));
		vi.stubGlobal('cancelAnimationFrame', () => {});
		vi.spyOn(performance, 'now').mockReturnValue(1000);
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('keeps the first dot lit when the first frame is stamped before the ramp began', () => {
		const line = createReadinessLine(silent);
		line.countIn(() => {});
		expect(line.beatsLit).toBe(1);
		frames.shift()!(983); // ~17 ms earlier than performance.now() at the ramp's start
		expect(line.beatsLit).toBe(1);
		expect(line.within).toBe(0);
		line.destroy();
	});
});
