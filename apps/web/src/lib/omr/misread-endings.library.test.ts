/** No right word of the library's poems is changed by `misreadEnding`, with the real dictionary. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { DATA_DIR } from '../french-gloss-repertoire.measure';
import { isKnownWord } from '../pipeline';
import { misreadEnding } from './misread-endings';
import { loadWholeDictionary } from '../shipped-dictionary.support';

it('changes none of the words of the 327 poems', () => {
	loadWholeDictionary();
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8')) as { poemFiles: string[] };
	const poems = JSON.parse(readFileSync(join(DATA_DIR, manifest.poemFiles[0]), 'utf8')).entries as { textModern?: string }[];
	const words = new Set(poems.flatMap((p) => (p.textModern ?? '').toLowerCase().match(/[а-яё]+/gu) ?? []));
	expect(words.size).toBeGreaterThan(5000);
	expect([...words].flatMap((w) => misreadEnding(w, isKnownWord)?.to ?? [])).toEqual([]);
}, 120_000);
