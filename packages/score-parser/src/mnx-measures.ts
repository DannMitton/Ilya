/** The bars of an MNX file: meter, key, tempo, repeats, jumps, and endings (`mnx-parser.ts`). */

import type {
	Fraction,
	KeySignature,
	KeySignatureChange,
	Measure,
	ParseWarning,
	TempoMarking,
	TimeSignature,
	TimeSignatureChange,
} from './types';
import type { MnxGlobalMeasure } from './mnx-shapes';
import { frac, ZERO } from './fraction';
import { isNoteBase } from './note-values';

/**
 * Synthetic segno token. MNX carries a single, tokenless segno (its jump-type
 * enum references "the" segno positionally, not by a matching string), so we
 * assign one shared token to the segno destination and the dal-segno origin;
 * the source-agnostic unfolder then matches them by the same string-equality
 * rule it applies to MusicXML's `<sound>` tokens. A second segno in one part
 * (malformed for MNX) then correctly trips the unfolder's `multiple-targets`.
 */
const MNX_SEGNO_TOKEN = 'mnx-segno';

export interface GlobalMeasures {
	measures: Measure[];
	timeSignatures: TimeSignatureChange[];
	keySignatures: KeySignatureChange[];
	tempoMarkings: TempoMarking[];
}

/** An ending as MNX declares it: on one measure, with a count of bars. */
interface EndingDeclaration {
	startIndex: number;
	span: number;
	passes: number[];
}

type Warn = (message: string, code?: 'unrecognised-element' | 'mnx-experimental-feature') => void;

const present = (value: unknown): boolean => value !== undefined && value !== null;
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 1;

/**
 * Walk `global.measures` once, carrying the running meter and key, so that each
 * Measure stays consistent with the change arrays (the invariant in
 * `mnx-parser.ts`).
 */
export function readGlobalMeasures(globalMeasures: MnxGlobalMeasure[], warnings: ParseWarning[]): GlobalMeasures {
	const read: GlobalMeasures = { measures: [], timeSignatures: [], keySignatures: [], tempoMarkings: [] };
	const endings: EndingDeclaration[] = [];
	let time: TimeSignature | null = null;
	let key: KeySignature | null = null;

	// By index, so that a hole in the array is a bar too.
	for (let mi = 0; mi < globalMeasures.length; mi++) {
		const gm = globalMeasures[mi] ?? {};
		const warn: Warn = (message, code = 'unrecognised-element'): void => {
			warnings.push({ code, message, location: { measureIndex: mi } });
		};

		const newTime = readTime(gm.time);
		if (newTime || time === null) {
			// No meter before the first bar: assume common time rather than refusing the score.
			if (!newTime) warn('No initial time signature; assuming 4/4.');
			time = newTime ?? { beats: 4, beatType: 4, assumed: true };
			read.timeSignatures.push({ measureIndex: mi, signature: time });
		}
		const newKey = readKey(gm.key);
		if (newKey || key === null) {
			if (!newKey) warn('No initial key signature; assuming no sharps or flats.');
			key = newKey ?? { fifths: 0 };
			read.keySignatures.push({ measureIndex: mi, signature: key });
		}
		read.tempoMarkings.push(...readTempos(gm.tempos, mi, warn));

		const repeats = readRepeats(gm);
		const jump = readJump(gm, warn);
		const ending = readEnding(gm.ending, mi, warn);
		if (ending) endings.push(ending);

		read.measures.push({
			index: mi,
			number: displayNumber(gm.id, mi),
			timeSignature: time,
			keySignature: key,
			expectedDuration: lengthOf(time),
			...repeats,
			...(jump ? { jump } : {}),
		});
	}

	spreadEndings(read.measures, endings);

	// A `dsalfine` jump with no Fine marker anywhere is a malformed source: the
	// return would play to the end (plain D.S.) without a word.
	const alFine = globalMeasures.some((gm) => jumpType(gm?.jump) === 'dsalfine');
	if (alFine && !globalMeasures.some((gm) => present(gm?.fine))) {
		warnings.push({
			code: 'unrecognised-element',
			message: "A 'dsalfine' jump is present but no Fine marker was found; the da-capo return will play to the end of the piece.",
		});
	}
	return read;
}

const lengthOf = (time: TimeSignature): Fraction => frac(time.beats, time.beatType);

function readTime(time: MnxGlobalMeasure['time']): TimeSignature | null {
	if (!time || typeof time !== 'object') return null;
	const { count, unit } = time;
	return typeof count === 'number' && typeof unit === 'number' && count > 0 && unit > 0 ? { beats: count, beatType: unit } : null;
}

function readKey(key: MnxGlobalMeasure['key']): KeySignature | null {
	if (!key || typeof key !== 'object' || typeof key.fifths !== 'number') return null;
	return { fifths: key.fifths, ...(key.mode === 'major' || key.mode === 'minor' ? { mode: key.mode } : {}) };
}

/** Where in its bar a mark stands: MNX states it as a fraction of a whole note (`rhythmic-position`), and leaves it out at the start of the bar. */
function placeInBar(fraction: unknown): Fraction {
	const [n, d] = Array.isArray(fraction) ? fraction : [];
	return Number.isInteger(n) && Number.isInteger(d) && n > 0 && d > 0 ? frac(n, d) : ZERO;
}

