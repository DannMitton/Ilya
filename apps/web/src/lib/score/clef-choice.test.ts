import { describe, expect, it } from 'vitest';
import type { ParsedScore, Pitch } from '@ilya/score-parser';
import { clefChoiceOf, clefOptions, octavePartKeys, octaveSentenceKey, readingClef, readingOf, singersReading, type ClefChoice } from './clef-choice';
import { ClefUi } from './clef-ui.svelte';

// QUEUE row 127. A minimal score: only the clef list, the vocal line, and the source are read.
const P = (step: Pitch['step'], octave: number): Pitch => ({ step, octave, alter: 0 });
const line = (pitches: Pitch[]) => pitches.map((pitch, i) => ({ id: `n${i}`, type: 'note' as const, measureIndex: 0, pitch }));
const score = (clef: { sign: 'G' | 'F'; line: number; octaveChange?: number } | undefined, pitches: Pitch[], format: 'musicxml' | 'mnx' = 'musicxml'): ParsedScore =>
	({
		source: { format, origin: format === 'musicxml' ? 'musicxml-direct' : 'mnx-direct' },
		clefs: clef ? [{ measureIndex: 0, clef }] : [],
		vocalLine: line(pitches),
	}) as unknown as ParsedScore;

const TREBLE = { sign: 'G' as const, line: 2 };
const TREBLE_8VB = { sign: 'G' as const, line: 2, octaveChange: -1 };
const BASS = { sign: 'F' as const, line: 4 };
/** Song 2 of row 114, in shape: printed in treble, C4 to A5. */
const SONG = [P('C', 4), P('E', 4), P('G', 4), P('C', 5), P('E', 5), P('A', 5)];
const LOW_SONG = [P('G', 2), P('C', 3), P('E', 3)];
const BASS_RANGE = { lowest: P('E', 2), highest: P('E', 4) };
const HIGH_RANGE = { lowest: P('C', 4), highest: P('C', 6) };

const song = (clef: typeof TREBLE | typeof TREBLE_8VB | typeof BASS | undefined, pitches = SONG) => score(clef, pitches);

describe('row 144: every cell of the clef table', () => {
	// The desk's table: what each choice draws on each printed clef, range or no range.
	const TABLE: Array<[string, typeof TREBLE, Array<[ClefChoice, number, string]>]> = [
		['treble', TREBLE, [['as-written', 0, 'treble'], ['ottava', -1, 'treble-8vb'], ['bass', -1, 'bass']]],
		['treble-8vb', TREBLE_8VB, [['as-written', 0, 'treble-8vb'], ['ottava', 0, 'treble-8vb'], ['bass', 0, 'bass']]],
		['bass', BASS as never, [['as-written', 0, 'bass'], ['ottava', 0, 'treble-8vb'], ['bass', 0, 'bass']]],
	];
	const RANGES = [['a low range', BASS_RANGE], ['a high range', HIGH_RANGE], ['no range', undefined]] as const;
	for (const [name, clef, cells] of TABLE) {
		for (const [rangeName, range] of RANGES) {
			for (const [choice, shift, drawn] of cells) {
				it(`printed ${name}, ${rangeName}, ${choice}: ${drawn}, shift ${shift}`, () => {
					const r = readingClef(song(clef, SONG), range, readingOf(choice));
					expect(r).toMatchObject({ shift, clef: drawn, shown: true, basis: 'range' });
				});
			}
		}
	}

	it('for your range, today’s rule: a printed-treble line read lower is treble with an 8 below, shift -1', () => {
		expect(readingClef(song(TREBLE), BASS_RANGE, null)).toEqual({ shift: -1, suggestedShift: -1, clef: 'treble-8vb', shown: true, basis: 'range' });
	});
	it('for your range, a printed-treble line that fits as printed keeps shift 0 and the renderer’s own clef rule', () => {
		expect(readingClef(song(TREBLE, [P('E', 3), P('G', 3), P('C', 4)]), BASS_RANGE, null)).toEqual({ shift: 0, suggestedShift: 0, clef: null, shown: true, basis: 'range' });
	});
	it('for your range, a line asked to read higher takes the shift and the renderer’s own clef rule', () => {
		expect(readingClef(song(BASS as never, LOW_SONG), HIGH_RANGE, null)).toMatchObject({ shift: 1, suggestedShift: 1, clef: null });
		expect(readingClef(song(TREBLE_8VB, [P('A', 2), P('E', 3), P('E', 4)]), BASS_RANGE, null)).toEqual({ shift: 0, suggestedShift: 0, clef: null, shown: true, basis: 'range' });
	});
	it('an unnamed source clef has only as written and the range’s own rule', () => {
		const c = { sign: 'C' as const, line: 3 };
		expect(readingClef(score(c as never, SONG), BASS_RANGE, 'ottava').clef).toBeNull();
		expect(readingClef(score(c as never, SONG), BASS_RANGE, 'as-written')).toMatchObject({ shift: 0, clef: null });
		expect(clefOptions(score(c as never, SONG), BASS_RANGE, null).options).toContain('as-written');
	});
	it('no score draws nothing special, and an empty voice line shows nothing', () => {
		expect(readingClef(null, BASS_RANGE, null)).toEqual({ shift: 0, suggestedShift: 0, clef: null, shown: false, basis: 'range' });
		expect(readingClef(song(TREBLE, []), BASS_RANGE, null).shown).toBe(false);
	});
	it('an old stored value reads as before: bass and as written on a printed-treble line', () => {
		expect(readingClef(song(TREBLE), BASS_RANGE, 'bass')).toMatchObject({ shift: -1, clef: 'bass' });
		expect(readingClef(song(TREBLE), BASS_RANGE, 'as-written')).toMatchObject({ shift: 0, clef: 'treble' });
	});
	it('the choice and the stored value convert both ways', () => {
		for (const stored of [null, 'bass', 'as-written', 'ottava'] as const) expect(readingOf(clefChoiceOf(stored))).toBe(stored);
		expect([clefChoiceOf(null), clefChoiceOf('ottava'), clefChoiceOf('bass'), clefChoiceOf('as-written')]).toEqual(['range', 'ottava', 'bass', 'as-written']);
	});
});

