/** A letter the reader wrote twice for one shape, taken out (lane 188). */
import { describe, expect, it } from 'vitest';
import { dropDoubles } from './underlay-doubles';

const read = (text: string) => dropDoubles({ text, x0: 0, x1: 10 }).text;

describe('dropDoubles', () => {
	it('takes out the sign that is the left half of «ы»', () => {
		expect(read('.ньых')).toBe('.ных');
		expect(read('Вьы')).toBe('Вы');
		expect(read('нъый')).toBe('ный');
	});

	it('takes out the small letter read before its own capital', () => {
		expect(read('мМно')).toBe('Мно');
		expect(read('«лЛюб')).toBe('«Люб');
	});

	it('leaves every spelling that can be Russian', () => {
		for (const word of ['мышью', 'чьи', 'ссылка', 'съиграть', 'вы', 'ММ', 'Ввысь', 'денъ', 'дальній']) expect(read(word)).toBe(word);
	});

	it('takes the letter box out with the letter', () => {
		const syms = [...'ньых'].map((c, i) => ({ c, x0: i * 10, x1: i * 10 + 10 }));
		expect(dropDoubles({ text: 'ньых', x0: 0, x1: 40, syms }).syms?.map((s) => s.c)).toEqual(['н', 'ы', 'х']);
	});

	it('hands back the same token where nothing is written twice', () => {
		const token = { text: 'ночь', x0: 0, x1: 10 };
		expect(dropDoubles(token)).toBe(token);
	});
});
