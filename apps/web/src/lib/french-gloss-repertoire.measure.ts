/**
 * Lane 149 (French gloss fill, lane A): the repertoire measure, through the app's own path.
 * Every poem of the poem library goes through `processText` in English and in French, with the real dictionary,
 * its gloss tier, the homograph tier, the singer supplement, and the clitic table, as the app holds them. A word
 * is a page gap when English prints a gloss under it and French prints a blank; a card gap when the word card shows
 * English (the EN chip) for an entry in French, as `resolveCardGloss` resolves it (its own French, then its lemma's). Shared by the gate test and the lane's measuring runs.
 */
import { processText } from '$lib/pipeline';
import { resolveCardGloss } from '$lib/gloss-resolve';
import { shippedPoems } from './shipped-dictionary.support';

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
	const poems = shippedPoems();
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
