/** One MusicXML `<note>` into the vocal line: its place, length, pitch, ties, marks, and words (out of `musicxml-parser.ts`). */
import { placeInWord } from './elision';
import { freeEventId } from './event-id';
import { extendHoldsLine } from './extender-span';
import { addFrac, frac } from './fraction';
import { keepGrace, type RawGrace } from './grace';
import { isUnprinted, printedNumber, readNoteNotations, readPrintedAccidental } from './notations';
import { isNoteBase, NOTE_VALUES } from './note-values';
import { keepVerses, syllableId } from './parser-core';
import { isStep } from './pitch';
import type { Duration, Fraction, NoteBase, ParseError, ParseWarning, Pitch, SlurEnd, SyllableInfo, SyllableSegment, TupletInfo, VocalLineEvent } from './types';
import { childText, directChildren, firstChild, intAttr, kids, positiveInt, textOf, type XmlEl } from './xml-el';

/** What the notes of one part share as they are read, and what they leave for the whole line. */
export interface NoteWalk {
	vocalLine: VocalLineEvent[];
	tieFlags: Map<string, { start: boolean; stop: boolean }>;
	warnings: ParseWarning[];
	errors: ParseError[];
	warnedMarkingKeys: Set<string>;
	verseToCanonical: ReadonlyMap<number, number>;
	/** N.97b: honour a `<note id>` where one is present (see `resolveSuppliedIds`). */
	honourSuppliedIds: boolean;
	/** N.188 A.2a: slur starts read off dropped grace notes, waiting for the next kept note. */
	slurCarry: SlurEnd[];
	graces: RawGrace[];
	/** The events whose printed <lyric> holds a line (`extender-span.ts`). */
	extendStarts: Set<string>;
}

type Location = { measureIndex: number; eventId: string };

/** Read one `<note>` into the vocal line; return the advanced cursor. */
export function readNote(note: XmlEl, measureIndex: number, cursor: Fraction, divisions: number, walk: NoteWalk): Fraction {
	// N.187: a grace note takes no time, so it is kept in its own list (`grace.ts`) and the cursor stays.
	if (firstChild(note, 'grace')) {
		if (!isUnprinted(note)) keepGrace(note, measureIndex, walk); // a hidden or cue grace note is dropped, slur ends and all
		return cursor;
	}
	// A chord tone shares the previous note's position; keep the first, warn, do not advance.
	if (firstChild(note, 'chord')) {
		walk.warnings.push({ code: 'unrecognised-element', message: 'Chord tone in the vocal line ignored (monophonic line expected).', location: { measureIndex } });
		return cursor;
	}
	const durDivs = positiveInt(childText(note, 'duration'));
	if (durDivs === undefined) {
		walk.errors.push({ code: 'invalid-musicxml', message: 'Note without a readable <duration>; event dropped.', location: { measureIndex }, fatal: false });
		return cursor;
	}
	const sounding = frac(durDivs, divisions * 4);
	const after = addFrac(cursor, sounding);
	if (isUnprinted(note)) return after; // hidden or cue: it takes its time and adds no event

	const position = frac(cursor.numerator, cursor.denominator);
	const eventId = freeEventId(measureIndex, position, walk.honourSuppliedIds ? note.getAttribute('id') : null, walk.vocalLine);
	const location = { measureIndex, eventId };
	const isRest = !!firstChild(note, 'rest');
	const duration = readDuration(note, sounding, location, walk.warnings);
	const pitch = isRest ? undefined : readPitch(note);
	if (!isRest && !pitch) {
		walk.errors.push({ code: 'invalid-musicxml', message: 'Note without a readable <pitch>; event dropped.', location, fatal: false });
		return after;
	}
	if (!isRest) flagTies(note, eventId, walk.tieFlags);
	const marks = readMarks(note, isRest, location, walk);
	const syllable = isRest ? undefined : readSyllable(note, location, walk);

	walk.vocalLine.push({
		id: eventId,
		type: isRest ? 'rest' : 'note',
		measureIndex,
		rhythmicPosition: { fraction: position },
		duration,
		// Provisional: `unmarkUnprintedPart` takes these back off a part that prints no signs of its own.
		...(pitch ? { pitch, accidentalDisplay: { print: readPrintedAccidental(note, walk.warnings, measureIndex, eventId) } } : {}),
		...(syllable ? { syllable } : {}),
		...marks,
	});
	return after;
}

/** Nearest note base for a sounding fraction, when `<type>` is absent. */
function baseFromFraction(f: Fraction): NoteBase {
	let best: NoteBase = 'quarter';
	let bestDiff = Infinity;
	for (const b of Object.keys(NOTE_VALUES) as NoteBase[]) {
		const bf = NOTE_VALUES[b];
		const diff = Math.abs(bf.numerator / bf.denominator - f.numerator / f.denominator);
		if (diff < bestDiff) {
			bestDiff = diff;
			best = b;
		}
	}
	return best;
}

/** The printed length from <type>, <dot>, and <time-modification>; the sounding one is the fraction, the source of truth. */
function readDuration(note: XmlEl, sounding: Fraction, location: Location, warnings: ParseWarning[]): Duration {
	const typeText = childText(note, 'type');
	const base: NoteBase = isNoteBase(typeText) ? typeText : baseFromFraction(sounding);
	if (typeText && !isNoteBase(typeText)) {
		warnings.push({ code: 'unrecognised-element', message: `Unsupported note <type> '${typeText}'; inferred '${base}'.`, location });
	}
	const tuplet = readTuplet(note, base);
	return { base, dots: directChildren(note, 'dot').length, ...(tuplet ? { tuplet } : {}), fraction: sounding };
}

