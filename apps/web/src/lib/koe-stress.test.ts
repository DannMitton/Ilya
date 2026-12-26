/**
 * кое- words are stressed on their second part: кое-что́, кое-кто́, кое-где́, кое-како́й (desk, 2026-12-14). The dictionary
 * stressed every one on ко́е; the singer supplement now carries all 39 forms with the stress on the second part, from the usual
 * Russian dictionaries (not checked against a page of Grayson). Read off processText with the real data loaded.
 * WHEN IT FAILS: кое-что prints ˈko.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from '$lib/pipeline';
import { loadShardDictionary } from './shipped-dictionary.support';



beforeAll(() => void loadShardDictionary(), 60_000);

// stressedCyrillic drops the typed hyphen (the pipeline strips it before lookup)
const stressed = (text: string) => processText(text)[0].words[0].stressedCyrillic;

describe('кое- is stressed on its second part', () => {
	it.each([['кое-что', 'коечто́'], ['кое-кто', 'коекто́'], ['кое-где', 'коегде́'], ['кое-какой', 'коекако́й'], ['кое-чего', 'коечего́']])('%s', (w, expected) => {
		expect(stressed(w)).toBe(expected);
	});
});
