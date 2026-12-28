/**
 * The long lines printed in a row of words, measured in the ink.
 *
 * A HYPHEN IS SHORT AND A LINE THAT SUSTAINS A VOWEL IS LONG. Height doesn't tell them apart: 23 of 38 old scores set the hyphen on the baseline too.
 * On those scores the longest hyphen inside a word is 1.3 staff spaces long, and the shortest line read as a dash is 2.2, but for a few hair-thin ones.
 * The reader's box for a dash doesn't tell either, because it may hold half the line: «любви___ внимая» was «любвини мая» (Mussorgsky, Sunless no. 4).
 *
 * Pure.
 */
import { INK_BELOW_PAPER, type GreyBand } from './underlay-rows';
import { paperTone } from '../grey-page';

/** The shortest line, in staff spaces. JUDGEMENT: between the longest hyphen and the shortest line measured. */
export const LINE_LENGTH = 1.8;
/** The thickest line, in staff spaces; a beam is thicker. */
const LINE_THICK = 0.4;
/** The widest break in the ink of one line, in staff spaces. */
const LINE_BREAK = 0.08;

/**
 * How far over and under a line, in staff spaces, the page is blank, and along what share of it. The heads and the feet of letters printed close
 * together make level strokes too, and so do the piano's ledger lines, a staff space apart.
 */
const BLANK_OVER = 1;
const BLANK_UNDER = 0.2;
const BLANK_SHARE = 0.85;
/** At least this much of the blank over it is in the crop: of a beam that the crop cuts in two, nothing over it is known. */
const SEEN_OVER = 0.5;
/** A line may slope or be ragged, so this much at its own edge is not looked at. */
const LINE_EDGE = 0.1;

/** A line's left and right end. */
export type PrintedLine = readonly [x0: number, x1: number];

/** The long level lines of a row's crop, left to right, in the crop's pixels. */
export function printedLines(row: GreyBand, staffSpace: number): PrintedLine[] {
	const ink = (row.paper ?? paperTone(row.data)) - INK_BELOW_PAPER;
	const least = LINE_LENGTH * staffSpace;
	const gap = Math.max(1, Math.round(LINE_BREAK * staffSpace));
	const found: { x0: number; x1: number; y0: number; y1: number }[] = [];
	const add = (x0: number, x1: number, y: number): void => {
		if (x1 - x0 + 1 < least) return;
		const same = found.find((l) => l.y1 >= y - 1 && l.x0 <= x1 && l.x1 >= x0);
		if (same) Object.assign(same, { x0: Math.min(same.x0, x0), x1: Math.max(same.x1, x1), y1: y });
		else found.push({ x0, x1, y0: y, y1: y });
	};
	for (let y = 0; y < row.height; y++) {
		let from = -1;
		let last = -1;
		for (let x = 0; x < row.width; x++) {
			if (row.data[y * row.width + x] >= ink) continue;
			if (from >= 0 && x - last - 1 > gap) {
				add(from, last, y);
				from = -1;
			}
			if (from < 0) from = x;
			last = x;
		}
		if (from >= 0) add(from, last, y);
	}
	/** Along most of the line the page is blank from row `from` to row `to`. */
	const blank = (l: { x0: number; x1: number }, from: number, to: number): boolean => {
		let clear = 0;
		for (let x = l.x0; x <= l.x1; x++) {
			let y = from;
			while (y <= to && row.data[y * row.width + x] >= ink) y++;
			if (y > to) clear++;
		}
		return clear >= BLANK_SHARE * (l.x1 - l.x0 + 1);
	};
	const over = Math.round(BLANK_OVER * staffSpace);
	const edge = 2 + Math.round(LINE_EDGE * staffSpace);
	const under = Math.round(BLANK_UNDER * staffSpace);
	const foot = row.height - 1;
	return found
		.filter((l) => l.y1 - l.y0 + 1 <= LINE_THICK * staffSpace && l.y0 - edge >= SEEN_OVER * staffSpace)
		.filter((l) => blank(l, Math.max(0, l.y0 - edge - over), l.y0 - edge) && blank(l, Math.min(foot, l.y1 + edge), Math.min(foot, l.y1 + edge + under)))
		.map((l): PrintedLine => [l.x0, l.x1 + 1])
		.sort((a, b) => a[0] - b[0]);
}

/** Does one of the lines stand between two syllables, from the right edge of the first to the left edge of the second? One that passes under or over their letters is no line of the words. */
export function lineBetween(lines: readonly PrintedLine[], from: number, to: number, slack: number): boolean {
	return lines.some(([x0, x1]) => x0 >= from - slack && x1 <= to + slack);
}
