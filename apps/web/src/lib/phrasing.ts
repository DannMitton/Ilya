/**
 * Building a sentence from its parts, in each language: the blanks filled, a list joined, « de » elided (N.204, entry 22).
 *
 * Every filled sentence passes through here, so English and French are assembled one way. Words that show are in `i18n.ts`; this file holds
 * the grammar that joins them. `tv` (`i18n.ts`) looks a string up and fills it in one call.
 */
import { t, type Language } from './i18n';

/**
 * The template with each `{name}` replaced by its value, in one pass: a value is never searched for blanks of its own, so what the singer
 * typed shows as typed. A blank with no value is left as written, so a missing one shows and never vanishes.
 */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
	return template.replace(/\{(\w+)\}/g, (blank, name: string) => (name in values ? String(values[name]) : blank));
}

/** The template with its `%s` slots filled in order. A slot with no value is left as written. */
export function fillSlots(template: string, values: readonly (string | number)[] = []): string {
	let next = 0;
	return template.replace(/%s/g, (slot) => (next < values.length ? String(values[next++]) : slot));
}

/** The template with its lettered blanks (`%m`, `%v`) replaced by the value under each letter, in one pass. One with no value is left as written. */
export function fillMarks(template: string, values: Readonly<Record<string, string | number>>): string {
	return template.replace(/%([a-z])/g, (blank, letter: string) => (letter in values ? String(values[letter]) : blank));
}

/**
 * The separator before item `idx` in a natural-language list. N.34: the
 * joins are dictionary keys, because English takes the Oxford comma
 * ("a, b, and c") and French does not ("a, b et c"), which collapses the
 * French pair and final joins onto the same word.
 */
export function listSep(idx: number, len: number, language: Language): string {
	if (idx === 0) return '';
	if (len === 2) return t('profile.provisional.listSepPair', language);
	return idx === len - 1 ? t('profile.provisional.listSepFinal', language) : t('profile.provisional.listSepMedial', language);
}

/** The word between the two ends of a range: "9 to 12"; « 9 à 12 ». */
export const rangeWord = (language: Language): string => (language === 'fr' ? ' à ' : ' to ');

/** "11, 18, and 64"; « 11, 18 et 64 ». */
export function joinList(items: readonly string[], language: Language): string {
	return items.map((item, i) => listSep(i, items.length, language) + item).join('');
}

/** Vowels named in a sentence, each in its brackets: "[i], [e], and [a]"; « [i], [e] et [a] ». */
export function vowelList(vowels: readonly string[], language: Language): string {
	return joinList(vowels.map((v) => `[${v}]`), language);
}

/** « de » before a French infinitive, elided before a vowel or a mute h. */
export function deBefore(infinitive: string): string {
	return /^[aeiouhâàéèêîôû]/i.test(infinitive) ? 'd’' : 'de ';
}

/** A count of beats as the language writes it: 3.5 in English, 3,5 in French. */
export function beatsIn(count: number, language: 'en' | 'fr'): string {
	return language === 'fr' ? String(count).replace('.', ',') : String(count);
}
