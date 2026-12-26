/**
 * Joins the syllables of one word where the print's hyphen did not reach the page's tokens (2026-12-24).
 *
 * A word set under notes is cut into syllables with a hyphen between them. On a photograph the hyphen is a few grey pixels,
 * and it comes back as a period («бо . ка»), as nothing («за ря»), or not at all because the print left it out where the
 * syllables stand close. `sewWords` then writes each syllable as a word of its own, and a syllable alone has the wrong stress,
 * the wrong reduction, and no meaning to show. Here the page's seats are read in order, over the ends of the systems too, and a
 * joint, `-`, is put between two of them where the dictionary witnesses that they are one word. Nothing else is changed: no
 * seat moves, and no letter is altered.
 *
 * WHAT IT CHECKS. The page's words, as the hyphens already join them, are the pieces. A gap between two pieces is CLOSED, and never joins, where the piece before it
 * ends in punctuation other than one period, where the piece after it opens with punctuation or with a capital after a period, or where a clitic, a line that sustains a syllable, or a token far from every note stands
 * there. Between closed gaps the pieces are sewn by the dictionary: the sewing with the most letters in known words wins, and a join of two pieces or more must itself be
 * a known word. On equal letters the gap's own witness decides: a gap that holds a period joins (a sentence does not go on in lower case after its period, so the mark is a
 * hyphen misread), and an empty gap does not (each piece is a word, and nothing printed says otherwise: «дай те» stays as it is).
 *
 * A CAPITAL with no mark before it closes nothing by itself: «З» and «з», «М» and «м» differ in size alone (`underlay-capitals.ts`), so «сле ЗЫ» is «слезы».
 * A line of the poem that opens on a capital keeps it, because there the pieces are words already, and an empty gap joins only what is not.
 *
 * A word of one letter («и», «в», «ж») counts as known, so «и скал» is not made «искал». What each mark says is settled in `word-ends.ts`.
 *
 * WHAT FOLLOWS when it is wrong: the joined word is always one the dictionary holds, and the singer mends it with a space in LYRICS.
 * RELATION: `dashJoins` (`underlay-dash-join.ts`) judges a printed long dash inside one row, before the row is seated; this runs after it, on what is still apart.
 *
 * Pure. No DOM.
 */
import { lettersOf, parts } from './underlay-dash-join';
import { wordKnown } from './underlay-language';
import type { Seat } from './underlay-seat';
import { VOWEL } from './underlay-units';
import { between, endsWord } from './word-ends';

/** The most pieces joined into one word. JUDGEMENT: `DASH_MAX_JOIN`'s own number. */
export const GAP_MAX_JOIN = 8;

const ONE_LETTER_WORDS = new Set(['а', 'б', 'в', 'ж', 'и', 'к', 'о', 'с', 'у', 'я', 'і', 'ѣ']);
/** A consonant ends the piece. The print divides «о-ни» and never «он-и», so «Он. и» is «Он, и» with its comma worn to a period: the period proves nothing there. */
const SYLLABLE_ENDS = /[бвгджзйклмнпрстфхцчшщъь]$/iu;
const HYPHEN_AT_START = /^[-–—‐‑]/u;
const HYPHEN_AT_END = /[-–—‐‑]$/u;
/** Any mark at the end: «...», a quotation mark, a bracket. */
const OTHER_PUNCT = /\p{P}$/u;
/** One question mark, and nothing else, after the last letter: a wide hyphen can be read so where the letters before it are no word (`isHyphen`). */
const ENDS_ONE_QUESTION = /[\p{L}\p{M}]\?$/u;
const OPENS_SMALL = /^\p{Ll}/u;
const ENDS_ONE_PERIOD = /[\p{L}\p{M}]\.$/u;
/**
 * The words of two letters that a poem holds. The dictionary holds many more («го», «мо», «лу», «ду»: names, rare forms, and the names of letters), and
 * in print those are syllables: «мо имъ» is «моимъ», and «вый ди» «выйди».
 */
const TWO_LETTER_WORDS = new Set('ад ах бы во вы да до ея ее её ей ею ел ем ёж же за из ил им их ин ко ли ль мы на не ни но ну об ой он от ох ою по со та те то ту ты уж ум ус эй эх юг яд ям'.split(' '));
/** Words the dictionary holds and no poem does, whose letters begin two printed words: «на лу-гу» is never «налу гу» («нал», cash). */
const NO_VERSE_WORDS = new Set(['налу']);
/** A letter, or a period stuck to its front: «.бо» is a hyphen misread, and «бо». */
const OPENS_LETTER = /^\.?\p{L}/u;
const OPENS_CAPITAL = /^\.?\p{Lu}/u;
const OPENS_PERIOD = /^\.(?=\p{L})/u;

