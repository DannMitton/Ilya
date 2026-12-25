/** The harm `mendPieces` can do, counted over every line of the library's poems with the real dictionary: a line read right stays as it is. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { modernisePreReform } from '@ilya/dictionary';
import { expect, it } from 'vitest';
import { DATA_DIR, loadRealDictionary } from '../french-gloss-repertoire.measure';
import { isKnownWord } from '../pipeline';
import { makeSeams } from '../underlay-seams';
import { mendPieces } from './underlay-piece-mends';

it('changes no line of the 327 poems, its words apart or a full stop between them', () => {
	loadRealDictionary();
	const { isWord } = makeSeams(isKnownWord, () => [], modernisePreReform);
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8')) as { poemFiles: string[] };
	const poems = JSON.parse(readFileSync(join(DATA_DIR, manifest.poemFiles[0]), 'utf8')).entries as { textModern?: string }[];
	const lines = poems.flatMap((p) => (p.textModern ?? '').split('\n').filter((l) => /[а-яё]/iu.test(l)));
	expect(lines.length).toBeGreaterThan(4000);
	const changed = lines.flatMap((line) => {
		const words = line.match(/\S+/gu) ?? [];
		return [words, words.flatMap((w) => [w, '.'])].flatMap((texts) => mendPieces(texts.map((text, i) => ({ text, x0: i * 100, x1: i * 100 + 60 })), isWord, true).mended.map((m) => `${m.from} > ${m.to}`));
	});
	expect([...new Set(changed)]).toEqual([]);
}, 120_000);
