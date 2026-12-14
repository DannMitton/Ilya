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
import { t, type Language } from '$lib/i18n';
import type { CharacteristicField } from './seam';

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
 * The three upper fields of "Describe your voice": the higher limit of each group (`DescribeVoice.svelte`, range, comfortable working
 * zone, and passaggio). Lane 113 (brief A1 r2 item 3).
 */
export const UPPER_FIELDS: readonly CharacteristicField[] = ['rangeHigh', 'tessituraHigh', 'passaggioSecondary'];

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
 *
 * THE OCTAVE FOLLOWS THE FIELD ON THE BASS CLEF (lane 113, brief A1 r2 item 3,
 * DESK DEFAULT): a bass-clef type's three upper fields (`UPPER_FIELDS`) open on
 * octave 4, where a bass's or baritone's high notes lie; the three lower fields,
 * and a picker that names no field, keep octave 3. THE TREBLE CLEF IS
 * UNCHANGED, octave 4 for every field: a tenor's upper fields lie in octave 4,
 * and whether octave 5 suits the upper fields of the other treble types is NOT
 * ESTABLISHED. An undeclared voice and "Not sure" draw treble and keep octave 4.
 */
export function emptyPickerStart(voiceType?: string, field?: CharacteristicField): { clef: PickerClef; octave: number } {
	const clef = clefForVoiceType(voiceType) ?? 'treble';
	if (clef === 'treble') return { clef, octave: 4 };
	return { clef, octave: field !== undefined && UPPER_FIELDS.includes(field) ? 4 : 3 };
}

/**
 * How far from the middle line, in half-line-gap steps, a type's clef still
 * draws a note: about five ledger lines, a legibility bound. It once described
 * the picker's fixed drawing box (150 by 136), past which a note was clipped;
 * since lane 113 the box sizes to what it draws (`previewBox`), so nothing
 * clips, and the bound stays for reading, not for room.
 */
const VISIBLE_STEPS = 15;

/**
 * The preview clef. With a declared voice type it is the type's clef, so a bass
 * enters his passaggio on the bass clef like every other note (ledger lines are
 * expected: a bass's F#4 sits on two). With none it is the pitch rule: bass
 * below middle C, treble from middle C up, by SOUNDING pitch, so every field
 * (a bass's low D2, a soprano's high C6) renders near its staff.
 *
 * DESK DEFAULT: a type's clef is not used for a note past `VISIBLE_STEPS` (a
 * tenor's C2 on a treble clef would sit 20 steps below the middle line, under
 * nine ledger lines); that one note takes the pitch rule's clef, because a note
 * that far off its staff cannot be read at a glance.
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

/** A glyph's vertical extent in staff spaces, from the font's `glyphBBoxes`: `ne` is `bBoxNE[1]` (above the baseline), `sw` is `bBoxSW[1]`. */
export interface GlyphExtent {
	ne: number;
	sw: number;
}

export interface PreviewBoxInput {
	/** The line gap, px. */
	gap: number;
	/** The middle staff line's y, px. */
	mid: number;
	clef: PickerClef;
	staffLineT: number;
	ledgerT: number;
	/** The loaded font's extents for the clef drawn, the whole notehead, and the accidental drawn; `null` for the primitive fallback. */
	glyphs: { clef: GlyphExtent; head: GlyphExtent; accidental?: GlyphExtent } | null;
	/** The note drawn, if any: its offset (`staffOffset`), its ledger lines (`ledgerOffsets`), and whether an accidental is drawn. */
	note?: { offset: number; ledgers: readonly number[]; accidental: boolean };
}

/**
 * The primitive fallback's own extents, in px from the shape's anchor, read from the shapes `NotePicker.svelte` draws (an 8 px gap):
 * the bass clef's path runs from 7 px above the F line (its first control point) to 19 px below it, plus half its 2.2 px stroke; the
 * treble clef's stem runs from 8 px above the top line to 10 px below the G line; the notehead is an ellipse of 3.6 px half-height
 * with a 1.6 px stroke; the accidental is 12 px text set 4 px below the note, taken as one em above its baseline and a quarter em
 * below (JUDGEMENT: no font metrics exist on this path).
 */
