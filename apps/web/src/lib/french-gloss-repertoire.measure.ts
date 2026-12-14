/**
 * Lane 149 (French gloss fill, lane A): the repertoire measure, through the app's own path.
 * Every poem of the poem library goes through `processText` in English and in French, with the real dictionary,
 * its gloss tier, the homograph tier, the singer supplement, and the clitic table, as the app holds them. A word
 * is a page gap when English prints a gloss under it and French prints a blank; a card gap when the word card shows
 * English (the EN chip) for an entry in French, as `resolveCardGloss` resolves it (its own French, then its lemma's). Shared by the gate test and the lane's measuring runs.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';
import { installHomographEntries } from '$lib/loader';
import { resolveCardGloss } from '$lib/gloss-resolve';

export const DATA_DIR = join(__dirname, '../../static/data');

/** Loads the dictionary the manifest names, as the loader assembles it, and injects it. */
export function loadRealDictionary(): Record<string, any> {
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8'));
	const dictionary: Record<string, any> = {};
	for (const file of manifest.files)
		for (const line of readFileSync(join(DATA_DIR, file), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			const [word, entry] = JSON.parse(line);
			if (entry.e !== undefined || entry.f !== undefined) entry.g = { en: entry.e || '', fr: entry.f || '', ...(entry.t ? { t: 1 } : {}) };
			dictionary[word] = entry;
		}
	for (const file of manifest.glossFiles)
		for (const line of readFileSync(join(DATA_DIR, file), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			const [word, gloss] = JSON.parse(line);
			const entry = dictionary[word];
			if (!entry) continue;
			if (gloss.E !== undefined) entry.E = gloss.E;
			if (gloss.F !== undefined) entry.F = gloss.F;
			if (gloss.T !== undefined) entry.T = gloss.T;
		}
	installHomographEntries(dictionary, JSON.parse(readFileSync(join(DATA_DIR, 'homographs.json'), 'utf8')));
	setStressDictionary(dictionary);
	setGlossDictionary(dictionary);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA_DIR, 'singer-supplement.json'), 'utf8')));
	return dictionary;
}

export interface RepertoireGap {
	word: string;
	lemma: string;
	count: number;
	en: string;
	fullEn: string;
}

export interface RepertoireMeasure {
	poems: number;
	words: number;
	pageGaps: RepertoireGap[];
	cardGaps: RepertoireGap[];
}

/** Runs every poem in both languages; gaps keyed by the word as the page prints it, lowercased. */
export function measureRepertoire(): RepertoireMeasure {
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8'));
	const poems = JSON.parse(readFileSync(join(DATA_DIR, manifest.poemFiles[0]), 'utf8')).entries as { textModern?: string }[];
	const page = new Map<string, RepertoireGap>();
	const card = new Map<string, RepertoireGap>();
	let words = 0;
	for (const poem of poems) {
		const text = poem.textModern ?? '';
		if (!text.trim()) continue;
		const en = processText(text, { language: 'en' });
		const fr = processText(text, { language: 'fr' });
		en.forEach((line, i) =>
			line.words.forEach((w, j) => {
				words++;
				const f = fr[i].words[j];
				const key = w.cleanWord.toLowerCase();
				const add = (m: Map<string, RepertoireGap>) => {
					const g = m.get(key) ?? { word: key, lemma: w.lemma ?? '', count: 0, en: w.gloss ?? '', fullEn: w.fullGlossEn ?? '' };
					g.count++;
					m.set(key, g);
				};
				if (w.gloss && !f.gloss) add(page);
				const entry = (f.allDictEntries ?? [])[0];
				if (entry && resolveCardGloss(entry, f.cleanWord, 'fr')?.source === 'en') add(card);
			}),
		);
	}
	const sorted = (m: Map<string, RepertoireGap>) => [...m.values()].sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
	return { poems: poems.length, words, pageGaps: sorted(page), cardGaps: sorted(card) };
}
