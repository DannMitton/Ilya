/**
 * A text in today's letters, for INPUT's field to show (Dann 2026-11-05: "Lyrics should always work in modern spelling only").
 *
 * SHOWN, NEVER STORED. The song keeps the letters its source has, because they say more than the modern ones: «всѣ» is only все, while «все»
 * may be всё (`vse-yo.ts`). So the respelling can never change what is sung, and marks, glosses, and seats keep their words.
 *
 * ONE READING. A word's modern form is the one the page prints: it is taken from the word as the pipeline reads it (`splitIntoPreLines`). Where the
 * dictionary declines a word and the page keeps the print, the field still shows modern letters (ѣ to е, і to и, ѳ to ф, no final ъ). Ilya's
 * own ё is left out: it belongs to the page, which marks it. онѣ, ея, and -ыя keep their printed vowel, as the page's IPA does (ruled
 * 2026-08-08).
 *
 * WORD FOR WORD. Neither side gains or loses a word or a space, so the two texts line up piece by piece. `carry` rests on that.
 */
import { modernisePreReform } from '@ilya/dictionary';
import { modernSyllables } from '$lib/old-spelling';
import { splitIntoPreLines } from '$lib/pipeline';
import { toClean } from '$lib/pre-word';

/** An abolished letter, a ъ that ends a word or a part of one, or a genitive in -аго or -яго. A word without any of these is modern. */
const MAY_BE_OLD = /[ѣіѳѵ]|ъ(?!\p{L})|[ая]го\P{L}*$/iu;
const HYPHENS = /[-\u2010\u2011]/g;

const pieces = (text: string): string[] => text.split(/(\s+)/u);

function respell(token: string): string {
	const letters = splitIntoPreLines([token])
		.flatMap((line) => line.words)
		.map((w) => toClean(modernisePreReform(w.cyrillic) ?? w.cyrillic))
		.join('')
		.toLowerCase();
	const [out] = modernSyllables([token], letters) ?? [];
	if (out === undefined) return modernisePreReform(token) ?? token;
	return /ё/iu.test(token.normalize('NFC')) || /\u0308/u.test(token) ? out : out.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
}

const known = new Map<string, string>();

/** `ready`: the dictionary has loaded. Until then only the letters can be told, and nothing is remembered. */
export function modernToken(token: string, ready: boolean): string {
	if (!MAY_BE_OLD.test(token) && !MAY_BE_OLD.test(token.replace(HYPHENS, ''))) return token;
	if (!ready) return modernisePreReform(token) ?? token;
	let modern = known.get(token);
	if (modern === undefined) known.set(token, (modern = respell(token)));
	return modern;
}

export const modernText = (text: string, ready: boolean): string => (MAY_BE_OLD.test(text) || /го/iu.test(text) || text.includes('-') ? pieces(text).map((p) => modernToken(p, ready)).join('') : text);

const EDGES = /^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u;
/** A word without the punctuation around it. */
const core = (word: string): string => EDGES.exec(word)![2];
const isWord = (piece: string): boolean => piece.trim() !== '';
/** The largest table `carry` fills, in cells: 1,000 changed words against 1,000. Past it, only words in the same order from either end are paired. */
const MAX_CELLS = 1_000_000;

/** Which word of `a` each word of `e` is, or -1: the longest run of equal words in order, then any equal word that only moved. */
function pair(a: readonly string[], e: readonly string[]): number[] {
	const out = e.map(() => -1);
	const room = Math.min(a.length, e.length);
	let head = 0;
	while (head < room && a[head] === e[head]) out[head] = head++;
	let tail = 0;
	while (tail < room - head && a[a.length - 1 - tail] === e[e.length - 1 - tail]) out[e.length - 1 - tail] = a.length - 1 - tail++;
	const [n, m] = [a.length - tail - head, e.length - tail - head];
	if (n > 0 && m > 0 && n * m <= MAX_CELLS) {
		const width = m + 1;
		const best = new Int32Array((n + 1) * width);
		for (let i = n - 1; i >= 0; i--) for (let k = m - 1; k >= 0; k--) best[i * width + k] = a[head + i] === e[head + k] ? best[(i + 1) * width + k + 1] + 1 : Math.max(best[(i + 1) * width + k], best[i * width + k + 1]);
		for (let i = 0, k = 0; i < n && k < m; ) {
			if (a[head + i] === e[head + k]) out[head + k++] = head + i++;
			else if (best[(i + 1) * width + k] >= best[i * width + k + 1]) i++;
			else k++;
		}
	}
	const used = new Set(out);
	const left = new Map<string, number[]>();
	a.forEach((word, i) => !used.has(i) && left.set(word, [...(left.get(word) ?? []), i]));
	return out.map((at, k) => (at >= 0 ? at : (left.get(e[k])?.shift() ?? -1)));
}

/**
 * `edited` is `from` after a change. The same change, made to `to`, which says the same words in other letters: each word that was left alone
 * keeps the letters it has in `to`, whatever punctuation it gained or lost, and each new one stands as it was entered.
 */
export function carry(from: string, to: string, edited: string): string {
	if (from === to) return edited;
	const [a, b, e] = [pieces(from).filter(isWord), pieces(to).filter(isWord), pieces(edited)];
	if (a.length !== b.length) return edited; // never so while both say the same words
	const pairs = pair(a.map(core), e.filter(isWord).map(core));
	let k = 0;
	return e
		.map((piece) => {
			if (!isWord(piece)) return piece;
			const at = pairs[k++];
			if (at < 0) return piece;
			if (piece === a[at]) return b[at];
			const [, before, , after] = EDGES.exec(piece)!;
			return before + core(b[at]) + after;
		})
		.join('');
}

/** Where an offset in `from` stands in `to`: the start or the end of a word stays one. */
export function offsetIn(from: string, to: string, at: number): number {
	if (from === to) return at;
	const [a, b] = [pieces(from), pieces(to)];
	let i = 0;
	let [start, there] = [0, 0];
	while (i < a.length && start + a[i].length < at) {
		start += a[i].length;
		there += b[i]?.length ?? 0;
		i++;
	}
	const into = at - start;
	return there + (into === a[i]?.length ? (b[i]?.length ?? 0) : Math.min(into, b[i]?.length ?? 0));
}
