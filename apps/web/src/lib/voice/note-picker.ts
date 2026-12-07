/**
 * Note-picker helpers (E.5 slice 3, Kimi's Q5 ruling, handover v39 §A.31).
 *
 * The pure logic behind NotePicker.svelte: clef choice, staff position,
 * ledger-line placement, and the visible/spoken note names. Kept out of
 * the component so it is testable under vitest's node environment (the
 * same discipline as vowel-resolver.ts).
 *
 * Positioning vocabulary matches the score-parser's staff renderer
 * (staff-renderer.ts, not exported from the package barrel, so the two
 * small constants below are a documented duplication): pitches map to a
 * diatonic number (octave * 7 + step index, C = 0), and a note's offset
 * from the staff's middle line is measured in half-line-gap steps,
 * positive above.
 *
 * `Pitch` is the score-parser's canonical spelled pitch — enharmonic-
 * preserving, so clef choice uses the SOUNDING pitch (pitchToMidi) while
 * staff position uses the SPELLED step and octave, exactly as engraving
 * requires (a C♭4 sits on the C4 staff position but sounds B3).
 */

import { pitchToMidi, type Pitch } from '@ilya/score-parser';
import { bucketFor } from './engine/plausibility';

export type Step = Pitch['step'];
export type PickerClef = 'treble' | 'bass';

