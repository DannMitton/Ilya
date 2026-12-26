/**
 * The clef a line is drawn in, and the octave it is read at, from the song's
 * stored octave choice (QUEUE rows 127 and 144; Dann 2026-10-19 22:49 and 22:50,
 * 2026-10-20 03:15).
 *
 * Four choices, one table (the desk's, row 144; the stored value `null` is "for
 * your range", and `'as-written'`, `'ottava'`, `'bass'` are explicit):
 *
 * | Printed        | for your range (null)        | as written       | treble, 8 below  | bass         |
 * | treble         | today's rule (see below)     | treble, shift 0  | treble-8vb, -1   | bass, -1     |
 * | treble-8vb     | today's rule                 | treble-8vb, 0    | same as written  | bass, 0      |
 * | bass           | today's rule                 | bass, 0          | treble-8vb, 0    | same as written |
 *
 * TODAY'S RULE is row 127's: a printed-treble line the range reads lower draws
 * treble with an 8 below at shift -1; anywhere else the shift is what the range
 * asks for and the clef is the renderer's own rule (`clef: null`). For a printed
 * treble line whose range asks for no shift, the table's "treble, shift 0" is
 * that same rule: the renderer's clef rule, which is treble for a line that
 * fits the range as printed (a decision, row 144's report says so).
 *
 * A MAN'S VOICE TYPE WITH NO RANGE (2026-12-21; NOT YET RULED, Dann's to rule). With no range typed,
 * a plain treble line was read as written for every voice, so a baritone with a voice type and no range read
 * Tchaikovsky op. 38 no. 3 at B3 to E5, an octave above where he sings it. A tenor, baritone, bass-baritone, or
 * bass voice type now asks for the line an octave lower, the convention for a man singing from a treble part
 * (the countertenor sings it as written). A typed range still decides wherever there is one, and the singer's
 * choice still overrides both. `basis` says which one asked, so the octave line names it.
 *
 * A SONG THAT CHANGES CLEF is answered clef by clef. In the vocal score of *Sadko*, the Varangian
 * Guest's aria stands in bass clef and the chorus after it in treble; one answer for the whole line read the aria an octave
 * low because the chorus needed it. Each clef's notes now go through the table on their own, `byBar` gives each bar its
 * octave where the answers differ, and the line is drawn in the clef that holds the most notes.
 *
 * PURE, and given the UNSHIFTED score: the source clef is read off `parsed`, never
 * off the shifted reading, whose clef list `shiftVocalOctave` clears.
 */
import { chooseClef, clefFromSource, clefInForce, clefKey, mainClef, notesByClef, resolveVocalReadingOctave, shiftVocalOctave, type ParsedScore, type Pitch, type RenderClef } from '@ilya/score-parser';
import type { OctaveReading } from '$lib/library/types';

/** What the Clef choices offer, and the stored value each stands for (`'range'` is `null`: "for your range"). */
export type ClefChoice = 'range' | 'ottava' | 'bass' | 'as-written';

export const clefChoiceOf = (reading: OctaveReading | null): ClefChoice => reading ?? 'range';
export const readingOf = (choice: ClefChoice): OctaveReading | null => (choice === 'range' ? null : choice);

export interface ClefReading {
	/** The octave shift the line is read at: what the range asks for, or what the choice sets. */
	shift: number;
	/** What the range asks for, whatever is applied. */
	suggestedShift: number;
	/** The clef to draw in; null where the score's own clef rule stands. */
	clef: RenderClef | null;
	/** True where the score has a voice line: the Clef row, the chip, and the clef button show. */
	shown: boolean;
	/** What asked for `suggestedShift`: the typed range, or (no range) the voice type. */
	basis: 'range' | 'voiceType';
	/** Only where the song's clefs are read at different octaves: each bar's own. `shift` is then the one that is not 0. */
	byBar?: (measureIndex: number) => number;
	/** Where the clefs differ in what they ask for or how they are read, or where only the singer's choice of clef moves the notes: whose bars the octave is for. */
	part?: OctavePart;
}

/** A song read by its clefs: which notes the octave moves, which way, why, and the clef they are then drawn in. */
export interface OctavePart {
	clef: 'treble' | 'bass';
	shift: -1 | 1;
	/** A low voice reading a treble part; the typed range; or a clef the singer chose, where neither asks for it. */
	why: 'tradition' | 'range' | 'choice';
	drawn: RenderClef;
}