describe('row 144: the choices each printed clef is offered', () => {
	it('treble: three distinct drawings, and "for your range" only once something is chosen', () => {
		expect(clefOptions(song(TREBLE), BASS_RANGE, null)).toEqual({ options: ['ottava', 'bass', 'as-written'], current: 'ottava' });
		expect(clefOptions(song(TREBLE), BASS_RANGE, 'bass')).toEqual({ options: ['range', 'ottava', 'bass', 'as-written'], current: 'bass' });
	});
	it('treble with an 8 below: "as written" and "treble with an 8 below" draw the same, so one is offered', () => {
		expect(clefOptions(song(TREBLE_8VB), BASS_RANGE, null).options).toEqual(['bass', 'as-written']);
		expect(clefOptions(song(TREBLE_8VB), BASS_RANGE, 'ottava')).toEqual({ options: ['range', 'bass', 'as-written'], current: 'as-written' });
	});
	it('bass: "bass" and "as written" draw the same, so one is offered', () => {
		expect(clefOptions(song(BASS as never, LOW_SONG), BASS_RANGE, null).options).toEqual(['ottava', 'as-written']);
		expect(clefOptions(song(BASS as never, LOW_SONG), BASS_RANGE, 'bass')).toEqual({ options: ['range', 'ottava', 'as-written'], current: 'as-written' });
	});
	it('a line asked to read higher matches no explicit choice, so "for your range" is offered as what is in force', () => {
		const o = clefOptions(song(BASS as never, LOW_SONG), HIGH_RANGE, null);
		expect(o.current).toBe('range');
		expect(o.options[0]).toBe('range');
	});
	it('the option in force is always one of the options', () => {
		for (const clef of [TREBLE, TREBLE_8VB, BASS]) {
			for (const range of [BASS_RANGE, HIGH_RANGE, undefined]) {
				for (const stored of [null, 'bass', 'as-written', 'ottava'] as const) {
					const o = clefOptions(song(clef as never), range, stored);
					expect(o.options, `${clef.sign} ${stored}`).toContain(o.current);
				}
			}
		}
	});
});