function readTuplet(note: XmlEl, base: NoteBase): TupletInfo | undefined {
	const tm = firstChild(note, 'time-modification');
	const actualNotes = tm && positiveInt(childText(tm, 'actual-notes'));
	const normalNotes = tm && positiveInt(childText(tm, 'normal-notes'));
	if (!tm || !actualNotes || !normalNotes) return undefined;
	const normalType = childText(tm, 'normal-type');
	return { actualNotes, normalNotes, normalType: isNoteBase(normalType) ? normalType : base, ...printedNumber(note, actualNotes) };
}

function readPitch(note: XmlEl): Pitch | undefined {
	const el = firstChild(note, 'pitch');
	if (!el) return undefined;
	const step = childText(el, 'step');
	const octave = parseInt(childText(el, 'octave'), 10);
	if (!isStep(step) || !Number.isFinite(octave)) return undefined;
	const alter = parseInt(childText(el, 'alter') || '0', 10);
	return { step: step as Pitch['step'], octave, alter: Number.isFinite(alter) ? alter : 0 };
}

/** Ties (the sounding <tie>, not the notational <tied>). */
function flagTies(note: XmlEl, eventId: string, tieFlags: NoteWalk['tieFlags']): void {
	const types = directChildren(note, 'tie').map((tie) => tie.getAttribute('type'));
	const start = types.includes('start');
	const stop = types.includes('stop');
	if (start || stop) tieFlags.set(eventId, { start, stop });
}

/**
 * Fermata, articulations, and slur ends. A rest keeps its fermata as the file printed it (N.188); its articulations are not kept, and a
 * slur end on it is dropped (A.2).
 */
function readMarks(note: XmlEl, isRest: boolean, location: Location, walk: NoteWalk): Pick<VocalLineEvent, 'fermata' | 'articulations' | 'slurs'> {
	const notations = readNoteNotations(note);
	for (const tag of notations.unsupported) {
		if (walk.warnedMarkingKeys.has(tag)) continue;
		walk.warnedMarkingKeys.add(tag);
		walk.warnings.push({ code: 'unsupported-articulation', message: `Articulation '${tag}' is not in the v1 set; ignored.`, location });
	}
	const fermata = notations.fermata ? { fermata: notations.fermata } : {};
	if (isRest) {
		if (notations.slurs) walk.warnings.push({ code: 'slur-ends-unpaired', message: 'A slur end on a rest is dropped.', location });
		return fermata;
	}
	const slurs = [...walk.slurCarry.splice(0), ...(notations.slurs ?? [])];
	return { ...fermata, ...(notations.articulations ? { articulations: notations.articulations } : {}), ...(slurs.length > 0 ? { slurs } : {}) };
}

/**
 * The words under the note. MusicXML carries elision explicitly (a `<lyric>` may hold several `<syllabic>`/`<text>` pairs joined by
 * `<elision>`), so we split into real `segments` with per-part syllabic roles and flag the token `'elided'` (Kimi's ruling,
 * 2026-07-12). The primary syllable is the lowest-canonical verse; `verses` has every text.
 */
function readSyllable(note: XmlEl, location: Location, walk: NoteWalk): SyllableInfo | undefined {
	const verseData = new Map<number, { text: string; type: SyllableInfo['type'] }>();
	let primary: SyllableInfo | undefined;
	for (const ly of directChildren(note, 'lyric')) {
		const segments = readLyricSegments(ly);
		if (segments.length === 0) continue;
		const text = segments.map((s) => s.text).join('‿'); // U+203F undertie
		const rawVerse = intAttr(ly, 'number') ?? 1;
		const verseNumber = walk.verseToCanonical.get(rawVerse) ?? rawVerse;
		const type = placeInWord(segments);
		verseData.set(verseNumber, { text, type });
		if (directChildren(ly, 'extend').some((x) => extendHoldsLine(x.getAttribute('type')))) walk.extendStarts.add(location.eventId);
		const elided = segments.length > 1;
		if (elided) {
			walk.warnings.push({
				code: 'unrecognised-element',
				message: `Elided syllables split on one note ('${text}'); the correction UI can merge or re-segment.`,
				location,
			});
		}
		if (primary && verseNumber >= primary.verseNumber) continue;
		primary = { id: syllableId(), text, type, verseNumber, wordContext: text, ...(elided ? { segments, parseFlag: 'elided' as const } : {}) };
	}
	if (primary) keepVerses(primary, verseData);
	return primary;
}

/**
 * Read a `<lyric>` into ordered elision segments. MusicXML nests the
 * pieces as `<syllabic>`/`<text>` pairs (a bare `<text>` defaults to
 * `whole`), separated by `<elision>` boundaries; a single pair is the
 * common non-elided case.
 */
function readLyricSegments(ly: XmlEl): SyllableSegment[] {
	const out: SyllableSegment[] = [];
	let curType: SyllableSegment['type'] = 'whole';
	for (const c of kids(ly)) {
		if (c.tagName === 'syllabic') {
			const s = textOf(c);
			curType = s === 'begin' ? 'start' : s === 'middle' ? 'middle' : s === 'end' ? 'end' : 'whole';
		} else if (c.tagName === 'text') {
			const t = textOf(c);
			if (t.length > 0) out.push({ text: t, type: curType });
		}
		// <elision> elements are boundaries; nothing to record.
	}
	return out;
}
