/**
 * Voice profile persistence, v2: multiple named voices.
 *
 * v1 (2026-07-11, same day): a single profile per device, built on Kimi's
 * gate that the profile-ready main-pane state must not ship before the
 * profile survives a reload. v2 (Claude-Kimi-Dann consensus, 2026-07-11,
 * same session) widens it to a flat list of named voices, one active at a
 * time, serving three cases with one mechanism: a guest on someone's
 * device (a guest is just a new voice, no guest concept anywhere), style
 * variants of one singer (a duplicate you re-take a few vowels on), and
 * progress snapshots (a duplicate you leave alone; the quiet date orders
 * it). Migration: an existing v1 profile becomes the first named voice
 * with its readings intact, and the v1 key is retired.
 *
 * What is stored per voice: only what was actually sung (direct samples).
 * Derived Estimated previews are display-only, recomputed from the same
 * derive() on render, never persisted — the standing single-source-of-
 * formulae rule (Mitton 2020 §5.3.3) unchanged.
 *
 * localStorage, client-side only (the app is adapter-static with SSR off,
 * but every entry point guards for a missing window so svelte-check and
 * any future SSR pass stay clean). `saveStore` REPORTS: it returns an
 * `Outcome` and publishes the reason to `profile-save.svelte.ts`, so the
 * drawer can say when a full quota refused the voice (N.27). Every other
 * function degrades: a private-browsing window or a corrupt entry gives an
 * empty store and the session lives on in memory. Persistence must never
 * throw into the calibration UI, and `saveStore` never does.
 *
 * Shape note: the engine schema's VoiceProfile (engine/types.ts) declares
 * calibratedFormants as a complete Record<Vowel, CalibratedFormant>, which
 * a partial in-progress profile cannot satisfy. This store persists its
 * own versioned shape; reconciling the two is recorded for the pending
 * engine-spec version bump (the Ilya2006B / three-tier error contract
 * bump already queued).
 */
import type { IntakeAnswers } from '@ilya/score-parser';
import type { TakeRecord } from './takes';
import type { Vowel, CalibratedFormant, VoiceCharacteristics, VoiceType } from './engine/types';
import type { FryRangeVerdict } from './engine/readiness';
import { isSung } from './engine/sung';
import type { Outcome } from '$lib/library/types';
import { profileSave } from './profile-save.svelte';

/**
 * What the readiness gate found at the moment this voice was calibrated (item
 * 1.4a: "add the room-monitor toast recorded in the profile's provenance").
 *
 * This is provenance, not a reading: it says what the room and the throwaway
 * fry were like when the vowels below were sampled, so a Markup page printed
 * from this voice can say so rather than implying laboratory conditions. Every
 * field distinguishes "measured" from "not measured"; nothing here stands in
 * for an absent measurement.
 */
export interface ReadinessRecord {
	/** ISO 8601, when the gate ran. */
	measuredAt: string;
	/** False when the gate abstained outright, e.g. no microphone was reachable. */
	measured: boolean;
	/** Room SNR over the engine's [100, 4000] Hz band, dB. `null` = not measured. */
	roomSnrDb: number | null;
	/**
	 * True only when a measured room reading warranted the room-monitor toast.
	 * An abstention is never lively; see `readiness.ts`.
	 */
	roomLively: boolean;
	/** The throwaway fry's inter-pulse rate, Hz. `null` = not recovered. */
	fryRateHz: number | null;
	/** The verdict against the published 20-80 Hz band. */
	fryRange: FryRangeVerdict;
}

// These names predate N.174 and stay: a singer's saved voices are stored under
// them, and renaming a stored key loses them (ARCHITECTURE.md, invariant 10).
const KEY_V1 = 'shane.profile.v1';
const KEY = 'shane.profiles.v2';
/** The stored key, for `library/backup.ts`, which carries the store into an export and back. */
export const PROFILES_KEY = KEY;

