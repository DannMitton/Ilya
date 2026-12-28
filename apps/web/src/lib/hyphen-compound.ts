/**
 * A HYPHENATED WORD THE DICTIONARY LACKS, READ BY ITS PARTS (N.204, ledger row n-D4).
 *
 * «Баю-баю», «горе-кручина», and «скажи-ка» are no dictionary entry, so each was read as one long word with no stress and
 * every vowel unreduced. Its parts are dictionary words, and Russian "compound words … maintain the stresses of each
 * individual word producing a de facto secondary stress" (Grayson 2012, on compound words such as четырёхкратный). So each
 * part takes its own stress, and a particle after a hyphen takes none, as a particle typed apart takes none.
 *
 * WHEN IT APPLIES. Only where no reading of the whole token gives a stress, as typed or with any of its hyphens taken as
 * syllable breaks (`typed-hyphens.ts` is asked first), or where it holds two ё; and only where every part is a word the
 * dictionary holds with a stress. Otherwise nothing changes: the word stays one the singer is asked to verify.
 *
 * THE TOKEN STAYS ONE WORD. Its place in the line is what a singer's saved marks are keyed on, so it is never split into two.
 *
 * Pure: the dictionary and the engine are passed in, so that this file can be tested without them.
 */
import { countModernVowelLetters } from '@ilya/dictionary';
import type { SyllableData } from '@ilya/phonology';

const HYPHEN = /[-‐‑]/u;
/** Particles written after a hyphen. They take no stress and lean on the part before them. */
export const PARTICLES = new Set(['то', 'ка', 'таки', 'де', 'от', 'тка']);
/** First elements that take no stress and lean on the part after them: по-осеннему, во-первых, кое-какой, по-над. */
export const LEADING = new Set(['по', 'во', 'в', 'кое', 'кой', 'из']);

/** One part of the word: its letters, and the syllable that takes its stress (-1 for none). */
export interface CompoundPart {
	letters: string;
	stress: number;
}

/**
 * A WORD SAID TWICE OVER, in the two shapes a dictionary lists with one stress though both halves have their own (Grayson 2012, p. 50, on
 * compounds that "maintain the stresses of each individual word"):
 * - 'same', далеко́-далеко́ and е́ле-е́ле: one word of two syllables or more, twice. «Чуть-чуть» and «бай-бай» have one stress.
 * - 'full', белы́м-бело́, полны́м-полно́, давны́м-давно́: the first half is stressed on its ending, wherever the adjective has its stress
 *   (бе́лым, по́лным), and is never read with a ё (черны́м-черно́). Russian Wiktionary, read through kaikki.org on 2026-12-28, for these three,
 *   темным-темно, and черным-черно. Each has its second half stressed at the end, so the caller asks for that too.
 */
export function saidTwice(token: string): 'same' | 'full' | null {
	const pieces = token.toLowerCase().split(HYPHEN).map((p) => p.replace(/[^\p{L}]/gu, ''));
	if (pieces.length !== 2 || vowelsIn(pieces[0]) < 2) return null;
	const [first, second] = pieces;
	if (first === second) return 'same';
	return first.endsWith('ым') && /[оаы]$/.test(second) && second.slice(0, -1) === first.slice(0, -2) ? 'full' : null;
}

/** What is known of a part on its own: its letters as the page will print them, and its stress; null where it is no word. */
export type ReadPart = (part: string) => { letters: string; stress: number } | null;

export const vowelsIn = countModernVowelLetters;

/** Two ё in one word: «Лёли-лёли». ё is always stressed, so such a word has two stresses whatever its dictionary entry says. */
export const twoYo = (letters: string): boolean => (letters.match(/ё/giu) ?? []).length > 1;

