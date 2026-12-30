/**
 * fourth-line.ts: the flowing translation under a library poem's Russian, prepared ahead by `scripts/build-fourth-line.mjs`.
 *
 * Russian word order often carries one sentence over several printed lines, so a translation belongs to a PIECE: one printed line or a few.
 * It stands under the last of them, as Nico Castel's does.
 *
 * It comes and goes, as Castel's does: a piece marked `clear` prints nothing, because its word meanings already read as a sentence.
 *
 * MATCHED BY LETTERS, not by line numbers, so a repeated refrain, a verse left out, and a text whose lines break elsewhere all find their
 * translations, and a stress or ё the singer set changes nothing. Where the singer's Russian differs from the poem's, that piece gets no
 * translation: the one Ilya holds is of other words.
 */
import type { LineData } from '$lib/types';
import type { PoemIO, PoemLibrary } from './poem-library';
import { foldLetters } from './poem-match';

/** `[from, to, text]`: printed lines from 1, blank lines skipped. `clear` marks one that does not print. */
export type TranslatedPiece = [from: number, to: number, text: string, mark?: 'clear'];

export interface PoemTranslation {
	id: string;
	en: TranslatedPiece[];
	fr: TranslatedPiece[];
}

export interface FourthLineFile {
	version: 1;
	poems: PoemTranslation[];
}

/** The part of the dictionary manifest this reads. */
export interface FourthLineManifest {
	fourthLineFile?: string;
	fourthLineHash?: string;
}

export const FOURTH_LINE_KEY_PREFIX = 'fourth-line-';
export const fourthLineStoreKey = (hash: string): string => `${FOURTH_LINE_KEY_PREFIX}${hash}`;

const isPiece = (v: unknown): boolean => Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && typeof v[2] === 'string' && v[2] !== '' && (v[3] === undefined || v[3] === 'clear');

function isFourthLineFile(v: unknown): v is FourthLineFile {
	const file = v as FourthLineFile | null;
	return (
		file?.version === 1 &&
		Array.isArray(file.poems) &&
		file.poems.every((p) => typeof p?.id === 'string' && [p.en, p.fr].every((pieces) => Array.isArray(pieces) && pieces.every(isPiece)))
	);
}

/** The file for a manifest, from this device's kept copy or fetched once and kept, or null. Never throws: without it TEXT shows its other rows. */
export async function loadFourthLine(manifest: FourthLineManifest, io: PoemIO): Promise<FourthLineFile | null> {
	const { fourthLineFile: file, fourthLineHash: hash } = manifest;
	if (!file || !hash) return null;
	try {
		const kept = await io.getStored<unknown>(fourthLineStoreKey(hash));
		if (isFourthLineFile(kept)) return kept;
		const response = await io.fetchFile(`/data/${file}`);
		if (!response.ok) return null;
		const fetched: unknown = await response.json();
		if (!isFourthLineFile(fetched)) return null;
		void io.setStored(fourthLineStoreKey(hash), fetched);
		return fetched;
	} catch (error) {
		console.warn('[Ilya] Translations unavailable (the fourth line stays empty):', error);
		return null;
	}
}

/** Endings and prefixes that old print spells its own way: «печальныя», «добраго», «ея», «онѣ», «разстаться». Both sides are folded alike, so only the pairing matters. */
const OLD_FORMS: readonly [RegExp, string][] = [
	[/(?<=\p{L}[ыи])я(?!\p{L})/gu, 'е'],
	[/(?<=\p{L}{2})(?:аго|ого)(?!\p{L})/gu, 'ого'],
	[/(?<=\p{L}{2})(?:яго|его)(?!\p{L})/gu, 'его'],
	[/(?<!\p{L})ея(?!\p{L})/gu, 'ее'],
	[/(?<!\p{L})(он|одн)е(?!\p{L})/gu, '$1и'],
	[/(?<!\p{L})(бе|ра|ро|во|ни|и|чере|чре)з(?=с)/gu, '$1с'],
];

/** What a line of text is matched by: its Russian letters, folded as the poem matcher folds them, and its Latin ones («benedicite»). */
export function lineLetters(text: string): string {
	return text.split(/[\s\p{Pd}]+/u).map(wordLetters).join('');
}

function wordLetters(word: string): string {
	const letters = [...word.toLowerCase()].map((ch) => (/\p{Script=Latin}/u.test(ch) ? ch : foldLetters(ch))).join('');
	return OLD_FORMS.reduce((out, [old, modern]) => out.replace(old, modern), letters);
}

interface MatchedPiece {
	letters: string;
	text: string;
	clear: boolean;
}

