import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from '../engine/types';
import { openTour } from './opening';
import { capturedReading } from '../captured-reading.support';

const f = capturedReading(300, 1700);
const has = (...vs: Vowel[]) => Object.fromEntries(vs.map((v) => [v, f])) as Partial<Record<Vowel, CalibratedFormant>>;

describe('where the screen opens', () => {
	it('begin opens on the first vowel Ilya’s order lacks', () => {
		expect(openTour({})).toEqual({ start: 'i' });
		expect(openTour(has('i', 'e'))).toEqual({ start: 'ɛ' });
		expect(openTour(has('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'))).toEqual({ start: 'ɨ' });
		expect(openTour(has('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u', 'ɨ', 'ɪ', 'ʌ'))).toEqual({ start: 'i' });
	});
});
