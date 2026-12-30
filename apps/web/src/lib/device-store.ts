/**
 * WHAT THIS DEVICE REMEMBERS: the names the browser keeps a preference under, and the one safe way to read and write it.
 *
 * The names are wire values. A singer's device already holds them, so a renamed one loses her choice. A preference with a
 * rule of its own keeps its name beside that rule (`PAPER_SIZE_KEY`, `READING_VIEW_KEY`, `OPEN_STATIONS_KEY`); the ones
 * the page and the backup share stand here.
 *
 * A browser can refuse storage (private browsing, a blocked site), and even naming `localStorage` can throw. So `recall`
 * answers null and `remember` does nothing there, and the choice lasts for the visit.
 */
export const ACTIVE_TAB_KEY = 'ilya:activeTab';
export const LANGUAGE_KEY = 'ilya:language';
export const NOTATION_PREFS_KEY = 'ilya:notationPrefs';
export const STRESS_DIACRITICS_KEY = 'ilya:showStressDiacritics';
export const TRANSLATIONS_KEY = 'ilya:showTranslations';

/** The part of `Storage` a preference needs, so a test can hand in a plain object. */
export type KeyStore = Pick<Storage, 'getItem' | 'setItem'>;

/** The browser's `localStorage`, or null where reaching it throws. */
export function browserStore(): KeyStore | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

/** What is kept under `key`, or null where nothing is or storage refuses. */
export function recall(key: string, store: KeyStore | null = browserStore()): string | null {
	try {
		return store?.getItem(key) ?? null;
	} catch {
		return null;
	}
}

/** Keep `value` under `key`. Answers whether it was kept. */
export function remember(key: string, value: string, store: KeyStore | null = browserStore()): boolean {
	try {
		store?.setItem(key, value);
		return store !== null;
	} catch {
		return false;
	}
}
