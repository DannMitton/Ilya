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
 * A MAN'S VOICE TYPE WITH NO RANGE (lane 180, 2026-12-21; NOT YET RULED, Dann's to rule). With no range typed,
 * a plain treble line was read as written for every voice, so a baritone with a voice type and no range read
 * Tchaikovsky op. 38 no. 3 at B3 to E5, an octave above where he sings it. A tenor, baritone, bass-baritone, or
 * bass voice type now asks for the line an octave lower, the convention for a man singing from a treble part
 * (the countertenor sings it as written). A typed range still decides wherever there is one, and the singer's
 * choice still overrides both. `basis` says which one asked, so the octave line names it.
 *
 * PURE, and given the UNSHIFTED score: the source clef is read off `parsed`, never
 * off the shifted reading, whose clef list `shiftVocalOctave` clears.
 */
import { clefFromSource, resolveVocalReadingOctave, shiftVocalOctave, type ParsedScore, type Pitch, type RenderClef } from '@ilya/score-parser';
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
}

/** The voice types that read a plain treble part an octave lower (Tier 1 ids, `voice/voiceTypes.ts`). */
const READS_TREBLE_LOWER = new Set(['tenor', 'baritone', 'bass-baritone', 'bass']);

type Range = { lowest: Pitch; highest: Pitch } | undefined;

const sourceClefOf = (parsed: ParsedScore): RenderClef | null => (parsed.clefs?.[0] ? clefFromSource(parsed.clefs[0].clef) : null);

export function readingClef(parsed: ParsedScore | null | undefined, range: Range, reading: OctaveReading | null, voiceType?: string): ClefReading {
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
	if (reading === 'ottava') return { shift: source === 'treble' ? -1 : 0, suggestedShift, clef: 'treble-8vb', shown, basis };
	return { shift: source === 'treble' ? -1 : 0, suggestedShift, clef: 'bass', shown, basis };
}

export interface SingersReading extends ClefReading {
	/** The score at the octave it is read at; `parsed` itself where nothing shifts it. */
	printedReading: ParsedScore | null;
	/** Row 47's quiet line, shown wherever a shift WOULD apply (Dann, 2026-10-08): which way, whether it is applied, and what asked for it. */
	octaveLine: { shift: -1 | 1; applied: boolean; basis: ClefReading['basis'] } | null;
}

/** The score as the singer reads it, for every page that draws or measures it: MELODY and INSIGHTS both start here. Non-destructive. */
export function singersReading(parsed: ParsedScore | null, range: Range, reading: OctaveReading | null, voiceType?: string): SingersReading {
	const clef = readingClef(parsed, range, reading, voiceType);
	const { shift, suggestedShift, basis } = clef;
	return {
		...clef,
		printedReading: parsed && shift !== 0 ? shiftVocalOctave(parsed, shift) : parsed,
		octaveLine: suggestedShift === 0 ? null : { shift: suggestedShift < 0 ? -1 : 1, applied: shift !== 0, basis },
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
 * its words name a range the singer never gave, and it draws what "As written" does
 * (lane 201).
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
