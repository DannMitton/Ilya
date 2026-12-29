/**
 * Each token under its note (N.135).
 *
 * A reader returns the tokens of one text row, each with the box it stands in
 * on the page. The notes of the voice staff above that row carry the x of their
 * head (homr's `<!-- imgpos: x, y -->`, `join-pages.ts` `placeOf`). `seatTokens`
 * says which token sits under which note. It is the third of the three rules the
 * first harness measured
 * (`docs/sessions/report-code-n135-underlay-harness_r1_2026-10-15.md`, 4.4,
 * `score44.py`), the one Ilya took, and N.204 (k-S7) removed the other two.
 *
 * One least-cost alignment over the row, each token to one note, order kept, the
 * cost the x distance, a note allowed no token (a melisma or a tie). A token is
 * without a note in two cases only. (1) It is FAR: its centre is more than
 * `FAR_FACTOR` times the median gap between consecutive free notes from the
 * nearest free note, so it is text the voice does not sing (a cue over the
 * piano's staff while the voice rests); it is left out before the alignment, so
 * it takes no note and moves none. (2) Tokens outnumber the notes: every note
 * takes one token, the in-order choice of least total distance, and the surplus
 * tokens come back `unseated`, with their index. Either way the token is not
 * dropped and not folded onto a neighbouring note.
 *
 * A NOTE TAKES AT MOST ONE TOKEN (N.135 step 5, `CONTRACT.md` §0.1).
 *
 * Only the notes that sing a syllable are seated on: a note tied into, or under
 * an extender, takes no token (`step1c.py`, `cands='free'`). A syllable under a
 * tie's second note is the walk's "one note early". Where no note sings, every
 * syllable token is `unseated`.
 *
 * Call it once per row, with the notes of that row's system. A token with no
 * letter is not seated: a lone hyphen, an extender, and a stray mark are
 * returned in their place so that `sewWords` can read them. A token that holds
 * two syllables run together («су-е» read as one) is seated on one note whole
 * and says so; nothing here can split a box, and this module does not guess where.
 *
 * Pure. No DOM, no dictionary, no IPA.
 */
import { VOWEL_LETTERS } from '@ilya/dictionary';
import { median } from '$lib/median';


/**
 * A syllable token is not a lyric of the voice when its nearest free note is
 * further from its centre than this many times the median gap between
 * consecutive free notes of the system (N.135 rule 2, desk measure 2026-11-02:
 * a cue printed over the piano's staff while the voice rests took the voice's
 * first two notes and slid the line). 2 is the brief's value (JUDGEMENT, not a
 * sourced number): a long note followed by a wide gap leaves its own text within
 * one gap of its note, and the median is not moved by that one wide gap. With
 * fewer than two free notes there is no gap to measure and the rule does not
 * apply; a median gap of 0 (notes on one x) does not apply it either.
 */
export const FAR_FACTOR = 2;

/** The median gap between consecutive values of `xs` (sorted ascending); 0 where there are fewer than two. */
export function medianGap(xs: readonly number[]): number {
	return xs.length < 2 ? 0 : median(xs.slice(1).map((x, i) => x - xs[i]));
}

/** One reader token: its text, and the box it stands in on the page (pixels). */
export interface Token {
	text: string;
	x0: number;
	x1: number;
	/**
	 * The token was a hyphen-only box wider than half the row's ink height (`splitTokens`): a long dash, an empty mark for the row's
	 * words, and a joint for the page's words where `dashJoins` (`underlay-dash-join.ts`) passes it. Read by that test and counted.
	 */
	longDash?: boolean;
	/** The top and foot of a letterless token's box, in the framed row's pixels (`pageTokens`), for the long-dash log. Absent on a token with letters. */
	y0?: number;
	y1?: number;
	/**
	 * The token's letter boxes, one for each letter the reader gave, in page pixels (row 181). Present only where the reader gave
	 * them; read through `letterBoxes` (`underlay-units.ts`) by `splitTokens` and `cutUnits` to put a piece where its vowel's ink is. Nothing else reads it.
	 */
	syms?: { c: string; x0: number; x1: number }[];
}

