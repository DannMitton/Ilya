/**
 * backup.ts — what Export everything carries besides songs, and what an import
 * does with it.
 *
 * Ilya 2027, approved by Dann 2026-12-10 ("Proceed" on the privacy statement's
 * finding): an export held songs alone, so the singer's voices, personal
 * glossary, and IPA preferences were lost whenever the browser cleared its
 * storage. All three live in `localStorage`, not in the vault, which is why the
 * song path never reached them. `binder.ts` writes them as schema 2's settings
 * section; this file decides what goes in and what an import does with it.
 *
 * Plain TypeScript with the storage handed in, so every rule here is reachable
 * by a gate (the same reason `exchange.ts` gives for living outside the page).
 *
 * **AN IMPORT ADDS AND NEVER QUIETLY OVERWRITES**, the rule songs already keep:
 * - A voice the device lacks is added. A voice the device holds under the same
 *   id, unchanged, is passed over in silence. One that differs raises the same
 *   three answers a song does (`CollisionAnswer`), and closing the dialog keeps
 *   the device's own.
 * - A glossary word the device lacks is added; where both have the word, the
 *   device's gloss stands. A glossary entry is small and the singer can retype
 *   it, so this asks nothing.
 * - An IPA preference is taken only where this device has never set its own,
 *   so a restore on a new device brings them back and an import on a device in
 *   use changes nothing the singer chose there.
 * The active voice moves only on a device that had no voices before the import.
 *
 * NOTHING HERE THROWS. Every failure is a field on the outcome.
 */
import type { BinderSettings } from './binder';
import type { CollisionAnswer } from './exchange';
import { uniqueName } from './songs';
import { PROFILES_KEY, validVoice, type ProfileStore, type StoredVoice } from '$lib/voice/profileStore';
import { GLOSSARY_KEY, parseGlossary, serializeGlossary } from '$lib/text/glossary';

/** The page's two IPA keys, named once here so the page and the backup cannot drift apart. */
export const NOTATION_PREFS_KEY = 'ilya:notationPrefs';
export const STRESS_DIACRITICS_KEY = 'ilya:showStressDiacritics';

type KeyValue = Pick<Storage, 'getItem' | 'setItem'>;

export interface IpaSettings {
	notationPrefs?: Record<string, boolean>;
	showStressDiacritics?: boolean;
}

function readRaw(storage: KeyValue, key: string): string | null {
	try {
		return storage.getItem(key);
	} catch {
		return null;
	}
}

function readJson(storage: KeyValue, key: string): unknown {
	const raw = readRaw(storage, key);
	if (raw === null) return undefined;
	try {
		return JSON.parse(raw);
	} catch {
		return undefined;
	}
}

/** A voice store as `profileStore.ts` would load it: version 2, valid voices only, an active id that exists. */
function readVoices(value: unknown): ProfileStore | null {
	if (!value || typeof value !== 'object') return null;
	const o = value as Partial<ProfileStore>;
	if (o.version !== 2 || !Array.isArray(o.voices)) return null;
	const voices = o.voices.filter(validVoice);
	const activeId =
		typeof o.activeId === 'string' && voices.some((v) => v.id === o.activeId) ? o.activeId : (voices[0]?.id ?? null);
	return { version: 2, activeId, voices };
}

/** Booleans only: a preference is a switch, and anything else in the file is not one. */
function readIpa(value: unknown): IpaSettings | null {
	if (!value || typeof value !== 'object') return null;
	const o = value as Record<string, unknown>;
	const out: IpaSettings = {};
	if (o.notationPrefs && typeof o.notationPrefs === 'object') {
		const prefs = Object.fromEntries(
			Object.entries(o.notationPrefs as Record<string, unknown>).filter(([, v]) => typeof v === 'boolean'),
		) as Record<string, boolean>;
		if (Object.keys(prefs).length > 0) out.notationPrefs = prefs;
	}
	if (typeof o.showStressDiacritics === 'boolean') out.showStressDiacritics = o.showStressDiacritics;
	return Object.keys(out).length > 0 ? out : null;
}

/**
 * Everything on this device that Export everything carries besides songs, or
 * `undefined` where there is nothing, so a binder of songs alone stays schema 1.
 *
 * Each voice goes in AS STORED, every field kept, takes included: a backup that
 * dropped what it did not recognise would be a lossy copy of the singer's work.
 */
export function collectSettings(storage: KeyValue | undefined): BinderSettings | undefined {
	if (!storage) return undefined;
	const settings: BinderSettings = {};
	const voices = readVoices(readJson(storage, PROFILES_KEY));
	if (voices && voices.voices.length > 0) settings.voices = voices;
	const glossary = parseGlossary(readRaw(storage, GLOSSARY_KEY));
	if (glossary.size > 0) settings.glossary = JSON.parse(serializeGlossary(glossary));
	const ipa = readIpa({
		notationPrefs: readJson(storage, NOTATION_PREFS_KEY),
		showStressDiacritics: readJson(storage, STRESS_DIACRITICS_KEY),
	});
	if (ipa) settings.ipa = ipa;
	return Object.keys(settings).length > 0 ? settings : undefined;
}

/* ── Taking settings in ─────────────────────────────────────────── */

export interface VoiceCollision {
	/** The voice in the file. */
	incoming: StoredVoice;
	/** The voice on this device that shares its id. */
	mine: StoredVoice;
}

