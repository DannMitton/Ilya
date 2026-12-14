import { describe, it, expect } from 'vitest';
import type { Pitch } from '@ilya/score-parser';
import {
	clefFor,
	clefForVoiceType,
	emptyPickerStart,
	staffOffset,
	ledgerOffsets,
	previewBox,
	pitchLabel,
	spokenPitchLabel
} from './note-picker';

const p = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });

describe('clefFor', () => {
	it('chooses treble from middle C up', () => {
		expect(clefFor(p('C', 4))).toBe('treble');
		expect(clefFor(p('A', 4))).toBe('treble');
		expect(clefFor(p('C', 6))).toBe('treble');
	});

	it('chooses bass below middle C', () => {
		expect(clefFor(p('B', 3))).toBe('bass');
		expect(clefFor(p('D', 2))).toBe('bass');
	});

	it('decides by sounding pitch on enharmonic spellings', () => {
		// B♯3 sounds middle C: treble despite the octave-3 spelling.
		expect(clefFor(p('B', 3, 1))).toBe('treble');
		// C♭4 sounds B3: bass despite the octave-4 spelling.
		expect(clefFor(p('C', 4, -1))).toBe('bass');
	});
});

describe('the clef follows the singer\u2019s voice type (Dann, 2026-10-09)', () => {
	// D\u266f4 is the pitch the walk caught: a bass's secondary passaggio drew on a treble clef.
	const D_SHARP_4 = p('D', 4, 1);

	it('gives a bass the bass clef at his passaggio, where the pitch rule alone gave treble', () => {
		expect(clefFor(D_SHARP_4)).toBe('treble');
		expect(clefFor(D_SHARP_4, 'bass')).toBe('bass');
	});

	it('bass, bass-baritone, and baritone take the bass clef', () => {
		for (const t of ['bass', 'bass-baritone', 'baritone']) expect(clefFor(D_SHARP_4, t)).toBe('bass');
	});

	it('tenor and the treble voices take the treble clef, even on a note the pitch rule would put in bass', () => {
		const A3 = p('A', 3);
		expect(clefFor(A3)).toBe('bass');
		for (const t of ['tenor', 'soprano', 'mezzo-soprano', 'contralto', 'countertenor']) {
			expect(clefFor(A3, t), t).toBe('treble');
		}
	});

	it('no type, "Not sure", or a type the build does not know keeps the pitch rule', () => {
		for (const t of [undefined, '', 'not-sure', 'something-else']) {
			expect(clefFor(D_SHARP_4, t), String(t)).toBe('treble');
			expect(clefFor(p('A', 3), t), String(t)).toBe('bass');
			expect(clefForVoiceType(t), String(t)).toBeNull();
		}
	});

	it('a bass\u2019s F\u266f4 sits on two ledger lines', () => {
		const f = p('F', 4, 1);
		expect(clefFor(f, 'bass')).toBe('bass');
		expect(ledgerOffsets(staffOffset(f, 'bass'))).toEqual([6, 8]);
	});

	it('a note the drawing could not show falls back to the pitch rule\u2019s clef', () => {
		// A tenor\u2019s C2 would sit 20 steps below the middle of a treble clef, off the picker\u2019s box.
		expect(staffOffset(p('C', 2), 'treble')).toBe(-20);
		expect(clefFor(p('C', 2), 'tenor')).toBe('bass');
		// Within the box the type\u2019s clef stands.
		expect(clefFor(p('C', 3), 'tenor')).toBe('treble');
	});
});

describe('the empty picker draws the declared voice type\u2019s clef and starts at its octave (lane 63)', () => {
	const cases: [string | undefined, 'treble' | 'bass', number][] = [
		['bass', 'bass', 3],
		['bass-baritone', 'bass', 3],
		['baritone', 'bass', 3],
		['tenor', 'treble', 4],
		['mezzo-soprano', 'treble', 4],
		['soprano', 'treble', 4],
		['contralto', 'treble', 4],
		['countertenor', 'treble', 4],
		['not-sure', 'treble', 4],
		[undefined, 'treble', 4],
		['', 'treble', 4],
		['something-else', 'treble', 4]
	];
	for (const [type, clef, octave] of cases) {
		it(`${JSON.stringify(type)}: ${clef} clef, octave ${octave}`, () => {
			expect(emptyPickerStart(type)).toEqual({ clef, octave });
		});
	}

	it('a bass\u2019s starting octave sits on the middle of the bass staff (D3)', () => {
		const start = emptyPickerStart('bass');
		expect(staffOffset(p('D', start.octave), start.clef)).toBe(0);
	});
});

