/** Syllables joined into a word where the hyphen was misread or missed. */
import { describe, expect, it } from 'vitest';
import { joinGaps, verseWord } from './underlay-gap-join';
import { kindOf, type Seat } from './underlay-seat';
import { sewWords } from './underlay-words';

const seats = (...texts: string[]): Seat[] => {
	let note = 0;
	return texts.map((text, token) => {
		const kind = kindOf(text);
		return { token, kind, text, x: token * 50, note: kind === 'syllable' ? note++ : null, offset: null, unseated: false, runTogether: false };
	});
};
const known = new Set(['заря', 'за', 'дай', 'дайте', 'те', 'бокалы', 'бока', 'песня', 'пес', 'ня', 'искал', 'скал', 'не', 'он', 'судьбою', 'бою', 'молчание']);
const isWord = (w: string) => known.has(w);
const words = (...texts: string[]) => sewWords(joinGaps(seats(...texts), isWord).seats).map((w) => w.syllables.map((s) => s.text).join(''));

describe('joinGaps', () => {
	it('joins two syllables with nothing between them where only the joined word is a word', () => {
		expect(words('за', 'ря')).toEqual(['заря']);
	});

	it('leaves two words that also make one word when joined, where the print says nothing', () => {
		expect(words('дай', 'те')).toEqual(['дай', 'те']);
	});

	it('never makes «налу», a word no poem holds: «на лу, гу» keeps «на» apart (Volkhova\u2019s Lullaby)', () => {
		const held = (w: string) => ['на', 'налу', 'лугу'].includes(w);
		expect(sewWords(joinGaps(seats('на', 'лу', '?', 'гу,'), held).seats).map((w) => w.syllables.map((s) => s.text).join(''))).toEqual(['на', 'лу', 'гу,']);
	});

	it('takes a question mark for the hyphen only after letters that are no word: «Э? то» is «Это»', () => {
		const held = (w: string) => ['это', 'то', 'чего', 'я', 'чегоя', 'за', 'заря'].includes(w.toLowerCase());
		const read = (...texts: string[]) => sewWords(joinGaps(seats(...texts), held).seats).map((w) => w.syllables.map((s) => s.text).join(''));
		expect(read('Э?', 'то')).toEqual(['Это']);
		expect(read('за?', 'ря')).toEqual(['за?', 'ря']);
		expect(read('Э?', 'То')).toEqual(['Э?', 'То']);
	});

	it('takes a period between two of them for the hyphen, alone, at an end, or at a start', () => {
		expect(words('дай', '.', 'те')).toEqual(['дайте']);
		expect(words('пес.', 'ня')).toEqual(['песня']);
		expect(words('судь', '.бо-', 'ю')).toEqual(['судьбою']);
	});

	it('joins a longer run, over hyphens the reader did read', () => {
		expect(words('бо', '.', 'ка-', 'лы,')).toEqual(['бокалы,']);
	});

	it('does not join over a comma, a question mark, or a period with a capital after it', () => {
		expect(words('за,', 'ря')).toEqual(['за,', 'ря']);
		expect(words('за', '?', 'ря')).toEqual(['за', 'ря']);
		expect(words('за.', 'Ря')).toEqual(['за.', 'Ря']);
	});

	it('joins into a capital only where the pieces are no words: «сле ЗЫ» is «слезы», and «за Мной» is two', () => {
		const held = (w: string) => ['слезы', 'за', 'мной', 'замной'].includes(w);
		const read = (...texts: string[]) => sewWords(joinGaps(seats(...texts), held).seats).map((w) => w.syllables.map((s) => s.text).join(''));
		expect(read('сле', 'ЗЫ')).toEqual(['слеЗЫ']);
		expect(read('за', 'Мной')).toEqual(['за', 'Мной']);
	});

	it('takes a syllable the dictionary holds as a rare word for a syllable: «мо имъ», «вый ди»', () => {
		const held = (w: string) => ['мо', 'им', 'моим', 'вый', 'ди', 'выйди', 'не', 'го', 'него'].includes(w);
		const read = (...texts: string[]) => sewWords(joinGaps(seats(...texts), held).seats).map((w) => w.syllables.map((s) => s.text).join(''));
		expect(read('мо', 'им')).toEqual(['моим']);
		expect(read('вый', 'ди')).toEqual(['выйди']);
	});

	it('does not carry a word over the comma that ended it, whatever hyphen was seen there: «вый ди, - се-та»', () => {
		const held = (w: string) => ['выйди', 'сета'].includes(w);
		const read = (...texts: string[]) => sewWords(joinGaps(seats(...texts), held).seats).map((w) => w.syllables.map((s) => s.text).join(''));
		expect(read('вый', 'ди,', '-', 'се-', 'та')).toEqual(['выйди,', 'сета']);
	});

	it('does not join over a line that sustains a syllable, or over letters the page dropped', () => {
		expect(words('за', '_', 'ря')).toEqual(['за', 'ря']);
		const given = seats('за', 'ря');
		expect(joinGaps(given, isWord, new Set([given[1]])).joined).toBe(0);
	});

	it('counts a word of one letter as a word', () => {
		expect(words('и', 'скал')).toEqual(['и', 'скал']);
	});

	it('keeps «то ж» and «б о ком», and «Он. и» whose comma was read as a period', () => {
		const held = (w: string) => ['тож', 'то', 'боком', 'ком', 'они', 'он', 'ни'].includes(w);
		const read = (...texts: string[]) => sewWords(joinGaps(seats(...texts), held).seats).map((w) => w.syllables.map((s) => s.text).join(''));
		expect(read('то', 'ж')).toEqual(['то', 'ж']);
		expect(read('б', 'о', 'ком')).toEqual(['б', 'о', 'ком']);
		expect(read('он.', 'и')).toEqual(['он.', 'и']);
		expect(read('о.', 'ни')).toEqual(['они']);
	});

	it('keeps «и» apart from a syllable that makes three letters with it', () => {
		const three = (w: string) => ['иле', 'лаи', 'его'].includes(w);
		const read = (...texts: string[]) => sewWords(joinGaps(seats(...texts), three).seats).length;
		expect([read('и', 'ле'), read('ла', 'и'), read('е', 'го')]).toEqual([2, 2, 1]);
	});

	it('moves no seat and counts its joins', () => {
		const given = seats('за', 'ря');
		const { seats: out, joined } = joinGaps(given, isWord);
		expect(joined).toBe(1);
		expect(out.filter((s) => s.kind === 'syllable')).toEqual(given);
		expect(joinGaps(seats('не', 'он'), isWord)).toEqual({ seats: seats('не', 'он'), joined: 0 });
	});
});

describe('verseWord', () => {
	it('knows the verse form of a word the dictionary lists in prose', () => {
		const verse = verseWord((w) => ['молчание', 'затмилась'].includes(w));
		expect(verse('молчанье')).toBe(true);
		expect(verse('затмилася')).toBe(true);
		expect(verse('молчать')).toBe(false);
	});

	it('knows a word by its prefix, whose hard sign the old spelling kept: «безъотвѣтная»', () => {
		const verse = verseWord((w) => ['безотвѣтная', 'сума'].includes(w));
		expect(verse('безъотвѣтная')).toBe(true);
		expect(verse('съума')).toBe(false);
	});
});