type Gap = 'closed' | 'empty' | 'period';

/** A piece: the seats of one word as the hyphens join them, and the gap after it. */
interface Piece {
	letters: string;
	first: string;
	last: string;
	/** The indices, in the seats given, of the piece's first and last syllables. */
	start: number;
	end: number;
	far: boolean;
	/** A lone period stands between this piece and the next. */
	period: boolean;
	/** A long hyphen that joined nothing in its own row stands there (`longHyphens`). */
	hyphen: boolean;
	/** Another mark of punctuation stands there. */
	stop: boolean;
}

function piecesOf(seats: readonly Seat[], apart: ReadonlySet<Seat>, longHyphens: ReadonlySet<Seat>): Piece[] {
	const pieces: Piece[] = [];
	let glue = false;
	seats.forEach((seat, i) => {
		const text = seat.text.trim();
		const open = pieces[pieces.length - 1];
		if (seat.kind === 'joint') glue = true;
		else if (seat.kind === 'extender') {
			if (open) open.stop = true;
		} else if (seat.kind === 'mark') {
			if (open && longHyphens.has(seat)) open.hyphen = true;
			if (!open || text === '') return;
			if (text === '.') open.period = true;
			else if (/\p{P}/u.test(text)) open.stop = true;
		} else if (seat.kind === 'syllable') {
			if (open && apart.has(seat)) open.stop = true;
			if (open && (glue || HYPHEN_AT_START.test(text)) && !endsWord(open.last, text)) {
				open.letters += lettersOf(text);
				open.last = text;
				open.end = i;
				open.far ||= seat.far === true;
				open.period = false;
				open.hyphen = false;
				open.stop = false;
			} else pieces.push({ letters: lettersOf(text), first: text, last: text, start: i, end: i, far: seat.far === true, period: false, hyphen: false, stop: false });
			glue = HYPHEN_AT_END.test(text);
		}
	});
	return pieces;
}

/**
 * A question mark after letters that are no word, with a small letter after it, ends no question: it is a hyphen misread, and «Э? то» is «Э-то» (Cui
 * op. 62 no. 12). After a word it may be the print's own: «Чего? я».
 */
const isHyphen = (a: Piece, b: Piece, isWord: (word: string) => boolean): boolean =>
	ENDS_ONE_QUESTION.test(a.last) && OPENS_SMALL.test(b.first) && a.start === a.end && !ONE_LETTER_WORDS.has(a.letters.toLowerCase()) && knownLetters(a.letters, isWord) === 0;

function gapAfter(a: Piece, b: Piece, isWord: (word: string) => boolean): Gap {
	if (a.stop || a.far || b.far || !OPENS_LETTER.test(b.first) || parts(a.last).back || parts(b.first).front) return 'closed';
	if (isHyphen(a, b, isWord)) return 'period';
	const mark = between(a.last, b.first);
	if (mark === 'end' || (OTHER_PUNCT.test(a.last) && !ENDS_ONE_PERIOD.test(a.last))) return 'closed';
	const period = mark === 'stop' || a.period || OPENS_PERIOD.test(b.first);
	if (OPENS_CAPITAL.test(b.first)) return period ? 'closed' : 'empty';
	if (a.hyphen) return 'period';
	if (!period) return 'empty';
	return SYLLABLE_ENDS.test(a.letters) && VOWEL.test(b.letters[0] ?? '') ? 'empty' : 'period';
}

/**
 * The dictionary's test, asked also for the form it lists where verse writes another: «молчанье» for «молчание», «затмилася» for
 * «затмилась». The dictionary holds the prose form of such a word and seldom the verse form.
 *
 * And for the old spelling of a prefix before а, о, у, or э: «безъотвѣтная» is «безответная» there. This says only that the pieces are ONE
 * word. The hard sign stays in it as it was printed: the text's own reader never touches a hard sign inside a word (Dann, 2026-07-16).
 */
