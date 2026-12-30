/**
 * backup.test.ts — Ilya 2027: Export everything carries the voices, the
 * personal glossary, and the IPA preferences, and an import brings them back
 * without quietly overwriting anything the device already holds.
 *
 * Weighted, like `exchange.test.ts`, toward the two promises an export makes:
 * the round trip loses nothing, and an older file still reads as it did.
 */
import { describe, it, expect, vi } from 'vitest';
import { buildBinder, readBinder, BINDER_FORMAT, MANIFEST_NAME, type BinderSettings } from './binder';
import { exportBinder } from './exchange';
import {
	collectSettings,
	restoreSettings,
	voiceNoticeKey,
	type VoiceCollision,
} from './backup';
import { NOTATION_PREFS_KEY, STRESS_DIACRITICS_KEY, TRANSLATIONS_KEY } from '$lib/device-store';
import { buildZip, utf8 } from './zip-writer';
import { emptySongRecord } from './types';
import { listZipEntries } from '$lib/reader/zip-reader';
import { PROFILES_KEY, type StoredVoice } from '$lib/voice/profileStore';
import { GLOSSARY_KEY } from '$lib/text/glossary';

const NOW = '2026-12-10T00:00:00.000Z';
const TODAY = '10 December 2026';

function fakeStorage(entries: Record<string, string> = {}) {
	const data = new Map(Object.entries(entries));
	return {
		data,
		getItem: (k: string) => data.get(k) ?? null,
		setItem: (k: string, v: string) => void data.set(k, v),
	};
}

function voice(id: string, over: Partial<StoredVoice> = {}): StoredVoice {
	return {
		id,
		name: `Voice ${id}`,
		createdAt: NOW,
		updatedAt: NOW,
		formants: { a: { f1: 700, f2: 1200, source: 'measured-user' } as never },
		...over,
	};
}

function voicesJson(voices: StoredVoice[], activeId: string | null = voices[0]?.id ?? null): string {
	return JSON.stringify({ version: 2, activeId, voices });
}

const glossaryJson = (rows: [string, string, string, string][]) => JSON.stringify({ version: 1, entries: rows });

/** A device in use: two voices, two glossary words, both IPA switches set. */
function deviceInUse() {
	return fakeStorage({
		[PROFILES_KEY]: voicesJson([voice('v1', { takes: [] }), voice('v2', { voiceType: 'soprano' as never })], 'v2'),
		[GLOSSARY_KEY]: glossaryJson([
			['lemma', 'любить', 'en', 'to love'],
			['form', 'вас', 'fr', 'vous'],
		]),
		[NOTATION_PREFS_KEY]: JSON.stringify({ reducedVowel: true, shcha: false }),
		[STRESS_DIACRITICS_KEY]: 'true',
		[TRANSLATIONS_KEY]: 'false',
	});
}

const never = () => Promise.reject(new Error('no dialog expected'));

describe('collectSettings', () => {
	it('carries every voice as stored, the glossary, and both IPA switches', () => {
		const settings = collectSettings(deviceInUse())!;
		expect((settings.voices as { activeId: string }).activeId).toBe('v2');
		expect((settings.voices as { voices: StoredVoice[] }).voices.map((v) => v.id)).toEqual(['v1', 'v2']);
		expect((settings.voices as { voices: StoredVoice[] }).voices[1].voiceType).toBe('soprano');
		expect((settings.glossary as { entries: unknown[] }).entries).toHaveLength(2);
		expect(settings.ipa).toEqual({ notationPrefs: { reducedVowel: true, shcha: false }, showStressDiacritics: true, showTranslations: false });
	});

	it('is nothing at all on a device with nothing to carry, so the binder stays schema 1', () => {
		expect(collectSettings(fakeStorage())).toBeUndefined();
		expect(collectSettings(undefined)).toBeUndefined();
	});

	it('leaves out what it cannot read rather than carrying damage', () => {
		const storage = fakeStorage({ [PROFILES_KEY]: '{not json', [NOTATION_PREFS_KEY]: '"text"' });
		expect(collectSettings(storage)).toBeUndefined();
	});
});

