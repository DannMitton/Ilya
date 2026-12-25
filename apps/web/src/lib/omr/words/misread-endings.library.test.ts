/** No right word of the library's poems is changed by `misreadEnding`, with the real dictionary. */
import { expect, it } from 'vitest';
import { isKnownWord } from '../../pipeline';
import { misreadEnding } from './misread-endings';
import { loadWholeDictionary, shippedPoems } from '../../shipped-dictionary.support';

it('changes none of the words of the 327 poems', () => {
	loadWholeDictionary();
	const words = new Set(shippedPoems().flatMap((p) => p.textModern.toLowerCase().match(/[а-яё]+/gu) ?? []));
	expect(words.size).toBeGreaterThan(5000);
	expect([...words].flatMap((w) => misreadEnding(w, isKnownWord)?.to ?? [])).toEqual([]);
}, 120_000);
