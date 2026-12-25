import type { ParsedScore } from './types';

/** A score with nothing in it but the fields a test gives. */
export const scoreWith = (fields: Partial<ParsedScore> = {}): ParsedScore => ({
	source: { format: 'mnx', origin: 'mnx-direct' },
	vocalPart: { partId: 'P1', partName: 'Voice' },
	measures: [],
	keySignatures: [],
	timeSignatures: [],
	tempoMarkings: [],
	vocalLine: [],
	...fields,
});
