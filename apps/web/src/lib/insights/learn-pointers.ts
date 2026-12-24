/**
 * POINTERS FROM INSIGHTS TO LEARN (Dann 2026-10-26 15:36, `docs/memory/INBOX.md`: "see the passage in LEARN dealing with x"; 15:38, links that
 * open the section with one click). Each vowel, and the soft consonants of a cluster, has one passage in LEARN that explains it. An observation
 * points to its vowel's passage, and each passage is pointed to once a song, at the first observation it serves, so the page never nags.
 *
 * THE HEADINGS ARE LEARN'S OWN, in both languages; `learn-pointers.test.ts` reads `LearnContent.svelte` and fails when a heading or an anchor
 * there changes and this table does not. [e] and [a] go to the passage on interpalatal vowels, which is where LEARN explains both.
 */
import { t, type Language } from '$lib/i18n';
import type { Run } from '$lib/sources';
import { vowelList } from '$lib/analysis/placeholder-line';

export type PassageId = 'learn-unit-3' | 'learn-u3-note-o' | 'learn-u3-interpalatal' | 'learn-u4-akanye' | 'learn-u4-ikanye' | 'learn-u6-velari' | 'learn-u6-clusters';

/** Each passage's heading as LEARN prints it. */
export const PASSAGES: Record<PassageId, Record<Language, string>> = {
	'learn-unit-3': { en: 'Stressed Vowels', fr: 'Les voyelles accentuées' },
	'learn-u3-note-o': { en: 'A note on /o/', fr: 'Un mot sur le /o/' },
	'learn-u3-interpalatal': { en: 'Two vowels change colour near soft consonants.', fr: 'Deux voyelles changent de couleur au voisinage des consonnes molles.' },
	'learn-u4-akanye': { en: '⟨о⟩ and ⟨а⟩ follow different paths when unstressed.', fr: '⟨о⟩ et ⟨а⟩ suivent des chemins différents sans accent.' },
	'learn-u4-ikanye': { en: '⟨е⟩ and ⟨я⟩ reduce toward [ɪ].', fr: '⟨е⟩ et ⟨я⟩ se réduisent vers [ɪ].' },
	'learn-u6-velari': { en: 'Velar-i [ɨ]', fr: 'Le i vélaire [ɨ]' },
	'learn-u6-clusters': { en: 'Regressive Palatalization in Clusters', fr: 'La palatalisation régressive dans les groupes consonantiques' },
};

export const VOWEL_PASSAGE: Readonly<Record<string, PassageId>> = {
	i: 'learn-unit-3',
	'ɛ': 'learn-unit-3',
	'ɑ': 'learn-unit-3',
	u: 'learn-unit-3',
	o: 'learn-u3-note-o',
	e: 'learn-u3-interpalatal',
	a: 'learn-u3-interpalatal',
	'ʌ': 'learn-u4-akanye',
	'ɪ': 'learn-u4-ikanye',
	'ɨ': 'learn-u6-velari',
};

/** A sentence with its `{heading}` as the link: the heading's full stop, where it has one, gives way to the sentence's. */
function sentence(key: string, passage: PassageId, language: Language, vars: Record<string, string> = {}): Run[] {
	const text = Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), t(key, language));
	const [before, after] = text.split('{heading}');
	return [{ text: before }, { text: PASSAGES[passage][language].replace(/\.$/, ''), learn: passage }, { text: after }];
}

/** The song's pointers. `forVowels` and `forCluster` answer once per passage and null after that, so the caller asks in page order. */
export function learnPointers(language: Language) {
	const given = new Set<PassageId>();
	return {
		forVowels(vowels: readonly string[]): Run[] | null {
			const next = vowels.find((v) => VOWEL_PASSAGE[v] && !given.has(VOWEL_PASSAGE[v]));
			if (next === undefined) return null;
			const passage = VOWEL_PASSAGE[next];
			given.add(passage);
			const served = [...new Set(vowels)].filter((v) => VOWEL_PASSAGE[v] === passage);
			return sentence('insights.learn.vowel', passage, language, { vowels: vowelList(served, language) });
		},
		forCluster(): Run[] | null {
			if (given.has('learn-u6-clusters')) return null;
			given.add('learn-u6-clusters');
			return sentence('insights.learn.cluster', 'learn-u6-clusters', language);
		},
	};
}
