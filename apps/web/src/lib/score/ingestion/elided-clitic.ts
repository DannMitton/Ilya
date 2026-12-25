/**
 * A LEANING WORD TIED TO ITS HOST IS ONE SYLLABLE (N.204, rows b-B1 and b-B2). Notation programs print «в тре-» under one note as «в‿тре-»:
 * two pieces of text with an `<elision>` between them, or the undertie (U+203F) typed into one. That is not two syllables on a note. It
 * holds one vowel, so it is the cell a Russian print writes with a space, and here it becomes that cell, joined by U+00A0 as every
 * leaning word is (`pairings.ts`, `clitic-seat.ts`). Read as an elision, it broke the word around it and its vowel was withheld.
 *
 * A token whose pieces hold two vowels or more is left as it is: there the print does ask for two syllables on one note, Ilya does not
 * choose between them, and the resolvers withhold the vowel. Pure. A score with no such token comes back by reference.
 */
import { NBSP } from '../../text/break-glue';
import { countVowelLetters } from '@ilya/dictionary';
import type { ParsedScore, SyllableInfo } from '@ilya/score-parser';

const UNDERTIE = /\s*‿\s*/gu;

const oneSyllable = (text: string): string => (text.includes('‿') && countVowelLetters(text) === 1 ? text.replace(UNDERTIE, NBSP) : text);

export function joinElidedClitics(score: ParsedScore): ParsedScore {
	let changed = false;
	const vocalLine = score.vocalLine.map((ev) => {
		const syl = ev.syllable;
		if (!syl || ![syl.text, ...(syl.versesInfo ?? []).map((v) => v.text)].some((t) => oneSyllable(t) !== t)) return ev;
		changed = true;
		const { segments, parseFlag, ...rest } = syl;
		const own = oneSyllable(syl.text) !== syl.text;
		const out: SyllableInfo = {
			...rest,
			...(own ? {} : { ...(segments ? { segments } : {}), ...(parseFlag ? { parseFlag } : {}) }),
			text: oneSyllable(syl.text),
			wordContext: oneSyllable(syl.wordContext),
			...(syl.versesInfo ? { versesInfo: syl.versesInfo.map((v) => ({ ...v, text: oneSyllable(v.text) })) } : {}),
			...(syl.verses ? { verses: syl.verses.map(oneSyllable) } : {}),
		};
		return { ...ev, syllable: out };
	});
	return changed ? { ...score, vocalLine } : score;
}
