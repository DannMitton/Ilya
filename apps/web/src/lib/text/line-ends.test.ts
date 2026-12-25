import { expect, it } from 'vitest';
import { oneLineEnd } from './line-ends';

it('a line break inside a pasted paragraph is a line of verse', () => {
	expect(oneLineEnd('Раз\vДва\u2028Три\n\nЧетыре')).toBe('Раз\nДва\nТри\n\nЧетыре');
	expect(oneLineEnd('Раз\vДва')).toHaveLength(7);
});