function readTempos(tempos: MnxGlobalMeasure['tempos'], measureIndex: number, warn: Warn): TempoMarking[] {
	const markings: TempoMarking[] = [];
	for (const t of Array.isArray(tempos) ? tempos : []) {
		const bpm = t?.bpm;
		const base = t?.value?.base;
		if (typeof bpm !== 'number' || bpm <= 0 || !isNoteBase(base)) {
			warn('Tempo entry missing a valid bpm or beat unit; skipped.');
			continue;
		}
		const dots = t.value?.dots;
		markings.push({
			measureIndex,
			rhythmicPosition: { fraction: placeInBar(t.location?.fraction) },
			bpm,
			beatUnit: base,
			beatUnitDots: typeof dots === 'number' && dots > 0 ? Math.floor(dots) : 0,
		});
	}
	return markings;
}

function readRepeats(gm: MnxGlobalMeasure): Pick<Measure, 'repeatStart' | 'repeatEnd' | 'repeatTimes'> {
	const times = present(gm.repeatEnd) ? (gm.repeatEnd as { times?: unknown }).times : undefined;
	return {
		...(present(gm.repeatStart) ? { repeatStart: true } : {}),
		...(present(gm.repeatEnd) ? { repeatEnd: true } : {}),
		...(isCount(times) ? { repeatTimes: Math.floor(times) } : {}),
	};
}

/** The type of a jump, or undefined where the measure holds no jump. */
function jumpType(jump: unknown): unknown {
	return jump !== null && typeof jump === 'object' ? (jump as { type?: unknown }).type : undefined;
}

/**
 * MNX expresses only the dal-segno variants: a `segno` marker (destination), a
 * `fine` marker, and a `jump` whose type is `'segno'` (plain D.S.) or
 * `'dsalfine'` (D.S. al Fine). Da Capo and every coda jump are outside the
 * enum, and a dropped coda leaves NO trace in the document, so this parser
 * flags no coda (§A.79b): there is nothing to read.
 */
function readJump(gm: MnxGlobalMeasure, warn: Warn): Measure['jump'] {
	const type = jumpType(gm.jump);
	const dalSegno = type === 'segno' || type === 'dsalfine';
	if (!dalSegno && gm.jump !== null && typeof gm.jump === 'object') {
		warn(
			`Unrecognised jump type '${String(type)}'; MNX expresses only 'segno' and 'dsalfine', so this jump is ignored and performance order falls back to as-written.`,
			'mnx-experimental-feature',
		);
	}
	const jump: NonNullable<Measure['jump']> = {
		...(present(gm.segno) ? { segno: MNX_SEGNO_TOKEN } : {}),
		...(present(gm.fine) ? { fine: true } : {}),
		...(dalSegno ? { dalSegno: MNX_SEGNO_TOKEN } : {}),
	};
	return Object.keys(jump).length > 0 ? jump : undefined;
}

/** An ending spans `duration` bars (W3C MNX ending-duration: an integer bar count of 1 or more). */
function readEnding(ending: unknown, measureIndex: number, warn: Warn): EndingDeclaration | null {
	if (!present(ending) || typeof ending !== 'object') return null;
	const { duration, numbers } = ending as { duration?: unknown; numbers?: unknown };
	if (!isCount(duration)) warn(`Ending at measure ${measureIndex} has no readable bar-count duration; assuming a single-bar ending.`);
	const span = isCount(duration) ? Math.floor(duration) : 1;
	if (Array.isArray(numbers) && numbers.length > 0 && numbers.every(isCount)) {
		return { startIndex: measureIndex, span, passes: numbers.map((x) => Math.floor(x)) };
	}
	// The MNX spec does NOT define an ending with no numbers (checked
	// 2026-07-17). Pass 1 is a guess, so it always warns (§A.78).
	warn(
		numbers === undefined
			? `Ending at measure ${measureIndex} declares no 'numbers'; the MNX spec does not define this case, so its pass membership is assumed to be pass 1. Verify against the source.`
			: `Ending at measure ${measureIndex} has an unreadable 'numbers' value; defaulting to pass 1.`,
	);
	return { startIndex: measureIndex, span, passes: [1] };
}

/** Give every bar under an ending its passes, in the shape that the MusicXML parser fills from its start and stop barlines. */
function spreadEndings(measures: Measure[], endings: EndingDeclaration[]): void {
	for (const { startIndex, span, passes } of endings) {
		const last = Math.min(startIndex + span - 1, measures.length - 1);
		for (let idx = startIndex; idx <= last; idx++) {
			measures[idx].ending = {
				passes,
				...(idx === startIndex ? { startsHere: true } : {}),
				...(idx === last ? { endsHere: true } : {}),
			};
		}
	}
}

/** The number in an id of the shape `m<number>` (denigma, MuseScore), and the bar's place where there is none. */
function displayNumber(id: unknown, measureIndex: number): string {
	return (typeof id === 'string' && /^m(\d+)$/.exec(id)?.[1]) || String(measureIndex + 1);
}
