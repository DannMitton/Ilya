/**
 * The seated tokens as words, and the words as lyrics (N.135, stage 2a).
 *
 * `seatTokens` (`underlay-seat.ts`) says which token sits under which note.
 * `sewWords` joins those tokens into the words the print divides them into,
 * and `writeLyrics` writes them into homr's MusicXML as `<lyric>`, one syllable
 * to a note. A score file whose notes carry `<lyric>` is seated from its own
 * words with no new seating code: the parser finds the lyric part
 * (`packages/score-parser/src/musicxml-parser.ts`, "Vocal-part identification"),
 * and `collectScoreWords` (`score/vowel-resolver.ts`) rebuilds the words from
 * the syllabic roles.
 *
 * The print's own words, as printed. `writeLyrics` does not modernize
 * (review amendment 5): «читъ!» is written «читъ!» and «гѣ» is written «гѣ».
 * Modernizing is the pipeline's job, where the dictionary disposes
 * (`pipeline.ts`, `modernisePreReform` adopted only when the modern form is a
 * word Ilya knows), and `CYRILLIC_VOWEL` already counts ѣ, і, and ѵ.
 *
 * Pure. No DOM; the XML is edited as text so that every byte that is not an
 * inserted `<lyric>` stays as it was.
 */
import { VOWEL_LETTER } from '@ilya/dictionary';
import type { Seat } from './underlay-seat';

export type Syllabic = 'single' | 'begin' | 'middle' | 'end';

/** One syllable of a word, on one note. */
export interface Syllable {
	/** The note the syllable is sung on: see `writeLyrics`. */
	note: number;
	/** The syllable as read, with the print's own punctuation, and without the hyphen that joined it to its neighbour. */
	text: string;
	syllabic: Syllabic;
	/** An extender follows the syllable: the print sustains it. Not written to the lyric. */
	sustained: boolean;
}

/**
 * A syllable of a word that the print has and no note took: the word is longer than the notes the reader found for it.
 * Its letters stay with the word, for LYRICS and the transcription, and never go under a neighbour's note (`CONTRACT.md` §0.1).
 */
export interface NotelessSyllable {
	/** The place in the word: before the seated syllable of this index; the number of seated syllables where it ends the word. */
	before: number;
	text: string;
}

export interface Word {
	/** The seated syllables, one to a note, one vowel to a syllable. */
	syllables: Syllable[];
	/** The syllables of the word no note took, in order. Absent where there are none. */
	noteless?: NotelessSyllable[];
}

/**
 * A word the walk left out: its letters, thrown away until lane 1 (`carried-words.ts`). `at` is the number of words the page
 * had opened before it (the open word counts: it stands before). `far` is true where every token of it was left out as FAR
 * (`Seat.far`), false where any was a surplus token or took no note for want of a free one.
 */
export interface LeftOutWord {
	text: string;
	at: number;
	far: boolean;
}

const HYPHEN_AT_START = /^[-–—‐‑]/u;
const HYPHEN_AT_END = /[-–—‐‑]$/u;
const HYPHENS_AT_ENDS = /^[-–—‐‑]+|[-–—‐‑]+$/gu;

/** The marks that end a word in print. A full stop is not one by itself: see `endsWord`. */
const ENDS_A_WORD = /[,;:!?…»)]/u;
/** What stands after the last letter. */
const AFTER_LETTERS = /(?<=\p{L}\p{M}*)[^\p{L}\p{M}]+$/u;

/**
 * Does the print end a word between these two texts, whatever hyphen was seen there? The ONE rule for it, used where syllables are sewn
 * (`sewWords`) and where lost halves are rejoined (`misread-vowels.ts`): «рѣчь,» + «груст» is two words, not one sung [rʲedʒʲɡrus], and
 * «люблю, как» holds no «люка». A comma or another mark of `ENDS_A_WORD` ends a word. A full stop ends one only where a capital
 * follows: before a small letter it is a speck («ка.» + «чать») or a hyphen misread («встре . чал»). (Song trial, 2026-12-24:
 * Tchaikovsky op. 38 no. 3, Borodin's «Спящая княжна».)
 */
export function endsWord(before: string, after: string): boolean {
	const marks = AFTER_LETTERS.exec(before)?.[0] ?? '';
	return ENDS_A_WORD.test(marks) || (marks.includes('.') && /^\p{Lu}/u.test(after));
}

/** What was read last in the open word: its last syllable, or the syllable no note took after it. */
function lastText(word: Word | null, open: Syllable[]): string {
	const tail = word?.noteless?.at(-1);
	return tail && tail.before === open.length ? tail.text : open[open.length - 1].text;
}

/** The text of a token without the hyphens that join it to its neighbours. */
function core(text: string): string {
	return text.trim().replace(HYPHENS_AT_ENDS, '');
}

