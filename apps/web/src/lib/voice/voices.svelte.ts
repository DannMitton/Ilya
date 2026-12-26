/**
 * THE SINGER'S VOICES, and the one being worked on: every read of the stored voices, and every write to them, while the app is open. Storage itself is
 * `profileStore.ts`; the capture screens (`CalibrationWizard.svelte`) and the VOICE pane (`seam.ts`) act through this.
 *
 * TWO COPIES OF THE READINGS, on purpose. `profile` is the working copy, and a reading goes into it as it is taken. `save()` writes it into the stored
 * voice, and refuses while an intake is unfinished (Dann 2026-12-16 05:16 UTC), so below seven core vowels the readings last for this visit only.
 */
import type { Pitch } from '@ilya/score-parser';
import type { CalibratedFormant, VoiceCharacteristics, Vowel } from './engine/types';
import { anchorF1sFor, buildPlausibilityEvent, checkPlausibility } from './engine/plausibility';
import { isPersonal } from './engine/sung';
import { voiceLogOn } from './engine/voice-log';
import {
	assignToVoice, duplicateVoice, freeVoiceName, hasAnyReadings, loadStore, newVoiceId, saveStore, touchVoice, voiceAfterDelete,
	type ProfileStore, type ReadinessRecord, type StoredVoice
} from './profileStore';
import { addTake, type TakeRecord } from './takes';
import type { CharacteristicField, OwnAnswers } from './seam';

type Readings = Partial<Record<Vowel, CalibratedFormant>>;

const CHARACTERISTIC_FIELDS: CharacteristicField[] = ['rangeLow', 'rangeHigh', 'tessituraLow', 'tessituraHigh', 'passaggioPrimary', 'passaggioSecondary'];

/**
 * The reading with the guard's verdict beside it. The verdict describes and never demotes: the status comes from the take's own evidence
 * (Dann 2026-11-13, `docs/memory/PRODUCT.md`). With the log on, every take is printed, because how far honest readings fall from the edges is the only
 * evidence for moving them. `sitting` groups one visit's takes in the log.
 */
export function withPlausibility(vowel: Vowel, formant: CalibratedFormant, voiceType: string | undefined, sung: Readings, sitting: string): CalibratedFormant {
	if (formant.source !== 'measured-user') return formant;
	const verdict = checkPlausibility(formant.f1, vowel, voiceType, anchorF1sFor(sung));
	// `false`: no re-prompt is shown; the field stays in the ruled schema.
	if (voiceLogOn()) console.info('[voice] plausibility', JSON.stringify(buildPlausibilityEvent(vowel, formant.f1, verdict, false, sitting, voiceType)));
	return { ...formant, plausibility: verdict.plausibility };
}

export interface VoicesDeps {
	/** The name a voice saved before voices had names is given, once: it is stored, so it does not follow the language. */
	firstName: string;
	/** The name offered for a new voice, without its number, in the page's language now. */
	nameBase: () => string;
	/** Another voice is active: made, chosen, or left standing after a delete. Called before the store is saved. */
	onSwitch: (hasReadings: boolean) => void;
}

export type Voices = ReturnType<typeof createVoices>;

