/**
 * singer-marks.ts — the four singer's marks in Corrections' Length group (A6):
 * Staccato, Tenuto, Fermata, and Breath.
 *
 * RULED. Dann 2026-11-29 21:48 (`OPEN.md:5246-5262`): the four belong in the
 * Length group, beside Dot, because each changes how long her voice sounds
 * (2026-09-17, `spec-n92-edit-surface_r1_2026-09-17.md:81`). The breath sits on
 * the note it follows, as the score draws it (`OPEN.md:5260`).
 *
 * THE RECORD. `NoteCorrection.noteMarks` holds, per mark, `'on'` (she added it)
 * or `'off'` (she removed one the read draws); an absent key is the read. Never
 * `'off'` where the read draws nothing, never `'on'` where it already draws the
 * mark: `writeMark` settles each key against WHAT THE READ DRAWS, and an empty
 * `noteMarks` is deleted, so a mark pressed twice leaves the map as it was.
 *
 * WHAT IS HERS IS RECORDED PER KIND. `withMarks` lists every kind she turned on
 * in `VocalLineEvent.singerMarks`, and the drawing draws a kind when the score's
 * own gate allows it OR it is in her list (`drawsOnEvent`, `printed-marks.ts`).
 * On a scan, where only measured kinds are drawn, her staccato is drawn and the
 * reader's undrawn tenuto on the same note stays undrawn.
 *
 * WHY ITS OWN SETTLE. `settleAgainstRead` compares a record with the read event
 * alone. A mark's baseline also needs the score's origin, because on a scan a
 * staccato the reader wrote is not drawn and so is not what she sees.
 */
import { drawsKindOn, type Articulation, type VocalLineEvent } from '@ilya/score-parser';
import { withCorrection, type CorrectionMap, type NoteCorrection } from './correction';

/** The four marks, in the order the Length row shows them. */
export const SINGER_MARKS = ['staccato', 'tenuto', 'fermata', 'breath'] as const;
export type SingerMark = (typeof SINGER_MARKS)[number];

/** One note's marks, as the record stores them. */
export type NoteMarks = Partial<Record<SingerMark, 'on' | 'off'>>;

/** The kind each mark is in the data and the drawing. */
const KIND: Record<SingerMark, Articulation | 'fermata'> = {
	staccato: 'staccato',
	tenuto: 'tenuto',
	fermata: 'fermata',
	breath: 'breath-mark',
};

/** Whether the event's data carries the mark, drawn or not. */
export function carriesMark(ev: Pick<VocalLineEvent, 'fermata' | 'articulations'>, mark: SingerMark): boolean {
	return mark === 'fermata' ? !!ev.fermata : !!ev.articulations?.includes(KIND[mark] as Articulation);
}

/**
 * Whether the mark is DRAWN on the event: the data carries it, and either the
 * score draws the read's marks of that kind or the kind is hers. This is the
 * cell's state (brief change 4): Corrections shows what she can see.
 */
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

/**
 * Which marks the entry in hand may take (brief change 6, DESK DEFAULT): none
 * in a gap or on a grace note; on a rest, Fermata only.
 */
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
export function settleMarks(map: CorrectionMap, id: string, read: VocalLineEvent | undefined, scan: boolean): CorrectionMap {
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
