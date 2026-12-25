/**
 * homr-web 0.2.0-ilya.13 (CHANGES-ilya.md): the reader's download joins its two signals itself where the browser has no
 * `AbortSignal.any` (Chrome before 116, Firefox before 124, Safari before 17.4), where it used to throw and read no page.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { anySignal } from 'homr-web/internal';

const native = AbortSignal.any;
afterEach(() => void (AbortSignal.any = native));

describe('anySignal', () => {
	for (const [name, any] of [['with AbortSignal.any', native], ['without it', undefined]] as const) {
		it(`${name}: either signal ends it, with its own reason, and one already ended ends it at once`, () => {
			(AbortSignal as { any?: unknown }).any = any;
			const [a, b] = [new AbortController(), new AbortController()];
			const joined = anySignal([a.signal, b.signal]);
			expect(joined.aborted).toBe(false);
			b.abort('closed');
			a.abort('late');
			expect(joined.reason).toBe('closed');
			expect(anySignal([a.signal]).aborted).toBe(true);
		});
	}
});
