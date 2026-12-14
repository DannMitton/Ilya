/**
 * кое- words are stressed on their second part: кое-что́, кое-кто́, кое-где́, кое-како́й (desk, 2026-12-14). The dictionary
 * stressed every one on ко́е; the singer supplement now carries all 39 forms with the stress on the second part, from the usual
 * Russian dictionaries (not checked against a page of Grayson). Read off processText with the real data loaded.
 * WHEN IT FAILS: кое-что prints ˈko.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';


const DATA = join(__dirname, '../../static/data');

beforeAll(() => {
	const dictionary: Record<string, any> = {};
	for (const f of ['dictionary.20ff943c-a.json', 'dictionary.20ff943c-b.json'])
		for (const line of readFileSync(join(DATA, f), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			try {
				const [w, e] = JSON.parse(line);
				if (e.e !== undefined || e.f !== undefined) e.g = { en: e.e || '', fr: e.f || '' };
				dictionary[w] = e;
			} catch {
				/* a malformed line is skipped, as the loader skips it */
			}
		}
	setStressDictionary(dictionary);
	setGlossDictionary(dictionary);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
}, 60_000);

// stressedCyrillic drops the typed hyphen (the pipeline strips it before lookup)
const stressed = (text: string) => processText(text)[0].words[0].stressedCyrillic;

describe('кое- is stressed on its second part', () => {
	it.each([['кое-что', 'коечто́'], ['кое-кто', 'коекто́'], ['кое-где', 'коегде́'], ['кое-какой', 'коекако́й'], ['кое-чего', 'коечего́']])('%s', (w, expected) => {
		expect(stressed(w)).toBe(expected);
	});
});
