/**
 * A word printed over a page turn (lane 195): «ро-ко-» at the foot of a page, «вой» at the head of the next.
 *
 * Each page's words are sewn alone, so such a word was read as two, and transcribed as two: «ко» and «вой» for «роковой»
 * (Rachmaninov, «Не пой, красавица», pages 3 and 4). It is joined where the first page ends on a hyphen and the next page
 * opens on a small letter, both of which the print shows; a capital opens a new line of the poem.
 */
import type { UnderlayPage } from './underlay-page';
import type { Word } from './underlay-words';

/** Whether the last word of `page` goes on as the first word of `next`. */
export function turnsThePage(page: UnderlayPage | null, next: UnderlayPage | null | undefined): boolean {
	return !!page?.goesOn && page.words.length > 0 && /^\p{Ll}/u.test(next?.words[0]?.syllables[0]?.text ?? '');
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
