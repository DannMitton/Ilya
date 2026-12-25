/**
 * The words a typeset PDF holds as text (lane 195).
 *
 * A PDF made by a notation program carries its lyrics as text objects, each syllable with its place on the page, so the words
 * need not be read back from the picture of them. Rachmaninov, «Не пой, красавица» (IMSLP99878): the picture gave «ру-зи-и»
 * for «Гру-зи-и», and signs that are no word for «но ты по-ешь и предо».
 *
 * WHAT IS TAKEN: the text of the fonts that print Cyrillic on the page, and the punctuation of the same font that stands
 * against it. WHAT IS NOT: a page with a picture on it or with invisible text, because a scan's hidden text layer is some
 * other program's reading and not the print. Whether the words are the row's own is asked where they are used
 * (`omr/words/printed-rows.ts`).
 *
 * They travel beside the page's picture, keyed by its Blob, so every step between passes a page as it did.
 */

/** One syllable, or one word, of the print: where it stands, in the page picture's pixels. */
export interface PrintedWord {
	text: string;
	x0: number;
	x1: number;
	/** The middle of its small letters. */
	y: number;
}

/** What this reads of a pdf.js text item. */
export interface TextItemLike {
	str: string;
	fontName: string;
	/** pdf.js's text matrix: `[a, b, c, d, x, y]`, in PDF units. */
	transform: readonly number[];
	width: number;
}

const CYRILLIC = /\p{Script=Cyrillic}/u;
/** Half the height of a small letter, as a share of the font's size. */
const HALF_X_HEIGHT = 0.22;
/** A mark this near a word's end, as a share of the font's size, is the word's own. */
const MARK_GAP = 0.5;

/** The page's Cyrillic words in reading order along each line. `toPixels` maps a point of the PDF's page to the picture. */
export function printedWords(items: readonly TextItemLike[], toPixels: (x: number, y: number) => readonly number[]): PrintedWord[] {
	// Upright text alone: a line turned on its side is no lyric.
	const upright = items.filter((i) => i.str.trim() && i.transform[0] > 0 && Math.abs(i.transform[1]) < 0.01 * i.transform[0]);
	const fonts = new Set(upright.filter((i) => CYRILLIC.test(i.str)).map((i) => i.fontName));
	const words: (PrintedWord & { size: number })[] = [];
	const marks: (PrintedWord & { size: number })[] = [];
	for (const item of upright) {
		if (!fonts.has(item.fontName)) continue;
		const [, , , size, x, y] = item.transform;
		const share = item.width / item.str.length;
		for (const m of item.str.matchAll(/\S+/g)) {
			const [x0, py] = toPixels(x + m.index * share, y + size * HALF_X_HEIGHT);
			const [x1] = toPixels(x + (m.index + m[0].length) * share, y);
			const piece = { text: m[0], x0, x1, y: py, size: Math.abs(toPixels(0, size)[1] - toPixels(0, 0)[1]) };
			if (CYRILLIC.test(m[0])) words.push(piece);
			else if (/^\p{P}+$/u.test(m[0]) && !/^[\p{Pd}_]+$/u.test(m[0])) marks.push(piece);
		}
	}
	for (const mark of marks) {
		const host = words.find((w) => Math.abs(w.y - mark.y) < 0.2 * w.size && mark.x0 >= w.x1 - 0.3 * w.size && mark.x0 - w.x1 < MARK_GAP * w.size);
		if (host) host.text += mark.text;
	}
	return words.sort((a, b) => a.y - b.y || a.x0 - b.x0).map(({ text, x0, x1, y }) => ({ text, x0, x1, y }));
}

const byPage = new WeakMap<Blob, { words: readonly PrintedWord[]; picture: Blob }>();

/** Keeps a page's printed words beside its picture, and the picture the word reader is to read, where that is another one. */
export function keepPrintedWords(page: Blob, words: readonly PrintedWord[], picture: Blob = page): void {
	if (words.length > 0 || picture !== page) byPage.set(page, { words, picture });
}

/** The printed words of a page's picture; none for a scan or a photograph. */
export function printedWordsOf(page: Blob): readonly PrintedWord[] {
	return byPage.get(page)?.words ?? [];
}

/** The picture a page's words are read from: the page's own, but for a typeset PDF's (`browserLetters`, `page-pdf.ts`). Both are one size. */
export function wordPictureOf(page: Blob): Blob {
	return byPage.get(page)?.picture ?? page;
}