export interface StoredVoice {
	id: string;
	/** Free-text, never empty (the UI's empty-name guard enforces this). */
	name: string;
	/** ISO 8601. Shown as the quiet secondary date in the switcher list. */
	createdAt: string;
	/** ISO 8601; refreshed on every write: readings, characteristics, intake, voice type. */
	updatedAt: string;
	/**
	 * ISO 8601; refreshed only when the readings are written (`persist()` in the
	 * wizard). Insights prints it as "calibrated {date}", so declaring a voice
	 * type or typing a range does not move the calibration date (desk, 2026-09-30).
	 * Optional and additive: a voice saved before it falls back to `updatedAt`.
	 */
	calibratedAt?: string;
	/** Direct samples only; derived previews are never stored. */
	formants: Partial<Record<Vowel, CalibratedFormant>>;
	/**
	 * The singer's self-declared voice type (Kimi's standing ruling: a
	 * routing key to Bozeman value-sets and template pre-fill, never a
	 * label imposed on the singer). Optional and additive — voices saved
	 * before the Q5 build simply lack it, and validVoice() deliberately
	 * does not require it (same version-2 shape, no migration).
	 */
	voiceType?: VoiceType;
	/**
	 * Voice type slice A (Dann, 2026-09-30): `voiceType` above holds the Tier 1
	 * id (`voiceTypes.ts`); these two hold the optional finer choice, a Tier 2
	 * id or `'other'`, and the singer's own text for Other. Optional and
	 * additive, the same discipline as voiceType; validVoice() does not
	 * require them.
	 */
	voiceTypeSpecific?: string;
	voiceTypeOther?: string;
	/**
	 * Typed range/tessitura/passaggio (Kimi's Q5 ruling, 2026-07-13).
	 * Optional and additive, same discipline as voiceType: absent on
	 * voices that skipped the wizard's Voice characteristics phase, and
	 * analyzeScore falls back to permissive defaults when it is missing
	 * or incomplete.
	 */
	characteristics?: VoiceCharacteristics;
	/**
	 * The readiness gate's record for this voice (item 1.4a). Optional and
	 * additive, the same discipline as voiceType and characteristics: voices
	 * saved before the gate measured simply lack it, `validVoice()` deliberately
	 * does not require it, and its absence means "we do not know what the room
	 * was like", never "the room was fine".
	 */
	readiness?: ReadinessRecord;
	/**
	 * N.172: the singer's answers to the Insights intake. Optional and additive,
	 * the same discipline as the fields above: stored because they are the
	 * singer's own statements (CONTRACT §6), and absent means never answered,
	 * which reads as every question skipped.
	 */
	intake?: IntakeAnswers;
	/**
	 * N.199 Step 5 (written for every singer since Step 8): a record of the takes on the new capture screen, 50 a vowel, oldest dropped
	 * (`takes.ts`). Optional and additive, the same discipline as the fields above. Start over clears it; a full store drops it
	 * before it refuses the profile (`saveStore`).
	 */
	takes?: TakeRecord[];
}

/** Voice type slice A: the three fields the voice-type intake writes together. */
export type VoiceTypeChoice = Pick<StoredVoice, 'voiceType' | 'voiceTypeSpecific' | 'voiceTypeOther'>;

/**
 * Writes the singer's own statements (the intake, the voice type) into a
 * stored voice and refreshes `updatedAt`, as every other write does. A field
 * given as `undefined` is removed, so a cleared answer stores nothing.
 */
export function assignToVoice(v: StoredVoice, patch: Partial<VoiceTypeChoice & Pick<StoredVoice, 'intake'>>): void {
	for (const [k, value] of Object.entries(patch) as [keyof typeof patch, unknown][]) {
		if (value === undefined) delete v[k];
		else (v as unknown as Record<string, unknown>)[k] = value;
	}
	touchVoice(v);
}

/**
 * Refreshes `updatedAt` after a write that is not a reading. A voice saved
 * before `calibratedAt` existed first keeps its last date as its calibration
 * date, so its first edit does not move the date Insights prints.
 */
export function touchVoice(v: StoredVoice): void {
	if (hasAnyReadings(v.formants)) v.calibratedAt ??= v.updatedAt;
	v.updatedAt = new Date().toISOString();
}

export interface ProfileStore {
	version: 2;
	activeId: string | null;
	voices: StoredVoice[];
}

/**
 * Whether a working profile holds any reading at all.
 *
 * LIFTED here from CalibrationWizard.svelte by N.73 S3, unchanged. It decides
 * which phase the wizard opens on. It no longer decides what the drawer's voice
 * anchor says: the anchor follows `usableReadingCount`, which counts sung readings
 * (a stored estimate, or a take with no first resonance, is not one). The wizard keeps
 * this wider test on purpose, so that a singer whose stored readings are all of that
 * kind still opens on the summary, where each can be retaken. The two differ by
 * design (desk default, 2026-11-12).
 */
export function hasAnyReadings(f: Partial<Record<Vowel, CalibratedFormant>>): boolean {
	return Object.keys(f).length > 0;
}

/**
 * How many of a working profile's readings the app uses: every sung reading
 * (`isSung`, `voice/engine/sung.ts`). The plausibility verdict takes no part: a
 * reading beyond Ilya's reference values counts as a kept one does (lane 66).
 * The pane's sentence, its doors, and the Voice band's state line print it.
 * The wizard does not use it (see `hasAnyReadings`).
 */
export function usableReadingCount(f: Partial<Record<Vowel, CalibratedFormant>>): number {
	return Object.values(f).filter(isSung).length;
}

/**
 * A copy of a voice: a style variant to re-take a few vowels on, or a snapshot to leave alone.
 *
 * Everything the singer said about her voice comes with it (its type, range, comfortable zone, passaggi, and
 * intake answers), with the date the readings were taken. `formants` is given apart because the wizard's working
 * readings can be ahead of the stored ones. The record of takes stays with the voice they were made on.
 */
export function duplicateVoice(from: StoredVoice, name: string, formants: StoredVoice['formants']): StoredVoice {
	const now = new Date().toISOString();
	const { takes: _takes, ...kept } = structuredClone(from);
	return { ...kept, id: newVoiceId(), name, formants, createdAt: now, updatedAt: now, calibratedAt: from.calibratedAt ?? from.updatedAt };
}