/** Lane 113 (brief A1 r2 item 3, DESK DEFAULT): on the bass clef the octave follows the field; the treble clef is unchanged. */
describe('the empty picker\u2019s octave follows its field on the bass clef (lane 113)', () => {
	const FIELDS = ['rangeHigh', 'rangeLow', 'tessituraHigh', 'tessituraLow', 'passaggioSecondary', 'passaggioPrimary'] as const;
	const BASS_OCTAVE: Record<(typeof FIELDS)[number], number> = {
		rangeHigh: 4,
		rangeLow: 3,
		tessituraHigh: 4,
		tessituraLow: 3,
		passaggioSecondary: 4,
		passaggioPrimary: 3
	};
	for (const field of FIELDS) {
		it(`${field}: bass ${BASS_OCTAVE[field]}, baritone ${BASS_OCTAVE[field]}, tenor 4, soprano 4`, () => {
			expect(emptyPickerStart('bass', field)).toEqual({ clef: 'bass', octave: BASS_OCTAVE[field] });
			expect(emptyPickerStart('baritone', field)).toEqual({ clef: 'bass', octave: BASS_OCTAVE[field] });
			expect(emptyPickerStart('tenor', field)).toEqual({ clef: 'treble', octave: 4 });
			expect(emptyPickerStart('soprano', field)).toEqual({ clef: 'treble', octave: 4 });
			expect(emptyPickerStart(undefined, field)).toEqual({ clef: 'treble', octave: 4 });
			expect(emptyPickerStart('not-sure', field)).toEqual({ clef: 'treble', octave: 4 });
		});
	}
	it('with no field, a bass still opens on octave 3 and a tenor on 4', () => {
		expect(emptyPickerStart('bass')).toEqual({ clef: 'bass', octave: 3 });
		expect(emptyPickerStart('tenor')).toEqual({ clef: 'treble', octave: 4 });
	});
});

/** Lane 113 (brief A1 r2 item 2): the preview's box holds the stave, the clef, and the note, plus one space each side. */
describe('the preview box sizes to what it draws (lane 113)', () => {
	// FinaleMaestro.json glyphBBoxes, in staff spaces (bBoxNE[1], bBoxSW[1]).
	const G_CLEF = { ne: 4.68, sw: -2.76 };
	const F_CLEF = { ne: 1.0, sw: -2.344 };
	const HEAD = { ne: 0.536, sw: -0.528 };
	const base = { gap: 8, mid: 68, staffLineT: 1, ledgerT: 1.4 };
	it('an empty treble picker holds the whole clef: 13.4 px above and 14.1 px below the stave, plus 8', () => {
		const b = previewBox({ ...base, clef: 'treble', glyphs: { clef: G_CLEF, head: HEAD } });
		// Clef top 76 - 4.68 * 8 = 38.56; bottom 76 + 2.76 * 8 = 98.08; plus a space each side.
		expect(b).toEqual({ top: 30, height: 107 - 30 });
	});
	it('a note on the stave keeps the treble clef whole (Fable B4)', () => {
		const empty = previewBox({ ...base, clef: 'treble', glyphs: { clef: G_CLEF, head: HEAD } });
		const onStave = previewBox({ ...base, clef: 'treble', glyphs: { clef: G_CLEF, head: HEAD }, note: { offset: 0, ledgers: [], accidental: false } });
		expect(onStave).toEqual(empty);
	});
	it('a bass clef sits inside the stave, so the empty bass box is the stave plus a space', () => {
		const b = previewBox({ ...base, clef: 'bass', glyphs: { clef: F_CLEF, head: HEAD } });
		expect(b).toEqual({ top: Math.floor(68 - 16 - 0.5 - 8), height: Math.ceil(68 + 16 + 0.5 + 8) - Math.floor(68 - 16 - 0.5 - 8) });
	});
	it('the octave ends grow the box to hold the note and its ledger lines, and nothing clips', () => {
		for (const [note, clef] of [[p('C', 1), 'bass'], [p('B', 6), 'treble'], [p('C', 2), 'bass'], [p('B', 5), 'treble']] as const) {
			const offset = staffOffset(note, clef);
			const ledgers = ledgerOffsets(offset);
			const b = previewBox({ ...base, clef, glyphs: { clef: clef === 'bass' ? F_CLEF : G_CLEF, head: HEAD }, note: { offset, ledgers, accidental: false } });
			const noteY = 68 - offset * 4;
			expect(b.top, JSON.stringify(note)).toBeLessThanOrEqual(noteY - 4 - 8);
			expect(b.top + b.height, JSON.stringify(note)).toBeGreaterThanOrEqual(noteY + 4 + 8);
		}
	});
	it('the primitive fallback takes its own shapes\u2019 extents', () => {
		const b = previewBox({ ...base, clef: 'treble', glyphs: null });
		// The stem runs from 8 above the top line (68 - 16 - 8 = 44) to 10 below the G line (76 + 10 = 86).
		expect(b).toEqual({ top: 36, height: 94 - 36 });
	});
});

