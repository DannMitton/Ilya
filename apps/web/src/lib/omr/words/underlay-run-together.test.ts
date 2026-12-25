import { describe, expect, it } from 'vitest';
import type { Token } from './underlay-seat';
import { boxesApart, lineApart, splitAfterShortI } from './underlay-run-together';

const t = (text: string, x0: number, x1: number): Token => ({ text, x0, x1 });

describe('boxesApart', () => {
	it('cuts a box that holds the next word, so «ста ту и» keeps its order (Rachmaninoff op. 14 no. 2)', () => {
		const sta = { ...t('ста', 1856, 2141), syms: [{ c: 'с', x0: 1856, x1: 1878 }, { c: 'т', x0: 1881, x1: 1907 }, { c: 'а', x0: 1915, x1: 2141 }] };
		const [a, b] = boxesApart([sta, t('ту', 1968, 2020), t('.', 2043, 2067), t('и,', 2090, 2142)]);
		expect(a.x1).toBe(1968);
		expect(a.syms?.at(-1)).toEqual({ c: 'а', x0: 1915, x1: 1968 });
		expect(a.x0 + a.x1).toBeLessThan(b.x0 + b.x1);
	});

	it('leaves boxes that only touch, and a mark inside a word’s box', () => {
		const row = [t('нок', 0, 120), t(',', 102, 119), t('фи', 115, 160)];
		expect(boxesApart(row)).toEqual(row);
	});
});

describe('splitAfterShortI', () => {
	it('divides «ный» from a vowel after it, letters and boxes', () => {
		const syms = Array.from('ныйост', (c, i) => ({ c, x0: i * 10, x1: i * 10 + 8 }));
		expect(splitAfterShortI({ ...t('ныйост', 0, 58), syms })).toEqual([
			{ text: 'ный', x0: 0, x1: 28, syms: syms.slice(0, 3) },
			{ text: 'ост', x0: 30, x1: 58, syms: syms.slice(3) },
		]);
		expect(splitAfterShortI(t('.тежныйостро', 0, 120)).map((x) => x.text)).toEqual(['.тежный', 'остро']);
	});

	it('leaves every «й» a word may hold: «выйти», «район», «твоей»', () => {
		for (const w of ['выйти', 'район', 'майор', 'твоей', 'тихий', 'синий,']) expect(splitAfterShortI(t(w, 0, 50)).map((x) => x.text)).toEqual([w]);
	});
});

describe('lineApart', () => {
	const at = (text: string, x0: number, x1: number) => ({ text, x0, x1 });

	it('takes the start of a sustaining line off its syllable: «ешь—» and a long line is «ешь»', () => {
		expect(lineApart([at('ешь—', 0, 60), at('—', 80, 280)], 32).map((t) => t.text)).toEqual(['ешь', '—']);
	});

	it('leaves a hyphen: no line follows «ска—»', () => {
		expect(lineApart([at('ска—', 0, 60), at('жи', 80, 280)], 32)[0].text).toBe('ска—');
		expect(lineApart([at('за—', 0, 60), at('-', 80, 100), at('бы', 120, 160)], 32)[0].text).toBe('за—');
	});
});