const PRIMITIVE = {
	bassClef: { above: 7, below: 19 + 1.1 },
	trebleClef: { aboveTopLine: 8, belowGLine: 10 },
	headHalf: 3.6 + 0.8,
	accidental: { baselineBelowNote: 4, above: 12, below: 3 }
};

/**
 * THE PREVIEW'S BOX SIZES TO WHAT IT DRAWS (lane 113, brief A1 r2 item 2, DESK DEFAULT). It was a fixed 150 by 136 for the whole C1
 * to B6 span, so a note on the stave sat in a tall empty box. Now, in every state, the box is the union of the stave, the clef, and,
 * when a note is set, the notehead, its ledger lines, and its accidental, plus one staff space above and below. The clef is always in
 * it: MEASURED from `FinaleMaestro.json` (Fable, review of brief A1 r1, B4), `gClef` reaches 13.4 px above and 14.1 px below the stave
 * at 8 px a space. Extents come from the loaded font's bounding boxes, or the primitive fallback's own (`PRIMITIVE`).
 *
 * Returns the box's top y and its height, in the drawing's own coordinates (the middle line stays at `mid`), so the caller sets the
 * viewBox's origin to `top` and draws nothing else differently. Rounded outward to whole pixels.
 */
export function previewBox(i: PreviewBoxInput): { top: number; height: number } {
	const g = i.gap;
	let top = i.mid - 2 * g - i.staffLineT / 2;
	let bottom = i.mid + 2 * g + i.staffLineT / 2;
	const take = (a: number, b: number) => {
		top = Math.min(top, a, b);
		bottom = Math.max(bottom, a, b);
	};
	// The clef: its baseline sits on the F line (bass) or the G line (treble), as the component draws it.
	const clefBase = i.clef === 'bass' ? i.mid - g : i.mid + g;
	if (i.glyphs) take(clefBase - i.glyphs.clef.ne * g, clefBase - i.glyphs.clef.sw * g);
	else if (i.clef === 'bass') take(clefBase - PRIMITIVE.bassClef.above, clefBase + PRIMITIVE.bassClef.below);
	else take(i.mid - 2 * g - PRIMITIVE.trebleClef.aboveTopLine, clefBase + PRIMITIVE.trebleClef.belowGLine);
	if (i.note) {
		const noteY = i.mid - (i.note.offset * g) / 2;
		if (i.glyphs) take(noteY - i.glyphs.head.ne * g, noteY - i.glyphs.head.sw * g);
		else take(noteY - PRIMITIVE.headHalf, noteY + PRIMITIVE.headHalf);
		for (const k of i.note.ledgers) {
			const y = i.mid - (k * g) / 2;
			take(y - i.ledgerT / 2, y + i.ledgerT / 2);
		}
		if (i.note.accidental) {
			if (i.glyphs?.accidental) take(noteY - i.glyphs.accidental.ne * g, noteY - i.glyphs.accidental.sw * g);
			else if (!i.glyphs) {
				const base = noteY + PRIMITIVE.accidental.baselineBelowNote;
				take(base - PRIMITIVE.accidental.above, base + PRIMITIVE.accidental.below);
			}
		}
	}
	const boxTop = Math.floor(top - g);
	return { top: boxTop, height: Math.ceil(bottom + g) - boxTop };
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

/** The French spoken name of each letter, fixed-do solfège. */
const SOLFEGE: Record<Pitch['step'], string> = { C: 'do', D: 'ré', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' };

/** The `notePicker.acc.*` key of the spoken accidental word, by alteration (none for natural). */
const ALTER_KEY: Record<number, string> = {
	[-2]: 'notePicker.acc.doubleFlat',
	[-1]: 'notePicker.acc.flat',
	1: 'notePicker.acc.sharp',
	2: 'notePicker.acc.doubleSharp'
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
export function spokenPitchLabel(p: Pitch, language: Language = 'en'): string {
	// Walk 5 (2026-12-09): the word is the page's language (the ratified `notePicker.acc.*`). Read aloud, a French
	// page names the note in solfège, « sol dièse 4 » (Dann, 2026-12-14 05:09 UTC); the printed name stays G♯4 (`pitchName`).
	const key = ALTER_KEY[p.alter];
	const word = key ? t(key, language) : '';
	const name = language === 'fr' ? SOLFEGE[p.step] : p.step;
	return `${name}${word ? ` ${word}` : ''} ${p.octave}`;
}
