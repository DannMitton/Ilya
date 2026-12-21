/**
 * Lane 177, proposed (not ruled): homr-web 0.2.0-ilya.11 stops a staff whose
 * decode loops, where homr runs it to 608 steps (CHANGES-ilya.md,
 * 0.2.0-ilya.11). On the photograph of Sunless no. 1, p. 63, a piano staff
 * repeats "C3 eighth, chord" 117 times with no bar line.
 */
import { describe, expect, it } from 'vitest';
import { loopCut, setLoopWindow, type DecodedSymbol } from 'homr-web/internal';

const symbol = (rhythm: string, pitch = '_', position = '_'): DecodedSymbol =>
	({ articulation: '_', coordinates: null, lift: '_', pitch, position, rhythm, slur: '_' }) as unknown as DecodedSymbol;

const note = (pitch: string): DecodedSymbol => symbol('note_8', pitch, 'lower');
const chord = symbol('chord');
const bar = symbol('barline');

/** Two bars of varied music (10 symbols), then `cycles` of the p. 63 loop. */
function looping(cycles: number): DecodedSymbol[] {
	const music = [symbol('clef_F4'), note('E3'), note('G3'), note('C4'), bar, note('D3'), chord, note('F3'), note('A3'), bar];
	for (let i = 0; i < cycles; i += 1) music.push(note('C3'), chord);
	return music;
}

describe('the loop stop (homr-web 0.2.0-ilya.11)', () => {
	it('cuts a period-2 loop after the music before it plus one cycle', () => {
		expect(loopCut(looping(32), 64)).toBe(12);
	});

	it('waits until the loop fills the whole window', () => {
		expect(loopCut(looping(31), 64)).toBeNull();
	});

	it('does not cut while a bar line of any kind is in the window', () => {
		for (const rhythm of ['barline', 'doublebarline', 'bolddoublebarline', 'repeatStart', 'repeatEnd', 'repeatEndStart']) {
			const symbols = looping(40);
			symbols.splice(symbols.length - 10, 0, symbol(rhythm));
			expect(loopCut(symbols, 64), rhythm).toBeNull();
		}
	});

	it('finds units of 1 to 4 symbols and nothing longer', () => {
		const pitches = ['C3', 'D3', 'E3', 'F3', 'G3'];
		for (const period of [1, 2, 3, 4, 5]) {
			const symbols = [bar];
			while (symbols.length < 81) symbols.push(...pitches.slice(0, period).map(note));
			expect(loopCut(symbols, 64), `period ${period}`).toBe(period === 5 ? null : 1 + period);
		}
	});

	it('leaves varied music alone', () => {
		const pitches = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3'];
		const symbols = Array.from({ length: 100 }, (_, i) => note(pitches[(i * 3) % 7]!));
		expect(loopCut(symbols, 64)).toBeNull();
	});

	it('is off with a window of 0, which reads as homr does', () => {
		expect(loopCut(looping(200), 0)).toBeNull();
		const before = setLoopWindow(0);
		expect(before).toBe(64);
		expect(setLoopWindow(before)).toBe(0);
	});
});
