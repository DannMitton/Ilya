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

	it('ends a box where the hyphen or the mark after it begins, so the hyphen stays after its syllable (Tchaikovsky op. 38 no. 1)', () => {
		const vyi = { ...t('вый', 1142, 1364), syms: [{ c: 'в', x0: 1142, x1: 1165 }, { c: 'ы', x0: 1168, x1: 1190 }, { c: 'й', x0: 1194, x1: 1364 }] };
		const [a, hyphen] = boxesApart([vyi, t('-', 1223, 1244), t('ди,', 1260, 1310)]);
		expect(a.x1).toBe(1223);
		expect(a.x0 + a.x1).toBeLessThan(hyphen.x0 + hyphen.x1);
	});

	it('leaves words whose boxes only touch, and a box whose letters reach past the mark', () => {
		const row = [t('нок', 0, 120), t('фи', 115, 160)];
		expect(boxesApart(row)).toEqual(row);
		const over = { ...t('на', 0, 100), syms: [{ c: 'н', x0: 0, x1: 40 }, { c: 'а', x0: 60, x1: 100 }] };
		expect(boxesApart([over, t('.', 50, 55)])[0]).toEqual(over);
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