export function verseWord(isWord: (word: string) => boolean): (word: string) => boolean {
	return (word) => {
		if (isWord(word)) return true;
		const prefix = /^(без|из|под|над|об|от|пред|раз)ъ([аоуэ].*)$/u.exec(word);
		if (prefix && isWord(prefix[1] + prefix[2])) return true;
		const noun = /^(.*[нтлдсз])ь([еяю]|ем|ям|ями|ях)$/u.exec(word);
		if (noun && noun[1].length >= 3 && isWord(`${noun[1]}и${noun[2]}`)) return true;
		const verb = /^(.*[аеиоуыюя]с)я$/u.exec(word);
		return verb !== null && verb[1].length >= 4 && isWord(`${verb[1]}ь`);
	};
}

/** The number of letters of a known word, or 0. */
function knownLetters(word: string, isWord: (word: string) => boolean): number {
	const n = [...word].length;
	if (n === 1) return ONE_LETTER_WORDS.has(word.toLowerCase()) ? 1 : 0;
	if (n === 2 && !TWO_LETTER_WORDS.has(word.toLowerCase())) return 0;
	if (NO_VERSE_WORDS.has(word.toLowerCase())) return 0;
	return wordKnown(word, isWord) === true ? n : 0;
}

/**
 * The seats with a joint put in wherever the dictionary joins two pieces, and how many were put in. A period that the join
 * shows to be a hyphen is taken off the syllable that carried it. `apart` holds the seats that letters the page dropped
 * stand before (`assertVowelPerNote`): a word joined over them would leave them out, so none is. `longHyphens` holds the marks that were long
 * hyphens and joined nothing in their row, as at a system's end («ту -» and «да»): such a gap has a hyphen for its witness, as a misread one has.
 */
export function joinGaps(seats: readonly Seat[], isWord: (word: string) => boolean, apart: ReadonlySet<Seat> = new Set(), longHyphens: ReadonlySet<Seat> = new Set()): { seats: Seat[]; joined: number } {
	const pieces = piecesOf(seats, apart, longHyphens);
	const n = pieces.length;
	const gaps: Gap[] = pieces.slice(1).map((b, i) => gapAfter(pieces[i], b, isWord));
	// best[i]: the best (known letters, the gaps' own witness) for pieces i to the end, and how many pieces its first word takes.
	const best = Array.from({ length: n + 1 }, () => ({ known: 0, witness: 0, take: 1 }));
	for (let i = n - 1; i >= 0; i--) {
		let chosen = { known: -1, witness: 0, take: 1 };
		let word = '';
		let witness = 0;
		let bare = false;
		for (let k = 1; k <= GAP_MAX_JOIN && i + k <= n; k++) {
			if (k > 1) {
				const gap = gaps[i + k - 2];
				if (gap === 'closed') break;
				witness += gap === 'period' ? 1 : -1;
				bare ||= gap === 'empty';
			}
			word += pieces[i + k - 1].letters;
			const here = knownLetters(word, isWord);
			if (k > 1 && here === 0) continue;
			// «и» before a syllable, or after one, makes a word of three letters by chance («и лѣ» of «и лѣсу»), and nothing printed says it does.
			if (k > 1 && bare && here <= 3 && pieces.slice(i, i + k).some((p) => ONE_LETTER_WORDS.has(p.letters.toLowerCase()))) continue;
			const known = here + best[i + k].known;
			const total = witness + best[i + k].witness;
			if (known > chosen.known || (known === chosen.known && total > chosen.witness)) chosen = { known, witness: total, take: k };
		}
		best[i] = chosen;
	}
	const after = new Set<number>();
	const before = new Set<number>();
	for (let i = 0; i < n; i += best[i].take) {
		for (let k = i; k < i + best[i].take - 1; k++) {
			after.add(pieces[k].end);
			before.add(pieces[k + 1].start);
		}
	}
	if (after.size === 0) return { seats: [...seats], joined: 0 };
	const out: Seat[] = [];
	seats.forEach((seat, i) => {
		let text = seat.text;
		if (before.has(i)) text = text.trim().replace(OPENS_PERIOD, '');
		if (after.has(i) && (ENDS_ONE_PERIOD.test(text.trim()) || ENDS_ONE_QUESTION.test(text.trim()))) text = text.trim().slice(0, -1);
		out.push(text === seat.text ? seat : { ...seat, text });
		if (after.has(i)) out.push({ ...seat, kind: 'joint', text: '-', note: null, offset: null, unseated: false, runTogether: false });
	});
	return { seats: out, joined: after.size };
}
