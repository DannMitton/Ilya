/**
 * Tests for the voice profile's save reporting (N.27).
 *
 * `saveStore` used to return `void` and swallow every throw, so a full quota
 * refused the voice and the singer was never told. It now returns an
 * `Outcome` and publishes the reason to `profileSave.failure`. These pin each
 * branch, and that it never throws.
 *
 * NO DOM HERE. `apps/web` runs vitest in node, so `window.localStorage` is a
 * fake on `globalThis`. The runes field holds its value under vitest, as
 * `reading-wait.test.ts` relies on. `DOMException` exists in the node test
 * runtime (`library/driver.test.ts` builds one the same way).
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { duplicateVoice, freeVoiceName, hasAnyReadings, readProfileStore, saveStore, touchVoice, usableReadingCount, voiceAfterDelete, type ProfileStore, type StoredVoice } from './profileStore';
import { profileSave } from './profile-save.svelte';

const STORE: ProfileStore = { version: 2, activeId: null, voices: [] };

function stubStorage(setItem: (key: string, value: string) => void) {
	vi.stubGlobal('window', { localStorage: { setItem, getItem: () => null, removeItem: () => {} } });
}

afterEach(() => {
	vi.unstubAllGlobals();
	profileSave.failure = null;
});

describe('saveStore', () => {
	it('returns ok and clears the failure when the write lands', () => {
		profileSave.failure = 'quota-exceeded';
		const written: string[] = [];
		stubStorage((_key, value) => written.push(value));

		expect(saveStore(STORE)).toEqual({ ok: true });
		expect(profileSave.failure).toBeNull();
		expect(written).toHaveLength(1);
	});

	it('reports quota-exceeded when setItem throws a QuotaExceededError', () => {
		stubStorage(() => {
			throw new DOMException('full', 'QuotaExceededError');
		});

		expect(saveStore(STORE)).toEqual({ ok: false, reason: 'quota-exceeded' });
		expect(profileSave.failure).toBe('quota-exceeded');
	});

	it('reports a quota failure by the legacy code 22 too', () => {
		const err = new DOMException('full');
		Object.defineProperty(err, 'code', { value: 22 });
		stubStorage(() => {
			throw err;
		});

		expect(saveStore(STORE)).toEqual({ ok: false, reason: 'quota-exceeded' });
	});

	it('reports write-failed for any other throw, and does not throw itself', () => {
		stubStorage(() => {
			throw new Error('something else');
		});

		expect(() => saveStore(STORE)).not.toThrow();
		expect(saveStore(STORE)).toEqual({ ok: false, reason: 'write-failed' });
		expect(profileSave.failure).toBe('write-failed');
	});

	it('reports write-failed when the store cannot be serialized', () => {
		stubStorage(() => {});
		const circular: any = { version: 2, activeId: null, voices: [] };
		circular.self = circular;

		expect(saveStore(circular)).toEqual({ ok: false, reason: 'write-failed' });
	});

	it('reports no-storage where there is no window', () => {
		// node has no `window`: nothing is stubbed.
		expect(saveStore(STORE)).toEqual({ ok: false, reason: 'no-storage' });
		expect(profileSave.failure).toBe('no-storage');
	});

	it('reports no-storage where localStorage itself throws', () => {
		vi.stubGlobal('window', {
			get localStorage(): Storage {
				throw new Error('blocked');
			},
		});

		expect(saveStore(STORE)).toEqual({ ok: false, reason: 'no-storage' });
	});
});

/* Closing polish lane, step 1 (39-6) counted a reading the guard refused as not usable. Lane 66, Step 5 reverses it (Dann 2026-11-13, `docs/memory/PRODUCT.md`): every sung reading counts. */
describe('readProfileStore (N.204 unit j, F23)', () => {
	const voice = (id: string, formants: unknown) => ({ id, name: id, createdAt: '2026-01-01', updatedAt: '2026-01-01', formants });
	it('leaves out a damaged reading and keeps the voice, its other readings, and all it says', () => {
		const good = { f1: 700, f2: 1200, confidence: 'high', reading: 'captured' };
		const kept = readProfileStore({ version: 2, activeId: 'b', voices: [voice('a', { a: good, i: null, u: { f1: null }, e: 'x', o: { f1: -1 } }), { ...voice('b', {}), voiceType: 'tenor' }] });
		expect(kept!.voices).toEqual([voice('a', { a: good }), { ...voice('b', {}), voiceType: 'tenor' }]);
		expect(kept!.activeId).toBe('b');
	});
	it('drops what is no voice, takes the first where the active one is gone, and refuses another shape', () => {
		expect(readProfileStore({ version: 2, activeId: 'x', voices: [null, { id: 'n' }, voice('a', {})] })).toEqual({ version: 2, activeId: 'a', voices: [voice('a', {})] });
		for (const bad of [null, 'x', {}, { version: 1, voices: [] }, { version: 2 }]) expect(readProfileStore(bad)).toBeNull();
	});
});

