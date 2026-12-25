/**
 * A lyric row's words from the PDF's own text, in place of the reader's (lane 195; `reader/printed-words.ts`).
 *
 * The rows are cut from the picture and read as before. Where the PDF holds the page's words, each row then takes the printed
 * words that stand in it, letter for letter, and keeps from the reader only what the text has no letter for: the hyphens, the
 * long dashes, and the extender lines, which place the syllables and join them.
 *
 * THE CHECK: the reader's letters must agree with the text over the page (`AGREE`). A font whose letters are stored under
 * other letters' codes, or a text that is not what the page shows, fails it, and the page's words stay the reader's. The
 * check is of the page and not of the row, because the row the reader fails on is the one the text is wanted for.
 */
import type { PrintedWord } from '../../reader/printed-words';
import { framePoint, unframeBox } from './underlay-frame';
import type { RowLayout, WordBox } from './underlay-page';

/** The share of the print's letters the reader must have found, in order, over the page's rows. */
const AGREE = 0.5;

const letters = (s: string): string => (s.toLowerCase().replace(/ё/g, 'е').match(/\p{L}/gu) ?? []).join('');

/** The length of the longest run of letters, not necessarily adjacent, that both hold in order. */
function common(a: string, b: string): number {
	let row = new Array<number>(b.length + 1).fill(0);
	for (const ch of a) {
		const next = [0];
		for (let j = 0; j < b.length; j++) next.push(ch === b[j] ? row[j] + 1 : Math.max(row[j + 1], next[j]));
		row = next;
	}
	return row[b.length];
}

/** The printed words that stand in a row's crop, left to right. */
function inRow(row: RowLayout, words: readonly PrintedWord[]): PrintedWord[] {
	const { width, height } = row.transform;
	return words
		.filter((w) => {
			const x = (w.x0 + w.x1) / 2 - row.offsetX;
			const y = w.y - row.offsetY;
			return x >= 0 && x <= width && y >= 0 && y <= height;
		})
		.sort((a, b) => a.x0 - b.x0);
}

/** A printed word as the reader would give it: a box in the framed row's pixels, its letters sharing it equally. */
function asBox(row: RowLayout, w: PrintedWord): WordBox {
	const at = (x: number) => framePoint(row.transform, x - row.offsetX, w.y - row.offsetY);
	const [a, b] = [at(w.x0), at(w.x1)];
	const half = (row.transform.height * row.transform.scale) / 4;
	const [y0, y1] = [a.y - half, a.y + half];
	const chars = [...w.text];
	const step = (b.x - a.x) / chars.length;
	return { text: w.text, x0: a.x, x1: b.x, y0, y1, symbols: chars.map((text, i) => ({ text, x0: a.x + i * step, x1: a.x + (i + 1) * step, y0, y1 })) };
}

/**
 * The reader's marks that hold no letter, each with its own box: its lone tokens, and the hyphens inside its words. A longer
 * dash at a word's end is the head of the line that carries its last syllable on («не—»), and joins nothing.
 *
 * A hyphen inside a word keeps its place and not its width: the reader called it a hyphen, and gives it the paper up to the next
 * letter, so standing alone it would pass for a long dash (`underlay-tokens.ts`), and «чаль-ной» came apart. That holds where the next
 * syllable follows at once. Where the paper after it is bare, it is the head of such a line after all («по-ешь—», then «и»).
 */
function marksOf(read: readonly WordBox[], pieces: readonly WordBox[]): WordBox[] {
	const narrow = (s: WordBox): WordBox => {
		const middle = (s.x0 + s.x1) / 2;
		const next = pieces.find((p) => p.x1 > s.x1);
		return next && next.x0 - s.x1 <= s.x1 - s.x0 ? { ...s, x0: middle - 1, x1: middle + 1 } : s;
	};
	return read.flatMap((w) => (/\p{L}/u.test(w.text) ? (w.symbols ?? []).filter((s) => s.text === '-').map(narrow) : [w]));
}

/**
 * The hyphens the reader passed over. Where the print is tight, «мо-ре» is read as «море»: its letters are the print's, and the hyphen
 * is gone. The two pieces are then a word by the reader's own witness, which saw one word there, and by the dictionary, which has it.
 * Both are asked: a reader also runs words together that the print keeps apart. A piece with no vowel is a word of its own («в нас»).
 * A hyphen the reader did see, but placed on a letter, is put back too: there the reader's word has its pieces at the print's.
 */
function hyphensPassedOver(pieces: readonly WordBox[], read: readonly WordBox[], isWord: (word: string) => boolean): WordBox[] {
	const middle = (b: WordBox) => (b.x0 + b.x1) / 2;
	const spelled = (run: readonly WordBox[]) => run.map((p) => p.text).join('').toLowerCase().replace(/[^\p{L}]/gu, '');
	return read.flatMap((token) => {
		const run = pieces.filter((p) => middle(p) > token.x0 && middle(p) < token.x1);
		const whole = spelled(run);
		if (run.length < 2) return [];
		// «сто-я.»: the reader's own hyphens part the token as the print parts it.
		const parted = token.text.split('-').map(letters).join('|') === run.map((p) => letters(p.text)).join('|');
		const seen = /^\p{L}+[^\p{L}]*$/u.test(token.text) && letters(token.text).length > whole.length / 2;
		if (!parted && (!seen || run.some((p) => !/[аеёиоуыэюяѣі]/iu.test(p.text)) || !isWord(whole))) return [];
		return run.slice(1).map((p, i) => {
			const x = (run[i].x1 + p.x0) / 2;
			return { text: '-', x0: x - 1, x1: x + 1, y0: p.y0, y1: p.y1 };
		});
	});
}

/** Each row's words from the print, where the page has them and the reader's agree; the reader's own otherwise. */
export function rowsFromPrint(rows: readonly RowLayout[], reads: readonly (readonly WordBox[])[], words: readonly PrintedWord[], isWord: (word: string) => boolean): WordBox[][] {
	const asRead = reads.map((r) => [...r]);
	if (words.length === 0) return asRead;
	const printed = rows.map((row) => inRow(row, words));
	let [found, all] = [0, 0];
	printed.forEach((p, i) => {
		const text = letters(p.map((w) => w.text).join(''));
		found += common(text, letters(asRead[i].map((w) => w.text).join('')));
		all += text.length;
	});
	if (all === 0 || found < AGREE * all) return asRead;
	return rows.map((row, i) => {
		const pieces = printed[i].map((w) => asBox(row, w));
		// A mark that stands on a printed word is a piece of its letters, or its punctuation, which the text already has.
		const free = marksOf(asRead[i], pieces).filter((m) => {
			const box = unframeBox(row.transform, m);
			const x = (box.x0 + box.x1) / 2 + row.offsetX;
			return !printed[i].some((w) => x >= w.x0 && x <= w.x1);
		});
		const between = (a: WordBox, b: WordBox) => free.some((m) => m.text === '-' && m.x0 >= a.x0 && m.x1 <= b.x1);
		const missed = hyphensPassedOver(pieces, asRead[i], isWord).filter((h) => {
			const next = pieces.findIndex((p) => p.x0 > h.x0);
			return !between(pieces[next - 1], pieces[next]);
		});
		return [...pieces, ...free, ...missed].sort((a, b) => a.x0 - b.x0);
	});
}
