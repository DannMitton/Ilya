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
import type { PrintedWord } from '../reader/printed-words';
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
 * letter, so standing alone it would pass for a long dash (`underlay-tokens.ts`), and «чаль-ной» came apart.
 */
function marksOf(read: readonly WordBox[]): WordBox[] {
	const narrow = (s: WordBox): WordBox => ({ ...s, x0: (s.x0 + s.x1) / 2 - 1, x1: (s.x0 + s.x1) / 2 + 1 });
	return read.flatMap((w) => (/\p{L}/u.test(w.text) ? (w.symbols ?? []).filter((s) => s.text === '-').map(narrow) : [w]));
}

/** Each row's words from the print, where the page has them and the reader's agree; the reader's own otherwise. */
export function rowsFromPrint(rows: readonly RowLayout[], reads: readonly (readonly WordBox[])[], words: readonly PrintedWord[]): WordBox[][] {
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
		// A mark that stands on a printed word is a piece of its letters, or its punctuation, which the text already has.
		const free = marksOf(asRead[i]).filter((m) => {
			const box = unframeBox(row.transform, m);
			const x = (box.x0 + box.x1) / 2 + row.offsetX;
			return !printed[i].some((w) => x >= w.x0 && x <= w.x1);
		});
		return [...printed[i].map((w) => asBox(row, w)), ...free].sort((a, b) => a.x0 - b.x0);
	});
}
