/**
 * Finds the printed hyphens in a framed row's own ink (lane 188, 2026-12-24).
 *
 * A word under notes is cut into syllables with a short, low bar between them. The reader of the row looks for letters, and it gives such a bar as a
 * hyphen, as a period, as a colon, or, half the time on a photograph, not at all; and a bar wider than half a letter was taken for a dash and ended the word
 * (`splitTokens`). So a word whose every syllable was read right came out in pieces. The bar itself is plain in the picture, and nothing else in a row of words has its shape.
 *
 * Two halves. `barsOf` runs where the pixels are (`prepareUnderlay`), and lists every flat bar of ink with nothing above or below it. `withHyphens` runs where the
 * reader's answer is (`pageTokens`), and keeps the bars that are hyphens.
 *
 * WHAT IT CHECKS. A bar is a hyphen where its width and its height on the line agree with the other bars of its row
 * (a dash is wider or stands higher; a line that sustains a syllable is longer). The reader's mark at that place is then a hyphen, unless it ends a word in print (a comma,
 * a semicolon, an exclamation or a question mark), which is left alone.
 *
 * WHAT FOLLOWS when it is wrong: two words are written as one, and the singer puts a space between them in LYRICS. No syllable moves.
 *
 * Pure. No DOM.
 */
import { DEFAULT_INK_HEIGHT } from './underlay-frame';
import type { WordBox } from './underlay-page';
import { VOWEL } from './underlay-units';

/** A flat bar of ink in a framed row, in the framed row's pixels; the ends are inside it. */
export interface Bar {
	x0: number;
	x1: number;
	y0: number;
	y1: number;
}

/** All in ink heights of the row (`DEFAULT_INK_HEIGHT`). JUDGEMENT, from the bars of 42 photographed pages. */
const THICK = 0.22;
const NARROW = 0.25;
const WIDE = 0.9;
/** A bar is at least this many times as wide as it is thick. */
const FLAT = 2;
/** How far a hyphen may stand above or below the middle one of its row. */
const OFF_LINE = 0.15;
/** How much narrower and how much wider than the middle one of its row a hyphen may be. */
const NARROWER = 0.6;
const WIDER = 1.6;
/** Ink is darker than this share of the way from black to the paper. */
const INK = 0.65;

/** The flat bars of a framed row, left to right. */
export function barsOf(crop: { width: number; height: number; data: Uint8Array; paper?: number }): Bar[] {
	const { width, height, data } = crop;
	const dark = INK * (crop.paper ?? 255);
	const thick = THICK * DEFAULT_INK_HEIGHT;
	/** The top and the foot of the column's ink, or null where it has none or is taller than a bar. */
	const column = (x: number): [number, number] | null => {
		let top = -1;
		let foot = -1;
		for (let y = 0; y < height; y++) {
			if (data[y * width + x] >= dark) continue;
			if (top < 0) top = y;
			foot = y;
		}
		return top >= 0 && foot - top + 1 <= thick ? [top, foot] : null;
	};
	const bars: Bar[] = [];
	let open: Bar | null = null;
	const close = () => {
		if (open) {
			const wide = open.x1 - open.x0 + 1;
			const tall = open.y1 - open.y0 + 1;
			if (tall <= thick && wide >= NARROW * DEFAULT_INK_HEIGHT && wide <= WIDE * DEFAULT_INK_HEIGHT && wide >= FLAT * tall) bars.push(open);
		}
		open = null;
	};
	for (let x = 0; x < width; x++) {
		const at = column(x);
		if (!at) {
			close();
			continue;
		}
		if (open) {
			open.x1 = x;
			open.y0 = Math.min(open.y0, at[0]);
			open.y1 = Math.max(open.y1, at[1]);
		} else open = { x0: x, x1: x, y0: at[0], y1: at[1] };
	}
	close();
	return bars;
}

const HYPHEN = /^[-–—‐‑]$/u;
const LETTER = /[\p{L}\p{M}]/u;
/** The marks that end a word in print; a hyphen is never read as one of them. */
const ENDS_A_WORD = /[,;!?…]/u;
const middle = (b: { x0: number; x1: number }): number => (b.x0 + b.x1) / 2;
const median = (list: number[]): number => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** The bars that agree with one another in width and in height on the line. */
export function hyphensAmong(bars: readonly Bar[]): Bar[] {
	if (bars.length === 0) return [];
	const line = median(bars.map((b) => (b.y0 + b.y1) / 2));
	const width = median(bars.map((b) => b.x1 - b.x0 + 1));
	return bars.filter((b) => {
		const w = b.x1 - b.x0 + 1;
		return Math.abs((b.y0 + b.y1) / 2 - line) <= OFF_LINE * DEFAULT_INK_HEIGHT && w >= NARROWER * width && w <= WIDER * width;
	});
}