/** One note of the voice staff. */
export interface NotePlace {
	/** The caller's name for the note; `Seat.note` returns it. */
	id: number;
	/** The x of the note's head on the page, in the pixels of the token boxes. */
	x: number;
	/** No head was found in the page's ink for this note (`printed-heads.ts`), so `x` is homr's own place for it. */
	unseen?: true;
	/** The head is printed small: a cue note. */
	small?: true;
	/** The bar the note is in. */
	bar: number;
	/** The note is tied into: it sings no new syllable. */
	tiedInto?: boolean;
	/** The note is under a printed extender: it sings no new syllable. */
	underExtender?: boolean;
	/**
	 * The note lies after the first note of a printed slur, up to the slur's stop (`slurSpans`, `underlay-prepare.ts`). It
	 * is a continuation only where `seatPage` takes the slur reading for the system (the count gate); until then it is read
	 * by nothing.
	 */
	inSlur?: boolean;
	/** The system did not take the slurs (`withoutSlurs`), and the print has one here all the same: the note lies after its first note, so it is the last place for a syllable. */
	afterSlurStart?: true;
	/** The print beams the note to the one before it (`beams.ts`): it's most likely sung on that note's syllable, so it is the last place for one. */
	beamed?: true;
	/**
	 * The note takes no syllable of the voice's own: a grace note or a chord tone (`note-kinds.ts`, row 181). `seatPage` leaves it out
	 * of the notes it seats and marks; the layout keeps it. Not a continuation: it is outside the one-vowel-per-note count by ruling.
	 */
	skip?: 'grace' | 'chord';
	/** What a later build would skip and this one only counts: a cue note, or a note in voice 2 or later. Never read by a rule. */
	wouldSkip?: 'cue' | 'voice2';
}

/**
 * The note sings no new syllable: tied into, under an extender, or in a printed slur's melisma. The ONLY reader of the
 * three flags (CONTRACT.md §4): `seatTokens`' `free`, `freeNoteXs`, and the sung notes' `continuation` all ask it, so
 * they cannot disagree. `inSlur` is set on a note only where `seatPage` takes the slur reading for its system; a system
 * that does not take it hands the sites notes with `inSlur` false (`underlay-page.ts`).
 */
export function isContinuation(note: NotePlace): boolean {
	return note.tiedInto === true || note.underExtender === true || note.inSlur === true;
}

/**
 * What a token is: a `syllable` (it has a letter), a `joint` (only hyphens), an
 * `extender` (only underscores), or a `mark` (anything else with no letter).
 */
export type SeatKind = 'syllable' | 'joint' | 'extender' | 'mark';

export interface Seat {
	/** The index of the token in the list given. */
	token: number;
	kind: SeatKind;
	text: string;
	/** The token's centre, in page pixels. */
	x: number;
	/** The `id` of the note the token is seated on; null for a token that is not a syllable, or where there is no note. */
	note: number | null;
	/** The token's centre less the note's x, in pixels; null where `note` is. */
	offset: number | null;
	/** A syllable token that no note took: `note` is null. While there are free notes, a surplus token, or a token far from every one (`FAR_FACTOR`). */
	unseated: boolean;
	/** The token holds a non-letter between letters: two syllables run together, seated whole on one note. */
	runTogether: boolean;
	/**
	 * Set only where the token was left out as FAR from every free note (`FAR_FACTOR`), before the alignment; absent otherwise,
	 * and absent on a surplus token or a system with no free note. The kept reading carries it (`carried-words.ts`), so the desk can
	 * tell the two apart without a second read of the print.
	 */
	far?: true;
}

const HYPHENS = /^[-–—‐‑]+$/u;
const UNDERSCORES = /^[_‗]+$/u;
const HAS_LETTER = /\p{L}/u;
const RUN_TOGETHER = /[\p{L}\p{M}][^\p{L}\p{M}]+[\p{L}\p{M}]/u;

