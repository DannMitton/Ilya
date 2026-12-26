/** The notes and rests of an MNX part, with their syllables and markings (`mnx-parser.ts`). */

import type {
	Articulation,
	Duration,
	Fraction,
	ParseError,
	ParseWarning,
	Pitch,
	SyllableInfo,
	TupletInfo,
	VocalLineEvent,
} from './types';
import type { MnxContentItem, MnxNote } from './mnx-shapes';
import type { MnxSlurStart } from './mnx-slurs';
import type { VerseLines } from './mnx-verses';
import { splitElision } from './elision';
import { addFrac, frac, mulFrac } from './fraction';
import { isNoteBase, noteLength } from './note-values';
import { keepVerses, syllableId } from './parser-core';
import { isStep } from './pitch';

// ── Markings → articulations ───────────────────────────────────────
// MNX marking keys mapped onto the canonical `Articulation` union.
// Keys outside this table produce one `'unsupported-articulation'`
// warning per distinct key and are otherwise preserved nowhere: the
// fixture's engraving-side key (stemDirection) is handled
// separately and deliberately not parsed in v1.

const MARKING_TO_ARTICULATION: Record<string, Articulation> = {
	accent: 'accent',
	strongAccent: 'strong-accent',
	staccato: 'staccato',
	tenuto: 'tenuto',
	detachedLegato: 'detached-legato',
	staccatissimo: 'staccatissimo',
	breath: 'breath-mark',
	caesura: 'caesura',
	stress: 'stress',
	unstress: 'unstress',
};

/** Internal note-side bookkeeping for the tie-resolution pass. */
export interface TieBookkeeping {
	/** MNX note id → the VocalLineEvent id that carries the note. */
	noteIdToEventId: Map<string, string>;
	/** Tie starts: source event id → target MNX note id. */
	starts: Array<{ eventId: string; targetNoteId: string }>;
	/** The file's event ids, and the slurs that start on them. */
	slurEventIds: Map<string, string>;
	slurStarts: MnxSlurStart[];
}

/** What the walk over a part fills in. */
export interface EventWalk {
	vocalLine: VocalLineEvent[];
	ties: TieBookkeeping;
	warnings: ParseWarning[];
	errors: ParseError[];
	warnedMarkingKeys: Set<string>;
	verses: VerseLines;
}

/** Where in the bar the walk stands, and the tuplet it is in. `scale` is the tuplet's time ratio (1 outside tuplets). */
interface Place {
	measureIndex: number;
	cursor: Fraction;
	scale: Fraction;
	tuplet?: TupletInfo;
}

/** What the walk can say of an item it skips or guesses at. */
type ReaderNote = 'unrecognised-element' | 'tuplet-without-normal-type' | 'mnx-experimental-feature';

/**
 * Walk one content array (a sequence, or a tuplet's children), emitting
 * vocal-line events, and return the advanced cursor. Items are sequential
 * (MNX has no explicit event positions).
 */
export function walkContent(content: MnxContentItem[], start: Place, walk: EventWalk): Fraction {
	const { measureIndex, scale } = start;
	let cursor = start.cursor;
	const warn = (code: ReaderNote, message: string): void => {
		walk.warnings.push({ code, message, location: { measureIndex } });
	};
	for (const item of content) {
		if (!item || typeof item !== 'object') continue;
		const kind = item.type;
		if (kind === 'space') {
			const length = spaceLength(item.duration);
			if (length) cursor = addFrac(cursor, mulFrac(length, scale));
			else warn('unrecognised-element', 'space item without a readable duration; position may drift.');
		} else if (kind === 'tuplet') {
			const children = Array.isArray(item.content) ? item.content : [];
			const read = readTuplet(item);
			if (!read) warn('tuplet-without-normal-type', 'Tuplet without a readable inner/outer ratio; children parsed in normal time.');
			cursor = walkContent(
				children,
				{ measureIndex, cursor, scale: read ? mulFrac(scale, read.ratio) : scale, tuplet: read?.info },
				walk,
			);
		} else if (kind === 'grace') {
			// Grace groups have no rhythmic duration of their own; v1 skips them
			// (vocal analysis attends to sustained events).
			warn('unrecognised-element', 'grace group skipped (no rhythmic duration).');
		} else if (kind !== undefined && kind !== 'event') {
			warn('mnx-experimental-feature', `Unrecognised content item type '${String(kind)}' skipped.`);
		} else {
			cursor = readEvent(item, { ...start, cursor }, walk);
		}
	}
	return cursor;
}