describe('the binder, schema 2', () => {
	const record = emptySongRecord('song-1', NOW);

	it('a binder of songs alone is still schema 1, with no settings section', async () => {
		const bytes = await buildBinder({ songs: [{ record, source: null, name: 'A' }], appVersion: '2027a', exportedAt: NOW });
		const read = await readBinder(bytes, NOW);
		expect(read.ok && read.manifest.schema).toBe(1);
		expect(read.ok && read.manifest.settings).toBeUndefined();
		expect(read.ok && read.settings).toBeUndefined();
	});

	it('a binder with settings is schema 2 and carries each part back unchanged', async () => {
		const settings = collectSettings(deviceInUse())!;
		const bytes = await buildBinder({ songs: [{ record, source: null, name: 'A' }], appVersion: '2027a', exportedAt: NOW, settings });
		const names = listZipEntries(bytes).map((e) => e.name);
		expect(names).toEqual(['manifest.json', 'songs/song-1/song.json', 'settings/voices.json', 'settings/glossary.json', 'settings/ipa.json']);
		const read = await readBinder(bytes, NOW);
		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(read.manifest.schema).toBe(2);
		expect(read.settings).toEqual(settings);
		expect(read.songs).toHaveLength(1);
	});

	it('reads a binder of settings alone rather than refusing it as empty', async () => {
		const settings: BinderSettings = { glossary: JSON.parse(glossaryJson([['form', 'вас', 'fr', 'vous']])) };
		const read = await readBinder(await buildBinder({ songs: [], appVersion: '2027a', exportedAt: NOW, settings }), NOW);
		expect(read.ok && read.settings).toEqual(settings);
	});

	it('still refuses a binder with neither songs nor settings', async () => {
		const read = await readBinder(await buildBinder({ songs: [], appVersion: '2027a', exportedAt: NOW }), NOW);
		expect(read).toEqual({ ok: false, reason: 'no-songs' });
	});

	it('refuses a schema 2 manifest that names a settings member the file does not hold', async () => {
		const manifest = { format: BINDER_FORMAT, schema: 2, appVersion: '2027a', exportedAt: NOW, songs: [], settings: { voices: 'settings/voices.json' } };
		const zip = await buildZip([{ name: MANIFEST_NAME, data: utf8(JSON.stringify(manifest)), method: 8 }]);
		expect(await readBinder(zip, NOW)).toEqual({ ok: false, reason: 'malformed' });
	});

	it('a schema 1 manifest that names settings is read as songs only, as it always was', async () => {
		const bytes = await buildBinder({ songs: [{ record, source: null, name: 'A' }], appVersion: '2026b', exportedAt: NOW });
		const read = await readBinder(bytes, NOW);
		expect(read.ok && read.settings).toBeUndefined();
	});

	it('Export everything carries the settings and wears the library’s name even above one song', async () => {
		const result = await exportBinder({
			ids: ['song-1'],
			openId: 'song-1',
			openRecord: record,
			load: async () => ({ record }) as never,
			loadSource: async () => null,
			appVersion: '2027a',
			exportedAt: NOW,
			today: TODAY,
			untitled: 'Untitled',
			settings: collectSettings(deviceInUse()),
		});
		expect(result.ok && result.fileName).toBe(`Ilya, ${TODAY}.ilya`);
		const read = await readBinder(result.ok ? result.bytes : new Uint8Array(), NOW);
		expect(read.ok && read.manifest.schema).toBe(2);
	});
});

