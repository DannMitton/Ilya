/** A printed natural sign known by its shape, on a page drawn by hand (lane 188). */
import type { GreyPage } from '../grey-page';
import { describe, expect, it } from 'vitest';
import type { Staff } from '../staff-geometry';
import { naturalsBeside, pitchedNotes, writeNaturals } from './natural-signs';

const S = 12;
const TOP = 100;
const staff: Staff = { xs: [0, 400], ls: [0, 400].map(() => [0, 1, 2, 3, 4].map((k) => TOP + k * S)), space: S, x0: 0, x1: 400 };

/** The staff, and strokes given as column, top, and foot in staff spaces from the staff's middle line. */
function page(...strokes: [number, number, number][]): GreyPage {
	const data = new Uint8Array(400 * 250).fill(255);
	const mid = TOP + 2 * S;
	for (let k = 0; k < 5; k++) for (let x = 0; x < 400; x++) data[(TOP + k * S) * 400 + x] = 60;
	for (const [x, from, to] of strokes) for (let y = Math.round(mid + from * S); y <= mid + to * S; y++) for (const d of [0, 1]) data[y * 400 + x + d] = 40;
	return { width: 400, height: 250, data };
}
const natural: [number, number, number][] = [[180, -1.4, 0.65], [188, -0.65, 1.4]];
/** B4 stands on the treble staff's middle line: step 4 * 7 + 6; the bottom line is E4. */
const b4 = { ordinal: 3, step: 34, alter: -1, bottom: 30 };
const at = () => ({ staff, x: 205 });

describe('naturalsBeside', () => {
	it('finds a natural at the height of the note', () => {
		expect(naturalsBeside(page(...natural), [b4], at)).toEqual([3]);
	});

	it('does not take one at another height, or none at all', () => {
		expect(naturalsBeside(page(...natural), [{ ...b4, step: 36 }], at)).toEqual([]);
		expect(naturalsBeside(page(), [b4], at)).toEqual([]);
	});

	it('does not take a sharp, a flat, a bar line, or a stem for one', () => {
		expect(naturalsBeside(page([180, -1.3, 1.4], [188, -1.4, 1.3]), [b4], at)).toEqual([]);
		expect(naturalsBeside(page([180, -1.7, 0.5]), [b4], at)).toEqual([]);
		expect(naturalsBeside(page([180, -2, 2], [188, -2, 2]), [b4], at)).toEqual([]);
	});

	it('gives one sign to one note, the one at its height', () => {
		const next = { ...b4, ordinal: 4, step: 34 };
		expect(naturalsBeside(page(...natural), [b4, next], at)).toEqual([4]);
	});
});

const note = (step: string, alter: string, more = '') => `<note>\n<pitch>\n<step>${step}</step>\n<octave>3</octave>\n${alter}</pitch>\n${more}</note>\n`;
const flat = '<alter>-1</alter>\n';
const xml = (...notes: string[]) => `<score-partwise><part id="P1"><measure number="1"><attributes><clef><sign>F</sign><line>4</line></clef></attributes>\n${notes.join('')}</measure></part><part id="P2"><measure number="1">${note('A', flat)}</measure></part></score-partwise>`;

describe('pitchedNotes and writeNaturals', () => {
	it('reads the notes of the first part under their clef, rests counted', () => {
		expect(pitchedNotes(xml('<note><rest/></note>', note('A', flat)))).toEqual([{ ordinal: 1, step: 26, alter: -1, bottom: 18 }]);
	});

	it('writes the named note natural, and changes nothing else', () => {
		expect(writeNaturals(xml(note('A', flat), note('B', flat)), [0])).toBe(xml(note('A', ''), note('B', flat)));
		expect(writeNaturals(xml(note('A', flat)), [])).toBe(xml(note('A', flat)));
	});

	it('carries it into the note it is tied to', () => {
		const tie = '<tie type="stop" />\n';
		expect(writeNaturals(xml(note('A', flat), note('A', flat, tie), note('A', flat)), [0])).toBe(xml(note('A', ''), note('A', '', tie), note('A', flat)));
	});
});
