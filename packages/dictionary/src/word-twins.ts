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
import { countModernVowelLetters, isModernVowelLetter } from './vowel-letters';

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

const stressOf = (e: TwinEntry): number => e.s ?? e.stress ?? -1;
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
		const stress = stressOf(entries[0]);
		const agrees = entries.every((e) => stressOf(e) === stress
			&& (!rule.pos || rule.pos.includes(e.p ?? e.pos ?? ''))
			&& (!rule.lemma || rule.lemma.test(e.l ?? e.lemma ?? '')));
		if (!agrees || stress < 0 || stress >= vowels) continue;
		if (rule.stemStressed && stress >= countModernVowelLetters(stem)) continue;
		if (answer && answer.stress !== stress) return null; // two rules, two stresses: neither is sure
		answer ??= { form, stress };
	}
	return answer;
}

const GRAVE = '\u0300';

/** The build's vowel count skipped ѐ and ѝ, the only two letters that carry a grave as one character: count them back in. */
function countedStress(form: string, stress: number): number {
	let seen = -1;
	let all = -1;
	for (const c of form) {
		if (c === 'ѐ' || c === 'ѝ') all++;
		else if (isModernVowelLetter(c)) { all++; seen++; }
		else continue;
		if (seen === stress && c !== 'ѐ' && c !== 'ѝ') return all;
	}
	return -1;
}

/** The word with ё put for each choice of up to two of its е's, the word itself first. */
function withYo(word: string): string[] {
	const at = [...word.matchAll(/е/g)].map((m) => m.index);
	const put = (...places: number[]) => [...word].map((c, i) => (places.includes(i) ? 'ё' : c)).join('');
	return [word, ...at.map((i) => put(i)), ...at.flatMap((i, n) => at.slice(n + 1).map((j) => put(i, j)))];
}

/**
 * The dictionary's own spelling of a compound, where it is not the printed one. 1,232 forms are listed only with their second stress
 * marked by a grave (дрѐвнерусских, сѐро-голубой), and a few compounds have two ё's (трёхколёсный, тё̀мно-зелёные), which ё
 * restoration, one letter at a time, does not reach. `form` is the dictionary's spelling, `word` the same without the grave.
 * Found by the sweep of 2026-12-24. Null unless every spelling found agrees on the stress and on the ё.
 */
export function markedTwin(word: string, find: Find): { form: string; word: string; stress: number } | null {
	const vowels = countModernVowelLetters(word);
	if (vowels < 2) return null;
	let answer: { form: string; word: string; stress: number } | null = null;
	for (const spelling of withYo(word)) {
		const marked = [...spelling].flatMap((c, i) => (isModernVowelLetter(c) ? [(spelling.slice(0, i + 1) + GRAVE + spelling.slice(i + 1)).normalize('NFC')] : []));
		for (const form of [spelling, ...marked]) {
			for (const entry of entriesOf(find(form))) {
				const stress = countedStress(form, stressOf(entry));
				if (stress < 0 || stress >= vowels) continue;
				if (answer && (answer.stress !== stress || answer.word !== spelling)) return null;
				answer ??= { form, word: spelling, stress };
			}
		}
	}
	return answer;
}