/** The voice types that read a plain treble part an octave lower (Tier 1 ids, `voice/voiceTypes.ts`). */
const READS_TREBLE_LOWER = new Set(['tenor', 'baritone', 'bass-baritone', 'bass']);

type Range = { lowest: Pitch; highest: Pitch } | undefined;

const sourceClefOf = (parsed: ParsedScore): RenderClef | null => {
	const clef = mainClef(parsed);
	return clef ? clefFromSource(clef) : null;
};

export function readingClef(parsed: ParsedScore | null | undefined, range: Range, reading: OctaveReading | null, voiceType?: string): ClefReading {
	const groups = parsed ? notesByClef(parsed) : [];
	if (!parsed || groups.length < 2) return readingUnderOneClef(parsed, range, reading, voiceType);
	const read = groups.map(({ clef, notes }) => ({ printed: clef, ...readingUnderOneClef({ ...parsed, clefs: [{ measureIndex: 0, clef }], vocalLine: notes }, range, reading, voiceType) }));
	const [{ printed: main, ...first }] = read;
	const alike = (of: 'shift' | 'suggestedShift') => read.every((r) => r[of] === first[of]);
	if (alike('shift') && alike('suggestedShift')) return first;
	const moved = read.find((r) => r.shift !== 0);
	const asked = read.find((r) => r.suggestedShift !== 0) ?? moved ?? read[0];
	const named = moved ?? asked;
	const sign = ({ G: 'treble', F: 'bass' } as const)[named.printed.sign as 'G' | 'F'];
	const at = clefInForce(parsed);
	const octaveUnder = new Map(read.map((r) => [clefKey(r.printed), r.shift]));
	const byBar = (bar: number) => octaveUnder.get(clefKey(at(bar) ?? main)) ?? 0;
	// The shifted copy names no clef, so the main one is said here where its own notes stay as printed.
	const clef = first.clef ?? (first.shift === 0 ? clefFromSource(main) : null);
	const way = (named.shift || named.suggestedShift) < 0 ? -1 : 1;
	const lowVoice = READS_TREBLE_LOWER.has((voiceType ?? '').trim().toLowerCase());
	const why = sign === 'treble' && way < 0 && lowVoice ? 'tradition' : named.suggestedShift === way ? 'range' : 'choice';
	return {
		...first,
		shift: moved?.shift ?? 0,
		suggestedShift: asked.suggestedShift,
		basis: asked.basis,
		clef,
		...(alike('shift') ? {} : { byBar }),
		...(sign ? { part: { clef: sign, shift: way, why, drawn: clef ?? chooseClef(shiftVocalOctave(parsed, byBar)) } } : {}),
	};
}

/** The sentence that says how the line is read: a key of `octave.*`. */
export function octaveSentenceKey({ shift, basis = 'range' }: { shift: number; basis?: ClefReading['basis'] }): string {
	if (shift === 0) return 'octave.asWrittenState';
	if (shift > 0) return 'octave.readHigher';
	return basis === 'voiceType' ? 'octave.readLowerVoiceType' : 'octave.readLower';
}

/** The same for a song read by its clefs: why its notes moved, then how to put them back. `print` leaves out what names a button. */
export function octavePartKeys({ clef, shift, why, drawn }: OctavePart, print: boolean): string[] {
	// Dann's own note, ruled whole: its second sentence says both where the notes went and how to put them back.
	if (why === 'tradition' && drawn === 'bass') return ['octave.tradition', print ? 'octave.atPitchBassPrint' : 'octave.atPitchBass'];
	const reason = {
		tradition: ['octave.tradition', drawn === 'treble-8vb' ? 'octave.atPitchOttava' : 'octave.atPitch'],
		range: [`octave.${clef}Fits${shift < 0 ? 'Lower' : 'Higher'}`],
		choice: [drawn === 'bass' ? 'octave.chosenBass' : 'octave.chosenOttava'],
	}[why];
	return print ? reason : [...reason, 'octave.restore'];
}

