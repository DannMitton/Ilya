/**
 * THE LETTERS OF A PIECE WITH NO VOWEL STAY ON THEIR WORD (N.204, row k-D10). A print, or the reader, can divide «жизнь» as «жи-знь». The
 * piece «знь» takes no note (`assert-vowel-per-note.ts`), and until this file it was dropped, so the page said «жи», and the hyphen it left
 * behind joined «жи» to the NEXT word. A file's own lyrics have always joined such a piece to its word (`vowelless-fold.ts`).
 *
 * ONLY WHERE IT IS CERTAIN. A vowelless piece on a scan is often a misread mark, so its letters are kept only where the print's hyphens
 * join it to the word and the dictionary knows the whole word with it. Anything else is dropped as before. No note moves: the piece
 * takes none, and its neighbour keeps its own box. Direction is the arrival's: forward where the word goes on, else backward.
 *
 * Pure.
 */
import { VOWEL_LETTER } from '@ilya/dictionary';
import { wordKnown } from './underlay-language';
import type { Token } from './underlay-seat';

// A short hyphen only. A long dash beside a lone letter is as often a line of the piano's music («т— от» under a song's last bars).
const JOINT = /^[-‐‑]+$/u;
const STARTS = /^[-‐‑]+/u;
const ENDS = /[-‐‑]+$/u;
const core = (text: string): string => text.trim().replace(STARTS, '').replace(ENDS, '');

/** The texts of `units` with each certain piece joined to its neighbour. `refused`: the indexes of the units that take no note. */
export function joinVowellessPieces(units: readonly Token[], refused: ReadonlySet<number>, isWord: (word: string) => boolean): { texts: string[]; joined: number } {
	const texts = units.map((u) => u.text);
	let joined = 0;
	const isJoint = (i: number): boolean => JOINT.test(texts[i]?.trim() ?? '');
	/** The unit the print's hyphen joins to unit `i` on one side, or -1. */
	const linked = (i: number, step: 1 | -1): number => {
		const near = i + step;
		if (near < 0 || near >= units.length) return -1;
		const over = isJoint(near);
		const to = over ? near + step : near;
		if (to < 0 || to >= units.length || isJoint(to) || !/\p{L}/u.test(texts[to])) return -1;
		const [left, right] = step === 1 ? [texts[i], texts[to]] : [texts[to], texts[i]];
		return over || ENDS.test(left.trim()) || STARTS.test(right.trim()) ? to : -1;
	};
	for (const i of [...refused].sort((a, b) => a - b)) {
		if (!/\p{L}/u.test(texts[i]) || VOWEL_LETTER.test(texts[i])) continue;
		// Pieces with no vowel can stand side by side («гру-с-т-ью»): the host is the first unit past them that takes a note.
		const walk = (step: 1 | -1): number[] => {
			const over: number[] = [];
			for (let k = linked(i, step); k >= 0; k = linked(k, step)) {
				over.push(k);
				if (!refused.has(k)) return over;
			}
			return [];
		};
		const ahead = walk(1);
		const back = ahead.length > 0 ? [] : walk(-1);
		const between = [...ahead, ...back].slice(0, -1);
		const host = [...ahead, ...back].at(-1);
		if (host === undefined) continue;
		const run = [i];
		for (let k = linked(i, -1); k >= 0; k = linked(k, -1)) run.unshift(k);
		for (let k = linked(i, 1); k >= 0; k = linked(k, 1)) run.push(k);
		if (wordKnown(run.map((k) => core(texts[k])).join(''), isWord) !== true) continue;
		const letters = [i, ...between].sort((x, y) => x - y).map((k) => core(texts[k])).join('');
		if (ahead.length > 0) {
			// The word's hyphens before the piece now stand before the host; with none, nothing may join it to the word before.
			texts[host] = (linked(i, -1) >= 0 ? '-' : '') + letters + texts[host].trim().replace(STARTS, '');
			for (let k = i + 1; k < host; k++) if (isJoint(k)) texts[k] = '';
		} else {
			const goesOn = ENDS.exec(texts[i].trim())?.[0] ?? '';
			texts[host] = texts[host].trim().replace(ENDS, '') + letters + goesOn;
			for (let k = host + 1; k < i; k++) if (isJoint(k)) texts[k] = '';
		}
		// Taken: they are not joined a second time.
		for (const k of [i, ...between]) texts[k] = '';
		joined++;
	}
	return { texts, joined };
}
