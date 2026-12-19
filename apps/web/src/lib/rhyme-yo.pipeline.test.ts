/**
 * Lane 169, ruling 6 (Dann, 2026-12-18): a restored ё yields to a rhyme on е (Grayson 2012, p. 252: с землей /s‿zʲimʲ ˈlʲej/).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';

beforeAll(() => loadRealDictionary());
const last = (text: string, opts: Parameters<typeof processText>[1] = {}) => {
	const lines = processText(text, opts);
	return lines.map((l) => l.words[l.words.length - 1]);
};

describe('a restored ё at a line end yields to a rhyme on е', () => {
	it('землей rhymes with моей: е kept, [ˈlʲej]', () => {
		const [a, b] = last('Над тёмною землей\nС тоской моей');
		expect([a.cyrillic, a.ipaDisplay.endsWith('ˈlʲej'), a.stressSource]).toEqual(['землей', true, 'dictionary']);
		expect(b.cyrillic).toBe('моей');
	});
	it('without a partner on е, ё is restored as before', () => {
		const [a] = last('Над тёмною землей\nИ тишиной');
		expect([a.cyrillic, a.stressSource]).toEqual(['землёй', 'yo-restored']);
		expect(a.ipaDisplay.endsWith('ˈlʲoj')).toBe(true);
	});
	it('a partner in another stanza does not count', () => {
		const [a] = last('Над тёмною землей\n\nС тоской моей');
		expect(a.cyrillic).toBe('землёй');
	});
	it('the same word inside a line keeps the restored ё', () => {
		const lines = processText('С землей простился я\nИ с песнею моей');
		expect(lines[0].words[1].cyrillic).toBe('землёй');
	});
	it('the singer\'s own ё is never changed', () => {
		const [a] = last('Над тёмною землёй\nС тоской моей');
		expect(a.cyrillic).toBe('землёй');
	});
});
