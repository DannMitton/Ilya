import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from '../engine/types';
import { noteReading, readingListRows, summaryRows, signedCents } from './readings';
import { computeZones } from './zones';
import { VOWELS } from '../engine/types';
import { TIER1 } from '../voiceTypes';
import { capturedReading } from '../captured-reading.support';

describe('signed cents', () => {
	it('prints a plus, a true minus, and ±0', () => {
		expect(signedCents(16)).toBe('+16');
		expect(signedCents(-3)).toBe('−3');
		expect(signedCents(0)).toBe('±0');
		expect(signedCents(-3)).not.toContain('-');
	});
});

describe('a frequency as note and cents', () => {
	it('A4 at 440 Hz is A4 ±0', () => {
		const r = noteReading(440);
		expect([r.hzText, r.note, r.cents, r.centsText, r.text]).toEqual(['440', 'A4', 0, '±0', 'A4 ±0']);
	});
	it('D4 is 293.66 Hz: 296 Hz is D4 +14', () => {
		// 1200 * log2(296 / 293.6648) = 13.7, rounded to 14.
		expect(noteReading(296).text).toBe('D4 +14');
	});
	it('a reading below the nearest note carries a true minus', () => {
		// 381 Hz lies between F♯4 (369.99) and G4 (392.00); it is 49 cents under G4, so the nearest note is G4 and the cents are negative.
		const r = noteReading(381);
		expect(r.note).toBe('G4');
		expect(r.cents).toBe(-49);
		expect(r.centsText.startsWith('−')).toBe(true);
	});
	it('writes sharps with the sharp sign, as the pages do, and the digit flush to the name', () => {
		expect(noteReading(369.99).note).toBe('F♯4');
	});
	it('uses the same name in French (the page convention writes pitch as English does)', () => {
		expect(noteReading(440, 'fr').note).toBe('A4');
	});
	it('never prints −0', () => {
		for (const hz of [440, 440.01, 439.99, 261.63, 261.62, 261.64]) expect(noteReading(hz).centsText).not.toBe('−0');
	});
});

