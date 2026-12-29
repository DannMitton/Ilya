/** The gloss prints whole, and a kept old spelling still carries its acute. */
import { beforeAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { wordsOf } from '$lib/syntactic-break.support';
import WordStack from './WordStack.svelte';
import { loadShardDictionary } from '../../shipped-dictionary.support';

beforeAll(loadShardDictionary, 60_000);

const html = (text: string, props: Record<string, unknown> = {}) =>
	render(WordStack, { props: { word: wordsOf(text)[0], notationPrefs: { reconstitution: false } as never, ...props } }).body.replace(/<!--.*?-->/gs, '');

describe('the gloss row', () => {
	it.each(['I love you', 'one hundred and fifty', 'it must be'])('prints "%s" whole', (gloss) => {
		expect(html('люблю', { glossOverride: gloss })).toContain(gloss);
	});
});

describe('the stress acute', () => {
	it('stands on the ѣ of a kept old spelling', () => {
		expect(html('однѣхъ', { showStressDiacritics: true })).toContain('однѣ\u0301хъ');
	});
	it('stands on the letter of a ё that POEM’s own spelling does not write', () => {
		const [word] = wordsOf('звѣздочка');
		const drawn = render(WordStack, { props: { word: { ...word, sourceSpelling: 'звѣздочка' }, notationPrefs: { reconstitution: false } as never, showStressDiacritics: true } }).body;
		expect(drawn).toContain('звѣ\u0301здочка');
		expect(drawn).toContain('provenance-icon');
	});
});
