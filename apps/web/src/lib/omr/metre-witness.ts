/**
 * Seen and summed (QUEUE row 57): which time signatures the reader saw on the
 * page are stated in the join, and why the others are not.
 *
 * The time-signature reader (`metre-model.ts`) says what each window of the
 * voice staff prints. A signature it sees is a proposal; the join states it
 * only when the bars it governs agree (Dann's design of 2026-10-02 01:06,
 * `OPEN.md` N.178 item 11: "the simple arithmetic of the contents of a
 * confirmed bar to weigh against that audition as a sanity check"). Neither
 * half decides alone.
 *
 * - **Where.** A window's statement belongs to the bar whose notes begin at or
 *   right of the window's left edge on that staff: of the page's bars with a
 *   note or rest on the staff, the one whose leftmost such note stands
 *   furthest left, not more than half a space before the window. A courtesy
 *   signature (after a staff's last bar line, `isCourtesyPlace`) is set aside:
 *   the next system restates it.
 * - **The span.** A proposal governs the bars from its own to the next
 *   proposal's, or to the song's end (persistence: a printed metre holds
 *   until the next is printed; Dann 2026-10-08 21:12, `OPEN.md`, METRE
 *   CHANGES, item 1).
 * - **The sums (witness 5, bounded; brief r6 section 1.7).** Of the bars it
 *   governs, the first four countable ones are summed; at least two must be
 *   countable, and every one must add up to the proposal. A bar is countable
 *   unless it holds no note and no rest, or it is short and is the song's
 *   first or last bar, or ends at or before a repeat or a double bar line
 *   (the anacrusis and the bar that completes it; Dann 2026-10-05 00:52,
 *   `OPEN.md` N.178 item 22). The sums are taken from the join's own bars,
 *   after the tuplet checks have run under the proposal (`triplets.ts`); a
 *   bar those checks changed from homr's notes alone is not counted
 *   (`witness`).
 * - **One bar between two printed signatures (the desk, 2026-10-11,
 *   DESK DEFAULT).** A change printed for one bar, where the next bar prints
 *   a return to the metre before it (Kabalevsky op. 52 no. 6, bars 20 to 22),
 *   governs one bar only; it is stated when that bar is countable and adds up
 *   to it. A return is a signature of the same length as the metre before.
 * - **A return the reader did not see (QUEUE row 77, 2026-10-11).** Where
 *   the first countable bars, two or more, add up to the proposal, and the
 *   next countable bar adds up to the metre in force before it, the change
 *   is printed for those bars only, and the page returns to the metre before
 *   it at that bar with a signature the reader did not see (Rimsky-Korsakov
 *   op. 8 no. 2, «Ночь»: two bars of 3/2 in C, twice; the reader saw both
 *   3/2s and neither C). The proposal is stated for those bars, and homr's
 *   metre takes over again at the return (`until`). A bar cannot add up to
 *   two metres of different lengths, so the bar names the return.
 *
 * - **The other staves (Dann, 2026-12-24: known errors are settled inside
 *   Ilya before the page reaches the singer).** homr reads the piano's staves
 *   apart from the voice's. Where a bar of the voice does not add up to the
 *   metre in force, and every piano staff with a note in that bar comes to the
 *   voice's own length, two readings agree that the bar is that long, so the
 *   metre changed there and the reader missed it (Glazunov op. 27 no. 2, whose
 *   5/4, 6/4, and 3/2 alternate; Rachmaninoff op. 14 no. 2, bar 6). One such
 *   bar is then enough (`settleMetres`). Where the piano comes to the metre
 *   and the voice does not, the voice was misread, or the edition itself is
 *   short, and nothing is stated here.
 *
 * Bar lengths are in quarter notes. Cut C is 2/2, four quarters.
 */

/** A window of the voice staff, read: where it is on its page image and what it states. */
import { isChordTone, isCue, isGrace } from './note-kinds';

