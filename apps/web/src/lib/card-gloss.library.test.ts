/**
 * Lane 183 (1b, 1c): over the whole poem library, with the real dictionary, no word card names a letter of the alphabet
 * or only labels the form in French, wherever the page prints a gloss under the word.
 */
import { beforeAll, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isGrammatical } from '@ilya/dictionary';
import { DATA_DIR } from './french-gloss-repertoire.measure';
import { namesALetter, pageGlossFor, resolveCardGloss } from './gloss-resolve';
import { processText } from './pipeline';
import { loadWholeDictionary } from './shipped-dictionary.support';

let poems: { textModern?: string }[] = [];
beforeAll(() => {
	loadWholeDictionary();
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8'));
	poems = JSON.parse(readFileSync(join(DATA_DIR, manifest.poemFiles[0]), 'utf8')).entries;
}, 120_000);

it.each(['en', 'fr'] as const)('%s: every library card opens on a meaning', (lang) => {
	const bad = new Set<string>();
	let cards = 0;
	for (const poem of poems)
		for (const line of processText(poem.textModern ?? '', { language: lang }))
			for (const word of line.words) {
				const entry = word.allDictEntries?.[0];
				if (!entry || !word.gloss) continue;
				cards++;
				const card = resolveCardGloss(entry, word.cleanWord, lang, pageGlossFor(word, entry, lang));
				if (!card || namesALetter(card.text) || (lang === 'fr' && !card.fallback && card.text.split(';').every((part) => isGrammatical(part.trim())))) bad.add(`${word.cleanWord}: ${card?.text}`);
			}
	expect(cards).toBeGreaterThan(30_000);
	expect([...bad]).toEqual([]);
}, 120_000);