/** `space` is an invisible spacer. denigma writes its length as a bare [numerator, denominator] (the Kabalevsky fixture's piano part). */
function spaceLength(d: unknown): Fraction | null {
	const readable = Array.isArray(d) && d.length === 2 && typeof d[0] === 'number' && typeof d[1] === 'number' && d[1] > 0;
	return readable ? frac(d[0], d[1]) : null;
}

/** A tuplet's children are scaled by the outer length over the inner. */
function readTuplet(item: MnxContentItem): { ratio: Fraction; info: TupletInfo } | null {
	const inner = readTupletSide(item.inner);
	const outer = readTupletSide(item.outer);
	if (!inner || !outer) return null;
	return {
		ratio: frac(outer.total.numerator * inner.total.denominator, outer.total.denominator * inner.total.numerator),
		info: { actualNotes: inner.multiple, normalNotes: outer.multiple, normalType: outer.base },
	};
}

function readTupletSide(side: MnxContentItem['inner']): { multiple: number; base: Duration['base']; total: Fraction } | null {
	const multiple = side?.multiple;
	const base = side?.duration?.base;
	if (typeof multiple !== 'number' || multiple <= 0 || !isNoteBase(base)) return null;
	const dots = side?.duration?.dots;
	return { multiple, base, total: mulFrac(frac(multiple, 1), noteLength(base, typeof dots === 'number' ? dots : 0)) };
}

/** A note or a rest. Returns the cursor after it. */
function readEvent(item: MnxContentItem, { measureIndex, cursor, scale, tuplet }: Place, walk: EventWalk): Fraction {
	const written = readWrittenLength(item.duration);
	if ('unreadable' in written) {
		walk.errors.push({
			code: 'invalid-mnx-json',
			message: `Event without a readable duration base ('${String(written.unreadable)}'); event dropped.`,
			location: { measureIndex },
			fatal: false,
		});
		return cursor;
	}
	const { base, dots } = written;
	const fraction = mulFrac(noteLength(base, dots), scale);
	const position = frac(cursor.numerator, cursor.denominator);
	const eventId = `m${measureIndex}-${position.numerator}-${position.denominator}`;
	const after = addFrac(cursor, fraction);
	const place = { measureIndex, eventId };

	const head = {
		id: eventId,
		measureIndex,
		rhythmicPosition: { fraction: position },
		duration: { base, dots, ...(tuplet ? { tuplet } : {}), fraction },
	};
	if (item.rest !== undefined) {
		walk.vocalLine.push({ ...head, type: 'rest' });
		return after;
	}

	const note = readNote(item, place, walk);
	if (!note) return after;
	keepTiesAndSlurs(item, note.raw, eventId, walk.ties);
	const syllable = readSyllable(item.lyrics?.lines, walk.verses);
	const { articulations, hasFermata } = readMarkings(item.markings, place, walk);
	walk.vocalLine.push({
		...head,
		type: 'note',
		pitch: note.pitch,
		...(syllable ? { syllable } : {}),
		...(hasFermata ? { fermata: {} } : {}),
		...(articulations.length > 0 ? { articulations } : {}),
	});
	return after;
}

function readWrittenLength(duration: unknown): Pick<Duration, 'base' | 'dots'> | { unreadable: unknown } {
	const { base, dots } =
		duration && typeof duration === 'object' && !Array.isArray(duration) ? (duration as { base?: unknown; dots?: unknown }) : {};
	if (!isNoteBase(base)) return { unreadable: base };
	return { base, dots: typeof dots === 'number' && dots > 0 ? Math.min(3, Math.floor(dots)) : 0 };
}