export interface MetreSeen {
	/** Left edge, page pixels. */
	x0: number;
	/** The staff's top and bottom lines at the window, page pixels. */
	top: number;
	bottom: number;
	space: number;
	/** '3/4', 'C', 'cut', or null where the reader states nothing. */
	lab: string | null;
	/** Why nothing is stated, for the console. */
	why: string | null;
	courtesy: boolean;
	/** A system start, not a window after a bar line. */
	start: boolean;
	/** How many of the two staves under the voice's print the same signature there, and none another. Absent where none does. */
	prints?: number;
}

/** A proposal placed on a bar of the join. */
export interface Proposal {
	/** 0-based bar of the joined song. */
	bar: number;
	lab: string;
	page: number;
	/** `MetreSeen.prints`. */
	prints?: number;
}

/** A fraction, in lowest terms. */
export interface Q {
	n: number;
	d: number;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const q = (n: number, d: number): Q => {
	const g = gcd(n, d) || 1;
	return d < 0 ? { n: -n / g, d: -d / g } : { n: n / g, d: d / g };
};
const qAdd = (a: Q, b: Q): Q => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qEq = (a: Q, b: Q): boolean => a.n * b.d === b.n * a.d;
const qLt = (a: Q, b: Q): boolean => a.n * b.d < b.n * a.d;

/** A signature's bar length in quarters. Cut C is 2/2. */
export function lengthOf(lab: string): Q {
	if (lab === 'C' || lab === 'cut') return q(4, 1);
	const [t, b] = lab.split('/').map(Number);
	return q(4 * t, b);
}

/** The MusicXML `<time>` for a signature. */
export function timeElement(lab: string): string {
	if (lab === 'C') return '<time symbol="common"><beats>4</beats><beat-type>4</beat-type></time>';
	if (lab === 'cut') return '<time symbol="cut"><beats>2</beats><beat-type>2</beat-type></time>';
	const [t, b] = lab.split('/');
	return `<time><beats>${t}</beats><beat-type>${b}</beat-type></time>`;
}

/** A `<time>` element's signature, or null. */
export function labelOf(time: string | null): string | null {
	if (!time) return null;
	const sym = /symbol="(common|cut)"/.exec(time)?.[1];
	if (sym) return sym === 'common' ? 'C' : 'cut';
	const t = /<beats>\s*(\d+)\s*<\/beats>\s*<beat-type>\s*(\d+)\s*<\/beat-type>/.exec(time);
	return t ? `${t[1]}/${t[2]}` : null;
}

const imgpos = /imgpos:\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)/g;

/** How far before a sign's window homr may put the first note of the bar it opens, in staff spaces: 1.8 was seen (2026-12-25). JUDGEMENT. */
const STRAY = 2.5;

/**
 * The bar of the page (0-based among `measures`, homr's first part) that a
 * window's statement belongs to, or null. After a bar line: the bar whose
 * leftmost note on the staff stands furthest left at or right of the window
 * (w5map.first_bar in round 5). At a system start: the first bar, in order,
 * with a note or rest on the staff, because every bar of the system stands
 * right of its start, and homr places a whole rest anywhere in its bar
 * (Kabalevsky op. 52 no. 6, page 1: bar 1's rest stands right of bar 2's).
 */
export function barOfWindow(measures: readonly string[], w: MetreSeen): number | null {
	let best: [number, number] | null = null;
	measures.forEach((m, i) => {
		const xs: number[] = [];
		for (const p of m.matchAll(imgpos)) {
			const x = Number(p[1]);
			const y = Number(p[2]);
			if (y >= w.top - 4 * w.space && y <= w.bottom + 4 * w.space) xs.push(x);
		}
		xs.sort((a, b) => a - b);
		if (xs.length === 0) return;
		const mx = xs[0];
		// homr can set a bar's first note a little before the bar line it follows; with every other note after the sign, the bar is still the sign's.
		const strays = !w.start && xs.length > 1 && xs[1] > w.x0 && mx >= w.x0 - STRAY * w.space;
		if (mx < w.x0 - 0.5 * w.space && !strays) return;
		if (w.start ? !best : !best || mx < best[0]) best = [mx, i];
	});
	return best ? (best as [number, number])[1] : null;
}

