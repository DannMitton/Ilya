import { describe, expect, it } from 'vitest';
import { keepPrintedWords, printedWords, printedWordsOf, wordPictureOf, type TextItemLike } from './printed-words';

const SIZE = 10;
const item = (str: string, x: number, y: number, width: number, fontName = 'words'): TextItemLike => ({ str, fontName, transform: [SIZE, 0, 0, SIZE, x, y], width });
/** A page 100 units high, drawn at two pixels to the unit, its top at 0. */
const toPixels = (x: number, y: number) => [2 * x, 2 * (100 - y)];
const texts = (items: TextItemLike[]) => printedWords(items, toPixels).map((w) => w.text);

describe('printedWords', () => {
	it('gives each syllable its place in the picture, line by line', () => {
		const words = printedWords([item('дру', 40, 20, 15), item('зи', 30, 50, 10), item('Гру', 10, 50, 15)], toPixels);
		expect(words.map((w) => [w.text, w.x0, w.x1])).toEqual([['Гру', 20, 50], ['зи', 60, 80], ['дру', 80, 110]]);
		// The middle of the small letters stands above the baseline, which is at 100 px.
		expect(words[0].y).toBeLessThan(100);
		expect(words[0].y).toBeGreaterThan(90);
	});

	it('cuts a run of two words where its space is', () => {
		const [ut, mne] = printedWords([item('ют мне', 10, 50, 30)], toPixels);
		expect([ut.text, ut.x0, ut.x1]).toEqual(['ют', 20, 40]);
		expect([mne.text, mne.x0, mne.x1]).toEqual(['мне', 50, 80]);
	});

	it('leaves out the fonts that print no Cyrillic: the music signs, and the Italian', () => {
		expect(texts([item('не', 10, 50, 10), item('ten.', 10, 70, 15, 'italic'), item('\ue0a4', 10, 60, 5, 'music')])).toEqual(['не']);
	});

	it('puts a mark of punctuation on the word it stands against, and drops a hyphen', () => {
		expect(texts([item('ной', 10, 50, 15), item(':', 26, 50, 3), item('-', 32, 50, 3), item('на', 60, 50, 10)])).toEqual(['ной:', 'на']);
	});

	it('leaves out a line turned on its side', () => {
		expect(texts([{ ...item('Глинка', 10, 50, 30), transform: [0, SIZE, -SIZE, 0, 10, 50] }])).toEqual([]);
	});
});

describe('the words beside a page', () => {
	it('go with the page they were read from, and no other', () => {
		const [page, scan] = [new Blob(['a']), new Blob(['a'])];
		keepPrintedWords(page, [{ text: 'не', x0: 0, x1: 1, y: 0 }]);
		keepPrintedWords(scan, []);
		expect(printedWordsOf(page).map((w) => w.text)).toEqual(['не']);
		expect(printedWordsOf(scan)).toEqual([]);
	});
});

describe('what travels beside a page', () => {
	const page = () => new Blob(['page']);
	it('its words, and the picture they are read from where that is another one', () => {
		const [plain, typeset, letters] = [page(), page(), page()];
		const words = [{ text: 'Гру', x0: 0, x1: 9, y: 4 }];
		keepPrintedWords(typeset, words, letters);
		expect(printedWordsOf(typeset)).toBe(words);
		expect(wordPictureOf(typeset)).toBe(letters);
		expect(printedWordsOf(plain)).toEqual([]);
		expect(wordPictureOf(plain)).toBe(plain);
	});
	it('the second picture stands where the PDF holds no words, and the page\u2019s own where there is no second', () => {
		const [a, b, letters] = [page(), page(), page()];
		keepPrintedWords(a, [], letters);
		keepPrintedWords(b, [{ text: 'и', x0: 0, x1: 1, y: 0 }]);
		expect(wordPictureOf(a)).toBe(letters);
		expect(wordPictureOf(b)).toBe(b);
	});
});
