/**
 * One MusicXML `<measure>`: its signatures, clef, tempo, jumps, repeats, and endings, and its notes through `musicxml-note.ts` (out of
 * `musicxml-parser.ts`). `PartWalk` carries what one bar leaves in force for the next.
 */
import { addFrac, frac, fracCompare, subFrac, ZERO } from './fraction';
import { directionHasPrintedJumpMark, readDirectionWords, readMetricModulation, readSoundNav, readsNumberUnread, readTempo, type JumpAcc } from './musicxml-directions';
import { readNote, type NoteWalk } from './musicxml-note';
import { accountForLength } from './parser-core';
import type {
	Clef, ClefChange, Fraction, KeySignature, KeySignatureChange, Measure, MetricModulation, TempoMarking, TempoWord, TimeSignature, TimeSignatureChange,
} from './types';
import { childText, directChildren, firstChild, kids, positiveInt, textOf, type XmlEl } from './xml-el';

/** What is in force as the part is read, and what the whole score collects from it. */
export interface PartWalk {
	partId: string;
	/** Divisions of a quarter note, by which every <duration> is counted. */
	divisions: number;
	time: TimeSignature | null;
	key: KeySignature | null;
	clef: Clef | null;
	/** An ending opened by a start barline stays open, stamping each measure with its pass-set, until a stop closes it. */
	openEnding: { passes: number[] } | null;
	notes: NoteWalk;
	measures: Measure[];
	timeSignatures: TimeSignatureChange[];
	keySignatures: KeySignatureChange[];
	clefs: ClefChange[];
	tempoMarkings: TempoMarking[];
	tempoWords: TempoWord[];
	metricModulations: MetricModulation[];
}

/** What the barlines and directions of one measure add up to. */
interface BarMarks {
	repeats: Pick<Measure, 'repeatStart' | 'repeatEnd' | 'repeatTimes' | 'repeatAfterJump'>;
	endingStarts: boolean;
	endingEnds: boolean;
	/** Navigation read from <sound>, or null where there is none. */
	jump: JumpAcc | null;
	printedJumpMark: boolean;
}

/** Read one measure and add it to the walk. */
export function readMeasure(measureEl: XmlEl, mi: number, walk: PartWalk): void {
	const marks: BarMarks = { repeats: {}, endingStarts: false, endingEnds: false, jump: null, printedJumpMark: false };
	let cursor: Fraction = ZERO;
	const span = (el: XmlEl): Fraction => frac(positiveInt(childText(el, 'duration')) ?? 0, walk.divisions * 4);
	for (const child of kids(measureEl)) {
		switch (child.tagName) {
			case 'attributes':
				readAttributes(child, mi, walk);
				break;
			case 'direction':
				readDirection(child, mi, cursor, walk, marks);
				break;
			case 'sound': // a bare <sound> in the measure body (not inside a <direction>)
				readNavigation(child, marks);
				break;
			case 'backup':
				cursor = subFrac(cursor, span(child));
				if (fracCompare(cursor, ZERO) < 0) cursor = ZERO;
				break;
			case 'forward':
				cursor = addFrac(cursor, span(child));
				break;
			case 'note':
				cursor = readNote(child, mi, cursor, walk.divisions, walk.notes);
				break;
			case 'barline':
				readBarline(child, walk, marks);
				break;
		}
	}

	const { time, key } = signaturesInForce(mi, walk);
	const number = measureEl.getAttribute('number');
	const ending = walk.openEnding && {
		passes: walk.openEnding.passes,
		...(marks.endingStarts ? { startsHere: true } : {}),
		...(marks.endingEnds ? { endsHere: true } : {}),
	};
	if (marks.endingEnds) walk.openEnding = null;
	// Jump navigation: <sound> attributes win; a printed mark with no <sound>
	// is recorded as unplayable so the unfolder flags rather than guesses (§A.78).
	const jump = marks.jump ?? (marks.printedJumpMark ? { markWithoutSound: true } : null);
	const measure: Measure = {
		index: mi,
		number: number || String(mi + 1),
		timeSignature: time,
		keySignature: key,
		...(walk.clef ? { clef: walk.clef } : {}),
		expectedDuration: frac(time.beats, time.beatType),
		...marks.repeats,
		...(ending ? { ending } : {}),
		...(jump ? { jump } : {}),
	};
	accountForLength(measure, mi, cursor, walk.partId, walk.notes.warnings);
	walk.measures.push(measure);
}

/** <attributes>: the divisions, the key, the time, and the clef that hold from here. */
function readAttributes(el: XmlEl, mi: number, walk: PartWalk): void {
	walk.divisions = positiveInt(childText(el, 'divisions')) ?? walk.divisions;
	const keyEl = firstChild(el, 'key');
	if (keyEl) {
		const fifths = parseInt(childText(keyEl, 'fifths') || '0', 10);
		const mode = childText(keyEl, 'mode');
		walk.key = { fifths: Number.isFinite(fifths) ? fifths : 0, ...(mode === 'major' || mode === 'minor' ? { mode } : {}) };
		walk.keySignatures.push({ measureIndex: mi, signature: walk.key });
	}
	const timeEl = firstChild(el, 'time');
	const beats = timeEl && positiveInt(childText(timeEl, 'beats'));
	const beatType = timeEl && positiveInt(childText(timeEl, 'beat-type'));
	if (timeEl && beats && beatType) {
		const symbol = timeEl.getAttribute('symbol');
		walk.time = { beats, beatType, ...(symbol === 'common' || symbol === 'cut' ? { symbol } : {}) };
		walk.timeSignatures.push({ measureIndex: mi, signature: walk.time });
	}
	const clef = readClef(el, mi, walk);
	if (clef) {
		walk.clef = clef;
		walk.clefs.push({ measureIndex: mi, clef });
	}
}

