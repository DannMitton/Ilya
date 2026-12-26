import type { CalibratedFormant } from './engine/types';

/** A clear reading the singer recorded, as the engine stores one. With no fR2, it says so. */
export const capturedReading = (f1: number, f2?: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant => ({
	f1,
	...(f2 === undefined ? {} : { f2 }),
	f2Quality: f2 === undefined ? 'absent' : 'clear',
	confidence: 'high',
	reading: 'captured',
	source: 'measured-user',
	...extra,
});
