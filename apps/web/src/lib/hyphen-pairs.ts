/**
 * TWO WORDS HELD BY A HYPHEN (song trial, 2026-12-24): тоской-кручиной, мать-земля, баю-бай, прозрачно-золотист.
 * Folk texts and the operas on them are full of these, and no dictionary lists them, so they printed with no
 * stress and every vowel unreduced ([tos koj kru tʃʲi noj]). Each half is a word with its own stress, and a singer
 * sings it so: [tɑs ˈkoj kru ˈtʃʲi nʌj].
 *
 * It stays ONE word of the text, since a stored song's marks and seats are keyed by the word's place in its line.
 * Only a token that resolves to no word is asked (`typed-hyphens.ts`), and only one with a single inner hyphen:
 *  1. Before a particle (шапка-то, послушай-ка, царь-от) or after по- (по-осеннему), the one stressed word gives
 *     the stress, and the whole is read as one word, as the dictionary's own какой-то and по-прежнему are.
 *  2. Otherwise both halves must be words of three letters or more with a known stress, or the same word twice
 *     (ой-ой). A clitic is never a half, so an unknown word divided into syllables is not taken for a pair.
 *
 * A stress the singer sets outranks it: the word is then read as one, with that stress.
 * WHEN IT FAILS: a word divided by a typed hyphen, unknown to the dictionary, whose two parts are both words.
 */
import { GraysonEngine, type TranscriptionResult } from '@ilya/phonology';
import { formatGlossWithSource } from '@ilya/dictionary';
import { writeSurfaceToWord, type SurfaceWord } from './voicing-log';

/** What Ilya knows of one half. */
export interface HalfReading {
	stress?: number | null;
	gloss?: unknown;
	pos?: string | null;
	lemma?: string | null;
}

export interface HyphenPair {
	/** Letters in the first half. */
	at: number;
	stresses: [number, number];
}

export interface PairReading {
	stress: number;
	gloss: unknown;
	/** Null where the token reads as one word (a particle, or по-). */
	pair: HyphenPair | null;
}

const PARTICLES = new Set(['то', 'ка', 'де', 'от', 'таки', 'с']);
const LETTERS_ONLY = /[^\p{L}]/gu;
const VOWEL = /[аеёиоуыэюя]/g;

type HalfGloss = { en: string; fr: string };

/** One half's meaning as the page would print that word alone. French often lives on the half's lemma, which the joined word does not carry. */
function printedGloss(half: string, r: HalfReading): HalfGloss {
	const of = (lang: 'en' | 'fr'): string => formatGlossWithSource(r.gloss as string, r.pos, r.lemma, half, lang).text;
	return { en: of('en'), fr: of('fr') };
}

/** What the page has room for under one word (`truncateGloss`'s 20 characters). */
const ROOM = 20;

/** Each half's first meaning, language by language: "melancholy, sorrow". Empty where either half has none; the first half's alone where both do not fit. */
function bothGlosses(a: HalfGloss, b: HalfGloss): HalfGloss {
	const join = (lang: 'en' | 'fr'): string => {
		const [x, y] = [a[lang], b[lang]].map((g) => g.split(/[,;]/)[0].trim());
		if (!x || !y || x === y) return x && y;
		return `${x}, ${y}`.length <= ROOM ? `${x}, ${y}` : x;
	};
	return { en: join('en'), fr: join('fr') };
}

/** The reading of `token`, which resolved to no word, or null where it is not two words held by a hyphen. */
export function pairReading(token: string, lookup: (word: string) => HalfReading | null): PairReading | null {
	const halves = token.split(/[-‐‑]/).map((h) => h.replace(LETTERS_ONLY, '').toLowerCase());
	if (halves.length !== 2 || halves.some((h) => h === '')) return null;
	const [a, b] = halves;
	const known = (h: string): HalfReading & { stress: number } | null => {
		const yo = GraysonEngine.findYoSyllable(h);
		const r = lookup(h);
		if (yo >= 0) return { ...r, stress: yo };
		return r && r.stress != null && r.stress >= 0 ? { ...r, stress: r.stress } : null;
	};
	if (PARTICLES.has(b)) {
		const host = known(a);
		return host && { stress: host.stress, gloss: printedGloss(a, host), pair: null };
	}
	if (a === 'по') {
		const host = known(b);
		return host && { stress: host.stress + 1, gloss: printedGloss(b, host), pair: null };
	}
	const clitic = (h: string): boolean => GraysonEngine.proclitics.has(h) || GraysonEngine.enclitics.has(h);
	if (a !== b && (a.length < 3 || b.length < 3)) return null;
	if (clitic(a) || clitic(b) || !a.match(VOWEL) || !b.match(VOWEL)) return null;
	const [x, y] = [known(a), known(b)];
	return x && y && { stress: x.stress, gloss: bothGlosses(printedGloss(a, x), printedGloss(b, y)), pair: { at: a.length, stresses: [x.stress, y.stress] } };
}

/** The two halves transcribed as neighbouring words, with the assimilation between them, and joined into one result. */
export function transcribePair(cleanWord: string, pair: HyphenPair, transcribe: (word: string, stress: number) => TranscriptionResult): TranscriptionResult {
	const halves = [cleanWord.slice(0, pair.at), cleanWord.slice(pair.at)].map((letters, i) => {
		const r = transcribe(letters, pair.stresses[i]);
		// The second half's own end is left for the line's pass over neighbouring words: a clitic boundary devoices nothing.
		return { ...r, cyrillic: letters, cleanWord: letters, ipaSurface: '', skipFinalDevoicing: false, rightBoundary: i === 0 ? ('soft' as const) : ('clitic' as const) };
	});
	GraysonEngine.applyCrossWordAssimilation(halves as unknown as Parameters<typeof GraysonEngine.applyCrossWordAssimilation>[0]);
	halves.forEach((h) => writeSurfaceToWord(h as unknown as SurfaceWord));
	const [a, b] = halves;
	const ipa = a.ipaSurface + b.ipaSurface;
	return {
		ipa,
		ipaUnderlying: ipa,
		syllables: [...a.syllables, ...b.syllables],
		transcriptionLog: [...a.transcriptionLog, ...b.transcriptionLog.map((e) => ({ ...e, syllableIndex: e.syllableIndex + a.syllables.length, position: e.position + pair.at }))],
	};
}