/** The letters nearest the bar, up to the next mark, hold a vowel: from the end of the list (`way` -1) or its start. */
function sings(symbols: readonly { text: string }[], way: 1 | -1): boolean {
	const list = way === 1 ? symbols : [...symbols].reverse();
	const end = list.findIndex((s) => !LETTER.test(s.text));
	return (end < 0 ? list : list.slice(0, end)).some((s) => VOWEL.test(s.text));
}

/** The word box with a hyphen written where `bar` stands between two of its letters; null where that cannot be told. */
function hyphenInside(word: WordBox, bar: Bar): WordBox | null {
	const symbols = word.symbols;
	if (!symbols || symbols.map((s) => s.text).join('') !== word.text) return null;
	// A letter stands before the bar where its box begins before it: the reader often stretches a letter's box over the bar and past it.
	const cut = symbols.findIndex((s) => s.x0 >= bar.x0);
	const before = cut < 0 ? [...symbols] : symbols.slice(0, cut);
	const after = symbols.slice(before.length);
	while (before.length > 0 && !LETTER.test(before[before.length - 1].text)) after.unshift(before.pop()!);
	const marks: typeof symbols = [];
	while (after.length > 0 && !LETTER.test(after[0].text)) marks.push(after.shift()!);
	if (marks.some((m) => ENDS_A_WORD.test(m.text))) return null;
	// The reader wrote this bar already, and one side of it has no vowel because its letters stand in two boxes («про-к» and «о»): its own mark stays.
	const wide = bar.x1 - bar.x0 + 1;
	const written = symbols.some((s) => HYPHEN.test(s.text) && s.x1 >= bar.x0 - wide && s.x0 <= bar.x1 + wide);
	if (written && before.length > 0 && after.length > 0 && !(sings(before, -1) && sings(after, 1))) return word;
	// Both sides of a hyphen are syllables. A piece with no vowel means that the letters' boxes are a letter out, so the piece goes over the bar;
	// and a mark on its other side is this bar, which the reader has written already.
	while (before.length > 0 && after.length > 0 && !sings(before, -1)) {
		if (!LETTER.test(before[before.length - 1].text)) return null;
		after.unshift(before.pop()!);
	}
	while (after.length > 0 && before.length > 0 && !sings(after, 1)) {
		if (!LETTER.test(after[0].text)) return null;
		before.push(after.shift()!);
	}
	const last = before.pop();
	if (last) before.push({ ...last, x1: Math.max(last.x0 + 1, Math.min(last.x1, bar.x0)) });
	const all = [...before, { text: '-', x0: bar.x0, y0: bar.y0, x1: bar.x1, y1: bar.y1 }, ...after];
	return { ...word, text: all.map((s) => s.text).join(''), symbols: all, x1: after.length > 0 ? word.x1 : Math.min(word.x1, bar.x1) };
}

/** The reader's words of a row with its printed hyphens written in. `hyphen` marks a box that is one, whatever its width. */
export function withHyphens(words: readonly WordBox[], bars: readonly Bar[] | undefined): (WordBox & { hyphen?: true })[] {
	let out: (WordBox & { hyphen?: true })[] = [...words];
	if (!bars || bars.length === 0) return out;
	for (const bar of hyphensAmong(bars)) {
		const at = middle(bar);
		const here = out.findIndex((w) => at >= w.x0 - 1 && at <= w.x1 + 1);
		if (here < 0) {
			out.push({ text: '-', ...bar, hyphen: true });
			continue;
		}
		const word = out[here];
		if (LETTER.test(word.text)) {
			const joined = hyphenInside(word, bar);
			if (joined) out = out.map((w, i) => (i === here ? joined : w));
		} else if (!ENDS_A_WORD.test(word.text)) out = out.map((w, i) => (i === here ? { text: '-', x0: w.x0, y0: w.y0, x1: w.x1, y1: w.y1, hyphen: true as const } : w));
	}
	return out.sort((a, b) => a.x0 - b.x0);
}