export function kindOf(text: string): SeatKind {
	const t = text.trim();
	if (HAS_LETTER.test(t)) return 'syllable';
	if (HYPHENS.test(t)) return 'joint';
	if (UNDERSCORES.test(t)) return 'extender';
	return 'mark';
}

/** Index of the note nearest `cx` among `xs` (sorted ascending); the leftmost on a tie. */
export function nearestOf(cx: number, xs: readonly number[]): number {
	let best = 0;
	for (let j = 1; j < xs.length; j++) if (Math.abs(cx - xs[j]) < Math.abs(cx - xs[best])) best = j;
	return best;
}

/**
 * The alignment: token k to note j, in order, at least total distance, or -1 for a token left out. A note may go without.
 *
 * A TOKEN MAY BE LEFT OUT where its neighbours would otherwise move `crowd` pixels between them to make room for it. A scan reads one
 * syllable as two («клю» as «ка» and «ю», under one note) or finds a vowel in a scrap, and until 2026-12-28 every such token took a note of its own: the
 * syllables beside it were pushed along, up to the next note that had room (Grechaninov op. 20 no. 4, bar 16; the Varangian Guest, bar 6).
 * `crowd` is given token by token: the spare piece of a syllable read as two is left out first (`crowdOf`).
 * `aside` is given note by note: what a cue note or a second voice's costs over the voice's own note beside it.
 * `later` is given note by note: what a note after the first of a slur or a beam costs, over the note that it starts on. `beamed` is the beam's part of it:
 * a syllable that stands at such a note costs as much more to leave out, so that a beam moves syllables and drops none.
 * A token that crowds nobody keeps its note however far it stands, so nothing is left out for distance alone (`FAR_FACTOR` does that).
 */
function monotone(cx: number[], xs: number[], crowd: readonly number[], aside: readonly number[], later: readonly number[], beamed: readonly number[]): number[] {
	const n = cx.length;
	const m = xs.length;
	const out = new Array<number>(n).fill(-1);
	if (n === 0 || m === 0) return out;
	const dist = (c: number, j: number): number => Math.abs(c - xs[j]) + aside[j];
	const leave = cx.map((c, k) => Math.max(crowd[k], Math.min(...xs.map((_, j) => dist(c, j))) + 1) + beamed[nearestOf(c, xs)]);
	const cost: number[][] = [new Array<number>(m + 1).fill(0)];
	const how: ('take' | 'rest' | 'leave')[][] = [new Array(m + 1).fill('rest')];
	for (let i = 1; i <= n; i++) {
		cost.push([cost[i - 1][0] + leave[i - 1]]);
		how.push(['leave']);
		for (let j = 1; j <= m; j++) {
			const ways = [
				['take', cost[i - 1][j - 1] + dist(cx[i - 1], j - 1) + later[j - 1]],
				['rest', cost[i][j - 1]],
				['leave', cost[i - 1][j] + leave[i - 1]],
			] as const;
			const best = ways.reduce((a, b) => (b[1] < a[1] ? b : a));
			cost[i].push(best[1]);
			how[i].push(best[0]);
		}
	}
	for (let i = n, j = m; i > 0; ) {
		if (how[i][j] === 'take') out[--i] = --j;
		else if (how[i][j] === 'rest') j--;
		else i--;
	}
	return out;
}

/** How far a token may crowd its neighbours, in staff spaces, all of them together, before it is left out: a token in general, the spare piece of a syllable read as two, and the piece that stays. */
const CROWD = 6;
const CROWD_SPARE = 1.5;
const CROWD_KEPT = 8;
/** How much farther, in staff spaces, the voice's own note may stand than a cue note or a second voice's and still take the syllable. */
const ASIDE = 1.5;
/**
 * How much farther, in staff spaces, the first note of a slur may stand than a later one and still take the syllable: a slur sings one syllable
 * from its first note on. Tried from 1 to 6 on 38 songs (2026-12-28): 3 mended 21 syllables and spoiled none, and from 4 on syllables were left without a note.
 */
