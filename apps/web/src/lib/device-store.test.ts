import { afterEach, describe, expect, it, vi } from 'vitest';
import * as device from './device-store';

/** A browser's storage, as a map. */
function kept(): device.KeyStore {
	const map = new Map<string, string>();
	return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => void map.set(key, value) };
}

const refusing: device.KeyStore = {
	getItem: () => { throw new Error('refused'); },
	setItem: () => { throw new Error('refused'); },
};

afterEach(() => vi.unstubAllGlobals());

describe('what this device remembers', () => {
	it('keeps the names singers\' devices already hold', () => {
		expect([device.ACTIVE_TAB_KEY, device.LANGUAGE_KEY, device.NOTATION_PREFS_KEY, device.STRESS_DIACRITICS_KEY]).toEqual(['ilya:activeTab', 'ilya:language', 'ilya:notationPrefs', 'ilya:showStressDiacritics']);
	});

	it('reads back what it kept, and null where nothing was kept', () => {
		vi.stubGlobal('localStorage', kept());
		expect(device.recall('a')).toBeNull();
		expect(device.remember('a', '1')).toBe(true);
		expect(device.recall('a')).toBe('1');
	});

	it('answers quietly where storage refuses, is missing, or throws when it is named', () => {
		expect(device.recall('a', refusing)).toBeNull();
		expect(device.remember('a', '1', refusing)).toBe(false);
		expect(device.recall('a', null)).toBeNull();
		expect(device.remember('a', '1', null)).toBe(false);
		vi.stubGlobal('localStorage', undefined);
		expect(device.browserStore()).toBeNull();
	});
});