/**
 * The vocal staff's clef is the unnumbered one or staff 1 (a multi-staff part numbers its clefs; the vocal line lives on staff 1 by
 * MusicXML convention).
 */
function readClef(attributes: XmlEl, mi: number, walk: PartWalk): Clef | null {
	const el = directChildren(attributes, 'clef').find((c) => ['1', null].includes(c.getAttribute('number')));
	if (!el) return null;
	const sign = childText(el, 'sign');
	if (sign !== 'G' && sign !== 'F' && sign !== 'C') {
		if (sign) {
			walk.notes.warnings.push({
				code: 'unrecognised-element',
				message: `Unsupported clef sign "${sign}"; clef ignored.`,
				location: { measureIndex: mi, partId: walk.partId },
			});
		}
		return null;
	}
	const line = positiveInt(childText(el, 'line'));
	const usual = sign === 'G' ? 2 : sign === 'F' ? 4 : 3;
	const octaveChange = parseInt(childText(el, 'clef-octave-change') || '0', 10);
	return { sign, line: line && line <= 5 ? line : usual, ...(octaveChange ? { octaveChange } : {}) };
}

/** Where a direction takes hold. Its `<offset>` moves the print alone unless it says `sound="yes"` (MusicXML 4.0, `offset`). */
function takesHoldAt(direction: XmlEl, cursor: Fraction, divisions: number): Fraction {
	const offset = directChildren(direction, 'offset').find((o) => o.getAttribute('sound') === 'yes');
	const by = offset ? Math.round(parseFloat(textOf(offset))) : 0;
	const at = Number.isFinite(by) ? addFrac(cursor, frac(by, divisions * 4)) : cursor;
	return at.numerator < 0 ? cursor : at;
}

function readDirection(el: XmlEl, mi: number, at: Fraction, walk: PartWalk, marks: BarMarks): void {
	const cursor = takesHoldAt(el, at, walk.divisions);
	const tempo = readTempo(el, mi, cursor);
	if (tempo) walk.tempoMarkings.push(tempo);
	const modulation = readMetricModulation(el, mi, cursor);
	if (modulation) walk.metricModulations.push(modulation);
	// A printed tempo WORD, kept whether or not a number accompanies it.
	// Five of six corpus scores state a word and no metronome, so
	// dropping these is what left the tempo unresolvable (§E.20).
	const text = readDirectionWords(el);
	if (text) walk.tempoWords.push({ measureIndex: mi, rhythmicPosition: { fraction: cursor }, text, ...(readsNumberUnread(el) ? { numberUnread: true as const } : {}) });
	// Control flow from <sound> only; the printed marks are display.
	for (const sound of directChildren(el, 'sound')) readNavigation(sound, marks);
	if (directionHasPrintedJumpMark(el)) marks.printedJumpMark = true;
}

function readNavigation(sound: XmlEl, marks: BarMarks): void {
	const jump = marks.jump ?? {};
	if (readSoundNav(sound, jump)) marks.jump = jump;
}

function readBarline(el: XmlEl, walk: PartWalk, marks: BarMarks): void {
	for (const repeat of directChildren(el, 'repeat')) {
		const direction = repeat.getAttribute('direction');
		if (direction === 'forward') marks.repeats.repeatStart = true;
		if (direction !== 'backward') continue;
		marks.repeats.repeatEnd = true;
		const times = positiveInt(repeat.getAttribute('times'));
		if (times) marks.repeats.repeatTimes = times;
		if (repeat.getAttribute('after-jump') === 'yes') marks.repeats.repeatAfterJump = true;
	}
	for (const ending of directChildren(el, 'ending')) {
		const type = ending.getAttribute('type');
		if (type === 'start') {
			walk.openEnding = { passes: parseEndingNumbers(ending.getAttribute('number')) };
			marks.endingStarts = true;
		} else if (type === 'stop' || type === 'discontinue') {
			marks.endingEnds = true;
		}
	}
}

/** Parse an <ending number> attribute ("1" or "1,2") into a pass-set; defaults to [1]. */
function parseEndingNumbers(attr: string | null): number[] {
	const out = (attr ?? '')
		.split(',')
		.map((x) => parseInt(x.trim(), 10))
		.filter((x) => Number.isFinite(x) && x > 0);
	return out.length > 0 ? out : [1];
}

/** The time and the key of a measure, with the defaults for a score that states none before its first. */
function signaturesInForce(mi: number, walk: PartWalk): { time: TimeSignature; key: KeySignature } {
	const { warnings } = walk.notes;
	if (walk.time === null) {
		walk.time = { beats: 4, beatType: 4 };
		walk.timeSignatures.push({ measureIndex: mi, signature: walk.time });
		warnings.push({ code: 'unrecognised-element', message: 'No initial time signature; assuming 4/4.', location: { measureIndex: mi } });
	}
	if (walk.key === null) {
		walk.key = { fifths: 0 };
		walk.keySignatures.push({ measureIndex: mi, signature: walk.key });
		warnings.push({ code: 'unrecognised-element', message: 'No initial key signature; assuming no sharps or flats.', location: { measureIndex: mi } });
	}
	return { time: walk.time, key: walk.key };
}