/** What witness 5 needs of one joined bar. */
export interface BarFacts {
	len: Q;
	notes: number;
	/** The bar ends at or holds a double bar line or a repeat. */
	breaks: boolean;
	/** The bar holds a repeat sign: a short bar before it completes an anacrusis. */
	repeat: boolean;
}

const BREAK = /<bar-style>\s*(light-light|light-heavy|heavy-light|heavy-heavy)\s*<\/bar-style>|<repeat[\s/>]/;

/**
 * Each joined bar's length and notes, as round 5's w5map.bars counts them:
 * the voice's notes and rests on voice 1, not grace notes, cue notes, or the
 * later notes of a chord, by their `<duration>` over the divisions in force.
 */
export function barFacts(measures: readonly string[]): BarFacts[] {
	let div: number | null = null;
	return measures.map((m) => {
		let len = q(0, 1);
		let notes = 0;
		// the divisions in force where each note stands: a bar can restate them before its notes (`triplets.ts`)
		const parts = m.split(/(?=<note[\s>])|(?=<attributes>)/);
		for (const p of parts) {
			const d = /^<attributes>[\s\S]*?<divisions>\s*(\d+)\s*<\/divisions>/.exec(p);
			if (d) div = Number(d[1]);
			if (!/^<note[\s>]/.test(p)) continue;
			const note = p.slice(0, p.indexOf('</note>') + 7);
			// The same three tests the underlay's seating reads (`note-kinds.ts`, row 181 B0g); `note-kinds.test.ts` holds them equal to the old one regex. The voice test below is this file's own and unchanged.
			if (isGrace(note) || isChordTone(note) || isCue(note)) continue;
			const v = /<voice>\s*(\d+)\s*<\/voice>/.exec(note);
			if (v && v[1] !== '1') continue;
			const du = /<duration>\s*(\d+)\s*<\/duration>/.exec(note);
			if (du && div) {
				len = qAdd(len, q(Number(du[1]), div));
				notes++;
			}
		}
		return { len, notes, breaks: BREAK.test(m), repeat: /<repeat[\s/>]/.test(m) };
	});
}

/** Round 5's countable bar (w5.countable). */
export function countable(bars: readonly BarFacts[], i: number, L: Q): boolean {
	const b = bars[i];
	if (b.notes === 0) return false;
	if (qLt(b.len, L)) {
		if (i === 0 || i === bars.length - 1) return false;
		if (b.breaks) return false;
		if (i + 1 < bars.length && bars[i + 1].repeat) return false;
	}
	return true;
}

/** The verdict on one proposal, with its reason for the console. */
export interface Verdict {
	stated: boolean;
	why: string;
	/** Where a stated proposal ends early: the bar of a return the reader did not see. */
	until?: number;
}

/**
 * Witness 5 on one proposal: `span` the bars it governs, `before` the metre in
 * force before it, `next` the next proposal's signature when that proposal is
 * on the very next bar, and `guessed` the bars the tuplet checks changed under
 * the proposal from homr's notes alone (rules 1 to 3 of `triplets.ts`), which
 * are not counted for it or against it (DESK DEFAULT, run 3 of round 6): run
 * under a signature two thirds as long as the page's, rule 1 reads every bar
 * as triplets and the bars then add up to it, so a wrong proposal would pass.
 * A bar changed because a printed number was read counts.
 */