/** Select-control order: the diatonic letters from C. */
export const STEPS: Step[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

const DIATONIC: Record<Step, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

/** Middle staff line as a diatonic number (staff-renderer convention). */
const MIDDLE_LINE: Record<PickerClef, number> = {
	bass: 3 * 7 + DIATONIC.D, // D3
	treble: 4 * 7 + DIATONIC.B // B4
};

function diatonicNumber(p: Pitch): number {
	return p.octave * 7 + DIATONIC[p.step];
}

/**
 * The clef the singer's declared voice type asks for, or `null` where it asks
 * for none. Ruled by Dann 2026-10-09 ("THE NOTE PICKER'S CLEF FOLLOWS THE
 * SINGER'S VOICE TYPE", OPEN.md): bass, bass-baritone, and baritone take the
 * bass clef; tenor and the treble voices (soprano, mezzo-soprano, contralto,
 * countertenor) take the treble clef; no type, "Not sure", or a type this build
 * does not know keeps the pitch rule. The bucket comes from `bucketFor`, the
 * one place a declared type is sorted (`engine/plausibility.ts`). The
 * countertenor is also named here, because the ruling calls it a treble voice;
 * since lane 106 that sort routes it with mezzo and tenor too, so the two
 * agree, and the named line stays as the ruling's own words.
 */
export function clefForVoiceType(voiceType?: string): PickerClef | null {
	if ((voiceType ?? '').trim().toLowerCase() === 'countertenor') return 'treble';
	switch (bucketFor(voiceType)) {
		case 'baritone':
		case 'bass':
			return 'bass';
		case 'soprano':
		case 'tenor-mezzo':
			return 'treble';
		default:
			return null;
	}
}

/**
 * What an EMPTY picker shows before the singer picks anything: the clef of the
 * declared voice type (`clefForVoiceType`), treble where the type asks for
 * none, and the octave the octave control starts at.
 *
 * The 2026-10-09 ruling's clef reached a picker that held a note and no other.
 * An empty picker drew treble for every type, so a bass saw a treble clef
 * until he chose a note. DESK DEFAULT (lane 63): a bass-clef type starts at
 * octave 3, the octave of the bass clef's own middle line (`MIDDLE_LINE.bass`,
 * D3); every other type starts at octave 4, as before. The baritone takes the
 * bass clef by the ruling, so the brief treats it as it treats the bass; that
 * octave 3 suits a baritone's first pick as well is NOT ESTABLISHED.
 */
export function emptyPickerStart(voiceType?: string): { clef: PickerClef; octave: number } {
	const clef = clefForVoiceType(voiceType) ?? 'treble';
	return { clef, octave: clef === 'bass' ? 3 : 4 };
}

/**
 * How far from the middle line, in half-line-gap steps, the picker's drawing
 * box shows a note (150 by 136 at an 8 px line gap, middle at y 68). Past this
 * a note would be clipped.
 */
const VISIBLE_STEPS = 15;

/**
 * The preview clef. With a declared voice type it is the type's clef, so a bass
 * enters his passaggio on the bass clef like every other note (ledger lines are
 * expected: a bass's F#4 sits on two). With none it is the pitch rule: bass
 * below middle C, treble from middle C up, by SOUNDING pitch, so every field
 * (a bass's low D2, a soprano's high C6) renders near its staff.
 *
 * DESK DEFAULT: a type's clef is not used for a note the box could not show
 * (a tenor's C2 on a treble clef would sit 20 steps below the middle line); that
 * one note takes the pitch rule's clef, because a note drawn off the box cannot
 * be read at all.
 */
export function clefFor(p: Pitch, voiceType?: string): PickerClef {
	const byPitch: PickerClef = pitchToMidi(p) < 60 ? 'bass' : 'treble';
	const byType = clefForVoiceType(voiceType);
	if (!byType) return byPitch;
	return Math.abs(staffOffset(p, byType)) <= VISIBLE_STEPS ? byType : byPitch;
}

/**
 * The note's offset from the middle staff line, in half-line-gap steps,
 * positive above (y = staffMidY - offset * halfGap).
 */
export function staffOffset(p: Pitch, clef: PickerClef): number {
	return diatonicNumber(p) - MIDDLE_LINE[clef];
}

/**
 * Ledger-line positions (same half-step units as staffOffset) a note at
 * offset `d` needs: every even position from ±6 out to the note,
 * inclusive. A note in the space just beyond a ledger line (|d| odd)
 * still needs the lines beneath/above it.
 */
export function ledgerOffsets(d: number): number[] {
	const out: number[] = [];
	const sign = d < 0 ? -1 : 1;
	const reach = Math.floor(Math.abs(d) / 2) * 2;
	for (let k = 6; k <= reach; k += 2) out.push(sign * k);
	return out;
}

/** Visible accidental text by alteration (empty for natural). */
const ALTER_GLYPH: Record<number, string> = {
	[-2]: '♭♭',
	[-1]: '♭',
	0: '',
	1: '♯',
	// N.52: 'x', not two sharps. Plain text cannot draw the real glyph, and
	// two adjacent sharps is not a double sharp. Matches ACC_TEXT in NotePicker.
	2: 'x'
};

/** Spoken accidental word by alteration (empty for natural). */
const ALTER_WORD: Record<number, string> = {
	[-2]: 'double flat',
	[-1]: 'flat',
	0: '',
	1: 'sharp',
	2: 'double sharp'
};

/** The compact visible name, "F♯4" style (aria-hidden in the markup). */
export function pitchLabel(p: Pitch): string {
	return `${p.step}${ALTER_GLYPH[p.alter] ?? ''}${p.octave}`;
}

/**
 * The name a page prints in the reader's language. Both languages write a
 * pitch as English does, letter plus the American octave index: A4 = 440 Hz,
 * C4 = middle C, D♯4, the digit flush to the name and no space before the
 * accidental (Dann 2026-10-11 04:58, `CONTRACT.md` §6; Roberge, *GDRM*,
 * https://roberge.mus.ulaval.ca/gdrm/04-notes.htm). This supersedes the
 * fixed-do solfège with the French index of 04:12 (QUEUE row 68). The
 * language stays a parameter so a caller says which page it writes for.
 */
export function pitchName(p: Pitch, _language: 'en' | 'fr'): string {
	return pitchLabel(p);
}

/**
 * The speakable name, §4.6 discipline: accidental glyphs read as noise
 * or nothing, so screen readers get words ("F sharp 4").
 */
export function spokenPitchLabel(p: Pitch): string {
	const word = ALTER_WORD[p.alter] ?? '';
	return `${p.step}${word ? ` ${word}` : ''} ${p.octave}`;
}
