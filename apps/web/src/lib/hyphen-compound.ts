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
 * A PARTICLE HAS ITS HOST'S MEANING (lane 186). «Все-то» prints the meaning of «все», and the word card opens the host's entry.
 * A few hosts with a particle also spell another word once the hyphen is dropped: «дай-ка» is not дайка, "dyke", and «его-же» is
 * not егоже, "which". `PARTICLE_FIRST` and the imperative before -ка name the ones where the particle is the reading.
 *
 * THE TOKEN STAYS ONE WORD. Its place in the line is what a singer's saved marks are keyed on, so it is never split into two.
 *
 * Pure: the dictionary and the engine are passed in, because `pipeline.ts` is the one file that imports the engine.
 */
import type { SyllableData } from '@ilya/phonology';

const HYPHEN = /[-‐‑]/u;
const VOWELS = /[аеёиоуыэюя]/giu;
/** Particles written after a hyphen. They take no stress and lean on the part before them. */
const PARTICLES = new Set(['то', 'ка', 'таки', 'де', 'от', 'тка']);
/** First elements that take no stress and lean on the part after them: по-осеннему, во-первых, кое-какой, по-над. */
const LEADING = new Set(['по', 'во', 'в', 'кое', 'кой', 'из']);

/** Words that lean forward themselves, so a «то» after one is the stressed word: «а-то», «не-то», «и-то», as the old print sets а то. */
const BEFORE_STRESSED_TO = new Set(['а', 'и', 'не', 'да', 'но']);
/**
 * Hosts whose particle is read first, though the two joined spell another word. Listed by particle, from a search of the whole
 * dictionary for a pronoun, adverb, conjunction, or interjection that makes a word with the particle (lane 186). Left out, and so
 * read as the joined word: the pairs a score writes when it divides a word into syllables (бы-ли, да-ли, мы-ли, вы-ли, наш-ли, се-ли)
 * and the ones that are one word today (так-же, то-же, да-же, что-бы).
 */
const PARTICLE_FIRST: Record<string, ReadonlySet<string>> = {
	то: new Set(['я', 'мы', 'нет', 'пока']),
	ли: new Set(['то', 'все', 'ком', 'меня', 'снова', 'почти', 'разве', 'молча', 'сообща']),
	ль: new Set(['то', 'та', 'мы', 'ну']),
	же: new Set(['его', 'ему', 'ей', 'ею', 'ея', 'их', 'им', 'ими', 'него', 'нему', 'ней', 'нею', 'нея', 'них', 'ним', 'ними', 'ту', 'ну', 'эта']),
	ж: new Set(['ну', 'но', 'эта']),
	бы: new Set(['им', 'ним', 'сам', 'ту', 'ну']),
	б: new Set(['им', 'ним', 'сам', 'ту', 'ну']),
};
/** One-syllable imperatives before -ка that are read as such. The rest («лей-ка», «шей-ка») are also a sung noun divided into syllables. */
const SHORT_IMPERATIVES = new Set(['дай', 'стой']);

/** A dictionary entry as this module reads it. */
interface HostEntry {
	p?: string;
	l?: string;
}
/** Every dictionary entry of a word. */
export type HostEntries = (word: string) => HostEntry | HostEntry[] | null | undefined;

/** A token of one word and one particle after a single hyphen: its two pieces as typed, and both lowercased. Null for any other. */
export function particlePieces(token: string, toClean: (s: string) => string): { host: string; tail: string; word: string; particle: string } | null {
	const pieces = token.replace(/[-‐‑]+$/u, '').split(HYPHEN);
	if (pieces.length !== 2) return null;
	const [host, tail] = pieces;
	const word = toClean(host).toLowerCase();
	const particle = toClean(tail).toLowerCase();
	return word && (PARTICLES.has(particle) || particle in PARTICLE_FIRST) ? { host, tail, word, particle } : null;
}

/** Is this an imperative and nothing else? The dictionary marks no mood, so the ending says it; a past plural (зябли) is left out. */
function isImperative(word: string, entries: HostEntries): boolean {
	if (vowelsIn(word) < 2 && !SHORT_IMPERATIVES.has(word)) return false;
	const found = entries(word);
	const all = Array.isArray(found) ? found : found ? [found] : [];
	return all.length > 0 && /(й|и|ь|те)$/u.test(word) && all.every((e) => e.p === 'verb' && e.l !== word && (!/ли$/u.test(word) || /л[иея]ть$/u.test(e.l ?? '')));
}