describe('the capture screen’s readings list, as rows (readings brief, Step 1)', () => {
	// Sung and plausible; sung but far outside its zone; sung with no fR2; sung with a stored fR2 of 0; an estimate (not sung).
	const PROFILE: Partial<Record<Vowel, CalibratedFormant>> = {
		i: capturedReading(296, 1705),
		ɑ: capturedReading(1100, 2900),
		e: capturedReading(381),
		u: capturedReading(346, 0),
		o: capturedReading(489, 826, { reading: 'estimated' })
	};
	const listFor = (profile: Partial<Record<Vowel, CalibratedFormant>>, type?: string) =>
		readingListRows(profile, computeZones(profile, type).placeholders);

	// "Not sure" and no type draw no placeholder (the union bands), so they list the sung vowels only (the test after this loop).
	// (Dann 2026-12-16 18:24 UTC): during intake the list fills item by item with her own readings; once all seven core vowels are
	// recorded, a vowel not sung takes its synthetic value, the very number its hollow dot is drawn at; with nothing sung, the voice type's.
	const SEVEN = { ...PROFILE, ɛ: capturedReading(577, 1311), a: capturedReading(711, 1113), o: capturedReading(489, 826) } as Partial<Record<Vowel, CalibratedFormant>>;
	for (const type of TIER1.filter((t) => t !== 'not-sure')) {
		it(`for ${type}: during intake her own rows only; with seven core vowels ten rows, a vowel not sung at its hollow dot's number; with nothing sung, ten placed rows`, () => {
			expect(listFor(PROFILE, type).map((r) => r.vowel)).toEqual(['i', 'e', 'ɑ', 'u']);
			expect(listFor(PROFILE, type).every((r) => r.kind === 'sung')).toBe(true);
			const rows = listFor(SEVEN, type);
			expect(rows.map((r) => r.vowel)).toEqual([...VOWELS]);
			const ph = computeZones(SEVEN, type).placeholders;
			for (const r of rows) {
				if (['ɪ', 'ɨ', 'ʌ'].includes(r.vowel)) {
					const p = ph.find((q) => q.vowel === r.vowel)!;
					expect(r.kind, r.vowel).toBe('placed');
					expect(r.fR1.hz).toBe(p.f1);
					expect(r.fR2!.hz).toBe(p.f2);
				} else {
					expect(r.kind, r.vowel).toBe('sung');
					expect(r.fR1.hz).toBe(SEVEN[r.vowel]!.f1);
				}
			}
			const none = listFor({}, type);
			expect(none.map((r) => r.vowel)).toEqual([...VOWELS]);
			expect(none.every((r) => r.kind === 'placed')).toBe(true);
		});
	}

	it('lane 106, item 1b: for "Not sure" and no type, the sung vowels only, in the buttons’ order, and no placeholder row', () => {
		for (const type of ['not-sure', undefined]) {
			const rows = listFor(PROFILE, type);
			expect(rows.map((r) => r.vowel), String(type)).toEqual(['i', 'e', 'ɑ', 'u']);
			expect(rows.every((r) => r.kind === 'sung'), String(type)).toBe(true);
		}
	});

	it('keeps a sung reading that lies far outside its zone, with its stored values', () => {
		const r = listFor(PROFILE, 'bass').find((x) => x.vowel === 'ɑ')!;
		expect([r.kind, r.fR1.hz, r.fR2!.hz]).toEqual(['sung', 1100, 2900]);
	});

	it('gives a sung reading with no usable fR2 no fR2, whether the field is absent or 0 (the chart’s test, f2 > 0): "0 Hz" is never a row', () => {
		const rows = listFor(PROFILE, 'bass');
		expect(rows.find((r) => r.vowel === 'e')!.fR2).toBeUndefined();
		expect(rows.find((r) => r.vowel === 'u')!.fR2).toBeUndefined();
	});

	it('is ten placeholders for an empty profile, and each is positive, for a declared type; none for "Not sure" and no type (lane 106)', () => {
		for (const type of ['not-sure', undefined]) expect(listFor({}, type), String(type)).toEqual([]);
		for (const type of TIER1.filter((t) => t !== 'not-sure')) {
			const rows = listFor({}, type);
			expect(rows).toHaveLength(10);
			for (const r of rows) {
				expect(r.kind).toBe('placed');
				expect(r.fR1.hz).toBeGreaterThan(0);
				expect(r.fR2!.hz).toBeGreaterThan(0);
			}
		}
	});

	it('has no row for a vowel with neither a sung reading nor a placeholder: nothing is invented', () => {
		expect(readingListRows({}, [])).toEqual([]);
	});
});

describe('the summary’s ten rows, with the roster’s marks (N.203 lane 60, Step 5)', () => {
	const profile: Partial<Record<Vowel, CalibratedFormant>> = {
		i: capturedReading(296, 1705, { reading: 'provisional' }),
		e: capturedReading(381, 1532, { plausibilityOverride: true }),
		o: capturedReading(489, 826, { noiseFloor: 'unmeasured' }),
		u: capturedReading(346, 804)
	};
	const ph = computeZones(profile, 'bass').placeholders;
	it('leaves readingListRows’ own output as the capture screen had it, and adds only marks', () => {
		const base = readingListRows(profile, ph);
		const rows = summaryRows(profile, ph);
		expect(rows.map(({ marks: _m, ...r }) => r)).toEqual(base);
	});
	it('marks a recorded vowel only where a mark applies, and never a placeholder', () => {
		const rows = summaryRows(profile, ph);
		const m = (v: Vowel) => rows.find((r) => r.vowel === v)!.marks;
		expect(m('i')).toEqual({ provisional: true, noiseFloorUnmeasured: false, uncertain: false });
		expect(m('e')).toEqual({ provisional: false, noiseFloorUnmeasured: false, uncertain: false });
		expect(m('o')).toEqual({ provisional: false, noiseFloorUnmeasured: true, uncertain: false });
		expect(m('u')).toEqual({ provisional: false, noiseFloorUnmeasured: false, uncertain: false });
		for (const r of rows.filter((x) => x.kind === 'placed')) expect(r.marks).toEqual({ provisional: false, noiseFloorUnmeasured: false, uncertain: false });
	});
});