/**
 * A note takes at most ONE token (N.135 step 5; `CONTRACT.md` §0.1, Dann 2026-11-02
 * 14:27, a second vowel under one note is never accepted as a reading). Of the
 * syllable seats that share a note, the first in x order keeps it; each other
 * becomes an unseated token (`note: null`, `unseated: true`), and `sewWords` treats
 * it as it treats any unseated piece: it stays with the open word, with no note, where
 * a hyphen says the word goes on, and a whole unseated word is left out. Until step 5 the
 * texts of all of them were joined into one syllable, which wrote a note of two
 * vowels («тере»). The refusals are counted by `underlay-counts.ts`
 * (`manyVowelsMerged`, shown as refused in the console line).
 */
function oneToANote(seats: Seat[]): Seat[] {
	const taken = new Set<number>();
	return seats.map((s) => {
		if (s.kind !== 'syllable' || s.note === null) return s;
		if (!taken.has(s.note)) {
			taken.add(s.note);
			return s;
		}
		return { ...s, note: null, offset: null, unseated: true, shared: false };
	});
}

/**
 * The words of seated tokens, in the order given (reading order: a caller
 * with several rows hands them in one after the other, so a hyphen at the end
 * of a row carries the word onto the next).
 *
 * A token ending in a hyphen continues into the next syllable; a token
 * beginning with one continues the last; a lone hyphen joins its neighbours
 * (row 81's `sew`). An extender after a syllable marks it `sustained`. A mark
 * with no letter is dropped. A second token on a note is refused the note
 * and is unseated (`oneToANote`).
 *
 * A syllable token with no note (`unseated`) never loses its letters inside a
 * word, and NEVER GOES UNDER A NEIGHBOUR'S NOTE. It is kept on the word as a
 * syllable no note took (`Word.noteless`), at its own place. Until N.204's row
 * K-B1 its text was joined to the next syllable or the last one («ны-» then «е»
 * gave «ные» on one note). That is what put two vowels under a note, and the
 * arrival, finding two, divided them again and dealt every later syllable of the
 * song one note late. Where no word is open and the token ends in a hyphen, it is
 * held for the word the next syllable opens. A piece with no vowel is no
 * syllable, and joins its neighbour as before. Any other unseated token is a
 * whole unseated word and is left out: stage 2b counts those.
 */
export function sewWords(seats: Seat[]): Word[] {
	return sewWordsAndLeftOut(seats).words;
}

/**
 * `sewWords`, and the tokens it leaves out of every word, which is the one place that knows them (lane 1, step 1). Exactly the
 * syllable tokens no word takes, and no other: a token no branch of the `note === null` arm takes (a whole unseated word); a held
 * run that ends on an unseated token; and a token still held when the walk ends. A token the fold takes (joined into the open word,
 * as a syllable with no note or as letters) is NOT left out: its letters are on the word. The tokens of one printed word that are
 * all left out come back as one word, joined as the print's hyphens join them, with the hyphens at the ends of each token off.
 */
export function sewWordsAndLeftOut(seats: Seat[]): { words: Word[]; leftOut: LeftOutWord[] } {
	const words: Word[] = [];
	const leftOut: LeftOutWord[] = [];
	let open: Syllable[] | null = null;
	let word: Word | null = null;
	let glue = false;
	// Unseated letters with no vowel inside the open word, waiting for the next syllable of it.
	let pending = '';
	// Unseated tokens that began a word of their own: their texts, and whether a hyphen carries the word on.
	let held: { parts: string[]; goes: boolean; at: number; far: boolean } | null = null;
	const flush = () => {
		if (open && pending) open[open.length - 1].text += pending;
		pending = '';
	};
	const noteless = (w: Word, text: string) => void (w.noteless ??= []).push({ before: w.syllables.length, text });
	for (const seat of oneToANote(seats)) {
		if (seat.kind === 'mark') continue;
		if (seat.kind === 'joint') {
			if (held) held.goes = true;
			else if (open) glue = true;
			continue;
		}
		if (seat.kind === 'extender') {
			if (open) open[open.length - 1].sustained = true;
			continue;
		}
		const raw = seat.text.trim();
		const text = core(raw);
		const endsHyphen = HYPHEN_AT_END.test(raw);
		const continues = open !== null && (glue || HYPHEN_AT_START.test(raw));
		if (seat.note === null) {
			if (held) {
				held.parts.push(text);
				held.goes = endsHyphen;
				held.far = held.far && seat.far === true;
				if (!endsHyphen) {
					leftOut.push({ text: held.parts.join(''), at: held.at, far: held.far });
					held = null;
				}
			} else if (continues && open && word && VOWEL_LETTER.test(text)) {
				noteless(word, pending + text);
				pending = '';
				glue = endsHyphen;
			} else if (continues && open) {
				if (endsHyphen) pending += text;
				else {
					open[open.length - 1].text += pending + text;
					pending = '';
					glue = false;
				}
			} else if (endsHyphen) {
				flush();
				held = { parts: [text], goes: true, at: words.length, far: seat.far === true };
				glue = false;
			} else leftOut.push({ text, at: words.length, far: seat.far === true });
			continue;
		}
		const syllable: Syllable = { note: seat.note, text: pending + text, syllabic: 'single', sustained: false };
		if (held) {
			// The held tokens carried the word on; this syllable opens it. Those with a vowel are its syllables with no note, and letters with none join the next.
			let letters = '';
			const before: NotelessSyllable[] = [];
			for (const part of held.parts) {
				letters += part;
				if (!VOWEL_LETTER.test(part)) continue;
				before.push({ before: 0, text: letters });
				letters = '';
			}
			syllable.text = letters + syllable.text;
			held = null;
			word = { syllables: [syllable], ...(before.length > 0 ? { noteless: before } : {}) };
			open = word.syllables;
			words.push(word);
		} else if (continues && open && !(pending === '' && endsWord(lastText(word, open), text))) open.push(syllable);
		else {
			flush();
			word = { syllables: [syllable] };
			open = word.syllables;
			words.push(word);
		}
		pending = '';
		glue = endsHyphen;
	}
	flush();
	// A token still held when the walk ends was carried by neither `flush` nor a syllable.
	if (held) leftOut.push({ text: held.parts.join(''), at: held.at, far: held.far });
	for (const word of words) {
		const n = word.syllables.length;
		word.syllables.forEach((s, i) => {
			s.syllabic = n === 1 ? 'single' : i === 0 ? 'begin' : i === n - 1 ? 'end' : 'middle';
		});
	}
	return { words, leftOut };
}

