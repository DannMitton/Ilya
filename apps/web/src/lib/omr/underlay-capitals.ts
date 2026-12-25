/**
 * A capital read inside a word is made small: «до-ле-Та-ет» for «долетает», «каж-Дой» for «каждой» (lane 190, 2026-12-25).
 *
 * In print «Т» and «т», «К» and «к», «Ю» and «ю» differ in size alone, and a syllable that stands apart from its neighbours gives the
 * reader nothing to measure it by.
 *
 * WHAT IT CHECKS. A capital that comes after a small letter of the same word, which no Russian print has, and only where the dictionary
 * holds the word. An unknown word keeps its capital, because there it can be the start of a second word run onto the first
 * («ночь-Без-не»). A word set all in capitals has no small letter, so it is left alone, and so is a word's first letter.
 *
 * Pure.
 */
import { runsOf } from './underlay-close-set';
import { wordKnown } from './underlay-language';
import type { Token } from './underlay-seat';
import type { Word } from './underlay-words';

/** Where a small word folded onto its host ends: «с Отъ» is two words on one note. */
const BETWEEN_WORDS = /\s/u;

/** `texts` are one word's syllables in order; the same list where nothing changes. */
export function smallInside(texts: readonly string[], isWord: (word: string) => boolean): string[] {
	const chars = texts.flatMap((text, syllable) => [...text].map((c) => ({ c, syllable })));
	for (let from = 0; from < chars.length; ) {
		const gap = chars.findIndex((x, i) => i >= from && BETWEEN_WORDS.test(x.c));
		const to = gap < 0 ? chars.length : gap;
		const word = chars.slice(from, to);
		const firstSmall = word.findIndex((x) => /\p{Ll}/u.test(x.c));
		const inside = firstSmall < 0 ? [] : word.slice(firstSmall).filter((x) => /\p{Lu}/u.test(x.c));
		if (inside.length > 0 && wordKnown(word.map((x) => x.c).join(''), isWord) === true) for (const x of inside) x.c = x.c.toLowerCase();
		from = to + 1;
	}
	return texts.map((_, s) => chars.filter((x) => x.syllable === s).map((x) => x.c).join(''));
}

/** The page's words, each with no capital inside it. */
export function smallInsideWords(words: readonly Word[], isWord: (word: string) => boolean): Word[] {
	return words.map((word) => {
		// The syllables no note took stand among the seated ones, so the word is read whole.
		const noteless = word.noteless ?? [];
		const order = [
			...word.syllables.map((y, i) => ({ text: y.text, place: i, seated: true, i })),
			...noteless.map((y, i) => ({ text: y.text, place: y.before - 0.5, seated: false, i })),
		].sort((a, b) => a.place - b.place);
		const now = smallInside(order.map((y) => y.text), isWord);
		if (order.every((y, k) => y.text === now[k])) return word;
		const textOf = (seated: boolean, i: number): string => now[order.findIndex((y) => y.seated === seated && y.i === i)];
		return {
			...word,
			syllables: word.syllables.map((y, i) => ({ ...y, text: textOf(true, i) })),
			...(word.noteless ? { noteless: noteless.map((y, i) => ({ ...y, text: textOf(false, i) })) } : {}),
		};
	});
}

/**
 * The page's words, each with no full stop or colon left inside it: a hyphen can be read twice, as the stop on its syllable and as itself
 * («лу.-го-ва-я»). Only where the dictionary holds the word.
 */
export function noStopsInside(words: readonly Word[], isWord: (word: string) => boolean): Word[] {
	return words.map((word) => {
		const last = word.syllables.length - 1;
		if (last < 1 || word.noteless) return word;
		const syllables = word.syllables.map((y, i) => {
			const text = (i > 0 ? y.text.replace(/^[.:;]+(?=\p{L})/u, '') : y.text).replace(i < last ? /(?<=\p{L})[.:]+$/u : /$^/u, '');
			return text === y.text ? y : { ...y, text };
		});
		return syllables.some((y, i) => y !== word.syllables[i]) && wordKnown(syllables.map((y) => y.text).join(''), isWord) === true ? { ...word, syllables } : word;
	});
}

/**
 * A hyphen read as a period before a syllable read with a capital: «мгно.Ве - нье» is «мгно-ве-нье» (lane 188, 2026-12-25). A period and a
 * capital end a word (`word-ends.ts`), so the two halves would be two words. They are one only where neither half is a word and the
 * dictionary holds the whole. The capital is left for `smallInsideWords`.
 */
export function stopInsideWord(tokens: readonly Token[], isWord: (word: string) => boolean): Token[] {
	const now = [...tokens];
	const textOf = (run: readonly number[]): string => run.map((t) => tokens[t].text.replace(/[^\p{L}]/gu, '')).join('');
	const runs = runsOf(tokens);
	for (let i = 0; i + 1 < runs.length; i++) {
		const last = runs[i][runs[i].length - 1];
		const next = runs[i + 1][0];
		if (next !== last + 1 || !/\p{L}\.$/u.test(tokens[last].text) || !/^\p{Lu}/u.test(tokens[next].text)) continue;
		const [a, b] = [textOf(runs[i]), textOf(runs[i + 1])];
		if (wordKnown(a, isWord) !== false || wordKnown(b, isWord) !== false || wordKnown(a + b, isWord) !== true) continue;
		now[last] = { ...tokens[last], text: tokens[last].text.replace(/\.$/u, '-') };
	}
	return now;
}