export function createVoices(deps: VoicesDeps) {
	const store = $state<ProfileStore>(loadStore(deps.firstName));
	const active = () => store.voices.find((v) => v.id === store.activeId);
	let profile = $state<Readings>({ ...active()?.formants });
	const sitting = newVoiceId();
	/** The smallest unused number, so a deletion never leads to two voices of one name. */
	const nextDefaultName = () => {
		const names = new Set(store.voices.map((v) => v.name));
		let n = store.voices.length + 1;
		while (names.has(`${deps.nameBase()} ${n}`)) n += 1;
		return `${deps.nameBase()} ${n}`;
	};

	const write = () => void saveStore($state.snapshot(store) as ProfileStore);
	const working = () => $state.snapshot(profile) as Readings;

	/** Change the active voice and save. With no active voice, nothing. */
	function change(fn: (v: StoredVoice) => void) {
		const v = active();
		if (!v) return;
		fn(v);
		write();
	}

	/** Stand on a voice: its readings become the working copy, and the screens follow. */
	function standOn(v: StoredVoice) {
		store.activeId = v.id;
		profile = { ...v.formants };
		deps.onSwitch(hasAnyReadings(profile));
		write();
	}

	function add(v: StoredVoice) {
		store.voices.push(v);
		standOn(v);
	}

	/** Write the working readings into the active voice. Refused while an intake is unfinished, unless the voice already holds a complete profile or is being cleared. */
	function save() {
		const v = active();
		if (!v) return;
		const readings = working();
		if (hasAnyReadings(readings) && !isPersonal(readings) && !isPersonal(v.formants ?? {})) return;
		v.formants = readings;
		v.updatedAt = new Date().toISOString();
		v.calibratedAt = hasAnyReadings(readings) ? v.updatedAt : undefined;
		write();
	}

	return {
		get store() {
			return store;
		},
		get active() {
			return active();
		},
		/** The working readings: what the capture screen and the sheet show. */
		get profile() {
			return profile;
		},
		get nextDefaultName() {
			return nextDefaultName();
		},

		create(name: string) {
			const now = new Date().toISOString();
			add({ id: newVoiceId(), name: freeVoiceName(name, store.voices), createdAt: now, updatedAt: now, formants: {} });
		},
		/** A copy of the active voice with its working readings: a style variant to re-take a few vowels on, or a snapshot to leave alone. */
		duplicate(name: string) {
			const v = active();
			if (v) add(duplicateVoice($state.snapshot(v) as StoredVoice, freeVoiceName(name, store.voices), working()));
		},
		select(id: string) {
			const v = id === store.activeId ? undefined : store.voices.find((x) => x.id === id);
			if (v) standOn(v);
		},
		rename(name: string) {
			change((v) => (v.name = freeVoiceName(name, store.voices, v.id)));
		},
		/** Delete the active voice and stand on its neighbour. The last voice is never deleted: Start over clears it. */
		remove() {
			const at = store.voices.findIndex((v) => v.id === store.activeId);
			if (at === -1 || store.voices.length <= 1) return;
			store.voices.splice(at, 1);
			standOn(voiceAfterDelete(store.voices, at));
		},

		/** The singer's own answers, saved on every change. */
		setOwn(patch: OwnAnswers) {
			change((v) => assignToVoice(v, patch));
		},
		/**
		 * One typed note, saved on every change; `undefined` clears it. With the last one cleared the object goes too, so the voice reads as never described.
		 * A voice type's own starting values would be this same write with the source 'declared-template'; none has a source worth citing yet (§A.34).
		 */
		setCharacteristic(field: CharacteristicField, pitch: Pitch | undefined) {
			change((v) => {
				const next: VoiceCharacteristics = { ...v.characteristics, source: 'manual' };
				if (pitch) next[field] = pitch;
				else delete next[field];
				v.characteristics = CHARACTERISTIC_FIELDS.some((f) => !!next[f]) ? next : undefined;
				touchVoice(v);
			});
		},
		/** The test fry's finding. A voice with no record means "we do not know what the room was like", never "the room was fine". */
		recordReadiness(record: ReadinessRecord) {
			change((v) => {
				v.readiness = record;
				touchVoice(v);
			});
		},
		/** A take's record. It moves no date. */
		recordTake(record: TakeRecord) {
			change((v) => addTake(v, record));
		},

		/** A reading into the working copy, with the guard's verdict, and saved if the profile is complete. Returns it as it now stands. */
		commit(vowel: Vowel, formant: CalibratedFormant): CalibratedFormant {
			const checked = withPlausibility(vowel, formant, active()?.voiceType, profile, sitting);
			profile = { ...profile, [vowel]: checked };
			save();
			return checked;
		},
		/** The working copy returns to what is saved: nothing from an unfinished intake is kept. */
		revert() {
			profile = { ...($state.snapshot(active()?.formants) as Readings | undefined) };
		},
		/** Start over: the active voice's readings and its record of takes go; its name and its answers stay. */
		clearReadings() {
			delete active()?.takes;
			profile = {};
			save();
		}
	};
}
