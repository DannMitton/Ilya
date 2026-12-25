/**
 * Each token under its note (N.135, stage 2a).
 *
 * A reader returns the tokens of one text row, each with the box it stands in
 * on the page. The notes of the voice staff above that row carry the x of their
 * head (homr's `<!-- imgpos: x, y -->`, `join-pages.ts` `placeOf`). `seatTokens`
 * says which token sits under which note. It is the third of the three rules the
 * stage 1 harness measured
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
	if (xs.length < 2) return 0;
	const gaps = xs.slice(1).map((x, i) => x - xs[i]).sort((a, b) => a - b);
	const mid = gaps.length >> 1;
	return gaps.length % 2 ? gaps[mid] : (gaps[mid - 1] + gaps[mid]) / 2;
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
	 * The token's letter boxes, one for each letter the reader gave, in page pixels (row 181 B0 step 1). Present only where the reader gave
	 * them; read through `letterBoxes` (`underlay-units.ts`) by `splitTokens` and `cutUnits` to put a piece where its vowel's ink is (step 3). Nothing else reads it.
	 */
	syms?: { c: string; x0: number; x1: number }[];
}

/** One note of the voice staff. */
export interface NotePlace {
	/** The caller's name for the note; `Seat.note` returns it. */
	id: number;
	/** The x of the note's head on the page, in the pixels of the token boxes. */
	x: number;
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
	/**
	 * The note takes no syllable of the voice's own: a grace note or a chord tone (`note-kinds.ts`, row 181 B0g). `seatPage` leaves it out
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
export function nearestOf(cx: number, xs: number[]): number {
	let best = 0;
	for (let j = 1; j < xs.length; j++) if (Math.abs(cx - xs[j]) < Math.abs(cx - xs[best])) best = j;
	return best;
}

/**
 * The alignment: token k to note j, in order, at least total distance, or -1
 * for a token left over. With no more tokens than notes every token is seated
 * and a note may go without; with more tokens than notes every note is taken
 * and the surplus tokens are left over.
 */
function monotone(cx: number[], xs: number[]): number[] {
	const n = cx.length;
	const m = xs.length;
	const out = new Array<number>(n).fill(-1);
	if (n === 0 || m === 0) return out;
	const INF = 1e18;
	const swap = n > m;
	// rows run over the side that is fully seated (the shorter), columns over the longer side that may skip.
	const rows = swap ? m : n;
	const cols = swap ? n : m;
	const dist = (i: number, j: number) => Math.abs(swap ? cx[j - 1] - xs[i - 1] : cx[i - 1] - xs[j - 1]);
	const cost: number[][] = Array.from({ length: rows + 1 }, (_, i) => new Array<number>(cols + 1).fill(i === 0 ? 0 : INF));
	const took: boolean[][] = Array.from({ length: rows + 1 }, () => new Array<boolean>(cols + 1).fill(false));
	for (let i = 1; i <= rows; i++) {
		for (let j = 1; j <= cols; j++) {
			const take = cost[i - 1][j - 1] + dist(i, j);
			const skip = cost[i][j - 1];
			if (take <= skip) {
				cost[i][j] = take;
				took[i][j] = true;
			} else cost[i][j] = skip;
		}
	}
	let i = rows;
	let j = cols;
	while (i > 0 && j > 0) {
		if (took[i][j]) {
			if (swap) out[j - 1] = i - 1;
			else out[i - 1] = j - 1;
			i--;
			j--;
		} else j--;
	}
	return out;
}

export function seatTokens(tokens: Token[], notes: NotePlace[]): Seat[] {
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
		const cx = sy.map((i) => centre[i]);
		const reach = FAR_FACTOR * medianGap(xs);
		cx.forEach((c, k) => {
			if (reach > 0 && Math.abs(c - xs[nearestOf(c, xs)]) > reach) farK.add(k);
		});
		const near = cx.map((_, k) => k).filter((k) => !farK.has(k));
		monotone(near.map((k) => cx[k]), xs).forEach((j, n) => {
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