describe('row 144: one state, every door', () => {
	const make = (octaveReading: 'as-written' | 'bass' | 'ottava' | null, clefChipShown = false) => {
		const record = { octaveReading, clefChipShown };
		const ui = new ClefUi();
		ui.attach(() => record, () => song(TREBLE), () => BASS_RANGE);
		return { record, ui };
	};
	it('the octave line’s tap: null to as written, as written back to null, any other choice to as written', () => {
		for (const [from, to] of [[null, 'as-written'], ['as-written', null], ['bass', 'as-written'], ['ottava', 'as-written']] as const) {
			const { record, ui } = make(from);
			ui.toggle();
			expect(record.octaveReading).toBe(to);
		}
	});
	it('the choices write the same field: "for your range" clears it', () => {
		const { record, ui } = make('bass');
		expect(ui.choice).toBe('bass');
		ui.choose('as-written');
		expect(record.octaveReading).toBe('as-written');
		ui.choose('range');
		expect(record.octaveReading).toBeNull();
		ui.choose('ottava');
		expect(record.octaveReading).toBe('ottava');
		ui.choose('bass');
		expect(record.octaveReading).toBe('bass');
	});
	it('shows on a song with a voice line, and on none without one', () => {
		expect(make(null).ui.shown).toBe(true);
		const flat = new ClefUi();
		flat.attach(() => ({ octaveReading: null, clefChipShown: false }), () => song(TREBLE, []), () => undefined);
		expect(flat.shown).toBe(false);
	});
	it('the chip is raised once per song: the first drawing stores that it was shown, a later one does not raise it', () => {
		const { record, ui } = make(null);
		expect(ui.raiseChip()).toBe(true);
		expect(record.clefChipShown).toBe(true);
		ui.dismissChip();
		expect(ui.chipOpen).toBe(false);
		expect(ui.raiseChip()).toBe(false);
		expect(make(null, true).ui.raiseChip()).toBe(false);
	});
	it('choosing recedes the chip, and the clef button’s menu opens and closes without it', () => {
		const { ui } = make(null);
		ui.raiseChip();
		ui.choose('bass');
		expect(ui.chipOpen).toBe(false);
		ui.openMenu();
		expect(ui.menuOpen).toBe(true);
		ui.closeMenu();
		expect(ui.menuOpen).toBe(false);
	});
	it('the sentence follows the reading: lower, higher, or as written', () => {
		expect(make(null).ui.sentenceKeys).toEqual(['octave.readLower']);
		expect(make('as-written').ui.sentenceKeys).toEqual(['octave.asWrittenState']);
	});
});

describe('lane 180: a man\'s voice type with no range reads a plain treble line an octave lower', () => {
	it.each(['tenor', 'baritone', 'bass-baritone', 'bass'])('%s, no range: treble with an 8 below, shift -1, from the voice type', (type) => {
		expect(readingClef(song(TREBLE), undefined, null, type)).toEqual({ shift: -1, suggestedShift: -1, clef: 'treble-8vb', shown: true, basis: 'voiceType' });
	});
	it.each(['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'not-sure', undefined])('%s, no range: as written', (type) => {
		expect(readingClef(song(TREBLE), undefined, null, type)).toEqual({ shift: 0, suggestedShift: 0, clef: null, shown: true, basis: 'range' });
	});
	it('a typed range still decides: a baritone whose range fits the line as printed keeps it as written', () => {
		expect(readingClef(song(TREBLE), HIGH_RANGE, null, 'baritone')).toMatchObject({ shift: 0, basis: 'range' });
	});
	it('a treble-8vb or bass part is already where a man sings it', () => {
		expect(readingClef(song(TREBLE_8VB, LOW_SONG), undefined, null, 'bass')).toMatchObject({ shift: 0, basis: 'range' });
		expect(readingClef(song(BASS, LOW_SONG), undefined, null, 'bass')).toMatchObject({ shift: 0, basis: 'range' });
	});
	it('the singer\'s "as written" overrides the voice type', () => {
		expect(readingClef(song(TREBLE), undefined, 'as-written', 'bass')).toMatchObject({ shift: 0, suggestedShift: -1, basis: 'voiceType' });
	});
	it('the octave line and the menu name the voice type', () => {
		const ui = new ClefUi();
		ui.attach(() => ({ octaveReading: null, clefChipShown: false }), () => song(TREBLE), () => undefined, () => 'bass');
		expect(ui.sentenceKeys).toEqual(['octave.readLowerVoiceType']);
		expect(ui.labelKey('range')).toBe('octave.toForVoiceType');
		expect(ui.labelKey('as-written')).toBe('octave.toAsWritten');
	});
});