const PART = /<part(?=[\s>])[^>]*>/;
const NOTE = /<note(?=[\s>])[^>]*>/g;
const EXTEND = '<extend type="start"/>';
const REST = /<rest[\s/>]/;
const HAS_LYRIC = /<lyric[\s>]/;

function escapeText(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** The `<lyric>` for one syllable, laid out as the note it goes into is, or compact where the note is. */
function lyricFor(body: string, s: Syllable): { at: number; text: string } {
	const syllabic = `<syllabic>${s.syllabic}</syllabic>`;
	// A syllable the print sustains carries the print's line on: `<extend type="start"/>` after its text (standard MusicXML; row 181
	// step 1, review amendment 1). The parser reads none, so `extend-convention.ts` reads it at the ingestion seam.
	const text = `<text>${escapeText(s.text)}</text>`;
	const extend = s.sustained ? EXTEND : '';
	const tail = /(\r?\n)([ \t]*)$/.exec(body);
	if (!tail) return { at: body.length, text: `<lyric number="1">${syllabic}${text}${extend}</lyric>` };
	const [, eol, closeIndent] = tail;
	const first = /^<note[^>]*>\r?\n([ \t]*)</.exec(body);
	const child = first ? first[1] : closeIndent + '  ';
	const step = child.startsWith(closeIndent) && child.length > closeIndent.length ? child.slice(closeIndent.length) : '  ';
	const lines = [`<lyric number="1">`, `${step}${syllabic}`, `${step}${text}`, ...(extend ? [`${step}${extend}`] : []), `</lyric>`];
	return { at: body.length - closeIndent.length, text: lines.map((l) => child + l + eol).join('') };
}

/**
 * Adds `<lyric number="1">` with `<syllabic>` and `<text>` to the notes the
 * words are seated on, and changes nothing else: the result with those
 * `<lyric>` blocks taken out is the input, byte for byte.
 *
 * A syllable's `note` is the ordinal, from 0, of a `<note>` element among the
 * notes of the first `<part>` in document order, rests counted. The first part
 * is the voice: homr writes it first, and the parser takes it as the vocal line
 * where no part carries lyrics. A syllable whose note is a rest, already holds
 * a lyric, or is not in the part is left unwritten; so is a second syllable for
 * a note that already has one from this call.
 */
export function writeLyrics(musicXml: string, words: Word[]): string {
	const byNote = new Map<number, Syllable>();
	for (const word of words) for (const s of word.syllables) if (!byNote.has(s.note)) byNote.set(s.note, s);
	const part = PART.exec(musicXml);
	if (byNote.size === 0 || !part) return musicXml;

	const partEnd = musicXml.indexOf('</part>', part.index);
	const stop = partEnd < 0 ? musicXml.length : partEnd;
	let out = '';
	let copied = 0;
	let ordinal = 0;
	NOTE.lastIndex = part.index + part[0].length;
	for (let m = NOTE.exec(musicXml); m && m.index < stop; m = NOTE.exec(musicXml)) {
		const sung = byNote.get(ordinal++);
		if (m[0].endsWith('/>')) continue;
		const close = musicXml.indexOf('</note>', m.index);
		if (close < 0 || close > stop) break;
		NOTE.lastIndex = close;
		const body = musicXml.slice(m.index, close);
		if (!sung || REST.test(body) || HAS_LYRIC.test(body)) continue;
		const lyric = lyricFor(body, sung);
		out += musicXml.slice(copied, m.index + lyric.at) + lyric.text;
		copied = m.index + lyric.at;
	}
	return out + musicXml.slice(copied);
}
