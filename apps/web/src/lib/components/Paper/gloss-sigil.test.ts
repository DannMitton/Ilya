/**
 * Lane 149: the gloss-end sigils (the circled T and the torso) and their legend entries.
 * Ruled by Dann 2026-12-14: option A (05:59 UTC), the torso's label "Manual entry" / « Saisie manuelle » (06:00),
 * the T's legend wording (06:01), and the glossary outranking a machine gloss (06:07).
 */
import { describe, expect, it } from 'vitest';
import { glossSigilFor, SIGIL_T_INK, SIGIL_RING, SIGIL_TORSO_TRANSFORM } from './gloss-sigil';
import { buildProvenanceLegend } from '$lib/provenance';
import { glossFor, glossLine, glossToWrite, resolvedGlosses } from '$lib/text/gloss-edit';
import type { LineData } from '$lib/types';

const machineWord = { cleanWord: 'мимолётное', gloss: 'fugace', glossMachine: true, lemma: 'мимолётный' };

describe('which sigil a gloss carries', () => {
	it('a dictionary gloss with T shows T, in French only', () => {
		expect(glossSigilFor(machineWord, 'fr', undefined)).toBe('machine');
		expect(glossSigilFor({ gloss: 'fleeting' }, 'en', undefined)).toBeNull();
		expect(glossSigilFor({ gloss: 'forêt' }, 'fr', undefined)).toBeNull();
	});
	it('a song edit shows the torso, not the T', () => {
		expect(glossSigilFor(machineWord, 'fr', { text: 'éphémère', source: 'song' })).toBe('own');
	});
	it('a meaning chosen in the card is the dictionary’s: no torso, and T where it is machine French (lane 183)', () => {
		const card = (over: object) => ({ cleanWord: 'месяц', stressIndex: 0, gloss: 'mois', allDictEntries: [{ s: 0, l: 'месяц', p: 'noun', E: 'month; moon', F: 'mois; Lune', ...over }] as never });
		expect(glossSigilFor({ ...card({}), gloss: 'month' }, 'en', { text: 'moon', source: 'song' })).toBeNull();
		expect(glossSigilFor(card({}), 'fr', { text: 'lune', source: 'song' })).toBeNull();
		expect(glossSigilFor(card({ T: 1 }), 'fr', { text: 'lune', source: 'song' })).toBe('machine');
		expect(glossSigilFor(card({}), 'fr', { text: 'astre', source: 'song' })).toBe('own');
	});
	it('a glossary gloss shows the torso', () => {
		expect(glossSigilFor(machineWord, 'fr', { text: 'éphémère', source: 'glossary' })).toBe('own');
	});
	it('an English singer’s own gloss gains the torso too (parity)', () => {
		expect(glossSigilFor({ gloss: 'fleeting' }, 'en', { text: 'passing', source: 'song' })).toBe('own');
	});
	it('clearing the edit restores the T; an empty edit prints no sigil', () => {
		expect(glossSigilFor(machineWord, 'fr', undefined)).toBe('machine');
		expect(glossSigilFor(machineWord, 'fr', { text: '', source: 'song' })).toBeNull();
	});
	it('the T’s ink box is centred on the ring’s centre', () => {
		expect(SIGIL_T_INK.x + SIGIL_T_INK.width / 2).toBeCloseTo(SIGIL_RING.cx, 9);
		expect(SIGIL_T_INK.y + SIGIL_T_INK.height / 2).toBeCloseTo(SIGIL_RING.cy, 9);
		expect(SIGIL_TORSO_TRANSFORM).toBe('translate(3.5 3.78125) scale(0.5625)');
	});
});

describe('the glossary outranks a machine-translated gloss', () => {
	const glossary = { get: (_l: string, _f: string, lang: string) => (lang === 'fr' ? 'éphémère' : undefined) };
	it('glossFor takes the glossary over a machine gloss, not over Wiktionnaire', () => {
		expect(glossFor(machineWord, 'fr', undefined, glossary)).toEqual({ text: 'éphémère', source: 'glossary' });
		expect(glossFor({ ...machineWord, glossMachine: false }, 'fr', undefined, glossary)).toEqual({ text: 'fugace', source: 'dictionary' });
		expect(glossFor(machineWord, 'fr', undefined, null)).toEqual({ text: 'fugace', source: 'dictionary' });
	});
	it('resolvedGlosses carries the glossary’s entry over a machine gloss', () => {
		const lines = [{ words: [{ ...machineWord, lineIndex: 0, wordIndex: 0 }] }];
		expect(resolvedGlosses(lines, new Map(), 'fr', glossary).get('0-0')).toEqual({ text: 'éphémère', source: 'glossary' });
	});
	it('glossLine offers to keep a correction typed over a T', () => {
		expect(glossLine({ source: 'song', songEdit: 'éphémère', dictionaryGloss: 'fugace', dictionaryMachine: true, glossaryText: undefined, dismissed: false })).toBe('offer');
		expect(glossLine({ source: 'song', songEdit: 'éphémère', dictionaryGloss: 'fugace', glossaryText: undefined, dismissed: false })).toBeNull();
	});
	it('blanking a glossary-filled field over a machine gloss writes her "no gloss here"', () => {
		expect(glossToWrite('', 'fugace', 'éphémère', true)).toBe('');
		expect(glossToWrite('', 'fugace', 'éphémère', false)).toBeNull();
	});
});

describe('the legend decodes the gloss-end sigils', () => {
	const word = (over: Record<string, unknown>) => ({ cyrillic: 'мимолётное', cleanWord: 'мимолётное', lineIndex: 0, wordIndex: 0, stressIndex: 2, stressSource: 'dictionary', isProclitic: false, isEnclitic: false, gloss: 'fugace', ...over });
	const page = (w: Record<string, unknown>) => [{ words: [word(w)] }] as unknown as LineData[];
	it('French page with a T gloss: the T entry, in its ruled wording', () => {
		expect(buildProvenanceLegend(page({ glossMachine: true }), 'fr')).toEqual([{ type: 'machine-translation', icon: 'T', label: 'Traduction automatique : vérifiez-la, modifiez-la' }]);
		expect(buildProvenanceLegend(page({ glossMachine: true }), 'en')).toEqual([]);
	});
	it('a T replaced by the singer’s gloss: the torso, "Manual entry" / « Saisie manuelle »', () => {
		const own = new Map([['0-0', { text: 'éphémère', source: 'song' }]]);
		expect(buildProvenanceLegend(page({ glossMachine: true }), 'fr', undefined, false, own)).toEqual([{ type: 'user-override', icon: 'torso', label: 'Saisie manuelle' }]);
		expect(buildProvenanceLegend(page({ gloss: 'fleeting' }), 'en', undefined, false, own).map((i) => i.label)).toEqual(['Manual entry']);
	});
	it('an empty song edit prints no sigil and no entry', () => {
		expect(buildProvenanceLegend(page({ glossMachine: true }), 'fr', undefined, false, new Map([['0-0', { text: '', source: 'song' }]]))).toEqual([]);
	});
	it('a clitic’s gloss is scanned too (outside the stress skip)', () => {
		expect(buildProvenanceLegend(page({ glossMachine: true, isProclitic: true, stressIndex: -1 }), 'fr').map((i) => i.type)).toEqual(['machine-translation']);
	});
});