describe('staffOffset', () => {
	it('puts the middle line at zero', () => {
		expect(staffOffset(p('B', 4), 'treble')).toBe(0);
		expect(staffOffset(p('D', 3), 'bass')).toBe(0);
	});

	it('positions by SPELLED step, not sounding pitch', () => {
		// C♭4 occupies the C4 position (one ledger below treble).
		expect(staffOffset(p('C', 4, -1), 'treble')).toBe(-6);
		expect(staffOffset(p('C', 4), 'treble')).toBe(-6);
	});

	it('spans the staff lines at ±4', () => {
		expect(staffOffset(p('F', 5), 'treble')).toBe(4); // top line
		expect(staffOffset(p('E', 4), 'treble')).toBe(-4); // bottom line
		expect(staffOffset(p('A', 3), 'bass')).toBe(4);
		expect(staffOffset(p('G', 2), 'bass')).toBe(-4);
	});
});

describe('ledgerOffsets', () => {
	it('needs none within the staff or in the first gap beyond', () => {
		expect(ledgerOffsets(0)).toEqual([]);
		expect(ledgerOffsets(4)).toEqual([]);
		expect(ledgerOffsets(5)).toEqual([]); // space just above the top line
		expect(ledgerOffsets(-5)).toEqual([]);
	});

	it('adds the first ledger line at ±6', () => {
		expect(ledgerOffsets(6)).toEqual([6]); // note ON the ledger line
		expect(ledgerOffsets(-6)).toEqual([-6]); // middle C below treble
	});

	it('carries a note in the space beyond a ledger on that ledger', () => {
		expect(ledgerOffsets(7)).toEqual([6]);
		expect(ledgerOffsets(-7)).toEqual([-6]);
	});

	it('stacks ledgers out to a far note', () => {
		expect(ledgerOffsets(10)).toEqual([6, 8, 10]);
		expect(ledgerOffsets(-9)).toEqual([-6, -8]);
	});
});

describe('pitchLabel and spokenPitchLabel', () => {
	it('renders naturals without an accidental mark', () => {
		expect(pitchLabel(p('C', 4))).toBe('C4');
		expect(spokenPitchLabel(p('C', 4))).toBe('C 4');
	});

	it('renders single accidentals', () => {
		expect(pitchLabel(p('F', 4, 1))).toBe('F♯4');
		expect(spokenPitchLabel(p('F', 4, 1))).toBe('F sharp 4');
		expect(pitchLabel(p('B', 3, -1))).toBe('B♭3');
		expect(spokenPitchLabel(p('B', 3, -1))).toBe('B flat 3');
	});

	it('renders double accidentals', () => {
		expect(pitchLabel(p('G', 5, 2))).toBe('Gx5');
		expect(spokenPitchLabel(p('G', 5, 2))).toBe('G double sharp 5');
		expect(pitchLabel(p('E', 2, -2))).toBe('E♭♭2');
		expect(spokenPitchLabel(p('E', 2, -2))).toBe('E double flat 2');
		// Walk 5: a French page speaks the accidental in French.
		expect(spokenPitchLabel(p('F', 5, 1), 'fr')).toBe('fa dièse 5');
		expect(spokenPitchLabel(p('B', 3, -1), 'fr')).toBe('si bémol 3');
		expect(spokenPitchLabel(p('G', 4, 1), 'fr')).toBe('sol dièse 4'); // Dann, 2026-12-14
		expect(spokenPitchLabel(p('D', 4), 'fr')).toBe('ré 4');
	});
});
