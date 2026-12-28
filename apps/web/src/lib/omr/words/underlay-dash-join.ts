/**
 * Which long dashes join the word (`docs/sessions/brief-code-long-dash-joins-the-word_r4_2026-12-04.md`).
 *
 * A print that sets the hyphen between two syllables as a long dash gave Ilya two pieces that are not words: «те», «бя» for
 * «тебя». `splitTokens` makes every long dash an empty mark, so the page's words end at it (`underlay-tokens.ts`). Here, for the
 * one row a system seats, each long dash is judged: it JOINS where the print and the dictionary both witness it, and `seatPage`
 * then hands it to `seatTokens` as a joint, `-` (`underlay-page.ts`, at the `toSeat` line). Otherwise it stays the empty mark.
 *
 * WHAT IT CHECKS. The units are read in x-centre order, as `seatTokens` sorts them. The print's witness, a candidate:
 * (a) the unit before the dash is a syllable unit that was kept (not a mark, and not a unit refused by `assertVowelPerNote`);
 * (b) that unit does not end in punctuation (DESK DEFAULT); (c) the unit after the dash is a kept syllable unit that does not
 * open with a capital letter or with opening punctuation (JUDGEMENT, Dann's to overrule; `joinGaps` joins into a capital after, where the pieces are no words). A unit that carries a no-break space
 * is a host with a folded clitic (`underlay-clitics.ts`): a dash beside the clitic's side does not join, and the clitic's
 * letters are not part of the word. A dash with no unit on one side of it in the row is at the row's EDGE and never joins:
 * the next system's units do not exist yet when the row is seated. The dictionary's witness, the ratification (Dann
 * 2026-12-04 18:10): within the row, each run of syllable units linked by ordinary hyphens or by candidate dashes is cut into
 * segments at the candidate dashes and sewn by `sewByDictionary` (`underlay-fallback.ts`), with a cap of `DASH_MAX_JOIN`
 * segments; the candidate dashes that join are those inside a joined word of that sewing, which is always a word the
 * dictionary holds.
 *
 * A TIE GOES TO THE JOINED WORD (DESK RULING 2026-12-04, after Fable's review of the tie-break): the sewing is asked with
 * `tie: 'fewer'`, so a run joins wherever its joined segments are a word the dictionary holds, INCLUDING where every segment
 * is itself a word: «пес» + «ня» is «песня», and «по» + «том» is «потом» too. The print's long dash is the witness that the
 * pieces belong to one word; the dictionary only ratifies. Where that is wrong, the singer's cure is a space in LYRICS (Dann,
 * 2026-12-04 18:15). A join where both segments beside the dash are words of two letters or more is flagged `tie` in the log.
 *
 * WHY: the 2026-11-09 split rested on one measure that does not support it as a rule
 * (`report-desk-row181-c-drop_r1_2026-11-05.md`, lines 8 and 19). WHAT FOLLOWS when it is wrong: a wrong join is always a
 * dictionary word, and the singer mends it with a space in LYRICS; a word the dictionary lacks stays cut, as before, and the
 * poem is its next witness. RELATION: `rowWordSpans` and its readers still end a word at every long dash, deliberately; that is
 * what keeps the seats still, because `seatTokens` aligns syllable tokens only.
 *
 * Pure. No DOM.
 */
import { sewByDictionary } from './underlay-fallback';
import { wordKnown } from './underlay-language';
import { kindOf, type Token } from './underlay-seat';
import { VOWEL } from './underlay-units';
import { NBSP } from './underlay-clitics';
import { endsWord } from './word-ends';

/** The most segments the dictionary may join into one word at long dashes. JUDGEMENT: the fallback's own cap (4) stays as it is. */
export const DASH_MAX_JOIN = 8;

/** Why a long dash did not join, or null where it did. `line`: a line that sustains the vowel stands there (`printed-lines.ts`). `extender`: the system took the extender marks, so the dash is `_`. */
export type DashRefusal = 'edge' | 'a' | 'b' | 'c' | 'clitic' | 'dictionary' | 'extender' | 'line';

