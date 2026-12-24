/**
 * Printed natural signs, looked for beside the notes homr reads altered (lane 188, 2026-12-24).
 *
 * homr reads the pitch of a note with its alteration in it, and a natural sign that goes against the key is the sign it misses
 * most: on Dann's iPhone page both naturals of bar 14, printed plainly before an A in a key of five flats, were read A flat.
 * The sign itself is easy to know by its shape, and this module looks for that shape where the note's line or space says it
 * must stand.
 *
 * THE SHAPE. Two upright strokes about two thirds of a staff space apart. The left one stands high (from about one and a half spaces above the
 * note's height to half a space below it) and the right one stands low (the same, turned over). No other mark beside a note
 * does that: a sharp's strokes are level with one another, a flat has one stroke, and a bar line or a stem runs on past both ends.
 *
 * WHERE. At the height of the note's own line or space, which the staff lines and the clef give exactly, and to the left of its
 * head. homr's place for a head can be a staff space or two off, so the search runs from `SIGN.reach` spaces left of it to `SIGN.past` right of it.
 *
 * A false natural is worse than a missed one, so every rule refuses rather than guesses. MEASURED on the notes of 42 photographs of one edition
 * (`tools/lane-188-photo-words/README.md`): of 58 printed naturals it finds 34, with one false, on a note homr had written natural already. It puts right 4
 * notes homr had read altered, and spoils none. The measures below were chosen on those same pages. OTHER EDITIONS ARE NOT MEASURED, and neither is a
 * scan, so `prepareUnderlay` asks only on a page `levelPage` had to level, which is a photograph.
 *
 * Pure. The page is `levelPage`'s, so ink is told from paper by one grey.
 */
import { linesAt, type Grey, type Staff } from './metre-windows';

/** The sign's measures, in staff spaces, but for the shares. */
export const SIGN = {
	/** How far left of homr's place for the head, and how far right, the sign's left stroke is looked for. */
	reach: 3,
	past: 0.5,
	/** The two strokes are this far apart. */
	near: 0.45,
	wide: 0.95,
	/** The sign's middle may stand this far from the note's height. */
	off: 0.2,
	/** From the sign's middle: where the left stroke must be ink, and where it must have ended. The right one is the same, turned over. */
	inkFrom: -1.2,
	inkTo: 0.4,
	endFrom: 0.9,
	endTo: 1.6,
	/** The least share of ink where a stroke stands, and the most where it has ended (a staff line may cross there). */
	stroke: 0.88,
	ended: 0.36,
	/** A sharp's cross strokes run past its uprights and a natural's stop at them: this far outside each upright, about the cross stroke's height, there is at most `clear` ink. */
	outside: 0.35,
	clear: 0.5,
};

const STEPS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
/** The clef's sign: the step index (C0 = 0) of the line it names. */
const CLEF_STEP: Record<string, number> = { G: 4 * 7 + 4, F: 3 * 7 + 3, C: 4 * 7 };

/** Ink, on a page whose paper `levelPage` has made white. */
export const SIGN_INK = 170;

/** One note as the MusicXML writes it, with its place on the page. */
export interface PitchedNote {
	/** Its ordinal among the notes of the first part, rests counted, as `writeLyrics` counts. */
	ordinal: number;
	step: number;
	alter: number;
	/** The step index of the staff's bottom line under the clef in force. */
	bottom: number;
}

