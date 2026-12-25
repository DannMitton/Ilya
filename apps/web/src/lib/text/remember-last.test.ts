import { expect, it, vi } from 'vitest';
import { rememberLast } from './remember-last';

it('makes an answer once for each of the last texts, and forgets the oldest', () => {
	const make = vi.fn((text: string) => text.length);
	const length = rememberLast(make, 2);
	expect([length('а'), length('бб'), length('а'), length('бб')]).toEqual([1, 2, 1, 2]);
	expect(make).toHaveBeenCalledTimes(2);
	length('ввв');
	length('а');
	expect(make.mock.calls.map(([text]) => text)).toEqual(['а', 'бб', 'ввв', 'а']);
});
