/**
 * The harm `mendCloseSet` can do, counted over the library's poems with the real dictionary. A right word that the dictionary lacks must
 * stay one word with its own letters: none of the library's is changed. Then each word the dictionary HOLDS is hidden from it, as if it
 * lacked that word too, and the few that would be changed are counted.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { modernisePreReform } from '@ilya/dictionary';
import { expect, it } from 'vitest';
import { DATA_DIR, loadRealDictionary } from '../french-gloss-repertoire.measure';
import { isKnownWord } from '../pipeline';
import { makeSeams } from '../underlay-seams';
import { mendCloseSet } from './underlay-close-set';

it('changes no right word of the 327 poems, in either spelling', () => {
	loadRealDictionary();
	const { isWord } = makeSeams(isKnownWord, () => [], modernisePreReform);
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8')) as { poemFiles: string[] };
	const poems = JSON.parse(readFileSync(join(DATA_DIR, manifest.poemFiles[0]), 'utf8')).entries as { textModern?: string }[];
	const words = [...new Set(poems.flatMap((p) => (p.textModern ?? '').toLowerCase().match(/[а-яё]+/gu) ?? []))];
	expect(words.length).toBeGreaterThan(5000);
	const changed: string[] = [];
	let hidden = 0;
	for (const word of words) {
		const old = /[бвгджзклмнпрстфхцчшщ]$/u.test(word) ? `${word}ъ` : word;
		// «ѣ» beside it says that the row is in the old spelling.
		for (const row of [[word], [old, 'ѣ']]) {
			const known = isWord(row[0]);
			const { mended } = mendCloseSet(row.map((text, i) => ({ text, x0: i * 400, x1: i * 400 + 300 })), known ? (w) => w !== row[0] && isWord(w) : isWord);
			if (mended.length === 0) continue;
			if (known) hidden++;
			else changed.push(`${mended[0].from} > ${mended[0].to}`);
		}
	}
	expect(changed).toEqual([]);
	// 26 of about 18,000 on 2026-12-24.
	expect(hidden).toBeLessThan(40);
}, 120_000);