export function witness(
	bars: readonly BarFacts[],
	span: readonly number[],
	lab: string,
	before: string | null,
	next: string | null,
	guessed: ReadonlySet<number> = new Set(),
): Verdict {
	const L = lengthOf(lab);
	const counted = span.filter((i) => countable(bars, i, L) && !guessed.has(i));
	const show = (i: number) => `bar ${i + 1} holds ${bars[i].len.n}/${bars[i].len.d}`;
	if (span.length === 1 && next !== null && before !== null && qEq(lengthOf(next), lengthOf(before))) {
		if (counted.length === 1 && qEq(bars[span[0]].len, L)) return { stated: true, why: `one bar, between printed signatures, adds up to ${lab}` };
		return { stated: false, why: counted.length === 0 ? `its one bar cannot be counted` : `${show(span[0])} quarters, not ${L.n}/${L.d}` };
	}
	const first = counted.slice(0, 4);
	if (first.length < 2) return { stated: false, why: `${first.length} countable bar${first.length === 1 ? '' : 's'} before the next signature, not 2` };
	const off = first.find((i) => !qEq(bars[i].len, L));
	if (off !== undefined) {
		const summed = counted.slice(0, counted.indexOf(off));
		if (summed.length >= 2 && before !== null && !qEq(lengthOf(before), L) && qEq(bars[off].len, lengthOf(before))) {
			return { stated: true, why: `${summed.length} bars add up to ${lab}; ${show(off)} quarters, the metre before it: a return not seen`, until: off };
		}
		return { stated: false, why: `${show(off)} quarters, not ${L.n}/${L.d}` };
	}
	return { stated: true, why: `${first.length} bars add up to ${lab}` };
}

const lowerOf = (lab: string): number => (lab === 'C' ? 4 : lab === 'cut' ? 2 : Number(lab.split('/')[1]));

/**
 * A signature the reader saw where homr, in its own reading, read one with the same lower figure: two readings of one
 * printed sign, so the bar it opens need not be countable. It is stated where that bar comes to it, tuplets found under
 * it included (Mussorgsky, *Sunless* 3: 3/2 for bar 36 alone, C at bar 37, both bars of triplets homr left in part unmarked).
 */
export function twoReaders(lab: string, lower: number | null, bar: BarFacts | undefined): Verdict | null {
	const own = lowerOf(lab);
	if (lower !== own || !bar || !qEq(bar.len, lengthOf(lab))) return null;
	return { stated: true, why: `homr read a signature over ${own} there too, and the bar comes to ${lab}` };
}

/**
 * A signature that the voice's staff and both staves under it print at one place (2026-12-25). Three readings of three printed signs outweigh
 * the notes of one misread bar, and a bar that stands alone needs no second one to be counted. On 42 pages of nine
 * other scores it changed the metre at 17 places, every one as printed. It gives way where three bars it would govern, all there are to count up
 * to the fourth, agree on another length: then the bars are the better witness.
 */
export function printedOnEveryStaff(bars: readonly BarFacts[], span: readonly number[], lab: string, prints: number, guessed: ReadonlySet<number> = new Set()): Verdict | null {
	if (prints < 2) return null;
	const L = lengthOf(lab);
	const counted = span.filter((i) => countable(bars, i, L) && !guessed.has(i)).slice(0, 4);
	const [first] = counted;
	if (counted.length >= 3 && !qEq(bars[first].len, L) && counted.every((i) => qEq(bars[i].len, bars[first].len))) return null;
	return { stated: true, why: `the voice's staff and the two under it all print ${lab}` };
}

/** The length on which a bar's other staves agree (`staffLengths`), or null: none there, or staves that differ. */
export const agreed = (staves: readonly Q[]): Q | null => (staves.length > 0 && staves.every((l) => qEq(l, staves[0])) ? staves[0] : null);

/**
 * For each bar of a page, the length of every staff below the voice's with a pitched note in it; none for a part with a
 * different count of bars. A staff that only rests is not counted, because homr writes a bar's rest as a whole rest
 * whatever the metre.
 */