/** One long dash of a seated row, for the console. */
export interface DashEntry {
	/** 1-based, as the console names a system and a row. */
	system: number;
	row: number;
	/** The text of the unit before and after the dash in x-centre order, or null at the row's edge. */
	before: string | null;
	after: string | null;
	join: boolean;
	/** The dash joins, and the segments on both sides of it are each a known word of two letters or more: a join the tie-break made. */
	tie: boolean;
	refused: DashRefusal | null;
	/** The segments of the dash's run and the sewing the dictionary chose; empty where the dash was not a candidate. */
	segments: string[];
	sewing: string[];
	/** Page pixels from the previous unit's `x1` to the dash's `x0`, and from the dash's `x1` to the next unit's `x0`. */
	gapBefore: number | null;
	gapAfter: number | null;
	/** The dash's mid-height as a fraction of the ink band, 0 its top and 1 its foot; null where the box's height was not kept. */
	mid: number | null;
}

/** The runs whose segments the dictionary refused to join at one dash or more, for the desk's list. */
export interface DashRun {
	system: number;
	row: number;
	segments: string[];
}

export interface DashJoins {
	/** Indices, in the units given, of the long dashes that join. */
	joins: Set<number>;
	entries: DashEntry[];
	refusedRuns: DashRun[];
}

/** The ink band of a framed row: `inkHeight` of ink below `pad` of padding (`underlay-frame.ts`, `frameRow`). */
export interface InkBand {
	inkHeight: number;
	pad: number;
}

const ENDS_PUNCT = /\p{P}$/u;
const OPENS_PUNCT = /^[\p{Ps}\p{Pi}]/u;
const OPENS_CAPITAL = /^\p{Lu}/u;
const LETTERS = /\p{L}/gu;

/** The unit's text split at its no-break spaces: the clitics folded in front and behind, and the host between. */
export function parts(text: string): { front: boolean; back: boolean; host: string } {
	const p = text.trim().split(NBSP);
	if (p.length === 1) return { front: false, back: false, host: p[0] };
	const front = !VOWEL.test(p[0]);
	const back = !VOWEL.test(p[p.length - 1]);
	return { front, back, host: p.filter((x, i) => !((i === 0 && front) || (i === p.length - 1 && back))).join('') };
}

export const lettersOf = (text: string): string => (parts(text).host.match(LETTERS) ?? []).join('');

/**
 * The long dashes of one seated row that join. `units` are the row's units before `assertVowelPerNote` (after `foldClitics`);
 * `refused` the indices of those it refused. `system` and `row` are 1-based, for the console.
 */
