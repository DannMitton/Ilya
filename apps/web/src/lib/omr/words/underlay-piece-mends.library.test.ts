/** The harm `mendPieces` can do, counted over every line of the library's poems with the real dictionary: a line read right stays as it is. */
import { modernisePreReform } from '@ilya/dictionary';
import { expect, it } from 'vitest';
import { isKnownWord } from '../../pipeline';
import { loadWholeDictionary, shippedPoems } from '../../shipped-dictionary.support';
import { makeSeams } from '../../underlay-seams';
import { mendPieces } from './underlay-piece-mends';

it('changes no line of the 327 poems, its words apart or a full stop between them', () => {
	loadWholeDictionary();
	const { isWord } = makeSeams(isKnownWord, () => [], modernisePreReform);
	const lines = shippedPoems().flatMap((p) => p.textModern.split('\n').filter((l) => /[а-яё]/iu.test(l)));
	expect(lines.length).toBeGreaterThan(4000);
	const changed = lines.flatMap((line) => {
		const words = line.match(/\S+/gu) ?? [];
		return [words, words.flatMap((w) => [w, '.'])].flatMap((texts) => mendPieces(texts.map((text, i) => ({ text, x0: i * 100, x1: i * 100 + 60 })), isWord, true).mended.map((m) => `${m.from} > ${m.to}`));
	});
	expect([...new Set(changed)]).toEqual([]);
}, 120_000);
