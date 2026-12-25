/**
 * notices.test.ts — N.67 step 6, the sweep.
 *
 * Design §4's failure handling is a set of rules about WHEN a sentence is
 * true, and every one of them lives in `notices.ts` for the reason the door's
 * rules live in `songs.ts`: runes are inert under this suite
 * (`docs/memory/ENVIRONMENT.md`), so a rule written in `+page.svelte` is a rule
 * no gate can reach.
 *
 * The two rules worth the most here are the ones a careless build gets wrong.
 * The eviction notice must appear ONCE PER DEVICE, which means a second boot
 * must be silent. And the partial-loss notice must not greet a first-time
 * singer with news of a loss they never had.
 */
import { describe, it, expect } from 'vitest';
import {
	bootNotices,
	EVICTION_NOTICE_KEY,
	fillNotice,
	markEvictionNoticeShown,
	refusedSaveNotices,
	saveNotice,
	type PointerState,
} from './notices';
import type { KeyValueStore } from './driver';

function fakeStore(seed: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
	const data = { ...seed };
	return {
		data,
		getItem: (key: string) => data[key] ?? null,
		setItem: (key: string, value: string) => {
			data[key] = value;
		},
		removeItem: (key: string) => {
			delete data[key];
		},
	};
}

const HEALTHY: PointerState = { stored: true, found: true, songCount: 3 };

function keys(lines: { key: string }[]): string[] {
	return lines.map((line) => line.key);
}

const boot = (over: Partial<Parameters<typeof bootNotices>[0]>, store: KeyValueStore | null = fakeStore()) =>
	bootNotices({ loadFailure: null, persisted: true, pointer: HEALTHY, ...over }, store);

describe('the eviction notice, once per device', () => {
	it('appears in the library when the origin is not persistent, and stays due until it has been in sight', () => {
		const store = fakeStore();
		expect(keys(boot({ persisted: false }, store).library)).toEqual(['storage.evictionRisk']);
		expect(store.data[EVICTION_NOTICE_KEY]).toBeUndefined();
		expect(keys(boot({ persisted: false }, store).library)).toEqual(['storage.evictionRisk']);

		markEvictionNoticeShown(store);
		expect(boot({ persisted: false }, store).library).toEqual([]);
	});

	it('stays quiet where the origin IS persistent, where the browser will not say, and where there is no song to lose', () => {
		expect(boot({ persisted: true }).library).toEqual([]);
		expect(boot({ persisted: null }).library).toEqual([]);
		expect(boot({ persisted: false, pointer: { stored: false, found: true, songCount: 0 } }).library).toEqual([]);
	});

	it('waits for another visit under a song Ilya can’t read', () => {
		expect(boot({ persisted: false, loadFailure: 'read-failed' }).library).toEqual([]);
	});

	it('repeats rather than vanishes when there is nowhere to keep the flag', () => {
		markEvictionNoticeShown(null);
		expect(keys(boot({ persisted: false }, null).library)).toEqual(['storage.evictionRisk']);
	});
});

describe('no storage at all', () => {
	it('waits for the first refused save, when there is work to lose, and says it once', () => {
		expect(boot({ loadFailure: 'no-storage', persisted: false, pointer: { stored: true, found: false, songCount: 2 } })).toEqual({ overPage: [], library: [] });
		expect(keys(refusedSaveNotices({ saveFailure: 'no-storage', profileSaveFailure: null, reading: { persisted: null } }))).toEqual(['storage.none']);
	});

	it('does not fire merely because the vault refused', () => {
		// The app falls back to localStorage when IndexedDB will not open, and
		// localStorage keeps a song perfectly well. Saying "nothing can be saved"
		// there would be a lie.
		expect(boot({ loadFailure: 'malformed' })).toEqual({ overPage: [], library: [] });
	});
});