export function dashJoins(units: readonly Token[], refused: ReadonlySet<number>, isWord: (word: string) => boolean, where: { system: number; row: number; band: InkBand; line?: (before: Token, after: Token) => boolean }): DashJoins {
	const order = units.map((_, i) => i).sort((a, b) => units[a].x0 + units[a].x1 - (units[b].x0 + units[b].x1));
	const kept = (i: number) => !refused.has(i);
	const syllable = (i: number) => kindOf(units[i].text) === 'syllable';
	const entries = new Map<number, DashEntry>();
	const candidate = new Set<number>();
	order.forEach((i, p) => {
		if (!units[i].longDash) return;
		// The print sets two or three hyphens where the notes stand far apart («за - - чѣмъ»): the last of them is judged, by the syllable before the first.
		let before = p - 1;
		while (order[p + 1] !== undefined && !units[order[p + 1]].longDash && before > 0 && units[order[before]].longDash) before--;
		const prev = before >= 0 ? order[before] : null;
		const next = p < order.length - 1 ? order[p + 1] : null;
		const u = units[i];
		const mid = u.y0 !== undefined && u.y1 !== undefined ? ((u.y0 + u.y1) / 2 - where.band.pad) / where.band.inkHeight : null;
		const entry: DashEntry = {
			system: where.system,
			row: where.row,
			before: prev === null ? null : units[prev].text,
			after: next === null ? null : units[next].text,
			join: false,
			tie: false,
			refused: null,
			segments: [],
			sewing: [],
			gapBefore: prev === null ? null : round(u.x0 - units[prev].x1),
			gapAfter: next === null ? null : round(units[next].x0 - u.x1),
			mid: mid === null ? null : Math.round(mid * 100) / 100,
		};
		entries.set(i, entry);
		if (prev === null || next === null) entry.refused = 'edge';
		else if (!kept(prev) || !syllable(prev)) entry.refused = 'a';
		else if (ENDS_PUNCT.test(units[prev].text.trim())) entry.refused = 'b';
		else if (!kept(next) || !syllable(next) || OPENS_CAPITAL.test(units[next].text.trim()) || OPENS_PUNCT.test(units[next].text.trim())) entry.refused = 'c';
		else if (parts(units[prev].text).back || parts(units[next].text).front) entry.refused = 'clitic';
		else if (where.line?.(units[prev], units[next])) entry.refused = 'line';
		else candidate.add(i);
	});

	// The runs, read as `sewWords` reads the seats: a refused unit is gone; a mark or an extender changes nothing; a lone hyphen,
	// a hyphen at a syllable's end, or one at the next syllable's start carries the word on; a candidate dash opens a new segment.
	const runs: { segments: number[][]; dashes: number[] }[] = [];
	let run: { segments: number[][]; dashes: number[] } | null = null;
	let glue = false;
	let dash: number | null = null;
	for (const i of order) {
		if (!kept(i)) continue;
		const text = units[i].text.trim();
		if (candidate.has(i)) {
			dash = i;
			continue;
		}
		const kind = kindOf(text);
		if (kind === 'joint') {
			glue = true;
			continue;
		}
		if (kind !== 'syllable') continue;
		if (run && dash !== null) {
			run.dashes.push(dash);
			run.segments.push([i]);
		} else if (run && (glue || /^[-–—‐‑]/u.test(text)) && !endsWord(units[run.segments[run.segments.length - 1].at(-1)!].text, text)) run.segments[run.segments.length - 1].push(i);
		else {
			run = { segments: [[i]], dashes: [] };
			runs.push(run);
		}
		dash = null;
		glue = /[-–—‐‑]$/u.test(text);
	}

	const joins = new Set<number>();
	const refusedRuns: DashRun[] = [];
	for (const r of runs) {
		if (r.dashes.length === 0) continue;
		const segments = r.segments.map((s) => s.map((i) => lettersOf(units[i].text)).join(''));
		const sewing = sewByDictionary(segments, isWord, DASH_MAX_JOIN, 'fewer');
		// The sewing's pieces are the segments joined in order: dash k (between segment k and k + 1) joins where both are in one piece.
		let at = 0;
		const pieceOf: number[] = [];
		for (const [p, piece] of sewing.entries()) {
			let joined = '';
			while (at < segments.length && joined !== piece) {
				joined += segments[at++];
				pieceOf.push(p);
			}
		}
		let refusedHere = false;
		r.dashes.forEach((d, k) => {
			const entry = entries.get(d);
			const join = pieceOf[k] === pieceOf[k + 1];
			if (join) joins.add(d);
			else refusedHere = true;
			const tie = join && wordKnown(segments[k], isWord) === true && wordKnown(segments[k + 1], isWord) === true;
			if (entry) Object.assign(entry, { join, tie, refused: join ? null : 'dictionary', segments, sewing });
		});
		if (refusedHere) refusedRuns.push({ system: where.system, row: where.row, segments });
	}
	return { joins, entries: [...entries.values()], refusedRuns };
}

const round = (n: number): number => Math.round(n * 10) / 10;

/**
 * The console's lines for a page's long dashes: one listing every dash, and the last counting those the dictionary alone refused,
 * with the segments of each run it refused to join. None for a page whose seated rows hold no long dash.
 */
export function dashLines(entries: readonly DashEntry[], runs: readonly DashRun[]): string[] {
	if (entries.length === 0) return [];
	const q = (s: string | null) => (s === null ? '(edge)' : `«${s}»`);
	const list = entries.map((e) => `s${e.system}r${e.row} ${q(e.before)} + ${q(e.after)}: ${e.join ? (e.tie ? 'join (tie)' : 'join') : `no join (${e.refused})`}${e.segments.length ? `, segments ${e.segments.join('|')}, sewing ${e.sewing.join('|')}` : ''}, gaps ${e.gapBefore ?? '-'}/${e.gapAfter ?? '-'} px, mid ${e.mid ?? '-'}`);
	const joined = entries.filter((e) => e.join).length;
	const edge = entries.filter((e) => e.refused === 'edge').length;
	const byDictionary = entries.filter((e) => e.refused === 'dictionary').length;
	return [
		`[omr] underlay: long dashes in the seated rows: ${entries.length}, ${joined} joined, ${edge} at a row's edge; ${list.join('; ')}`,
		`[omr] underlay: long dashes refused by the dictionary alone: ${byDictionary}${runs.length ? `; runs: ${runs.map((r) => `s${r.system}r${r.row} ${r.segments.join('|')}`).join('; ')}` : ''}`,
	];
}