/** Whether the particle is the reading even where the joined letters are a word: «я-то», «его-же», «дай-ка». */
export function particleFirst(token: string, toClean: (s: string) => string, entries: HostEntries): boolean {
	const p = particlePieces(token, toClean);
	if (!p) return false;
	return PARTICLE_FIRST[p.particle]?.has(p.word) || (p.particle === 'ка' && isImperative(p.word, entries));
}

/** One part of the word: its letters, and the syllable that takes its stress (-1 for none). */
export interface CompoundPart {
	letters: string;
	stress: number;
}

/** What is known of a part on its own: its letters as the page will print them, and its stress; null where it is no word. */
export type ReadPart = (part: string) => { letters: string; stress: number } | null;

export const vowelsIn = (letters: string): number => (letters.match(VOWELS) ?? []).length;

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
	const stressedTo = lowers.length === 2 && lowers[1] === 'то' && BEFORE_STRESSED_TO.has(lowers[0]);
	for (const [i, piece] of pieces.entries()) {
		const own = toClean(piece);
		const lower = own.toLowerCase();
		if (stressedTo) {
			if (i === 0) leaning = own;
			else parts.push({ letters: leaning + own, stress: vowelsIn(leaning) });
			if (i === 1) leaning = '';
			continue;
		}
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
export function mainStress(parts: readonly CompoundPart[]): number {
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

/** What this module reads of a word `pipeline.ts` has built. */
interface BuiltWord {
	cyrillic: string;
	cleanWord: string;
	lookupWord: string;
	stress: number;
	yoSource: string | null;
	gloss: unknown;
	pos: string;
	lemma: string;
	isHomograph: boolean;
}

/** What this module asks of `pipeline.ts` to read one part of a word. */
export interface PartTools<W extends BuiltWord> {
	build: (part: string) => W;
	entries: HostEntries;
	isProclitic: (word: string) => boolean;
	toClean: (s: string) => string;
}

/**
 * Does the token need its parts? Where no reading of the whole gives a stress, where it holds two ё, where the particle is read
 * first, or where a ё gave the stress but no entry gave a meaning («всё-то»).
 */
const needsParts = <W extends BuiltWord>(token: string, whole: W, t: PartTools<W>): boolean =>
	whole.stress < 0 || twoYo(whole.cleanWord) || particleFirst(token, t.toClean, t.entries) || (!whole.gloss && particlePieces(token, t.toClean) !== null);

/** What a hyphenated token takes from its parts: their stresses, and from a particle's host its meaning. Nothing where the whole word is read. */
export function readByParts<W extends BuiltWord>(token: string, whole: W, t: PartTools<W>): Partial<W> {
	if (!needsParts(token, whole, t)) return {};
	const p = particlePieces(token, t.toClean);
	const offer = p?.word === 'на' && p.particle === 'ка'; // «на-ка», "here, take it": the stressed на of нате, not the preposition
	const read: ReadPart = (part) => {
		const w = t.build(part);
		if (offer) return { letters: w.cleanWord, stress: 0 };
		return { letters: w.cleanWord, stress: t.isProclitic(w.cleanWord.toLowerCase()) ? -1 : w.stress };
	};
	const fields = compoundFields(compoundParts(token, whole.cleanWord, read, t.toClean)) as Partial<W>;
	if (!p) {
		// A word said twice («далеко-далеко») has the word's meaning. The pairs of two words are in `curated-compound-glosses.ts`.
		const [first, second, more] = token.split(HYPHEN);
		if (more !== undefined || second === undefined || t.toClean(first).toLowerCase() !== t.toClean(second).toLowerCase()) return fields;
		const { gloss, pos, lemma, isHomograph, lookupWord } = t.build(first);
		return { ...fields, gloss, pos, lemma, isHomograph, lookupWord };
	}
	// «а-то» is а то, "or else", which the dictionary holds as an entry of its own.
	const phrase = offer ? t.build('нате') : p.particle === 'то' && BEFORE_STRESSED_TO.has(p.word) ? t.build(`${p.word} то`) : null;
	const { gloss, pos, lemma, isHomograph, lookupWord } = phrase?.gloss ? phrase : t.build(p.host);
	return { ...fields, gloss, pos, lemma, isHomograph, lookupWord };
}

/** «ее-то» typed without its dots: the token with the host's ё put back, or null where the host has none to restore. */
export function restoredHost<W extends BuiltWord>(token: string, whole: W, t: PartTools<W>): string | null {
	const p = needsParts(token, whole, t) ? particlePieces(token, t.toClean) : null;
	const host = p ? t.build(p.host) : null;
	return host?.yoSource === 'yo-restored' ? `${host.cyrillic}-${p!.tail}` : null;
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
export function joinResults<T extends EngineResult>(results: readonly T[], parts: readonly CompoundPart[]): T {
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
