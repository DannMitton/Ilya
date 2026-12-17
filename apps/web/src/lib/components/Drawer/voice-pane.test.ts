import { describe, expect, it } from 'vitest';
import { paneSentence, paneState, recordDoorKey, showVowelSpaceDoor, typeControlLabel, voiceTypeRowHeader, type PaneState } from './voice-pane';
import { t } from '$lib/i18n';
import { assignToVoice, type StoredVoice } from '$lib/voice/profileStore';
import { withTier1 } from '$lib/voice/voiceTypes';
import { CORE_VOWELS } from '$lib/voice/engine/sung';
import type { Vowel } from '$lib/voice/engine/types';

/**
 * Lane 162 (Dann 2026-12-16): a profile is hers once all seven core vowels are recorded; below seven the pane speaks for the voice type
 * she chose. `core` is the number of core vowels recorded (the first `core` of the seven); `synthetic` the hard vowels not yet recorded.
 */
const S = (usable: number, voiceType?: string, core = usable === 0 ? 0 : Math.min(usable, 7), synthetic: Vowel[] = []) => ({ usable, core: CORE_VOWELS.slice(0, core), voiceType, restWorkedOut: false, synthetic });

describe('the pane’s sentence states, English and French (lane 162, RATIFIED 2026-12-16)', () => {
	const cases: [string, ReturnType<typeof S>, PaneState, string, string][] = [
		['nothing recorded, no type', S(0), 'none', 'Record the seven core vowels, and Ilya builds your resonance profile. Or choose a voice type, and Ilya uses research-based values for the voice type you chose.', 'Captez les sept voyelles de base, et Ilya établit votre profil de résonances. Ou choisissez un type de voix, et Ilya utilise des valeurs fondées sur la recherche pour le type de voix que vous avez choisi.'],
		['a chosen type', S(0, 'bass'), 'typed-generic', 'Ilya is using research-based values for a bass voice. Record the seven core vowels to make your findings your own.', 'Ilya utilise des valeurs fondées sur la recherche pour le type de voix basse. Captez les sept voyelles de base pour que vos constats reposent sur votre propre voix.'],
		['Not sure', S(0, 'not-sure'), 'not-sure', 'Not knowing is a fine answer. Record the seven core vowels in vocal fry, and Ilya works from your own voice, which also gives you information as you work out your own voice type. Or choose a voice type, and Ilya uses research-based values for it.', 'Ne pas savoir est une réponse valable. Captez les sept voyelles de base en friture vocale, et Ilya travaille à partir de votre propre voix, ce qui vous donne aussi des informations pendant que vous cernez votre propre type de voix. Ou choisissez un type de voix, et Ilya utilise des valeurs fondées sur la recherche pour celui-ci.'],
		['seven core, three synthesized', S(7, 'bass', 7, ['ɨ', 'ɪ', 'ʌ']), 'some-fills', 'Your profile is built from your seven core vowels. From those seven, Ilya synthesizes [ɨ], [ɪ], and [ʌ] until you record them too.', 'Votre profil est établi à partir de vos sept voyelles de base. À partir de celles-ci, Ilya synthétise [ɨ], [ɪ] et [ʌ] jusqu’à ce que vous les captiez aussi.'],
		['seven core, one synthesized', S(9, 'bass', 7, ['ɨ']), 'some-fills', 'Your profile is built from your seven core vowels. From those seven, Ilya synthesizes [ɨ] until you record it too.', 'Votre profil est établi à partir de vos sept voyelles de base. À partir de celles-ci, Ilya synthétise [ɨ] jusqu’à ce que vous la captiez aussi.'],
		['ten recorded', S(10, 'bass', 7), 'all', 'You have recorded all ten vowels. Your resonance profile is complete.', 'Vous avez capté les dix voyelles. Votre profil de résonances est complet.']
	];
	for (const [name, input, state, en, fr] of cases) {
		it(name, () => {
			expect(paneState(input)).toBe(state);
			expect(paneSentence(input, 'en')).toBe(en);
			expect(paneSentence(input, 'fr')).toBe(fr);
		});
	}
	it('names the type she chose, for all eight types (contralto, countertenor, and bass-baritone by their own names)', () => {
		expect(paneSentence(S(0, 'contralto'), 'en')).toBe('Ilya is using research-based values for a contralto voice. Record the seven core vowels to make your findings your own.');
		expect(paneSentence(S(0, 'countertenor'), 'en')).toContain('for a countertenor voice.');
		expect(paneSentence(S(0, 'bass-baritone'), 'en')).toContain('for a bass-baritone voice.');
		expect(paneSentence(S(0, 'mezzo-soprano'), 'fr')).toContain('pour le type de voix mezzo-soprano.');
		for (const id of ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass']) expect(paneState(S(0, id)), id).toBe('typed-generic');
	});
	it('below seven core vowels nothing recorded is used: the sentence is the chosen type’s, at any count', () => {
		for (const n of [1, 3, 6]) {
			expect(paneState(S(n, 'bass', n)), String(n)).toBe('typed-generic');
			expect(paneState(S(n, undefined, n)), String(n)).toBe('none');
			expect(paneState(S(n, 'not-sure', n)), String(n)).toBe('not-sure');
		}
		expect(paneState(S(10, 'bass', 6))).toBe('typed-generic');
	});
	it('an id this build does not know reads as no type', () => {
		expect(paneState(S(0, 'castrato'))).toBe('none');
	});
	it('no sentence carries an unfilled placeholder or a borrowing line', () => {
		for (const [, input] of cases) for (const l of ['en', 'fr'] as const) {
			expect(paneSentence(input, l)).not.toMatch(/[{}]/);
			expect(paneSentence(input, l)).not.toMatch(/The field has not yet published|La recherche n’a pas encore publié/);
		}
	});
});

describe('the doors', () => {
	it('the door to recording: first door below seven, "Carry on" from seven to nine, "again" at ten', () => {
		expect(t(recordDoorKey(0), 'en')).toBe('Record your vowels');
		expect(t(recordDoorKey(6), 'en')).toBe('Record your vowels');
		expect(t(recordDoorKey(7), 'en')).toBe('Carry on recording');
		expect(t(recordDoorKey(9), 'en')).toBe('Carry on recording');
		expect(t(recordDoorKey(10), 'en')).toBe('Record a vowel again');
		expect(t(recordDoorKey(10), 'fr')).toBe('Capter de nouveau une voyelle');
	});
	it('"Your vowel space" shows for a stored reading or one of the eight types with research-based values, and not otherwise', () => {
		expect(showVowelSpaceDoor(true, undefined)).toBe(true);
		for (const type of ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass']) expect(showVowelSpaceDoor(false, type), type).toBe(true);
		for (const type of [undefined, '', 'not-sure', 'castrato']) expect(showVowelSpaceDoor(false, type), String(type)).toBe(false);
		expect(showVowelSpaceDoor(true, 'not-sure')).toBe(true);
	});
});

describe('the voice type control’s label', () => {
	it('prints the type, "Not sure" by its own name, and nothing when no type is stored', () => {
		expect(typeControlLabel({ voiceType: 'bass' }, 'en')).toBe('Bass');
		expect(typeControlLabel({ voiceType: 'not-sure' }, 'en')).toBe('Not sure');
		expect(typeControlLabel({ voiceType: 'not-sure' }, 'fr')).toBe('Je ne sais pas');
		expect(typeControlLabel({}, 'en')).toBeUndefined();
	});
	it('the pane’s control and Welcome store the same voice type', () => {
		const base = { id: 'v', name: 'x', createdAt: 'a', updatedAt: 'a', formants: {} } as StoredVoice;
		const welcome = { ...base } as StoredVoice;
		const pane = { ...base } as StoredVoice;
		assignToVoice(welcome, { voiceType: 'tenor' }); // `VoiceTypeFirst` through `setOwn`
		assignToVoice(pane, withTier1({}, 'tenor')); // `VoiceTypeIntake` through `setOwn`
		expect(pane.voiceType).toBe(welcome.voiceType);
		expect(pane.voiceTypeSpecific).toBe(welcome.voiceTypeSpecific);
	});
});

/** Lane 113 (brief A1 r2 item 1, DESK DEFAULT): the row keeps its name and shows the type as its state. Literals, so the pin does not share code with the function it pins. */
describe('the voice type row: its name, and the type as its state', () => {
	it('a chosen type: "Voice type", and the type at the right', () => {
		expect(voiceTypeRowHeader({ voiceType: 'bass' }, 'en')).toEqual({ label: 'Voice type', status: 'Bass' });
		expect(voiceTypeRowHeader({ voiceType: 'bass' }, 'fr')).toEqual({ label: 'Type de voix', status: 'Basse' });
		expect(voiceTypeRowHeader({ voiceType: 'mezzo-soprano', voiceTypeSpecific: 'coloratura-mezzo' }, 'fr')).toEqual({ label: 'Type de voix', status: 'Mezzo-soprano colorature' });
		expect(voiceTypeRowHeader({ voiceType: 'not-sure' }, 'en')).toEqual({ label: 'Voice type', status: 'Not sure' });
	});
	it('no type: the state asks for one', () => {
		expect(voiceTypeRowHeader(undefined, 'en')).toEqual({ label: 'Voice type', status: 'Choose a voice type' });
		expect(voiceTypeRowHeader({}, 'fr')).toEqual({ label: 'Type de voix', status: 'Choisir un type de voix' });
	});
	it('an Other value: printed as typed, at any length', () => {
		expect(voiceTypeRowHeader({ voiceType: 'bass', voiceTypeSpecific: 'other', voiceTypeOther: 'Seriöser baß' }, 'en')).toEqual({ label: 'Voice type', status: 'Seriöser baß' });
		const long = 'Basse chantante, profonde et très sombre';
		expect(long.length).toBe(40);
		expect(voiceTypeRowHeader({ voiceType: 'bass', voiceTypeSpecific: 'other', voiceTypeOther: long }, 'fr').status).toBe(long);
	});
});