describe('restoreSettings', () => {
	it('restores everything onto an empty device, the active voice included', async () => {
		const settings = collectSettings(deviceInUse());
		const fresh = fakeStorage();
		const outcome = await restoreSettings({ settings, storage: fresh, ask: never, newId: () => 'new' });
		expect(outcome).toEqual({ voicesAdded: 2, voicesReplaced: 0, voicesChanged: true, glossaryAdded: 2, ipaApplied: true, failed: false });
		expect(collectSettings(fresh)).toEqual(settings);
	});

	it('carries a one-fry profile and an uncertain two-fry one through a binder unchanged, takes included', async () => {
		const one = voice('v1');
		const pair = voice('v2', {
			formants: { i: { f1: 300, f2: 2200, source: 'measured-user', samples: 2, uncertain: true } as never },
			takes: [1, 2, 3].map((fry) => ({ vowel: 'i', fry })) as never,
		});
		const settings = collectSettings(fakeStorage({ [PROFILES_KEY]: voicesJson([one, pair], 'v2') }))!;
		const read = await readBinder(await buildBinder({ songs: [], appVersion: '2027a', exportedAt: NOW, settings }), NOW);
		const fresh = fakeStorage();
		await restoreSettings({ settings: read.ok ? read.settings : undefined, storage: fresh, ask: never, newId: () => 'new' });
		expect(JSON.parse(fresh.data.get(PROFILES_KEY)!).voices).toEqual([one, pair]);
	});

	it('importing the same backup again changes nothing and asks nothing', async () => {
		const device = deviceInUse();
		const before = new Map(device.data);
		const outcome = await restoreSettings({ settings: collectSettings(deviceInUse()), storage: device, ask: never, newId: () => 'new' });
		expect(outcome).toEqual({ voicesAdded: 0, voicesReplaced: 0, voicesChanged: false, glossaryAdded: 0, ipaApplied: false, failed: false });
		expect(device.data).toEqual(before);
	});

	it('adds a new voice without moving the device’s active one', async () => {
		const device = deviceInUse();
		const settings = { voices: { version: 2, activeId: 'v9', voices: [voice('v9')] } };
		const outcome = await restoreSettings({ settings, storage: device, ask: never, newId: () => 'new' });
		expect(outcome.voicesAdded).toBe(1);
		const stored = JSON.parse(device.data.get(PROFILES_KEY)!);
		expect(stored.activeId).toBe('v2');
		expect(stored.voices.map((v: StoredVoice) => v.id)).toEqual(['v1', 'v2', 'v9']);
	});

	describe('a voice that differs from the device’s own', () => {
		const changed = () => ({ voices: { version: 2, activeId: 'v1', voices: [voice('v1', { updatedAt: '2026-12-11T00:00:00.000Z', formants: {} })] } });

		it('asks, naming both, and Keep mine changes nothing', async () => {
			const device = deviceInUse();
			const before = device.data.get(PROFILES_KEY);
			const ask = vi.fn(async (_c: VoiceCollision) => 'mine' as const);
			const outcome = await restoreSettings({ settings: changed(), storage: device, ask, newId: () => 'new' });
			expect(ask).toHaveBeenCalledTimes(1);
			expect(ask.mock.calls[0][0].mine.id).toBe('v1');
			expect(ask.mock.calls[0][0].incoming.updatedAt).toBe('2026-12-11T00:00:00.000Z');
			expect(outcome.voicesChanged).toBe(false);
			expect(device.data.get(PROFILES_KEY)).toBe(before);
		});

		it('Take the one in this file replaces it in place', async () => {
			const device = deviceInUse();
			const outcome = await restoreSettings({ settings: changed(), storage: device, ask: async () => 'take', newId: () => 'new' });
			expect(outcome).toMatchObject({ voicesAdded: 0, voicesReplaced: 1, voicesChanged: true });
			const stored = JSON.parse(device.data.get(PROFILES_KEY)!);
			expect(stored.voices.map((v: StoredVoice) => v.id)).toEqual(['v1', 'v2']);
			expect(stored.voices[0].formants).toEqual({});
		});

		it('Keep both adds a copy with its own id and a numbered name', async () => {
			const device = deviceInUse();
			const outcome = await restoreSettings({ settings: changed(), storage: device, ask: async () => 'both', newId: () => 'v-copy' });
			expect(outcome.voicesAdded).toBe(1);
			const stored = JSON.parse(device.data.get(PROFILES_KEY)!);
			expect(stored.voices.map((v: StoredVoice) => [v.id, v.name])).toEqual([
				['v1', 'Voice v1'],
				['v2', 'Voice v2'],
				['v-copy', 'Voice v1 (2)'],
			]);
		});

		it('a dialog that fails keeps the device’s own', async () => {
			const device = deviceInUse();
			const before = device.data.get(PROFILES_KEY);
			await restoreSettings({ settings: changed(), storage: device, ask: never, newId: () => 'new' });
			expect(device.data.get(PROFILES_KEY)).toBe(before);
		});
	});

	it('adds glossary words the device lacks and keeps the device’s gloss where both have the word', async () => {
		const device = deviceInUse();
		const settings = {
			glossary: JSON.parse(glossaryJson([
				['lemma', 'любить', 'en', 'to adore'],
				['lemma', 'сон', 'en', 'dream'],
			])),
		};
		const outcome = await restoreSettings({ settings, storage: device, ask: never, newId: () => 'new' });
		expect(outcome.glossaryAdded).toBe(1);
		const rows = JSON.parse(device.data.get(GLOSSARY_KEY)!).entries;
		expect(rows).toContainEqual(['lemma', 'любить', 'en', 'to love']);
		expect(rows).toContainEqual(['lemma', 'сон', 'en', 'dream']);
	});

	it('takes an IPA preference only where the device has never set its own', async () => {
		const settings = { ipa: { notationPrefs: { reducedVowel: false, geminate: true }, showStressDiacritics: false } };
		const device = deviceInUse();
		expect((await restoreSettings({ settings, storage: device, ask: never, newId: () => 'n' })).ipaApplied).toBe(false);
		expect(device.data.get(STRESS_DIACRITICS_KEY)).toBe('true');
		const fresh = fakeStorage();
		expect((await restoreSettings({ settings, storage: fresh, ask: never, newId: () => 'n' })).ipaApplied).toBe(true);
		expect(JSON.parse(fresh.data.get(NOTATION_PREFS_KEY)!)).toEqual({ reducedVowel: false, geminate: true });
		expect(fresh.data.get(STRESS_DIACRITICS_KEY)).toBe('false');
	});

	it('ignores what is not a valid voice, glossary row, or switch', async () => {
		const settings = {
			voices: { version: 2, activeId: null, voices: [{ id: 'x' }, voice('ok')] },
			glossary: { version: 1, entries: [['bad'], ['form', 'вас', 'de', 'Sie']] },
			ipa: { notationPrefs: { shcha: 'yes' }, showStressDiacritics: 1, showTranslations: 'no' },
		};
		const fresh = fakeStorage();
		const outcome = await restoreSettings({ settings, storage: fresh, ask: never, newId: () => 'n' });
		expect(outcome).toEqual({ voicesAdded: 1, voicesReplaced: 0, voicesChanged: true, glossaryAdded: 0, ipaApplied: false, failed: false });
		expect(JSON.parse(fresh.data.get(PROFILES_KEY)!).activeId).toBe('ok');
	});

	it('reports a refused write and does not claim the voices arrived', async () => {
		const full = { getItem: () => null, setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } };
		const outcome = await restoreSettings({ settings: collectSettings(deviceInUse()), storage: full, ask: never, newId: () => 'n' });
		expect(outcome).toEqual({ voicesAdded: 0, voicesReplaced: 0, voicesChanged: false, glossaryAdded: 0, ipaApplied: false, failed: true });
	});

	it('a file with no settings, as every file before Ilya 2027 is, changes nothing', async () => {
		const device = deviceInUse();
		const before = new Map(device.data);
		const outcome = await restoreSettings({ settings: undefined, storage: device, ask: never, newId: () => 'n' });
		expect(outcome.voicesChanged || outcome.failed || outcome.ipaApplied).toBe(false);
		expect(device.data).toEqual(before);
	});
});

describe('voiceNoticeKey', () => {
	const base = { voicesReplaced: 0, voicesChanged: true, glossaryAdded: 0, ipaApplied: false, failed: false };
	it('says nothing at zero, then one key for one and another for more', () => {
		expect(voiceNoticeKey({ ...base, voicesAdded: 0 })).toBeNull();
		expect(voiceNoticeKey({ ...base, voicesAdded: 1 })).toEqual({ key: 'binder.importedVoiceOne', count: 1 });
		expect(voiceNoticeKey({ ...base, voicesAdded: 3 })).toEqual({ key: 'binder.importedVoiceMany', count: 3 });
	});
});