export interface SettingsDeps {
	settings: BinderSettings | undefined;
	storage: KeyValue | undefined;
	ask: (collision: VoiceCollision) => Promise<CollisionAnswer>;
	newId: () => string;
}

export interface SettingsOutcome {
	/** Voices the device did not have before: fresh arrivals and kept-both copies. */
	voicesAdded: number;
	/** Voices whose stored version was overwritten by the file's. */
	voicesReplaced: number;
	/** The stored voices changed, so the page owes the voice panel a fresh read. */
	voicesChanged: boolean;
	glossaryAdded: number;
	/** At least one IPA preference was taken from the file. */
	ipaApplied: boolean;
	/** At least one write refused. The singer is told; the rest still ran. */
	failed: boolean;
}

/** JSON with its keys sorted, so two copies of one voice compare equal whatever order their fields were written in. */
function canonical(value: unknown): string {
	return JSON.stringify(value, (_key, v: unknown) =>
		v && typeof v === 'object' && !Array.isArray(v)
			? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
			: v,
	);
}

function write(storage: KeyValue, key: string, value: string): boolean {
	try {
		storage.setItem(key, value);
		return true;
	} catch {
		return false;
	}
}

/**
 * Put a binder's settings onto this device.
 *
 * Voices are handled IN FILE ORDER, one dialog at a time, and each answer is
 * applied before the next is asked, so a "keep both" name is visible to every
 * voice after it. The store is written ONCE, after the last answer, so a
 * dialog closed halfway leaves nothing half-done.
 */
export async function restoreSettings(deps: SettingsDeps): Promise<SettingsOutcome> {
	const outcome: SettingsOutcome = {
		voicesAdded: 0,
		voicesReplaced: 0,
		voicesChanged: false,
		glossaryAdded: 0,
		ipaApplied: false,
		failed: false,
	};
	const { settings, storage } = deps;
	if (!settings) return outcome;
	if (!storage) {
		outcome.failed = true;
		return outcome;
	}

	const incomingVoices = readVoices(settings.voices);
	if (incomingVoices && incomingVoices.voices.length > 0) {
		const store = readVoices(readJson(storage, PROFILES_KEY)) ?? { version: 2 as const, activeId: null, voices: [] };
		const hadVoices = store.voices.length > 0;
		const taken = new Set(store.voices.map((v) => v.name));
		let added = 0;
		let replaced = 0;
		for (const incoming of incomingVoices.voices) {
			const at = store.voices.findIndex((v) => v.id === incoming.id);
			if (at === -1) {
				store.voices.push(incoming);
				taken.add(incoming.name);
				added++;
				continue;
			}
			const mine = store.voices[at];
			if (canonical(mine) === canonical(incoming)) continue;
			let answer: CollisionAnswer;
			try {
				answer = await deps.ask({ incoming, mine });
			} catch {
				// A dialog that failed is not permission to overwrite anything.
				answer = 'mine';
			}
			if (answer === 'mine') continue;
			if (answer === 'take') {
				store.voices[at] = incoming;
				taken.add(incoming.name);
				replaced++;
				continue;
			}
			const name = uniqueName(incoming.name, taken);
			store.voices.push({ ...incoming, id: deps.newId(), name });
			taken.add(name);
			added++;
		}
		if (!hadVoices) {
			store.activeId = store.voices.some((v) => v.id === incomingVoices.activeId)
				? incomingVoices.activeId
				: (store.voices[0]?.id ?? null);
		}
		if (added + replaced > 0) {
			if (write(storage, PROFILES_KEY, JSON.stringify(store))) {
				outcome.voicesAdded = added;
				outcome.voicesReplaced = replaced;
				outcome.voicesChanged = true;
			} else {
				outcome.failed = true;
			}
		}
	}

	if (settings.glossary !== undefined) {
		const incoming = parseGlossary(JSON.stringify(settings.glossary));
		const mine = parseGlossary(readRaw(storage, GLOSSARY_KEY));
		let added = 0;
		for (const [key, gloss] of incoming) {
			if (mine.has(key)) continue;
			mine.set(key, gloss);
			added++;
		}
		if (added > 0) {
			if (write(storage, GLOSSARY_KEY, serializeGlossary(mine))) outcome.glossaryAdded = added;
			else outcome.failed = true;
		}
	}

	const ipa = readIpa(settings.ipa);
	if (ipa) {
		const take = (key: string, value: unknown): void => {
			if (value === undefined || readRaw(storage, key) !== null) return;
			if (write(storage, key, JSON.stringify(value))) outcome.ipaApplied = true;
			else outcome.failed = true;
		};
		take(NOTATION_PREFS_KEY, ipa.notationPrefs);
		take(STRESS_DIACRITICS_KEY, ipa.showStressDiacritics);
	}

	return outcome;
}

/** What to say about voices after an import, on the pattern of `importNoticeKey`: additions only, nothing at zero. */
export function voiceNoticeKey(outcome: SettingsOutcome): { key: string; count: number } | null {
	if (outcome.voicesAdded === 0) return null;
	return {
		key: outcome.voicesAdded === 1 ? 'binder.importedVoiceOne' : 'binder.importedVoiceMany',
		count: outcome.voicesAdded,
	};
}

/** The voice dialog's title name: the device's own voice, the one being asked about (`collisionName`'s rule). */
export function voiceCollisionName(collision: VoiceCollision): string {
	return collision.mine.name;
}
