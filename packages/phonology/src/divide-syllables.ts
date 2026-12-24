/**
 * THE ONE DIVIDER OF A PRINTED WORD INTO SYLLABLES (N.204, consolidation entry 1; Dann 2026-12-24 17:35: "can we re-route that step to
 * the correct process to save building it twice?").
 *
 * TEXT divides words with `GraysonEngine.syllabify`. The scan reader and the arrival of a file asked the same function, but handed it
 * the print's own letters, and the engine reads the ten modern vowels: «мнѣ-что» came back as one piece, was called a word the engine
 * could not cut, and went under one note with two vowels. Here each abolished vowel letter is shown to the engine as the modern letter
 * it became, one letter for one letter, and the pieces are then cut from the print's own letters.
 *
 * THE PROMISE, which every caller may rely on: for a run of letters, the pieces rejoin to it exactly, in its own case, and each piece
 * holds one vowel, or the word has no vowel and is one piece. Where the engine's pieces do not keep it, the word is cut before the
 * last consonant that stands before each later vowel, which is the engine's own rule without its exceptions.
 */
import { countVowelLetters, VOWEL_LETTER } from '@ilya/dictionary';
import { GraysonEngine } from './engine';

const MODERN_FOR: Readonly<Record<string, string>> = { ѣ: 'е', і: 'и', ѵ: 'и' };

/** The print's letters in lower case, with each abolished vowel letter as its modern one. The same number of characters, or null. */
function forEngine(word: string): string | null {
	const out = Array.from(word, (c) => {
		const low = c.toLowerCase();
		return MODERN_FOR[low] ?? low;
	}).join('');
	return out.length === word.length ? out : null;
}

function cutBeforeOnset(word: string): string[] {
	const out: string[] = [];
	let start = 0;
	let seen = false;
	for (let i = 0; i < word.length; i++) {
		if (!VOWEL_LETTER.test(word[i])) continue;
		if (seen) {
			let at = i;
			// Back over a sign to the consonant it belongs to; a vowel straight after a vowel is cut between the two.
			while (at > start + 1 && /[ьъ]/iu.test(word[at - 1])) at--;
			if (at > start + 1 && !VOWEL_LETTER.test(word[at - 1])) at--;
			out.push(word.slice(start, at));
			start = at;
		}
		seen = true;
	}
	out.push(word.slice(start));
	return out;
}

/** The syllables of a printed word, in its own letters: see THE PROMISE. `word` is a run of letters, with no space or mark. */
export function divideSyllables(word: string): string[] {
	const nfc = word.normalize('NFC');
	const vowels = countVowelLetters(nfc);
	if (vowels < 2) return [nfc];
	const modern = forEngine(nfc);
	const pieces = modern === null ? [] : GraysonEngine.syllabify(modern);
	if (modern !== null && pieces.join('') === modern && pieces.length === vowels) {
		let at = 0;
		const own = pieces.map((p) => nfc.slice(at, (at += p.length)));
		if (own.every((p) => countVowelLetters(p) === 1)) return own;
	}
	return cutBeforeOnset(nfc);
}