/** The pitched notes of the first part, each with the clef in force on its first staff. */
export function pitchedNotes(musicXml: string): PitchedNote[] {
	const start = musicXml.search(/<part(?=[\s>])/);
	if (start < 0) return [];
	const end = musicXml.indexOf('</part>', start);
	const out: PitchedNote[] = [];
	let bottom = CLEF_STEP.G - 2;
	let ordinal = -1;
	for (const m of musicXml.slice(start, end < 0 ? undefined : end).matchAll(/<clef(?=[\s>])[^>]*>[\s\S]*?<\/clef>|<note(?=[\s>])[^>]*>[\s\S]*?<\/note>/g)) {
		if (m[0].startsWith('<clef')) {
			const sign = /<sign>(\w)<\/sign>/.exec(m[0])?.[1] ?? 'G';
			const line = Number(/<line>(\d)<\/line>/.exec(m[0])?.[1] ?? (sign === 'F' ? 4 : sign === 'C' ? 3 : 2));
			const change = Number(/<clef-octave-change>(-?\d)<\//.exec(m[0])?.[1] ?? 0);
			if (sign in CLEF_STEP) bottom = CLEF_STEP[sign] + 7 * change - 2 * (line - 1);
			continue;
		}
		ordinal++;
		const step = /<step>([A-G])<\/step>/.exec(m[0])?.[1];
		const octave = /<octave>(-?\d+)<\/octave>/.exec(m[0])?.[1];
		if (!step || !octave) continue;
		out.push({ ordinal, step: Number(octave) * 7 + STEPS.indexOf(step), alter: Number(/<alter>(-?[\d.]+)<\/alter>/.exec(m[0])?.[1] ?? 0), bottom });
	}
	return out;
}

/** The share of rows `y0` to `y1` that are ink at column `x`, one column of slack either side for a stroke that leans. */
function inkShare(page: Grey, ink: number, x: number, y0: number, y1: number): number {
	const a = Math.max(0, Math.round(y0));
	const b = Math.min(page.height - 1, Math.round(y1));
	if (b < a || x < 1 || x >= page.width - 1) return 0;
	let n = 0;
	for (let y = a; y <= b; y++) {
		const at = y * page.width + x;
		if (Math.min(page.data[at - 1], page.data[at], page.data[at + 1]) < ink) n++;
	}
	return n / (b - a + 1);
}

/** Where a natural sign was found: its left stroke's column, and how far its middle is from the note's height, in pixels. */
interface Found {
	x: number;
	off: number;
}

/** The natural sign at height `y` whose left stroke is between columns `from` and `to`, the one nearest `to`; or null. */
export function naturalAt(page: Grey, space: number, y: number, from: number, to: number, sign = SIGN): Found | null {
	const near = Math.max(1, Math.round(sign.near * space));
	const wide = Math.round(sign.wide * space);
	const off = Math.round(sign.off * space);
	const crossed = (x: number, c: number, side: -1 | 1) => inkShare(page, SIGN_INK, Math.round(x), c + (side * 0.5 - 0.35) * space, c + (side * 0.5 + 0.35) * space) > sign.clear;
	const steps = [...Array(2 * off + 1).keys()].map((d) => (d % 2 ? (d + 1) / 2 : -d / 2));
	for (let x = Math.round(to); x >= from; x--) {
		for (const d of steps) {
			const c = y + d;
			if (inkShare(page, SIGN_INK, x, c + sign.inkFrom * space, c + sign.inkTo * space) < sign.stroke) continue;
			if (inkShare(page, SIGN_INK, x, c + sign.endFrom * space, c + sign.endTo * space) > sign.ended) continue;
			for (let g = near; g <= wide; g++) {
				if (inkShare(page, SIGN_INK, x + g, c - sign.inkTo * space, c - sign.inkFrom * space) < sign.stroke) continue;
				if (inkShare(page, SIGN_INK, x + g, c - sign.endTo * space, c - sign.endFrom * space) > sign.ended) continue;
				if (crossed(x - sign.outside * space, c, -1) || crossed(x + g + sign.outside * space, c, -1) || crossed(x - sign.outside * space, c, 1) || crossed(x + g + sign.outside * space, c, 1)) continue;
				return { x, off: Math.abs(d) };
			}
		}
	}
	return null;
}

/**
 * The ordinals of the notes a printed natural stands beside. `place` gives a note's staff and the column of its head, or null.
 * A sign two notes could claim is the one's whose height it stands at more nearly, and of two at one height the later's, whose head it is nearer.
 */
export function naturalsBeside(page: Grey, notes: readonly PitchedNote[], place: (ordinal: number) => { staff: Staff; x: number } | null, sign = SIGN): number[] {
	const claims: { ordinal: number; x: number; off: number; staff: Staff }[] = [];
	for (const n of notes) {
		const at = place(n.ordinal);
		if (!at) continue;
		const { staff, x } = at;
		const lines = linesAt(staff, x);
		const y = lines[4] - ((n.step - n.bottom) * (lines[4] - lines[0])) / 8;
		const found = naturalAt(page, staff.space, y, x - sign.reach * staff.space, x + sign.past * staff.space, sign);
		if (!found) continue;
		const rival = claims.findIndex((c) => c.staff === staff && Math.abs(c.x - found.x) < sign.near * staff.space);
		if (rival >= 0) {
			if (claims[rival].off < found.off) continue;
			claims.splice(rival, 1);
		}
		claims.push({ ordinal: n.ordinal, ...found, staff });
	}
	return claims.map((c) => c.ordinal);
}

const NOTE = /<note(?=[\s>])[^>]*>[\s\S]*?<\/note>/g;
const ALTER = /[ \t]*<alter>[^<]*<\/alter>\r?\n?/;
const TIED_ON = /<tie\s[^>]*type="stop"/;

/**
 * The MusicXML with the named notes of its first part written natural: their `<alter>` is taken out, and out of the notes
 * they are tied into. A note with no `<alter>` is left as it is. Nothing else changes.
 */
export function writeNaturals(musicXml: string, ordinals: readonly number[]): string {
	const start = musicXml.search(/<part(?=[\s>])/);
	if (ordinals.length === 0 || start < 0) return musicXml;
	const end = musicXml.indexOf('</part>', start);
	const stop = end < 0 ? musicXml.length : end;
	const wanted = new Set(ordinals);
	const nameOf = (note: string) => `${/<step>(.)<\/step>/.exec(note)?.[1]}${/<octave>(-?\d+)<\/octave>/.exec(note)?.[1]}`;
	let ordinal = -1;
	let carried: string | null = null;
	const part = musicXml.slice(start, stop).replace(NOTE, (note) => {
		ordinal++;
		const tied = carried !== null && TIED_ON.test(note) && nameOf(note) === carried;
		if (!wanted.has(ordinal) && !tied) {
			carried = null;
			return note;
		}
		carried = nameOf(note);
		return note.replace(ALTER, '');
	});
	return musicXml.slice(0, start) + part + musicXml.slice(stop);
}
