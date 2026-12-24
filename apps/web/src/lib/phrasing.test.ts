import { describe, expect, it } from 'vitest';
import { deBefore, fill, fillSlots, joinList } from './phrasing';

describe('fill', () => {
	it('fills every blank, and the same blank twice', () => {
		expect(fill('{a} to {b}, then {a}', { a: 'C4', b: 5 })).toBe('C4 to 5, then C4');
	});
	it('leaves a blank with no value as written', () => {
		expect(fill('bar {n}', {})).toBe('bar {n}');
	});
	it('shows a value as typed, blanks and dollar signs included', () => {
		expect(fill('{song}: {n}', { song: '{n} $& $1', n: 2 })).toBe('{n} $& $1: 2');
		expect(fillSlots('%s and %s', ['100%s $&', 3])).toBe('100%s $& and 3');
	});
});

describe('fillSlots', () => {
	it('fills in order, and leaves a slot with no value', () => {
		expect(fillSlots('%s / %s placed', [37, 94])).toBe('37 / 94 placed');
		expect(fillSlots('%s / %s', [1])).toBe('1 / %s');
		expect(fillSlots('%s')).toBe('%s');
	});
});

describe('joinList', () => {
	it('takes the Oxford comma in English and « et » alone in French', () => {
		const items = ['11', '18', '64'];
		expect([0, 1, 2, 3].map((n) => joinList(items.slice(0, n), 'en'))).toEqual(['', '11', '11 and 18', '11, 18, and 64']);
		expect([0, 1, 2, 3].map((n) => joinList(items.slice(0, n), 'fr'))).toEqual(['', '11', '11 et 18', '11, 18 et 64']);
	});
});

describe('deBefore', () => {
	it('elides before a vowel and a mute h', () => {
		expect(['ouvrir', 'éviter', 'habiter', 'laisser'].map(deBefore)).toEqual(['d’', 'd’', 'd’', 'de ']);
	});
});