describe('« Read for your range » needs a range (lane 201, fault 12)', () => {
	it('is not offered to a singer who gave neither a range nor a voice type that asks for the octave', () => {
		for (const stored of ['bass', 'ottava', 'as-written'] as const) {
			for (const type of [undefined, 'soprano', 'not-sure']) {
				const { options, current } = clefOptions(song(TREBLE), undefined, stored, type);
				expect(options, `${stored}, ${type}`).not.toContain('range');
				expect(options).toContain(current);
			}
		}
	});
	it('is offered once there is a range, or a voice type that reads the line lower', () => {
		expect(clefOptions(song(TREBLE), HIGH_RANGE, 'bass').options).toContain('range');
		expect(clefOptions(song(TREBLE), undefined, 'bass', 'baritone').options).toContain('range');
	});
});

describe('lane 195: a song that changes clef is answered clef by clef', () => {
	/** The Varangian Guest and the chorus after it, in shape: a bass-clef aria (bars 0 to 2), then treble (bars 3 and 4). */
	const mixed = (bass: Pitch[] = [P('A', 2), P('E', 3), P('E', 4)], treble: Pitch[] = [P('A', 4), P('E', 5)]) =>
		({
			source: { format: 'musicxml', origin: 'musicxml-direct' },
			clefs: [{ measureIndex: 0, clef: BASS }, { measureIndex: bass.length, clef: TREBLE }],
			vocalLine: [...bass, ...treble].map((pitch, i) => ({ id: `n${i}`, type: 'note' as const, measureIndex: i, pitch })),
		}) as unknown as ParsedScore;
	const octaves = (r: ReturnType<typeof readingClef>, bars = 5) => Array.from({ length: bars }, (_, i) => r.byBar?.(i) ?? r.shift);

	it('a bass reads the aria as printed and the treble bars an octave lower, in bass clef', () => {
		const r = readingClef(mixed(), BASS_RANGE, null);
		expect(octaves(r)).toEqual([0, 0, 0, -1, -1]);
		expect(r).toMatchObject({ shift: -1, suggestedShift: -1, clef: 'bass', basis: 'range', part: { clef: 'treble', shift: -1, why: 'range', drawn: 'bass' } });
		expect(octavePartKeys(r.part!, false)).toEqual(['octave.trebleFitsLower', 'octave.restore']);
	});
	it('a bass with no range typed gets the same from the voice type', () => {
		const r = readingClef(mixed(), undefined, null, 'bass');
		expect(octaves(r)).toEqual([0, 0, 0, -1, -1]);
		expect(r).toMatchObject({ basis: 'voiceType', part: { clef: 'treble', shift: -1, why: 'tradition', drawn: 'bass' }, clef: 'bass' });
		expect(octavePartKeys(r.part!, false)).toEqual(['octave.tradition', 'octave.atPitchBass']);
		expect(octavePartKeys(r.part!, true)).toEqual(['octave.tradition', 'octave.atPitchBassPrint']);
		// A typed range changes nothing for a voice type that reads treble lower.
		expect(readingClef(mixed(), BASS_RANGE, null, 'bass').part?.why).toBe('tradition');
	});
	it('a song mostly in treble stays in treble, with the small 8', () => {
		const r = readingClef(mixed([P('A', 2)], [P('A', 4), P('E', 5), P('C', 5)]), undefined, null, 'baritone');
		expect(r).toMatchObject({ clef: 'treble-8vb', part: { why: 'tradition', drawn: 'treble-8vb' } });
		expect(octavePartKeys(r.part!, true)).toEqual(['octave.tradition', 'octave.atPitchOttava']);
	});
	it('a high voice who chooses bass clef is told that the choice did it, not tradition or the range', () => {
		const r = readingClef(mixed(), undefined, 'bass', 'soprano');
		expect(r.part).toMatchObject({ clef: 'treble', shift: -1, why: 'choice' });
		expect(octavePartKeys(r.part!, false)).toEqual(['octave.chosenBass', 'octave.restore']);
		expect(octavePartKeys(readingClef(mixed(), undefined, 'ottava', 'soprano').part!, true)).toEqual(['octave.chosenOttava']);
		// As written is among the choices beside the note, and puts every note back.
		expect(clefOptions(mixed(), undefined, 'bass', 'soprano').options).toContain('as-written');
		expect(octaves(readingClef(mixed(), undefined, 'as-written', 'soprano'))).toEqual([0, 0, 0, 0, 0]);
	});
	it('the note shows for a high voice, whose own voice asks for no octave, and only while the chosen clef moves the notes', () => {
		const line = (parsed: ParsedScore, choice: 'bass' | 'ottava' | 'as-written' | null) => singersReading(parsed, undefined, choice, 'soprano').octaveLine;
		for (const parsed of [mixed(), song(TREBLE)]) {
			for (const [choice, key] of [['bass', 'octave.chosenBass'], ['ottava', 'octave.chosenOttava']] as const) {
				const note = line(parsed, choice);
				expect(note).toMatchObject({ shift: -1, applied: true });
				expect(octavePartKeys(note!.part!, false)).toEqual([key, 'octave.restore']);
			}
			expect(line(parsed, null)).toBeNull();
			expect(line(parsed, 'as-written')).toBeNull();
		}
		// A clef that moves nothing brings no note.
		expect(line(song(BASS as never, LOW_SONG), 'ottava')).toBeNull();
	});
	it('the two rare cases by range: a low treble passage goes higher, and a high bass-clef passage lower', () => {
		const up = readingClef(mixed([P('A', 4)], [P('A', 3), P('B', 3)]), { lowest: P('C', 4), highest: P('C', 6) }, null);
		expect(octavePartKeys(up.part!, false)).toEqual(['octave.trebleFitsHigher', 'octave.restore']);
		const down = readingClef(mixed([P('G', 4), P('A', 4)], [P('C', 4)]), { lowest: P('E', 2), highest: P('E', 4) }, null);
		expect(octavePartKeys(down.part!, false)).toEqual(['octave.bassFitsLower', 'octave.restore']);
	});
	it('a high voice takes the bass-clef bars an octave higher and leaves the treble bars', () => {
		const r = readingClef(mixed([P('C', 3), P('E', 3), P('A', 3)]), HIGH_RANGE, null);
		expect(octaves(r)).toEqual([1, 1, 1, 0, 0]);
		expect(octavePartKeys(r.part!, false)).toEqual(['octave.bassFitsHigher', 'octave.restore']);
	});
	it('as written keeps every bar where the page has it, in the clef of the most notes', () => {
		const r = readingClef(mixed(), BASS_RANGE, 'as-written');
		expect(octaves(r)).toEqual([0, 0, 0, 0, 0]);
		expect(r).toMatchObject({ shift: 0, suggestedShift: -1, clef: 'bass' });
		expect(octaveSentenceKey(r)).toBe('octave.asWrittenState');
	});
	it('a choice of clef moves the treble bars alone', () => {
		for (const [choice, clef] of [['bass', 'bass'], ['ottava', 'treble-8vb']] as const) {
			const r = readingClef(mixed(), undefined, choice);
			expect(octaves(r)).toEqual([0, 0, 0, -1, -1]);
			expect(r.clef).toBe(clef);
		}
	});
	it('with no range and no voice type, nothing moves', () => {
		expect(readingClef(mixed(), undefined, null)).toEqual({ shift: 0, suggestedShift: 0, clef: null, shown: true, basis: 'range' });
	});
	it('a clef over rests alone changes nothing', () => {
		const s = song(TREBLE);
		const withRests = { ...s, clefs: [...(s.clefs ?? []), { measureIndex: 9, clef: BASS }] };
		expect(readingClef(withRests, BASS_RANGE, null)).toEqual(readingClef(s, BASS_RANGE, null));
	});
	it('offers the clef choices, with the one in force named', () => {
		const { options, current } = clefOptions(mixed(), BASS_RANGE, null);
		expect(options).toContain(current);
		expect(current).toBe('bass');
		expect(options).toContain('as-written');
	});
});