/** The name, or the name with the first free number after it where another voice already has it ("Anna 2"), so no two rows read alike. */
export function freeVoiceName(name: string, voices: readonly Pick<StoredVoice, 'id' | 'name'>[], own?: string): string {
	const same = (n: string) => voices.some((v) => v.id !== own && v.name.trim().toLocaleLowerCase() === n.trim().toLocaleLowerCase());
	let free = name.trim();
	for (let n = 2; same(free); n++) free = `${name.trim()} ${n}`;
	return free;
}

/** The voice to stand on once the one at `at` is deleted: the next in the list, or the last where it was the last. */
export function voiceAfterDelete<T>(left: readonly T[], at: number): T {
	return left[Math.min(at, left.length - 1)];
}

/** A collision-safe id; crypto.randomUUID with a time-random fallback. */
export function newVoiceId(): string {
	try {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			return crypto.randomUUID();
		}
	} catch {
		// fall through to the fallback
	}
	return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function storage(): Storage | undefined {
	try {
		if (typeof window === 'undefined') return undefined;
		return window.localStorage;
	} catch {
		// Accessing localStorage itself can throw under some privacy settings.
		return undefined;
	}
}

function emptyStore(): ProfileStore {
	return { version: 2, activeId: null, voices: [] };
}

export function validVoice(v: unknown): v is StoredVoice {
	if (!v || typeof v !== 'object') return false;
	const o = v as StoredVoice;
	return (
		typeof o.id === 'string' &&
		typeof o.name === 'string' &&
		o.name.length > 0 &&
		typeof o.createdAt === 'string' &&
		typeof o.updatedAt === 'string' &&
		typeof o.formants === 'object' &&
		o.formants !== null
	);
}

/**
 * The saved store, migrating a v1 single profile when present (it becomes
 * the first named voice, `migratedName`, readings intact; the v1 key is
 * removed). Returns an empty store when nothing valid is saved.
 */
export function loadStore(migratedName: string): ProfileStore {
	const s = storage();
	if (!s) return emptyStore();
	try {
		const raw = s.getItem(KEY);
		if (raw) {
			const parsed = JSON.parse(raw) as ProfileStore;
			if (parsed && parsed.version === 2 && Array.isArray(parsed.voices)) {
				const voices = parsed.voices.filter(validVoice);
				const activeId =
					typeof parsed.activeId === 'string' && voices.some((v) => v.id === parsed.activeId)
						? parsed.activeId
						: (voices[0]?.id ?? null);
				return { version: 2, activeId, voices };
			}
			// A malformed v2 entry reads as "no store"; fall through.
		}
		// Migration path: a v1 single profile becomes the first named voice.
		const rawV1 = s.getItem(KEY_V1);
		if (rawV1) {
			const parsedV1 = JSON.parse(rawV1) as {
				version?: number;
				savedAt?: string;
				formants?: Partial<Record<Vowel, CalibratedFormant>>;
			};
			if (
				parsedV1 &&
				parsedV1.version === 1 &&
				typeof parsedV1.formants === 'object' &&
				parsedV1.formants !== null
			) {
				const now = new Date().toISOString();
				const migrated: ProfileStore = {
					version: 2,
					activeId: null,
					voices: [
						{
							id: newVoiceId(),
							name: migratedName,
							createdAt: parsedV1.savedAt ?? now,
							updatedAt: parsedV1.savedAt ?? now,
							formants: parsedV1.formants
						}
					]
				};
				migrated.activeId = migrated.voices[0].id;
				try {
					s.setItem(KEY, JSON.stringify(migrated));
					s.removeItem(KEY_V1);
				} catch {
					// If the write fails the migration still serves this session.
				}
				return migrated;
			}
		}
		return emptyStore();
	} catch {
		return emptyStore();
	}
}

/**
 * Write the whole store. Overwrites the previous save. Never throws.
 *
 * The outcome is also published to `profileSave.failure` (null on success), so
 * a caller that ignores the return value, as the wizard's `persistStore` does,
 * still lets the drawer say when the write refused. On a failure the in-memory
 * session store stands.
 */
export function saveStore(store: ProfileStore): Outcome {
	let outcome = write(store);
	// N.199 Step 5: the take record is the first thing a full store gives up, before it refuses the singer's profile.
	if (!outcome.ok && outcome.reason === 'quota-exceeded' && store.voices.some((v) => v.takes?.length)) {
		for (const v of store.voices) delete v.takes;
		outcome = write(store);
	}
	profileSave.failure = outcome.ok ? null : outcome.reason;
	return outcome;
}

function write(store: ProfileStore): Outcome {
	const s = storage();
	if (!s) return { ok: false, reason: 'no-storage' };
	try {
		s.setItem(KEY, JSON.stringify(store));
		return { ok: true };
	} catch (err) {
		// The same test as `reasonFor` in `library/driver.ts`, copied rather than
		// imported so the voice folder does not depend on the vault's driver.
		return {
			ok: false,
			reason: err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)
				? 'quota-exceeded'
				: 'write-failed',
		};
	}
}
