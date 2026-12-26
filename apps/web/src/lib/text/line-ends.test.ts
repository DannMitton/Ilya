import { expect, it } from 'vitest';
import { oneLineEnd, verseLineCount } from './line-ends';

it('a line break inside a pasted paragraph is a line of verse', () => {
	expect(oneLineEnd('Раз\vДва\u2028Три\n\nЧетыре')).toBe('Раз\nДва\nТри\n\nЧетыре');
	expect(oneLineEnd('Раз\vДва')).toHaveLength(7);
});

it('a blank line is not a line of verse', () => {
	expect(verseLineCount('Раз\n\nДва\n  \nТри\n')).toBe(3);
	expect(verseLineCount('')).toBe(0);
});
