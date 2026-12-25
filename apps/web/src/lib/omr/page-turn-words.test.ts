import { describe, expect, it } from 'vitest';
import { overTheTurn, turnsThePage } from './page-turn-words';
import type { UnderlayPage } from './underlay-page';
import type { Seat } from './underlay-seat';
import { sewWordsAndLeftOut } from './underlay-words';

const seat = (text: string, note: number): Seat => ({ token: note, kind: 'syllable', text, x: note * 100, note, offset: 0, by: null, unseated: false, runTogether: false, shared: false });
const page = (...texts: string[]) => sewWordsAndLeftOut(texts.map(seat)) as unknown as UnderlayPage;
const syllabics = (words: UnderlayPage['words']) => words.map((w) => w.syllables.map((s) => `${s.text}:${s.syllabic}`));

describe('a word printed over a page turn', () => {
	it('goes on where the page ends on a hyphen and the next opens on a small letter', () => {
		expect(turnsThePage(page('ро-', 'ко-'), page('вой', 'те-', 'бя'))).toBe(true);
	});

	it('ends with the page where no hyphen stands there, where the next line opens on a capital, and where there is no next page', () => {
		expect(turnsThePage(page('чуд-', 'но'), page('бы-', 'ло'))).toBe(false);
		expect(turnsThePage(page('ро-'), page('На'))).toBe(false);
		expect(turnsThePage(page('ро-'), null)).toBe(false);
		expect(turnsThePage(null, page('вой'))).toBe(false);
	});

	it('ends with the page where the word is whole and the two together are none: the line over the edge was an extender', () => {
		const isWord = (w: string) => ['жизнь', 'мою', 'пере', 'перелётный'].includes(w);
		expect(turnsThePage(page('жизнь-'), page('мо-', 'ю'), isWord)).toBe(false);
		expect(turnsThePage(page('пе-', 'ре-'), page('лёт-', 'ный'), isWord)).toBe(true);
		expect(turnsThePage(page('ро-', 'ко-'), page('вой'), isWord)).toBe(true);
	});

	it('goes on over a long hyphen only where the two together are a word', () => {
		const long = (text: string) => ({ ...page(text), mayGoOn: true }) as UnderlayPage;
		const isWord = (w: string) => ['внизу', 'от', 'дам', 'отдам', 'звонкая'].includes(w);
		expect(turnsThePage(long('вни'), page('зу'), isWord)).toBe(true);
		expect(turnsThePage(long('от'), page('дам'), isWord)).toBe(true);
		expect(turnsThePage(long('дам'), page('от'), isWord)).toBe(false);
		expect(turnsThePage(long('вни'), page('зу'))).toBe(false);
	});

	it('is one word in the song: its first page opens it, and its last closes it', () => {
		expect(syllabics(overTheTurn(page('лый', 'ро-', 'ко-').words, false, true))).toEqual([['лый:single'], ['ро:begin', 'ко:middle']]);
		expect(syllabics(overTheTurn(page('вой', 'те-', 'бя').words, true, false))).toEqual([['вой:end'], ['те:begin', 'бя:end']]);
		expect(syllabics(overTheTurn(page('пе-').words, false, true))).toEqual([['пе:begin']]);
		expect(syllabics(overTheTurn(page('чаль-', 'ной').words, true, false))).toEqual([['чаль:middle', 'ной:end']]);
	});
});
