/**
 * The four marks a singer can add or take off in Corrections: Staccato, Tenuto, Fermata, and Breath. They stand in the Length group beside Dot,
 * because each changes how long her voice sounds (Dann 2026-11-29). The breath sits on the note it follows, as the score draws it.
 *
 * `NoteCorrection.noteMarks` holds `'on'` for a mark she added and `'off'` for one she removed. An absent key is the score's own reading.
 * `writeMark` settles each key against what is DRAWN, and drops an empty record, so a mark pressed twice leaves no trace.
 *
 * `withMarks` lists every kind she turned on in `singerMarks`. A mark is drawn when the score draws that kind or when it is in her list
 * (`drawsOnEvent`). So on a scan, where only some kinds are drawn, her staccato shows and a tenuto the reader found on the same note does not.
 *
 * `settleAgainstRead` in `correction.ts` cannot do this settling: it does not know the score's origin, and on a scan a mark that was read may not
 * be drawn.
 */
import { drawsKindOn, type Articulation, type VocalLineEvent } from '@ilya/score-parser';
import { SINGER_MARKS, withCorrection, type CorrectionMap, type NoteCorrection, type NoteMarks, type SingerMark } from './correction-record';

export { SINGER_MARKS, type NoteMarks, type SingerMark };

/** The kind each mark is in the data and the drawing. */
const KIND: Record<SingerMark, Articulation | 'fermata'> = {
	staccato: 'staccato',
	tenuto: 'tenuto',
	fermata: 'fermata',
	breath: 'breath-mark',
};

/** Whether the event's data carries the mark, drawn or not. */
function carriesMark(ev: Pick<VocalLineEvent, 'fermata' | 'articulations'>, mark: SingerMark): boolean {
	return mark === 'fermata' ? !!ev.fermata : !!ev.articulations?.includes(KIND[mark] as Articulation);
}

/** Whether the mark is DRAWN on the event, which is what its cell shows: the data carries it, and the score draws that kind or she added it. */
export function markDrawn(
	ev: Pick<VocalLineEvent, 'fermata' | 'articulations' | 'singerMarks'>,
	mark: SingerMark,
	scan: boolean,
): boolean {
	const kind = KIND[mark];
	return carriesMark(ev, mark) && (drawsKindOn(scan, kind) || !!ev.singerMarks?.includes(kind));
}

/**
 * Put a record's marks onto an event. `'on'` adds the mark only where the event
 * does not already hold it, so a mark is never drawn twice, and lists its kind
 * as hers; `'off'` removes it. A singer's fermata is `{}`: above, the normal
 * shape. Returns the event itself where the record holds no marks.
 */
export function withMarks(ev: VocalLineEvent, marks: NoteMarks | undefined): VocalLineEvent {
	if (!marks || Object.keys(marks).length === 0) return ev;
	let articulations = [...(ev.articulations ?? [])];
	let fermata = ev.fermata;
	const hers = new Set(ev.singerMarks ?? []);
	for (const mark of SINGER_MARKS) {
		const value = marks[mark];
		if (!value) continue;
		const kind = KIND[mark];
		if (value === 'on') {
			if (mark === 'fermata') fermata ??= {};
			else if (!articulations.includes(kind as Articulation)) articulations.push(kind as Articulation);
			hers.add(kind);
		} else {
			if (mark === 'fermata') fermata = undefined;
			else articulations = articulations.filter((a) => a !== kind);
			hers.delete(kind);
		}
	}
	const out: VocalLineEvent = { ...ev };
	if (articulations.length > 0) out.articulations = articulations;
	else delete out.articulations;
	if (fermata) out.fermata = fermata;
	else delete out.fermata;
	if (hers.size > 0) out.singerMarks = [...hers];
	else delete out.singerMarks;
	return out;
}

/** Which marks the taken entry may have: none in a gap or on a grace note; on a rest, Fermata only. */
export function markAllowed(mark: SingerMark, at: { inGap: boolean; grace: boolean; rest: boolean }): boolean {
	if (at.inGap || at.grace) return false;
	return !at.rest || mark === 'fermata';
}

/**
 * Take out of one note's `noteMarks` every key equal to WHAT THE READ DRAWS,
 * and the field itself once its last key goes. `read` is the event as the
 * reader read it; for a note she entered and a read grace note made a full note
 * it is undefined, so the baseline is off and `'off'` is never stored.
 */
function settleMarks(map: CorrectionMap, id: string, read: VocalLineEvent | undefined, scan: boolean): CorrectionMap {
	const c = map[id];
	if (!c?.noteMarks) return map;
	const marks: NoteMarks = { ...c.noteMarks };
	for (const mark of SINGER_MARKS) {
		const value = marks[mark];
		if (value === undefined) continue;
		const baseline = read ? markDrawn(read, mark, scan) : false;
		if ((value === 'on') === baseline) delete marks[mark];
	}
	const next: NoteCorrection = { ...c, noteMarks: marks };
	if (Object.keys(marks).length === 0) delete next.noteMarks;
	return withCorrection({ ...map, [id]: next }, id, {});
}

/** Write one mark on or off for one note, then settle it against the read. */
export function writeMark(
	map: CorrectionMap,
	id: string,
	mark: SingerMark,
	on: boolean,
	read: VocalLineEvent | undefined,
	scan: boolean,
): CorrectionMap {
	const noteMarks: NoteMarks = { ...map[id]?.noteMarks, [mark]: on ? 'on' : 'off' };
	return settleMarks(withCorrection(map, id, { noteMarks }), id, read, scan);
}
