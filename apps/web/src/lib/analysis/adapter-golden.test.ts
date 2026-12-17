/**
 * N.199 Step 1: the adapter's output, byte for byte, across a grid of voices.
 *
 * The golden file `__golden__/adapter-snapshots.json` was written from the adapter AS IT STOOD BEFORE its value
 * resolution moved into `voice/engine/resolve-values.ts`. The move is correct only while this test passes unchanged:
 * the grid is every declared voice type (and none) against fourteen sets of sung readings, including a 1063 Hz [i] the
 * guard fails, a kept one, a reading with no fR2, a Provisional one, and a verdict already stored. Regenerate it only
 * for a ruled change of the forecast, with `UPDATE_ADAPTER_GOLDEN=1`, and say so in the commit.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildVoiceProfileSnapshot } from './analyze-score-adapter';
import { SETS, TYPES } from './adapter-grid';
import { VOWELS } from '$lib/voice/engine/types';

const GOLDEN = fileURLToPath(new URL('./__golden__/adapter-snapshots.json', import.meta.url));

function grid() {
	const out: Record<string, unknown> = {};
	for (const type of TYPES) {
		for (const [name, sung] of Object.entries(SETS)) {
			const a = buildVoiceProfileSnapshot(JSON.parse(JSON.stringify(sung)), undefined, 'golden', undefined, type);
			out[`${type ?? '(undefined)'} | ${name}`] = a;
		}
	}
	return out;
}

describe('the adapter output on the grid is unchanged', () => {
	it('matches the golden file byte for byte', () => {
		const actual = JSON.stringify(grid(), null, 1) + '\n';
		if (process.env.UPDATE_ADAPTER_GOLDEN === '1') writeFileSync(GOLDEN, actual);
		expect(actual).toBe(readFileSync(GOLDEN, 'utf8'));
	});
	it('the grid is the size it says', () => {
		expect(Object.keys(grid()).length).toBe(TYPES.length * Object.keys(SETS).length);
	});
});

/**
 * Lane 162 (Dann 2026-12-16; it replaces lane 68's rule that every sample counts from the first): below all seven core vowels nothing recorded is used,
 * so a set under seven equals its 'none' twin under every type, the voice type's research-based values whole. With all seven, every sampled vowel is used
 * as sampled, flagged sung, and every vowel not sampled is synthesized from her speaker scale, flagged derived.
 */
describe('seven core vowels or none (lane 162)', () => {
	const snap = (sung: Parameters<typeof buildVoiceProfileSnapshot>[0], type: string | undefined) => JSON.parse(JSON.stringify(buildVoiceProfileSnapshot(JSON.parse(JSON.stringify(sung)), undefined, 'golden', undefined, type)));
	const PERSONAL = ['all ten', 'seven', 'bad i kept, seven'];
	it('a set under seven core vowels equals nothing sampled, for every type', () => {
		for (const type of TYPES) for (const [name, sung] of Object.entries(SETS)) if (!PERSONAL.includes(name)) expect(snap(sung, type).snapshot, `${type} | ${name}`).toEqual(snap({}, type).snapshot);
	});
	it('with all seven, sampled values are used as sampled and the rest are synthetic, for every type', () => {
		for (const type of TYPES) {
			for (const name of PERSONAL) {
				const { snapshot } = snap(SETS[name], type);
				for (const v of VOWELS) {
					const own = SETS[name][v];
					const label = `${type} | ${name} | ${v}`;
					if (own) expect([snapshot.fR1[v], snapshot.fR1Source?.[v]], label).toEqual([own.f1, 'sung']);
					else expect(snapshot.fR1Source?.[v], label).toBe('derived');
				}
				expect(snap(SETS[name], type).generic, `${type} | ${name}`).toBe(false);
			}
		}
	});
	it('the synthetic values do not depend on the voice type', () => {
		const bass = snap(SETS.seven, 'bass').snapshot;
		for (const type of TYPES) expect(snap(SETS.seven, type).snapshot.fR1, String(type)).toEqual(bass.fR1);
	});
});
