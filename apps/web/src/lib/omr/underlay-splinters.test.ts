/** A consonant the reader set apart, put back on its syllable (lane 188). */
import { describe, expect, it } from 'vitest';
import { joinSplinters } from './underlay-splinters';

/** Tokens of ten pixels a letter, `gap` pixels between them. */
const row = (gap: number, ...texts: string[]) => {
	let x = 0;
	return texts.map((text) => {
		const t = { text, x0: x, x1: x + text.length * 10 };
		x = t.x1 + gap;
		return t;
	});
};
const read = (gap: number, ...texts: string[]) => joinSplinters(row(gap, ...texts), 32).map((t) => t.text);

describe('joinSplinters', () => {
	it('reads a lone «н» before a consonant as «и», and leaves one that closes or opens a syllable', () => {
		expect(read(18, 'рѣчь,', 'н', 'груст')).toEqual(['рѣчь,', 'и', 'груст']);
		expect(read(60, 'твой', 'н', 'весь')).toEqual(['твой', 'и', 'весь']);
		expect(read(18, 'зво', 'н', 'ги')).toEqual(['звон', 'ги']);
		expect(read(18, 'да,', 'н', 'о')).toEqual(['да,', 'но']);
		expect(read(18, 'да,', 'н', 'рав')).toEqual(['да,', 'нрав']);
	});

	it('joins one that carries the misread hyphen before it: «мо .р я»', () => {
		expect(read(18, 'мо', '.р', 'я')).toEqual(['мо', '.ря']);
	});

	it('joins a consonant to the vowel after it, and to the one before it', () => {
		expect(read(18, 'м', 'и')).toEqual(['ми']);
		expect(read(18, 'ра', 'з')).toEqual(['раз']);
	});

	it('leaves a syllable that ends in «н» after a hyphen for the dictionary: «о-чн» is «о-чи»', () => {
		expect(read(18, 'о', '-', 'чн', 'пе', '-', 'чаль')).toEqual(['о', '-', 'чн', 'пе', '-', 'чаль']);
		expect(read(18, 'о-', 'чн,', 'я')).toEqual(['о-', 'чн,', 'я']);
	});

	it('joins nothing after a hard sign, which closes its word', () => {
		expect(read(18, 'чѣмъ', 'г')).toEqual(['чѣмъ', 'г']);
	});

	it('gives the joined token both boxes', () => {
		expect(joinSplinters(row(18, 'м', 'и'), 32)).toEqual([{ text: 'ми', x0: 0, x1: 38 }]);
	});

	it('leaves a preposition and a particle to the clitic rule', () => {
		expect(read(18, 'в', 'гор')).toEqual(['в', 'гор']);
		expect(read(18, 'те', 'ж')).toEqual(['те', 'ж']);
	});

	it('does not reach across a wide space, but lets a soft sign close the syllable from further', () => {
		expect(read(40, 'х', 'ле')).toEqual(['х', 'ле']);
		expect(read(40, 'ди', 'шь')).toEqual(['дишь']);
	});

	it('does not join across a hyphen or onto a capital', () => {
		expect(read(18, 'на-', 'м', '-ло')).toEqual(['на-', 'м', '-ло']);
		expect(read(18, 'да', 'Н')).toEqual(['да', 'Н']);
	});

	it('joins one that carries its hyphen to the vowel after it: «у -кр а» is «у -кра»', () => {
		expect(read(18, 'у', '-кр', 'а', '-сил')).toEqual(['у', '-кра', '-сил']);
		expect(read(18, 'о', '-чн', 'печально')).toEqual(['о', '-чн', 'печально']);
	});
});
