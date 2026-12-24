/**
 * WORD TWINS: an old or poetic form that takes its stress from the everyday form it stands for.
 *
 * Song texts are full of forms no dictionary lists (билося, мечтаньях, склонясь, исчезнул). Each one here differs from a form the
 * dictionary does list by an ending that cannot move the stress, so the listed form's stress is the printed word's, counted from the
 * front. `poetic-normalizer.ts` does this for six soft-sign endings and is tried first; this table is the rest.
 *
 * The rule proposes and the dictionary disposes, and here it has to be sure: the listed form must have one stress. A form with two
 * readings (замок) proposes nothing, and the word keeps its VERIFY box.
 *
 * Measured 2026-12-24 against every pair two sources hold, the app's dictionary (943,248 words, its homographs included) and Russian
 * Wiktionary (2,588,726 spellings, the kaikki.org extract). REFUSED, because they were wrong too often: не- for the word without it
 * (2%), -я for -ив (18%), -у for -ую (32%), -ы for -ые (5%), по- (6%), -ти for -ть (55%). Those words go on the exact list.
 */
import { countModernVowelLetters } from './vowel-letters';

/** What the rules read of a dictionary entry; `compact.ts` and the JSON both have these fields. */
interface TwinEntry { s?: number; stress?: number; p?: string; pos?: string; l?: string; lemma?: string }
type Find = (word: string) => unknown;

interface TwinRule {
	/** The printed ending. */
	ending: string;
	/** The listed form's ending. */
	twin: string;
	/** What the stem must look like. */
	stem?: RegExp;
	/** The listed form's parts of speech, all of them. */
	pos?: readonly string[];
	/** The listed form's lemma. */
	lemma?: RegExp;
	/** True where the ending replaced is itself a syllable that can carry the stress: a listed form stressed there proposes nothing. */
	stemStressed?: boolean;
}

const AFTER_VOWEL = /[аеёиоуыэюя]$/;
const VERBAL = ['verb', 'participle', 'adv'] as const;
const COMPARATIVE = ['adj', 'adv'] as const;

const RULES: readonly TwinRule[] = [
	// билося, from билось. Common in folk verse. -сь holds no vowel, so the stress cannot be on it, and -ся after a vowel never takes it.
	{ ending: 'ся', twin: 'сь', stem: AFTER_VOWEL, pos: VERBAL },
	// склонясь, from склонившись. 0 wrong of 397.
	{ ending: 'ясь', twin: 'ившись' },
	// смертию, from смертью: feminine nouns in -ь. Not after -ен-, -ан-, -ян-, -ин-, where -ию is the dative of a noun in -ие (печению). 0 wrong of 32.
	{ ending: 'ию', twin: 'ью', stem: /(?:.{2}[^н]|[^аеяи]н)$/, pos: ['noun'], lemma: /ь$/, stemStressed: true },
	// счастие, веселия, зелием, from счастье, веселья, зельем: the pair `poetic-normalizer.ts` has the other way round. 0 wrong of 81.
	...([['ие', 'ье'], ['ия', 'ья'], ['ием', 'ьем']] as const).map(([ending, twin]): TwinRule => ({ ending, twin, pos: ['noun'], lemma: /ье$/, stemStressed: true })),
	// мечтаньях, from мечтаниях: the plural endings that table lacks. 2 of 1,248 differ, both variants between the two sources.
	...([['ьях', 'иях'], ['ьям', 'иям'], ['ьями', 'иями']] as const).map(([ending, twin]): TwinRule => ({ ending, twin, pos: ['noun'], lemma: /ие$/ })),
	// печальней, from печальнее. 17 of 13,354 differ, each a different word that is itself in the dictionary (вещей, колей).
	{ ending: 'ей', twin: 'ее', stem: /.{4}$/, pos: COMPARATIVE },
	// исчезнул, повиснула, from исчезнуть, повиснуть. 2 of 1,390 differ (промокнул, запахнул), both in the dictionary.
	...['нул', 'нула', 'нуло', 'нули'].map((ending): TwinRule => ({ ending, twin: 'нуть', pos: ['verb'] })),
	// гадаючи, улыбаючись, from гадаю, улыбаюсь: the folk gerund. Only where the stress is before the -ю.
	{ ending: 'ючи', twin: 'ю', stem: AFTER_VOWEL, pos: ['verb'], stemStressed: true },
	{ ending: 'ючись', twin: 'юсь', stem: AFTER_VOWEL, pos: ['verb'], stemStressed: true },
	// великия, from великие: the old plural once its і is written и. With its own letter it goes through `lookupOnlyTwin`.
	{ ending: 'ия', twin: 'ие', lemma: /(?:ий|ийся)$/, pos: ['adj', 'participle', 'verb'] },
	{ ending: 'ыя', twin: 'ые', lemma: /(?:ый|ой)$/, pos: ['adj', 'participle', 'verb'] },
];

const entriesOf = (found: unknown): TwinEntry[] => (!found ? [] : Array.isArray(found) ? found : [found as TwinEntry]);

/**
 * The listed form a printed word takes its stress from, or null.
 *
 * @param word - Lowercase Cyrillic word, no punctuation and no stress mark.
 * @param find - The dictionary: an entry, a list of entries, or nothing.
 */
export function wordTwin(word: string, find: Find): { form: string; stress: number } | null {
	const vowels = countModernVowelLetters(word);
	if (vowels < 2) return null;
	let answer: { form: string; stress: number } | null = null;
	for (const rule of RULES) {
		if (!word.endsWith(rule.ending)) continue;
		const stem = word.slice(0, -rule.ending.length);
		if (stem.length < 2 || (rule.stem && !rule.stem.test(stem))) continue;
		const form = stem + rule.twin;
		const entries = entriesOf(find(form));
		if (entries.length === 0) continue;
		const stress = entries[0].s ?? entries[0].stress ?? -1;
		const agrees = entries.every((e) => (e.s ?? e.stress ?? -1) === stress
			&& (!rule.pos || rule.pos.includes(e.p ?? e.pos ?? ''))
			&& (!rule.lemma || rule.lemma.test(e.l ?? e.lemma ?? '')));
		if (!agrees || stress < 0 || stress >= vowels) continue;
		if (rule.stemStressed && stress >= countModernVowelLetters(stem)) continue;
		if (answer && answer.stress !== stress) return null; // two rules, two stresses: neither is sure
		answer ??= { form, stress };
	}
	return answer;
}
