import { beforeAll, describe, expect, it } from 'vitest';
import { setGlossDictionary } from '@ilya/dictionary';
import { chosenReading, glossesForReading, glossesForTap, stressStep } from './reading-choice';

const g = (en: string, fr = '') => ({ en, fr });
const wine = { s: 1, l: 'вино', p: 'noun', e: 'wine', f: 'vin', g: g('wine', 'vin') };
const old = { s: 0, l: 'вино', p: 'noun', e: 'wine', f: 'vin', g: g('wine', 'vin') };
const guilt = { s: 1, l: 'вина', p: 'noun', e: 'guilt, fault', g: g('guilt, fault') };
const word = { cleanWord: 'винцо', stressIndex: 1, allDictEntries: [wine, old, guilt] };
const none = new Map();
beforeAll(() => setGlossDictionary({ вина: [wine, old, guilt] } as never));

describe('choosing a reading that shares its stress', () => {
	it('writes the reading’s gloss in both languages on that word; no French is a blank', () => {
		const [edits, anchors] = glossesForReading(none, none, '0-0', word, 1, guilt);
		expect([...edits]).toEqual([['0-0', { en: 'guilt, fault', fr: '' }]]);
		expect(anchors.get('0-0')).toBe('винцо');
		expect(chosenReading(word, edits.get('0-0'))).toBe(2);
	});
	it('the first reading, another stress, and a revert each take the earlier choice away', () => {
		const picked = new Map([['0-0', { en: 'guilt, fault' }]]);
		const anchors = new Map([['0-0', 'винцо']]);
		expect(glossesForReading(picked, anchors, '0-0', word, 1, wine)[0].size).toBe(0);
		expect(glossesForReading(picked, anchors, '0-0', word, 0)[0].size).toBe(0);
		expect(glossesForReading(picked, anchors, '0-0', word, null)[0].size).toBe(0);
	});
	it('a gloss she typed stays through a stress change', () => {
		const typed = new Map([['0-0', { en: 'my own' }]]);
		expect(glossesForReading(typed, new Map([['0-0', 'винцо']]), '0-0', word, 0)[0].get('0-0')).toEqual({ en: 'my own' });
		expect(chosenReading(word, { en: 'my own' })).toBe(0);
	});
});

describe('choosing one meaning (lane 183)', () => {
	const moon = { s: 0, l: 'месяц', p: 'noun', E: 'month; moon', F: 'mois; Lune' };
	const month = { cleanWord: 'месяц', stressIndex: 0, gloss: 'month', allDictEntries: [moon] };
	const tap = (edits: Map<string, object>, w: object, i: number, l: 'en' | 'fr', m?: string, kept?: string) => glossesForTap(edits as never, new Map(), '0-0', w as never, i, l, m, kept)[0].get('0-0');

	it('writes the language shown, and leaves the other language’s choice', () => {
		expect(tap(none, month, 0, 'en', 'moon')).toEqual({ en: 'moon' });
		expect(tap(new Map([['0-0', { en: 'moon' }]]), { ...month, gloss: 'mois' }, 0, 'fr', 'lune')).toEqual({ en: 'moon', fr: 'lune' });
	});
	it('the opening meaning takes the choice back', () => {
		expect(tap(new Map([['0-0', { en: 'moon' }]]), month, 0, 'en', 'month')).toBeUndefined();
	});
	it('the opening meaning is written where the glossary would print instead', () => {
		const machine = { ...month, gloss: 'mois', glossMachine: true };
		expect(tap(none, machine, 0, 'fr', 'mois', 'lunaison')).toEqual({ fr: 'mois' });
		expect(tap(none, machine, 0, 'fr', 'mois')).toBeUndefined();
	});

	const blame = { ...guilt, E: 'guilt, fault; blame' };
	const wines = { cleanWord: 'винцо', stressIndex: 1, gloss: 'wine', stressSource: 'dictionary', originalStressIndex: 1, allDictEntries: [wine, old, blame] };
	it('a meaning behind the first reading brings its reading: both languages, and the card marks it', () => {
		const edit = tap(none, wines, 2, 'en', 'blame');
		expect(edit).toEqual({ en: 'blame', fr: '' });
		expect(chosenReading(wines as never, edit)).toBe(2);
	});
	it('a change of stress clears the meaning', () => {
		expect(glossesForReading(new Map([['0-0', { en: 'blame', fr: '' }]]), new Map(), '0-0', wines as never, 0)[0].size).toBe(0);
	});
	it('the stress moves only when the reading’s own differs, and comes back unmarked', () => {
		expect(stressStep(wines as never, 2, false)).toBe('none');
		expect(stressStep(wines as never, 1, true)).toBe('assign');
		expect(stressStep({ ...wines, stressIndex: 0, stressSource: 'user-dictionary' } as never, 0, true)).toBe('revert');
		expect(stressStep({ ...wines, stressIndex: -1, isProclitic: true } as never, 1, true)).toBe('none');
	});
});