export function staffLengths(parts: readonly (readonly string[])[]): Q[][] {
	const [voice, ...others] = parts;
	if (!voice) return [];
	const out: Q[][] = voice.map(() => []);
	for (const measures of others) {
		if (measures.length !== voice.length) continue;
		let div = 1;
		measures.forEach((m, i) => {
			let at = q(0, 1);
			const ends = new Map<string, { len: Q; pitched: boolean }>();
			for (const t of m.match(/<(note|backup|forward|divisions)>[\s\S]*?<\/\1>/g) ?? []) {
				if (t.startsWith('<divisions>')) {
					div = Number(/\d+/.exec(t)?.[0]) || div;
					continue;
				}
				const du = q(Number(/<duration>\s*(\d+)/.exec(t)?.[1] ?? 0), div);
				if (t.startsWith('<backup>')) at = qAdd(at, q(-du.n, du.d));
				else if (t.startsWith('<forward>')) at = qAdd(at, du);
				else if (!isGrace(t) && !isChordTone(t) && !isCue(t)) {
					at = qAdd(at, du);
					const staff = /<staff>\s*(\d+)/.exec(t)?.[1] ?? '1';
					const e = ends.get(staff) ?? { len: q(0, 1), pitched: false };
					ends.set(staff, { len: qLt(e.len, at) ? at : e.len, pitched: e.pitched || /<pitch[\s>]/.test(t) });
				}
			}
			for (const e of ends.values()) if (e.pitched) out[i].push(e.len);
		});
	}
	return out;
}

/** A signature `len` quarters long in beats of `lab`'s own kind, else in quarters or eighths, else null: 5/4 after 6/4 or 3/2, 2/4 after C. */
export function sameBeat(lab: string, len: Q, printedLower: number | null): string | null {
	const own = lowerOf(lab);
	for (const beatType of printedLower === null ? [own, 4] : [printedLower]) {
		const beats = q(len.n * beatType, len.d * 4);
		if (beats.d === 1 && beats.n >= 2 && beats.n <= 12) return `${beats.n}/${beatType}`;
	}
	return null;
}

/** What `settleMetres` weighs on one bar of the join, as it now stands. */
export interface BarStanding extends BarFacts {
	/** The metre the bar runs in. */
	lab: string | null;
	/** The other staves' length (`agreed`). */
	other: Q | null;
	/** A signature the reader saw at this bar. */
	seen: string | null;
	/** True where that signature is already stated. */
	stated: boolean;
	/** The lower figure of a time signature homr itself read in the bar, which is as much of one as it reads. */
	lower: number | null;
	/** The tuplet checks changed the bar from homr's notes alone. */
	guessed: boolean;
}

/**
 * The first bar at or after `from` whose metre the other staves settle, and the signature to state there: one the reader
 * saw, one the piano shows was missed, or the return to `before`, the metre that a change stated here had replaced.
 */
export function settleMetres(bars: readonly BarStanding[], from: number, before: string | null): { bar: number; lab: string; why: string } | null {
	for (let i = from; i < bars.length; i++) {
		const b = bars[i];
		if (b.notes === 0 || b.guessed || b.lab === null) continue;
		const agree = b.other !== null && qEq(b.other, b.len);
		const quarters = `${b.len.n}/${b.len.d} quarters`;
		if (b.seen !== null && !b.stated && agree && qEq(lengthOf(b.seen), b.len) && b.seen !== b.lab) return { bar: i, lab: b.seen, why: `seen, and the voice and the piano both hold ${quarters}` };
		const full = lengthOf(b.lab);
		if (qEq(b.len, full) || !countable(bars, i, full)) continue;
		// A bar printed in two halves, at a line's end or a repeat, is one bar of the metre and no change of it.
		const pair = (o: BarFacts | undefined) => o !== undefined && o.notes > 0 && qEq(qAdd(o.len, b.len), full);
		if (pair(bars[i - 1]) || pair(bars[i + 1])) continue;
		if (before !== null && qEq(lengthOf(before), b.len) && (agree || (bars[i + 1] && qEq(bars[i + 1].len, b.len)))) return { bar: i, lab: before, why: `the voice holds ${quarters}, the metre before the change` };
		// Where the page shows a signature, no other is made up for the bar.
		if (!agree || b.seen !== null) continue;
		const lab = sameBeat(b.lab, b.len, b.lower);
		if (lab !== null) return { bar: i, lab, why: `not seen; the voice and the piano both hold ${quarters}` };
	}
	return null;
}
