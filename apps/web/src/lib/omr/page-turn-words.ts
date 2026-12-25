/**
 * A word printed over a page turn (lane 195): «ро-ко-» at the foot of a page, «вой» at the head of the next.
 *
 * Each page's words are sewn alone, so such a word was read as two, and transcribed as two: «ко» and «вой» for «роковой»
 * (Rachmaninov, «Не пой, красавица», pages 3 and 4). It is joined where the first page ends on a hyphen and the next page
 * opens on a small letter, both of which the print shows; a capital opens a new line of the poem.
 *
 * A line that extends the last vowel to the edge of the page is sometimes read as a hyphen: «жизнь___», then «мо-ю» (Balakirev, lane 196). So where the
 * last word is whole in the dictionary and the two together are no word, they stay two.
 *
 * A LONG hyphen at the foot of the page may be that line too (`mayGoOn`): there the two together must be a word («вни-», «зу»), as at a long hyphen inside a row (`underlay-dash-join.ts`).
 */
import { wordKnown } from './underlay-language';
import type { UnderlayPage } from './underlay-page';
import type { Word } from './underlay-words';

const textOf = (word: Word): string => word.syllables.map((s) => s.text).join('');

/** Whether the last word of `page` goes on as the first word of `next`. Without `isWord` the hyphen alone decides. */
export function turnsThePage(page: UnderlayPage | null, next: UnderlayPage | null | undefined, isWord?: (word: string) => boolean): boolean {
	const [last, first] = [page?.words.at(-1), next?.words[0]];
	if (!(page?.goesOn || page?.mayGoOn) || !last || !first || !/^\p{Ll}/u.test(first.syllables[0]?.text ?? '')) return false;
	if (!page.goesOn) return isWord !== undefined && wordKnown(textOf(last) + textOf(first), isWord) === true;
	return !isWord || wordKnown(textOf(last), isWord) !== true || wordKnown(textOf(last) + textOf(first), isWord) === true;
}

/** The words of a page with its first or its last marked as part of one that began, or ends, on another page. */
export function overTheTurn(words: readonly Word[], from: boolean, to: boolean): Word[] {
	return words.map((word, w) => {
		const [opens, closes] = [!(from && w === 0), !(to && w === words.length - 1)];
		if (opens && closes) return word;
		const last = word.syllables.length - 1;
		return {
			...word,
			syllables: word.syllables.map((s, i) => {
				const [first, end] = [opens && i === 0, closes && i === last];
				return { ...s, syllabic: first ? (end ? 'single' : 'begin') : end ? 'end' : 'middle' };
			}),
		};
	});
}