export interface FourthLines {
	/** Which poems hold a printed line, by its letters. */
	poemsByLine: Map<string, string[]>;
	pieces: Record<'en' | 'fr', Map<string, MatchedPiece[]>>;
}

/** The two files as the page looks things up in them. */
export function prepareFourthLines(library: PoemLibrary, file: FourthLineFile): FourthLines {
	const out: FourthLines = { poemsByLine: new Map(), pieces: { en: new Map(), fr: new Map() } };
	const texts = new Map(library.entries.map((e) => [e.id, e.textModern]));
	for (const poem of file.poems) {
		const lines = (texts.get(poem.id) ?? '').split('\n').filter((line) => line.trim() !== '').map(lineLetters);
		for (const line of new Set(lines)) if (line !== '') out.poemsByLine.set(line, [...(out.poemsByLine.get(line) ?? []), poem.id]);
		for (const language of ['en', 'fr'] as const) {
			// Translations of a longer or shorter poem than this one are of another text.
			if (poem[language].at(-1)?.[1] !== lines.length) continue;
			out.pieces[language].set(
				poem.id,
				poem[language].map(([from, to, text, mark]) => ({ letters: lines.slice(from - 1, to).join(''), text, clear: mark === 'clear' })),
			);
		}
	}
	return out;
}

/** Fewer matched letters than this name no poem: «Люблю тебя!» stands in many. */
const MIN_LETTERS = 40;
/** A printed line can hold more than one piece, and a piece can cover several lines, but never a whole page of either. */
const MOST = 8;

/** The poem most of these lines belong to. `known` is the poem the song was filled from: it wins a tie, and stands where no whole line matches. */
function poemOf(keys: readonly string[], { poemsByLine }: FourthLines, known: string | undefined): string | undefined {
	const letters = new Map<string, number>();
	for (const key of keys) for (const id of poemsByLine.get(key) ?? []) letters.set(id, (letters.get(id) ?? 0) + key.length);
	let best = known;
	let most = known ? (letters.get(known) ?? 0) : MIN_LETTERS - 1;
	for (const [id, n] of letters) if (n > most) [best, most] = [id, n];
	return best;
}

/** How many printed lines from `i`, and pieces from `p`, hold the same letters and end together, or null. */
function meet(keys: readonly string[], i: number, pieces: readonly MatchedPiece[], p: number): { lines: number; pieces: number } | null {
	let printed = keys[i];
	let poem = pieces[p].letters;
	let lines = 1;
	let taken = 1;
	while (printed !== poem) {
		if (printed.length < poem.length) {
			if (lines === MOST || i + lines >= keys.length || !poem.startsWith(printed)) return null;
			printed += keys[i + lines];
			lines += 1;
		} else {
			if (taken === MOST || p + taken >= pieces.length || !printed.startsWith(poem)) return null;
			poem += pieces[p + taken].letters;
			taken += 1;
		}
	}
	return { lines, pieces: taken };
}

/**
 * The lines, each with what its fourth row needs: `translation` on the last line of a piece, and `joinsNext` on every line before it. A clear piece gives neither,
 * unless the singer's line also holds one that is not clear: then the whole line is translated. The lines come back as they were where the text is no library poem.
 */
export function withTranslations(lines: LineData[], prepared: FourthLines | null, language: 'en' | 'fr', knownPoem?: string): LineData[] {
	if (!prepared || lines.length === 0) return lines;
	const keys = lines.map((line) => lineLetters(line.words.map((w) => w.cyrillic).join(' ')));
	const id = poemOf(keys, prepared, knownPoem);
	const pieces = id === undefined ? undefined : prepared.pieces[language].get(id);
	if (!pieces) return lines;

	const out = [...lines];
	let expected = 0;
	for (let i = 0; i < lines.length; ) {
		let found: ReturnType<typeof meet> = null;
		let at = expected;
		// The next piece in the poem first, so that a line the poem says twice takes the translation of its own place.
		for (let step = 0; step < pieces.length && !found && keys[i] !== ''; step += 1) {
			at = (expected + step) % pieces.length;
			if (pieces[at].letters !== '') found = meet(keys, i, pieces, at);
		}
		if (!found) {
			i += 1;
			continue;
		}
		const met = pieces.slice(at, at + found.pieces);
		if (!met.every((p) => p.clear)) {
			const last = i + found.lines - 1;
			for (let n = i; n < last; n += 1) out[n] = { ...lines[n], joinsNext: true };
			out[last] = { ...lines[last], translation: met.map((p) => p.text).join(' ') };
		}
		i += found.lines;
		expected = at + found.pieces;
	}
	return out;
}
