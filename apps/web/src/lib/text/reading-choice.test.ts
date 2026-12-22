import { beforeAll, describe, expect, it } from 'vitest';
import { setGlossDictionary } from '@ilya/dictionary';
import { chosenReading, glossesForReading } from './reading-choice';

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
		expect(chosenReading(word, 'guilt, fault', 'en')).toBe(2);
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
		expect(chosenReading(word, 'my own', 'en')).toBe(0);
	});
});