const LATER_IN_SLUR = 3;
/**
 * And the same for a note that a beam joins to the one before it, slur or no slur: these scores beam the notes of one syllable and flag a note that has
 * its own. From 4 to 5.5 gave the same places in 38 songs (2026-12-28 and 29); at 3.5 «ка» and «Ахъ» stood a note early (Mussorgsky, «Где ты,
 * звёздочка», bar 5), and from 6 on a syllable was left without a note. It stands well inside those ends, because no two browsers draw a page of a PDF quite
 * alike, and the letters' boxes move with it: at 4, the same two syllables stood a note early again on that page drawn half a pixel lower.
 */
const LATER_IN_BEAM = 5;
/**
 * A syllable stands for its note by its centre, or by this many staff spaces from its left edge where it is wider than twice that: a syllable sung on
 * several notes, and two read as one, begin under their first note. From 1 to 1.5 gave the same places but for one photograph; at 2 three syllables were a note late again.
 */
const FROM_LEFT = 1.5;

/** Where a token stands for its note, in page pixels (`FROM_LEFT`). */
export const judgedX = (t: Token, space: number): number => Math.min((t.x0 + t.x1) / 2, t.x0 + FROM_LEFT * space);

/** The vowels a consonant is misread as: «ся» comes back as «е» and «я», «клю» as «ка» and «ю», «бѣ» as «о» and «ѣ», «шло» as «ші» and «ло», and «жес» as «же» and «е». */
const FROM_CONSONANT = 'аеёоѣѳѵі';
/** A piece that ends in one of them. */
const ENDS_MISREAD = new RegExp(`[${FROM_CONSONANT}]$`, 'iu');
const ONE_MISREAD = new RegExp(`^[${FROM_CONSONANT}]$`, 'iu');
/** The start of a syllable of several consonants, the first read as a vowel: «страш» as «ет» and «раш», «вскор» as «ес» and «кор». */
const OPENS_MISREAD = new RegExp(`^[${FROM_CONSONANT}][^${VOWEL_LETTERS}]+$`, 'iu');
const STARTS_WITH_VOWEL = new RegExp(`^[${VOWEL_LETTERS}]`, 'iu');

/**
 * Which of two pieces of one word, under one note, was read from a consonant: `'first'`, `'second'`, or null where both can be syllables.
 * The first piece ends in a hyphen: two words are never one syllable (Ippolitov-Ivanov op. 28 no. 4, «кровью я»).
 */
function sparePiece(first: string, second: string): 'first' | 'second' | null {
	if (!first.endsWith('-')) return null;
	const [a, b] = [first, second].map((t) => Array.from(t).filter((c) => HAS_LETTER.test(c)).join(''));
	// An і stands before a vowel in the old spelling, so one before a consonant is a misreading.
	if (a.length > 1 && b.length > 1) return !STARTS_WITH_VOWEL.test(b) && (/і$/iu.test(a) || OPENS_MISREAD.test(a)) ? 'first' : null;
	// An й at the end is read by itself: «ный» as «ны» and «и», «твой» as «тво» and «я».
	if (/^[иі]$/iu.test(b) || (a.length > 1 && /^я$/iu.test(b))) return 'second';
	if (a.length > 1 && ONE_MISREAD.test(b)) return 'second';
	return ENDS_MISREAD.test(a) ? 'first' : 'second';
}