describe('the partial-loss oddity', () => {
	it('fires when a stored pointer names a song the vault does not hold', () => {
		const lines = bootNotices(
			{ loadFailure: null, persisted: true, pointer: { stored: true, found: false, songCount: 2 } },
			fakeStore(),
		).overPage;

		expect(keys(lines)).toEqual(['storage.partialLoss']);
	});

	it('stays quiet on a pointer this boot minted', () => {
		const lines = bootNotices(
			{ loadFailure: null, persisted: true, pointer: { stored: false, found: false, songCount: 2 } },
			fakeStore(),
		).overPage;

		expect(lines).toEqual([]);
	});

	it('stays quiet on an empty vault, because a wipe and a first visit look the same', () => {
		// Design §4's own honesty: a wiped origin is indistinguishable from a
		// first visit. With no other song to prove the vault works, the absence
		// of this one is a guess, and a singer who opened Ilya once and typed
		// nothing must not be told their songs are gone.
		const lines = bootNotices(
			{ loadFailure: null, persisted: true, pointer: { stored: true, found: false, songCount: 0 } },
			fakeStore(),
		).overPage;

		expect(lines).toEqual([]);
	});
});

describe('what a failed save says', () => {
	it('appends the figures where the browser gave numbers', () => {
		const lines = saveNotice('quota-exceeded', { usage: 1024 * 1024, quota: 1024 * 1024 * 1024, persisted: true });

		// `formatBytes` keeps one decimal below ten, so exactly one mebibyte reads
		// "1.0 MB". Asserted as it actually renders rather than as it reads in
		// prose: the figure the singer sees is the thing under test.
		expect(lines).toEqual([
			{ key: 'storage.quotaFull' },
			{ key: 'storage.quotaNumbers', args: ['1.0 MB', '1.0 GB'] },
		]);
	});

	it('says nothing about size where the browser would not say', () => {
		// "Storage: undefined of undefined used" is worse than a notice that says
		// nothing about size at all.
		expect(saveNotice('quota-exceeded', { persisted: null })).toEqual([{ key: 'storage.quotaFull' }]);
		expect(saveNotice('quota-exceeded', { usage: 5, persisted: null })).toEqual([{ key: 'storage.quotaFull' }]);
	});

	it('keeps the generic sentence for a write that refused for any other reason', () => {
		expect(saveNotice('write-failed', { persisted: null })).toEqual([{ key: 'storage.saveFailed.generic' }]);
	});

	it('says nothing at all when nothing failed', () => {
		expect(saveNotice(null, { persisted: null })).toEqual([]);
	});
});

describe('a refused save, the song’s or the voice profile’s (N.27)', () => {
	const REAL: { persisted: boolean | null; usage?: number; quota?: number } = {
		persisted: null,
		usage: 5_000_000,
		quota: 10_000_000,
	};

	it('says the quota sentence once, with the figures, when only the voice hit the quota', () => {
		const lines = refusedSaveNotices({
			saveFailure: null,
			reading: REAL,
			profileSaveFailure: 'quota-exceeded',
		});

		expect(keys(lines)).toEqual(['storage.quotaFull', 'storage.quotaNumbers']);
	});

	it('says the quota sentence once when the song and the voice both hit it', () => {
		const lines = refusedSaveNotices({
			saveFailure: 'quota-exceeded',
			reading: REAL,
			profileSaveFailure: 'quota-exceeded',
		});

		expect(keys(lines)).toEqual(['storage.quotaFull', 'storage.quotaNumbers']);
	});

	it('leaves the lines unchanged for write-failed and no-storage, which have no ratified sentence for the voice', () => {
		for (const reason of ['write-failed', 'no-storage'] as const) {
			const without = refusedSaveNotices({ saveFailure: null, profileSaveFailure: null, reading: REAL });
			const withVoice = refusedSaveNotices({
				saveFailure: null,
				reading: REAL,
				profileSaveFailure: reason,
			});
			expect(withVoice).toEqual(without);
			expect(withVoice).toEqual([]);
		}
	});
});

describe('filling the slots', () => {
	it('fills every %s in order, which one replace() call does not', () => {
		expect(fillNotice('Storage: %s of %s used.', ['1 MB', '1 GB'])).toBe('Storage: 1 MB of 1 GB used.');
	});

	it('leaves a string with no slots alone', () => {
		expect(fillNotice('Nothing can be saved in this browsing mode.')).toBe(
			'Nothing can be saved in this browsing mode.',
		);
	});
});