describe('usableReadingCount', () => {
	const ok = { f1: 600, confidence: 'high', reading: 'captured', source: 'measured-user' } as const;
	const refused = { f1: 90, confidence: 'high', reading: 'provisional', source: 'measured-user', plausibility: 'implausible' } as const;

	it('counts every sung reading', () => {
		expect(usableReadingCount({})).toBe(0);
		expect(usableReadingCount({ a: ok, e: { ...ok, plausibility: 'plausible' }, i: { ...ok, plausibility: 'unchecked' } })).toBe(3);
	});

	it('counts a reading beyond the reference values, kept or not', () => {
		expect(usableReadingCount({ a: refused, e: refused })).toBe(2);
		expect(usableReadingCount({ a: refused, e: ok })).toBe(2);
		expect(usableReadingCount({ a: { ...refused, plausibilityOverride: true } })).toBe(1);
	});

	it('does not count a stored estimate, or a take with no first resonance', () => {
		expect(usableReadingCount({ a: { ...ok, reading: 'estimated' }, e: { ...ok, f1: 0 }, i: ok })).toBe(1);
	});

	it('differs from hasAnyReadings on a voice whose only stored readings are not sung, on purpose', () => {
		const f = { a: { ...ok, reading: 'estimated' as const } };
		expect(hasAnyReadings(f)).toBe(true);
		expect(usableReadingCount(f)).toBe(0);
	});
});

describe('duplicateVoice (N.204 unit j, D1)', () => {
	const from = {
		id: 'v1', name: 'Anna', createdAt: '2026-01-01', updatedAt: '2026-06-01', calibratedAt: '2026-03-01',
		formants: { a: { f1: 700 } }, voiceType: 'soprano', voiceTypeSpecific: 'other', voiceTypeOther: 'spinto',
		characteristics: { source: 'manual', rangeLow: { step: 'C', octave: 4 } }, intake: { sex: 'female' },
		readiness: { measured: true }, takes: [{ vowel: 'a' }],
	} as unknown as StoredVoice;

	it('keeps everything the singer said about her voice, under a new id and name', () => {
		const copy = duplicateVoice(from, 'Anna, June', from.formants);
		const { id, name, createdAt, updatedAt, takes: _takes, ...kept } = { ...from };
		expect(copy).toMatchObject({ ...kept, name: 'Anna, June' });
		expect(copy.id).not.toBe(id);
		expect([copy.name, copy.createdAt, copy.updatedAt]).not.toEqual([name, createdAt, updatedAt]);
		expect(copy.takes).toBeUndefined();
	});

	it('shares nothing with the voice it was made from', () => {
		const copy = duplicateVoice(from, 'x', { ...from.formants });
		copy.characteristics!.rangeLow!.octave = 2;
		expect(from.characteristics!.rangeLow!.octave).toBe(4);
	});

	it('dates the readings by when they were sung, for a voice saved before that date had its own field', () => {
		const { calibratedAt: _c, ...older } = from;
		expect(duplicateVoice(older as StoredVoice, 'x', from.formants).calibratedAt).toBe('2026-06-01');
	});
});

describe('voices in the list (N.204 unit j, D5, D6, D8)', () => {
	const voices = [{ id: 'a', name: 'Anna' }, { id: 'b', name: 'Anna 2' }, { id: 'c', name: 'Bass' }];
	it('gives a name another voice has the next free number, and leaves a voice its own name', () => {
		expect(freeVoiceName('anna ', voices)).toBe('anna 3');
		expect(freeVoiceName('Tenor', voices)).toBe('Tenor');
		expect(freeVoiceName('Anna', voices, 'a')).toBe('Anna');
	});
	it('stands on the neighbour of a deleted voice', () => {
		expect(voiceAfterDelete(['a', 'c'], 1)).toBe('c');
		expect(voiceAfterDelete(['a', 'b'], 2)).toBe('b');
	});
	it('gives no calibration date to a voice with no readings', () => {
		const v = { id: 'a', name: 'A', createdAt: '2026-01-01', updatedAt: '2026-01-01', formants: {} } as StoredVoice;
		touchVoice(v);
		expect(v.calibratedAt).toBeUndefined();
	});
});