/** What each token may crowd, in staff spaces: less for the spare piece of a syllable read as two, and more for the piece that stays. */
function crowdOf(texts: readonly string[], cx: readonly number[], xs: readonly number[]): number[] {
	const crowd = texts.map(() => CROWD);
	for (let k = 0; k + 1 < cx.length; k++) {
		if (nearestOf(cx[k], xs) !== nearestOf(cx[k + 1], xs)) continue;
		// Pieces on one spot are a guess at one box with no places for its letters: the first stays (the Varangian Guest, bar 3, «О» with «фѣо» after it).
		const which = Math.abs(cx[k + 1] - cx[k]) < 1 ? 'second' : sparePiece(texts[k], texts[k + 1]);
		if (which === null) continue;
		const [spare, kept] = which === 'first' ? [k, k + 1] : [k + 1, k];
		crowd[spare] = CROWD_SPARE;
		if (crowd[kept] !== CROWD_SPARE) crowd[kept] = CROWD_KEPT;
	}
	return crowd;
}

/** `space` is the system's staff space, in the pixels of the boxes; without it a token is left out only where the notes run out. */
export function seatTokens(tokens: Token[], notes: NotePlace[], space = Infinity): Seat[] {
	const centre = tokens.map((t) => (t.x0 + t.x1) / 2);
	// Tokens in x order; the caller's index is kept in `token`.
	const order = tokens.map((_, i) => i).sort((a, b) => centre[a] - centre[b]);
	const kinds = tokens.map((t) => kindOf(t.text));
	const sy = order.filter((i) => kinds[i] === 'syllable');
	const staff = [...notes].sort((a, b) => a.x - b.x);
	// The notes that sing a syllable: not a continuation (`isContinuation`: tied into, under an extender, or in a slur's melisma). Only these are seated on.
	const free = staff.map((_, j) => j).filter((j) => !isContinuation(staff[j]));
	const xs = free.map((j) => staff[j].x);

	// For each syllable token (by position in `sy`): the note position in `staff`, or -1.
	const at = new Array<number>(sy.length).fill(-1);
	// The syllable tokens (by position in `sy`) left out as FAR, before the alignment: not the voice's lyric, so each takes no note and moves none.
	const farK = new Set<number>();
	if (free.length > 0) {
		const cx = sy.map((i) => judgedX(tokens[i], space));
		const reach = FAR_FACTOR * medianGap(xs);
		cx.forEach((c, k) => {
			if (reach > 0 && Math.abs(c - xs[nearestOf(c, xs)]) > reach) farK.add(k);
		});
		const near = cx.map((_, k) => k).filter((k) => !farK.has(k));
		const crowd = crowdOf(sy.map((i) => tokens[i].text), cx, xs);
		const judged = (cost: number, yes: boolean | undefined): number => (space !== Infinity && yes ? cost * space : 0);
		const aside = free.map((j) => judged(ASIDE, staff[j].small || staff[j].wouldSkip === 'voice2'));
		const beamed = free.map((j) => judged(LATER_IN_BEAM, staff[j].beamed));
		const later = free.map((j, n) => beamed[n] || judged(LATER_IN_SLUR, staff[j].afterSlurStart));
		monotone(near.map((k) => cx[k]), xs, near.map((k) => (space === Infinity ? 1e9 : crowd[k] * space)), aside, later, beamed).forEach((j, n) => {
			at[near[n]] = j < 0 ? -1 : free[j];
		});
	}

	const seatOf = new Map<number, { j: number; k: number }>();
	sy.forEach((i, k) => seatOf.set(i, { j: at[k], k }));
	return order.map((i): Seat => {
		const base = { token: i, kind: kinds[i], text: tokens[i].text, x: centre[i] };
		const placed = seatOf.get(i);
		if (!placed || placed.j < 0) {
			const syllable = kinds[i] === 'syllable';
			return { ...base, note: null, offset: null, unseated: syllable, runTogether: syllable && RUN_TOGETHER.test(tokens[i].text), ...(placed && farK.has(placed.k) ? { far: true as const } : {}) };
		}
		const note = staff[placed.j];
		return {
			...base,
			note: note.id,
			offset: centre[i] - note.x,
			unseated: false,
			runTogether: RUN_TOGETHER.test(tokens[i].text),
		};
	});
}
