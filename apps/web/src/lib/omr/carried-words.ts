/**
 * The words the reader left out, carried with the reading (lane 1, `brief-code-the-words-the-reader-threw-away_r2`, step 1).
 *
 * Where the print has more syllables than the reader finds notes, the surplus tokens come back unseated and their letters
 * were thrown away: only a count survived. `sewWordsAndLeftOut` (`underlay-words.ts`) now reports them, `applyUnderlay`
 * puts them in the song's order (`underlay-song.ts`), and `markCarriedWords` writes them into the joined MusicXML as ONE
 * `<miscellaneous-field>` of `<identification>`, beside the unread bars (`unread-bars.ts`) and the extender line
 * (`extend-convention.ts`), for the same reason: a kept reading holds the MusicXML and the stamp and nothing else, and a
 * reopened scan is ingested from that text, so a fact not in the text is lost on the second opening.
 *
 * THE PLACE: `at`, a count in text order, the number of the reading's words that stand before the word, over the whole song, counted
 * as the ARRIVAL reads them: a word the reader fused with a no-break space (`underlay-clitics.ts`) counts as two, because the arrival
 * counts each no-break space as one more word (`vowel-resolver.ts`, `withCarried`).
 * Never a note, an event id, or a bar: `withVowelPerNote` deals syllables onto later notes after the ingestion seam reads
 * the field, so a note anchor can land inside a word. THE GUARD'S COUNT, `given`, is a different number: the words that reach the joined text, a fused pair
 * once, as `countLyricWords` counts them. A page of the piano alone gives none of either. Where the number of words in the joined text's `<lyric>` elements differs from the number the pages gave
 * (`writeLyrics` leaves some syllables unwritten), nothing is carried for that song and the console line says so.
 *
 * THE ENCODING. The field's value holds no `<` (`setMiscField`). It is entries joined by `|`; an entry is `at:K:text`, `at` a
 * whole number, `K` one letter (`u`: left unseated by the alignment, no note to take it; `f`: left out as FAR from every free
 * note, `FAR_FACTOR`), and `text` the letters as printed with the hyphens off its ends. In `text`, `%`, `|`, `:`, `&`, `<`,
 * `>`, and every control character are written `%XX` (two capital hex digits); nothing else is changed, so Cyrillic stays
 * Cyrillic. The writer and the reader are two halves of one convention, kept together here. Pure.
 *
 * `readCarriedField` is the reader: plain data, so ingestion reads it without loading the OMR reader or the pipeline (the same rule as
 * `unread-bars.ts`). `ingest.ts` (`withUnseatedWords`) turns each entry into a `ScoreWord` of the shape `CarriedWord` states.
 */
import { setMiscField } from './unread-bars';

/** The `name` of the `<miscellaneous-field>` that holds the left-out words. */
export const CARRIED_FIELD = 'ilya-unseated-words';

/** A word left out, with its place in the song: `at` words of the reading stand before it. */
export interface LeftOutAt {
	at: number;
	text: string;
	/** Left out as FAR from every free note, rather than as a surplus token. */
	far: boolean;
}

/**
 * A syllable of a seated word that no note took (`Word.noteless`, `underlay-words.ts`), placed beside a syllable that has one: `at` is the
 * ordinal, from 0, of a `<lyric>` of the joined text, and the syllable stands `before` it or after it. Its word is that lyric's word.
 */
export interface NotelessAt {
	at: number;
	before: boolean;
	text: string;
}

/** What `applyUnderlay` hands on: the left-out words, the number of words the pages gave that reach the joined text, the syllables no note took, and the number of syllables that reach it. */
export interface SongCarried {
	words: LeftOutAt[];
	given: number;
	noteless?: NotelessAt[];
	syllables?: number;
}