/** The parts of a hyphenated token, or null where it is not a compound of known words. */
export function compoundParts(token: string, letters: string, read: ReadPart, toClean: (s: string) => string): CompoundPart[] | null {
	const pieces = token.split(HYPHEN).filter((p) => toClean(p) !== '');
	if (pieces.length < 2) return null;
	// A word a score or a singer divides into its syllables («раз-гуль-но») has at most one vowel to a piece, and its pieces are often
	// little words by chance. So such a token is a compound only where it is a word with its particle («он-то») a word twice («ей-ей»),
	// or «по-над».
	const lowers = pieces.map((p) => toClean(p).toLowerCase());
	if (lowers.every((p) => vowelsIn(p) <= 1) && !(lowers.length === 2 && (PARTICLES.has(lowers[1]) || lowers[0] === lowers[1] || lowers.join('-') === 'по-над'))) return null;
	const parts: CompoundPart[] = [];
	let leaning = '';
	for (const [i, piece] of pieces.entries()) {
		const own = toClean(piece);
		const lower = own.toLowerCase();
		if (i > 0 && i === pieces.length - 1 && PARTICLES.has(lower)) {
			parts.push({ letters: leaning + own, stress: -1 });
			leaning = '';
			continue;
		}
		if (i === 0 && LEADING.has(lower)) {
			leaning = own;
			continue;
		}
		const word = read(piece);
		if (!word || word.letters !== own) return null;
		// A proclitic is read as one (-1 of its own) only beside another: «по-над».
		if (word.stress < 0 && !(leaning && i === pieces.length - 1)) return null;
		parts.push({ letters: leaning + own, stress: word.stress < 0 ? -1 : word.stress + vowelsIn(leaning) });
		leaning = '';
	}
	if (leaning || parts.length === 0 || parts.map((p) => p.letters).join('') !== letters) return null;
	return parts;
}

/** The syllable the whole word is known by: the last part's stress, which is the main one; -1 where no part is stressed. */
function mainStress(parts: readonly CompoundPart[]): number {
	let before = 0;
	let main = -1;
	for (const p of parts) {
		if (p.stress >= 0) main = before + p.stress;
		before += vowelsIn(p.letters);
	}
	return main;
}

/** What `pipeline.ts` lays over a word read by its parts: the parts, and the main stress as a dictionary stress. */
export function compoundFields(compound: CompoundPart[] | null) {
	if (!compound) return {};
	const stress = mainStress(compound);
	return { compound, stress, stressSource: 'dictionary', originalStress: stress, originalStressSource: 'dictionary' };
}

/** For each syllable of the word, the stressed syllable of its own part (-1 where the part has none). */
export function governingStress(parts: readonly CompoundPart[]): number[] {
	const out: number[] = [];
	for (const p of parts) {
		const before = out.length;
		for (let i = 0; i < vowelsIn(p.letters); i++) out.push(p.stress < 0 ? -1 : before + p.stress);
	}
	return out;
}

interface EngineResult {
	ipa: string;
	ipaUnderlying: string;
	syllables: SyllableData[];
	transcriptionLog: Array<{ syllableIndex: number; position: number }>;
}

/** The parts' engine results as one word's: strings joined, and the log's letter and syllable places moved along. */
function joinResults<T extends EngineResult>(results: readonly T[], parts: readonly CompoundPart[]): T {
	let letters = 0;
	let syllables = 0;
	const log: T['transcriptionLog'] = [];
	results.forEach((r, i) => {
		for (const e of r.transcriptionLog) log.push({ ...e, position: e.position + letters, syllableIndex: e.syllableIndex + syllables });
		letters += Array.from(parts[i].letters).length;
		syllables += r.syllables.length;
	});
	return {
		...results[0],
		ipa: results.map((r) => r.ipa).join(''),
		ipaUnderlying: results.map((r) => r.ipaUnderlying).join(''),
		syllables: results.flatMap((r) => r.syllables),
		transcriptionLog: log,
	};
}

/** What this module asks of the engine and of the surface writer. */
export interface CompoundTools<T extends EngineResult> {
	transcribe: (letters: string, stress: number, unstressed: boolean) => T;
	assimilate: (words: any[]) => void;
	writeSurface: (word: any) => void;
}

/**
 * The word's transcription, each part by its own stress. The parts meet as two words of one phrase meet, so the last consonant of
 * a part is voiced or devoiced by the next part («Мать-земля»), and a part before a particle keeps its own, as before «же». The
 * word's own last consonant is left to the line's pass, which runs over the joined word afterwards.
 */
export function transcribeCompound<T extends EngineResult>(parts: readonly CompoundPart[], tools: CompoundTools<T>): T {
	const words = parts.map((p, i) => {
		const r = tools.transcribe(p.letters, p.stress, p.stress < 0);
		const leans = i === parts.length - 1 || parts[i + 1].stress < 0;
		return { cyrillic: p.letters, cleanWord: p.letters, engineResult: r, syllables: r.syllables, transcriptionLog: r.transcriptionLog, ipaUnderlying: r.ipaUnderlying, ipaSurface: '', skipFinalDevoicing: false, rightBoundary: leans ? 'clitic' : 'soft', boundarySource: 'auto' };
	});
	tools.assimilate(words);
	words.forEach((w) => tools.writeSurface(w));
	return joinResults(words.map((w) => ({ ...w.engineResult, syllables: w.syllables, ipaUnderlying: w.ipaSurface })), parts);
}
