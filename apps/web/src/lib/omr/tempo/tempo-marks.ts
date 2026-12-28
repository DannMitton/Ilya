/**
 * One page's tempo marks, from what the reader returned to where each belongs in the score (N.178).
 *
 * The page is read twice, once as lifted rows (`tempo-lift.ts`) and once whole, and the two answers are put together here: whatever stands
 * at one place on the page is one mark, and the reading with more words in it is kept. Then a mark printed twice for one moment, over the
 * voice and again over the piano, becomes one: a tempo belongs to the whole system, whichever staff it is printed over (Dann's ruling that
 * a tempo is taken from any staff). Pure.
 */
import type { PrintedNote } from './tempo-number';
import { firstPartText } from '../first-part';
import { placeOf } from '../join-pages';
import { MEASURES, NOTES } from '../score-xml';
import { tempoIn, type Found, type ReadWord, type TempoKind } from './tempo-list';
import { placeMark, type PagePlaces, type Place } from './tempo-systems';

/** A mark, and where it goes in the page's first part. */
export interface TempoMark {
	text: string;
	kind: TempoKind;
	/** The bar, counted from 0 on the page. */
	bar: number;
	/** The bar's note or rest it goes before, counted from 0 in the bar; null where the bar holds none. */
	note: number | null;
	/** What the reader returned, for the console. */
	raw: string;
	metronome?: MetronomeMark;
}

/** The metronome mark beside a heading: its note and number, or `'unread'` where one stands there that Ilya can't be sure of. */
export type MetronomeMark = { note: PrintedNote; perMinute: number } | 'unread';

export type SeatedMark = Found & { place: Place; metronome?: MetronomeMark };

/** Two marks at one moment stand no further apart than this many spaces across. */
const ONE_MOMENT = 6;

/** The marks among the reader's lines, one for each place on the page. */
export function marksOnPage(lines: readonly (readonly ReadWord[])[], page: PagePlaces): SeatedMark[] {
	const sp = page.space;
	const near = (a: Found, b: Found) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > -sp && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > -0.3 * sp;
	const found = lines.flatMap(tempoIn);
	// The two looks see the page differently, so a word that both give at one place is there, however unsure each was.
	const said = found.filter((m) => !m.unsure || found.some((o) => o !== m && near(o, m) && o.words.includes(m.words[0])));
	const seated = said.flatMap((mark) => {
		const place = placeMark(mark, page);
		return place ? [{ ...mark, place }] : [];
	});
	// Of two looks at the same words, the one that saw an unread word beside them saw more.
	seated.sort((a, b) => b.words.length - a.words.length || b.size - a.size || Number(b.cut) - Number(a.cut) || a.off - b.off || b.conf - a.conf);
	const out: SeatedMark[] = [];
	for (const m of seated) {
		if (!out.some((o) => near(o, m))) out.push(m);
	}
	return out;
}

/** Two staves print one mark: what one says plainly stands, unless the other says plainly something else. */
function sameMetronome(a: MetronomeMark | undefined, b: MetronomeMark | undefined): MetronomeMark | undefined {
	if (!a || a === 'unread') return b ?? a;
	if (!b || b === 'unread') return a;
	return a.perMinute === b.perMinute && a.note.unit === b.note.unit && a.note.dots === b.note.dots ? a : 'unread';
}

/** One mark for each moment, in the order of the music: the one with more words where two staves print it. */
export function onePerMoment(marks: readonly SeatedMark[], space: number): SeatedMark[] {
	const out: SeatedMark[] = [];
	for (const m of [...marks].sort((a, b) => b.words.length - a.words.length || b.size - a.size || Number(b.cut) - Number(a.cut) || a.place.over - b.place.over)) {
		const same = out.find((o) => o.place.system === m.place.system && o.kind === m.kind && (o.place.bar === m.place.bar || Math.abs(o.place.bar - m.place.bar) === 1) && Math.abs(o.place.x - m.place.x) < ONE_MOMENT * space);
		if (same) same.metronome = sameMetronome(same.metronome, m.metronome);
		else out.push({ ...m });
	}
	return out.sort((a, b) => a.place.bar - b.place.bar || a.place.x - b.place.x);
}

/**
 * The note of the bar a mark goes before: the first that stands at or after where the mark begins, and the last where none does, so that a
 * mark never falls after its bar. Of a bar in two voices only the first voice is looked at.
 */
function noteAt(measure: string, x: number, page: PagePlaces, scale: number): number | null {
	const back = measure.indexOf('<backup');
	const notes = (back < 0 ? measure : measure.slice(0, back)).match(NOTES) ?? [];
	let last: number | null = null;
	for (let i = 0; i < notes.length; i++) {
		if (/<chord[\s/>]/.test(notes[i])) continue;
		last = i;
		const at = placeOf(notes[i]);
		if (at && at.x * scale + page.slope * at.y * scale >= x - 1.5 * page.space) return i;
	}
	return last;
}

/** The page's marks, ready to be written into its MusicXML. */
export function tempoMarks(seated: readonly SeatedMark[], page: PagePlaces, musicXml: string, scale: number): TempoMark[] {
	const measures = firstPartText(musicXml).match(MEASURES) ?? [];
	return onePerMoment(seated, page.space).flatMap((m) =>
		measures[m.place.bar] === undefined ? [] : [{ text: m.text, kind: m.kind, bar: m.place.bar, note: noteAt(measures[m.place.bar], m.place.x, page, scale), raw: m.raw, ...(m.metronome ? { metronome: m.metronome } : {}) }],
	);
}