/** The table, for a line that stands under one clef. */
function readingUnderOneClef(parsed: ParsedScore | null | undefined, range: Range, reading: OctaveReading | null, voiceType?: string): ClefReading {
	if (!parsed) return { shift: 0, suggestedShift: 0, clef: null, shown: false, basis: 'range' };
	const source = sourceClefOf(parsed);
	const byVoiceType = !range && source === 'treble' && READS_TREBLE_LOWER.has((voiceType ?? '').trim().toLowerCase());
	const suggestedShift = byVoiceType ? -1 : resolveVocalReadingOctave(parsed, range);
	const basis = byVoiceType ? 'voiceType' : 'range';
	const shown = parsed.vocalLine.length > 0;
	const todays = (): ClefReading => {
		if (suggestedShift < 0 && source === 'treble') return { shift: -1, suggestedShift, clef: 'treble-8vb', shown, basis };
		return { shift: suggestedShift, suggestedShift, clef: null, shown, basis };
	};
	// A clef the score draws in none of the three (a C clef) has only "as written" and the range's own rule.
	if (reading === null || source === null) return reading === 'as-written' ? { shift: 0, suggestedShift, clef: null, shown, basis } : todays();
	if (reading === 'as-written') return { shift: 0, suggestedShift, clef: source, shown, basis };
	const clef: RenderClef = reading === 'ottava' ? 'treble-8vb' : 'bass';
	if (source !== 'treble') return { shift: 0, suggestedShift, clef, shown, basis };
	// Nothing about the voice asks for the octave, so the note must say that the choice did it, never "for your range".
	return { shift: -1, suggestedShift, clef, shown, basis, ...(suggestedShift === 0 ? { part: { clef: 'treble' as const, shift: -1 as const, why: 'choice' as const, drawn: clef } } : {}) };
}

export interface SingersReading extends ClefReading {
	/** The score at the octave it is read at; `parsed` itself where nothing shifts it. */
	printedReading: ParsedScore | null;
	/** Row 47's quiet line, shown wherever a shift WOULD apply (Dann, 2026-10-08), or a chosen clef moves the notes: which way, whether it is applied, and what asked for it. */
	octaveLine: { shift: -1 | 1; applied: boolean; basis: ClefReading['basis']; part?: OctavePart } | null;
}

/** The score as the singer reads it, for every page that draws or measures it: MELODY and INSIGHTS both start here. Non-destructive. */
export function singersReading(parsed: ParsedScore | null, range: Range, reading: OctaveReading | null, voiceType?: string): SingersReading {
	const clef = readingClef(parsed, range, reading, voiceType);
	const { shift, suggestedShift, basis, byBar, part } = clef;
	const way = suggestedShift || shift;
	return {
		...clef,
		printedReading: parsed && shift !== 0 ? shiftVocalOctave(parsed, byBar ?? shift) : parsed,
		octaveLine: way === 0 ? null : { shift: way < 0 ? -1 : 1, applied: shift !== 0, basis, ...(part ? { part } : {}) },
	};
}

export interface ClefOptions {
	/** The choices to offer, in menu order. */
	options: ClefChoice[];
	/** The option that is in force: always one of `options`. */
	current: ClefChoice;
}

/**
 * The choices the Clef row and the menu offer. Where two choices draw the same
 * thing, one is offered, "As written" (the desk's default, row 144). "Read for
 * your range" is offered when the stored value is not `null` and there is a range (or a
 * voice type that asks for the octave) to read for, and when `null`'s own drawing
 * matches none of the others (so the select can say what is in force). With neither,
 * its words name a range the singer never gave, and it draws what "As written" does.
 */
export function clefOptions(parsed: ParsedScore | null | undefined, range: Range, stored: OctaveReading | null, voiceType?: string): ClefOptions {
	if (!parsed) return { options: ['as-written'], current: 'as-written' };
	const source = sourceClefOf(parsed);
	const drawing = (r: OctaveReading | null): string => {
		const d = readingClef(parsed, range, r, voiceType);
		return `${d.shift}|${d.clef ?? (d.shift === 0 ? source : null)}`;
	};
	const candidates: OctaveReading[] = source === null ? ['as-written'] : ['ottava', 'bass', 'as-written'];
	// Equal drawings collapse onto "As written", else onto the first of them.
	const speaksFor = (c: OctaveReading): OctaveReading | undefined => {
		const same = candidates.filter((o) => drawing(o) === drawing(c));
		return same.includes('as-written') ? 'as-written' : same[0];
	};
	const kept = candidates.filter((c) => speaksFor(c) === c);
	const equivalent = (r: OctaveReading | null): ClefChoice | null => kept.find((k) => drawing(k) === drawing(r)) ?? null;
	const inForce = equivalent(stored) ?? 'range';
	const readsForSinger =
		range !== undefined || readingClef(parsed, range, null, voiceType).basis === 'voiceType' || equivalent(null) === null;
	const offersRange = inForce === 'range' || (stored !== null && readsForSinger);
	return { options: offersRange ? ['range', ...kept] : kept, current: inForce };
}
