import { describe, expect, it } from 'vitest';
import type { VocalLineEvent } from '@ilya/score-parser';
import type { PairingMap } from '$lib/score/pairings';
import { fingerprintVocalLine } from './fingerprint';
import { weighArrival } from './weigh-arrival';

const note = (id: string, step = 'C') => ({ id, type: 'note', pitch: { step, octave: 4 }, duration: { base: 'quarter', dots: 0 } }) as unknown as VocalLineEvent;
const rest = (id: string) => ({ id, type: 'rest', duration: { base: 'quarter', dots: 0 } }) as unknown as VocalLineEvent;
const seats = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, {}])) as unknown as PairingMap;

describe('weighArrival', () => {
	it('asks where the music differs and a stored pairing has lost its note, and a rest is no note', async () => {
		const old = await fingerprintVocalLine([note('a'), note('b')]);
		const w = await weighArrival([note('a', 'D'), rest('b')], [note('a', 'D'), rest('b')], { pairings: seats('a', 'b'), source: { fingerprint: old } });
		expect(w).toMatchObject({ orphaned: 1, total: 2, decision: 'ask' });
	});
	it('attaches where every pairing still has its note, where the music is the same, and where the song has no score', async () => {
		const old = await fingerprintVocalLine([note('a')]);
		expect((await weighArrival([note('a', 'D')], [note('a', 'D')], { pairings: seats('a'), source: { fingerprint: old } })).decision).toBe('attach');
		expect((await weighArrival([note('a')], [note('a')], { pairings: seats('a', 'z'), source: { fingerprint: old } })).decision).toBe('attach');
		expect((await weighArrival([note('a')], [note('a')], { pairings: seats('z'), source: null })).decision).toBe('attach');
	});
	it('attaches, and says it has no fingerprint, where none can be made', async () => {
		const broken = { id: 'a', type: 'note', pitch: { step: 'C', octave: 4 } } as unknown as VocalLineEvent;
		expect(await weighArrival([broken], [broken], { pairings: seats('z'), source: { fingerprint: 'x' } })).toMatchObject({ incoming: '', decision: 'attach' });
	});
});
