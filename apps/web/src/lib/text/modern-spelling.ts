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

/**
 * `edited` is `from` after a change. The same change, made to `to`, which says the same words in other letters: each word that was left alone
 * keeps the letters it has in `to`, and each new one stands as it was entered.
 */
export function carry(from: string, to: string, edited: string): string {
	if (from === to) return edited;
	const [a, b, e] = [pieces(from), pieces(to), pieces(edited)];
	if (a.length !== b.length) return edited; // never so while both say the same words
	const room = Math.min(a.length, e.length);
	let head = 0;
	while (head < room && a[head] === e[head]) head++;
	let tail = 0;
	while (tail < room - head && a[a.length - 1 - tail] === e[e.length - 1 - tail]) tail++;
	// Between them, a word that only moved keeps its letters too.
	const moved = new Map<string, string[]>();
	for (let i = head; i < a.length - tail; i++) if (a[i].trim() !== '') moved.set(a[i], [...(moved.get(a[i]) ?? []), b[i]]);
	const middle = e.slice(head, e.length - tail).map((p) => moved.get(p)?.shift() ?? p);
	return [...b.slice(0, head), ...middle, ...b.slice(b.length - tail)].join('');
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