const ESCAPED = /[%|:&<>\u0000-\u001f\u007f]/g;
const hex = (c: string): string => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`;

/** The field's value for these words: see THE ENCODING. */
export function encodeCarried(words: readonly LeftOutAt[]): string {
	return words.map((w) => `${w.at}:${w.far ? 'f' : 'u'}:${w.text.replace(ESCAPED, hex)}`).join('|');
}

/** The words an `encodeCarried` value holds; nothing where it is not one. */
export function decodeCarried(value: string): LeftOutAt[] {
	if (value === '') return [];
	const out: LeftOutAt[] = [];
	for (const entry of value.split('|')) {
		const m = /^(\d+):([fu]):(.+)$/.exec(entry);
		if (!m) return [];
		out.push({ at: Number(m[1]), far: m[2] === 'f', text: unescape(m[3]) });
	}
	return out;
}

/** The `name` of the `<miscellaneous-field>` that holds the syllables no note took. Its own field, so that a build which reads only the first keeps reading it. */
export const NOTELESS_FIELD = 'ilya-noteless-syllables';

const unescape = (text: string): string => text.replace(/%([0-9A-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)));

/** `at:K:text`, joined by `|`; `K` is `b` for a syllable before the lyric and `a` for one after it. The escapes are THE ENCODING's. */
export const encodeNoteless = (syllables: readonly NotelessAt[]): string => syllables.map((s) => `${s.at}:${s.before ? 'b' : 'a'}:${s.text.replace(ESCAPED, hex)}`).join('|');

/** The syllables an `encodeNoteless` value holds; nothing where it is not one. */
export function decodeNoteless(value: string): NotelessAt[] {
	if (value === '') return [];
	const found = value.split('|').map((entry) => /^(\d+):([ab]):(.+)$/.exec(entry));
	return found.some((m) => m === null) ? [] : found.map((m) => ({ at: Number(m![1]), before: m![2] === 'b', text: unescape(m![3]) }));
}

/** The words in a MusicXML text's `<lyric>` elements: one for each syllable that is `single` or `begin`. */
export function countLyricWords(xml: string): number {
	return (xml.match(/<lyric\b[\s\S]*?<\/lyric>/g) ?? []).filter((l) => /<syllabic>\s*(?:single|begin)\s*<\/syllabic>/.test(l)).length;
}

/**
 * The joined MusicXML with the left-out words written into its `<identification>`, and the line for the console. The text as it
 * was, and a line saying why, where the joined text's word count is not the pages'; the text as it was, and no line, where there
 * is nothing to carry.
 */
export function markCarriedWords(xml: string, carried: SongCarried | undefined): { xml: string; line: string | null } {
	if (!carried || carried.words.length === 0) return { xml, line: null };
	const n = carried.words.length;
	const here = countLyricWords(xml);
	if (here !== carried.given) {
		return { xml, line: `${n} unseated word${n === 1 ? '' : 's'} not carried: the joined text holds ${here} word${here === 1 ? '' : 's'} and the pages gave ${carried.given}` };
	}
	return { xml: setMiscField(xml, CARRIED_FIELD, encodeCarried(carried.words)), line: `${n} unseated word${n === 1 ? '' : 's'} carried in the file` };
}

/** The joined MusicXML with the syllables no note took written beside the words: `markCarriedWords`' twin, with its guard on the count of `<lyric>` elements. */
export function markNoteless(xml: string, carried: SongCarried | undefined): { xml: string; line: string | null } {
	const noteless = carried?.noteless ?? [];
	if (noteless.length === 0) return { xml, line: null };
	const n = noteless.length;
	const here = (xml.match(/<lyric\b/g) ?? []).length;
	if (here !== carried!.syllables) return { xml, line: `${n} syllable${n === 1 ? '' : 's'} with no note not carried: the joined text holds ${here} syllables and the pages gave ${carried!.syllables}` };
	return { xml: setMiscField(xml, NOTELESS_FIELD, encodeNoteless(noteless)), line: `${n} syllable${n === 1 ? '' : 's'} with no note carried in the file` };
}

const fieldPattern = (name: string): RegExp => new RegExp(`<miscellaneous-field\\s+name="${name}"\\s*>([^<]*)</miscellaneous-field>`);
const FIELD_PATTERN = fieldPattern(CARRIED_FIELD);
const NOTELESS_PATTERN = fieldPattern(NOTELESS_FIELD);

/** The syllables no note took that a MusicXML text carries; nothing where it carries none, or where it holds fewer lyrics than they name. */
export function readNotelessField(xml: string): NotelessAt[] {
	const m = xml.includes(NOTELESS_FIELD) ? NOTELESS_PATTERN.exec(xml) : null;
	return m ? decodeNoteless(m[1]) : [];
}

/** The words a MusicXML text carries, in the order written; nothing where it carries none or the field is not an encoding. */
export function readCarriedField(xml: string): LeftOutAt[] {
	if (!xml.includes(CARRIED_FIELD)) return [];
	const m = FIELD_PATTERN.exec(xml);
	return m ? decodeCarried(m[1]) : [];
}

/**
 * Whether a left-out word may enter the score's words (lane 1, step 3): its text, hyphens already off its ends, is Cyrillic letters
 * (with the combining marks a stress takes) and at most trailing punctuation. `align` (`clitic-seat.ts`) returns null for the WHOLE
 * song on one score word the next one or two pipeline words do not spell, and a Latin letter, a digit, or a mark between letters is
 * a word the pipeline does not give back as it stands. Such a word stays in the field and out of the score's words. DESK DEFAULT.
 */
export function isCarriable(text: string): boolean {
	return /^\p{Script=Cyrillic}[\p{Script=Cyrillic}\p{M}]*\p{P}*$/u.test(text.normalize('NFC'));
}