/** The note that the event sings, or null, with an error, where there is none to read. */
function readNote(
	item: MnxContentItem,
	location: { measureIndex: number; eventId: string },
	walk: EventWalk,
): { raw: MnxNote; pitch: Pitch } | null {
	const drop = (message: string): null => {
		walk.errors.push({ code: 'invalid-mnx-json', message, location, fatal: false });
		return null;
	};
	const notes = Array.isArray(item.notes) ? item.notes : [];
	if (notes.length === 0) return drop('Event carries neither notes nor a rest; event dropped.');
	if (notes.length > 1) {
		walk.warnings.push({
			code: 'unrecognised-element',
			message: `Chord of ${notes.length} notes in the vocal line; using the first note.`,
			location,
		});
	}
	const { step, octave, alter } = notes[0].pitch ?? {};
	if (!isStep(step) || typeof octave !== 'number') return drop('Note without a readable pitch; event dropped.');
	return { raw: notes[0], pitch: { step, octave, alter: typeof alter === 'number' ? alter : 0 } };
}

/** Written down here and resolved after the walk, when every target has its event. */
function keepTiesAndSlurs(item: MnxContentItem, note: MnxNote, eventId: string, ties: TieBookkeeping): void {
	if (typeof item.id === 'string') ties.slurEventIds.set(item.id, eventId);
	for (const s of Array.isArray(item.slurs) ? item.slurs : []) {
		if (typeof s?.target === 'string') ties.slurStarts.push({ eventId, target: s.target });
	}
	if (typeof note.id === 'string') ties.noteIdToEventId.set(note.id, eventId);
	for (const t of Array.isArray(note.ties) ? note.ties : []) {
		if (typeof t?.target === 'string') ties.starts.push({ eventId, targetNoteId: t.target });
	}
}

const SYLLABLE_TYPES = ['start', 'middle', 'end', 'whole'] as const;

/**
 * One syllable per verse line on this event. The primary syllable is the
 * lowest verse with text here (verse 1 on a normal note, a higher verse on a
 * note where verse 1 is in a melisma). `keepVerses` writes the record of every
 * verse, from which a reader of the score can rebuild any of them (Kimi's
 * multi-verse ruling, 2026-07-12; Option B, §A.98). MNX's stable subset has no
 * elision markup, so an elided pair arrives as one token; `splitElision` finds
 * it (an undertie or a space inside) and marks it for the correction UI.
 */
function readSyllable(lines: NonNullable<MnxContentItem['lyrics']>['lines'], verses: VerseLines): SyllableInfo | undefined {
	if (!lines || typeof lines !== 'object') return undefined;
	const verseData = new Map<number, { text: string; type: SyllableInfo['type'] }>();
	let primary: { lineId: string; verseNumber: number; text: string; type: SyllableInfo['type'] } | undefined;
	for (const [lineId, line] of Object.entries(lines)) {
		const text = line?.text;
		if (typeof text !== 'string' || text.length === 0) continue;
		const verseNumber = verses.verseOf(lineId);
		const type = SYLLABLE_TYPES.find((t) => t === line?.type) ?? 'whole';
		verseData.set(verseNumber, { text, type });
		if (!primary || verseNumber < primary.verseNumber) primary = { lineId, verseNumber, text, type };
	}
	if (!primary) return undefined;
	const { lineId, verseNumber, text, type } = primary;
	const verseLabel = verses.labelOf(lineId);
	const segments = splitElision(text);
	const syllable: SyllableInfo = {
		id: syllableId(),
		text,
		type,
		verseNumber,
		...(verseLabel ? { verseLabel } : {}),
		wordContext: text, // provisional; the wordContext pass rewrites it
		...(segments ? { segments, parseFlag: 'elided' as const } : {}),
	};
	keepVerses(syllable, verseData);
	return syllable;
}

function readMarkings(
	markings: MnxContentItem['markings'],
	location: { measureIndex: number; eventId: string },
	walk: EventWalk,
): { articulations: Articulation[]; hasFermata: boolean } {
	const keys = markings && typeof markings === 'object' ? Object.keys(markings) : [];
	const articulations: Articulation[] = [];
	for (const key of keys) {
		if (key === 'fermata') continue;
		const mapped = MARKING_TO_ARTICULATION[key];
		if (mapped) {
			articulations.push(mapped);
		} else if (!walk.warnedMarkingKeys.has(key)) {
			walk.warnedMarkingKeys.add(key);
			walk.warnings.push({
				code: 'unsupported-articulation',
				message: `Marking '${key}' is not in the v1 articulation set; ignored.`,
				location,
			});
		}
	}
	return { articulations, hasFermata: keys.includes('fermata') };
}
