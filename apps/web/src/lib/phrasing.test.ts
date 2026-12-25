import { describe, expect, it } from 'vitest';
import { t } from './i18n';
import { deBefore, fill, fillMarks, fillSlots, joinList } from './phrasing';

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

describe('fillMarks', () => {
	it('fills by letter, in one pass, and leaves a letter with no value', () => {
		expect(fillMarks('m. %m, verse %v', { m: '12a', v: 2 })).toBe('m. 12a, verse 2');
		expect(fillMarks('m. %m', { m: '%m $&' })).toBe('m. %m $&');
		expect(fillMarks('system %s of %t', { s: 1 })).toBe('system 1 of %t');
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

/* Each function knows one kind of blank and leaves the others as written, so a line filled by the wrong one shows its blank: the
   Loupe once said "beat %b". */
describe('every line is filled by the function that knows its blanks', () => {
	const sources = import.meta.glob(['../**/*.svelte', '../**/*.ts', '!../**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
	const uses = Object.entries(sources).flatMap(([file, source]) =>
		[...source.matchAll(/\b(fillSlots|fillMarks|fill)\(\s*(?:t\w*|this\.#say)\(\s*'([\w.-]+)'/gi)].map(([, how, key]) => ({ file, how, key })),
	).filter(({ key }) => !t(key, 'en').startsWith('[MISSING')); // INSIGHTS' comments keep a table of their own
	const KNOWS: Record<string, RegExp> = { fillSlots: /%s/g, fillMarks: /%[a-z]/g, fill: /\{\w+\}/g };

	it('in English and in French', () => {
		expect(uses.length).toBeGreaterThan(50);
		const wrong = uses.filter(({ how, key }) =>
			(['en', 'fr'] as const).some((language) => {
				const line = t(key, language);
				return !line.match(KNOWS[how]) || /%[a-z]|\{\w+\}/.test(line.replace(KNOWS[how], ''));
			}),
		);
		expect(wrong).toEqual([]);
	});
});
