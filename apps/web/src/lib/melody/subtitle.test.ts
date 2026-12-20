import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';
import { fillVoiceType } from '$lib/voice/voiceTypes';
import { profileSubtitle } from './subtitle';

describe('row 166: MELODY\'s subtitle', () => {
	it('a placeholder voice prints the ratified subtitle with the identity line\'s label, EN and FR', () => {
		expect(profileSubtitle({ generic: true, voiceName: 'Voice 1', voiceType: { voiceType: 'baritone' }, language: 'en' })).toBe('Resonance profile: research-based values for a baritone voice. These are not yet your personal resonances.');
		expect(profileSubtitle({ generic: true, voiceName: 'Voice 1', voiceType: { voiceType: 'baritone' }, language: 'fr' })).toBe('Profil de résonances\u00a0: des valeurs fondées sur la recherche pour le type de voix baryton. Ce ne sont pas encore vos résonances personnelles.');
	});
	it('any other voice keeps the two old subtitles', () => {
		expect(profileSubtitle({ generic: false, voiceName: 'Dann', voiceType: { voiceType: 'baritone' }, language: 'en' })).toBe('Resonance profile: a map of Dann\u2019s resonances');
		expect(profileSubtitle({ generic: false, language: 'en' })).toBe('Resonance profile: a map of your voice\u2019s resonances');
		expect(profileSubtitle({ generic: true, voiceName: 'Dann', language: 'en' })).toBe('Resonance profile: a map of Dann\u2019s resonances');
	});
	it('with no value for any vowel the line invites rather than claims a map (lane 171), EN and FR', () => {
		expect(profileSubtitle({ generic: false, noValues: true, language: 'en' })).toBe('Your resonances can appear here. In VOICE, intone your vowels in fry or choose a voice type.');
		expect(profileSubtitle({ generic: false, noValues: true, voiceName: 'Voice 1', language: 'fr' })).toBe('Vos résonances pourront paraître ici. Dans VOIX\u00a0: voyelles en friture ou type de voix.');
		// Values present: the ratified lines stand.
		expect(profileSubtitle({ generic: false, noValues: false, language: 'en' })).toBe('Resonance profile: a map of your voice\u2019s resonances');
	});
	it('a bass who typed their own words still reads "bass": the label is the staff, never the typed text (lane 74, item 3)', () => {
		const o = { generic: true, voiceType: { voiceType: 'bass', voiceTypeSpecific: 'other', voiceTypeOther: 'octaviste' }, language: 'fr' } as const;
		expect(profileSubtitle(o)).toBe('Profil de résonances\u00a0: des valeurs fondées sur la recherche pour le type de voix basse. Ce ne sont pas encore vos résonances personnelles.');
		expect(profileSubtitle({ ...o, voiceType: { ...o.voiceType, voiceTypeOther: 'heldentenor' } })).toBe('Profil de résonances\u00a0: des valeurs fondées sur la recherche pour le type de voix basse. Ce ne sont pas encore vos résonances personnelles.');
	});
	it('the French elision rule, pinned on `fillVoiceType` itself: « de » becomes « d’ » before a vowel letter and stays before a consonant or an h', () => {
		const template = 'une voix type de {voiceType}';
		expect(fillVoiceType(template, 'octaviste', 'fr')).toBe('une voix type d\u2019octaviste');
		expect(fillVoiceType(template, 'heldentenor', 'fr')).toBe('une voix type de heldentenor');
		expect(fillVoiceType(template, 'élève', 'fr')).toContain('type d\u2019élève');
		// Lane 162: the subtitle names « le type de voix {voiceType} », with no « de » to elide.
		expect(fillVoiceType(t('profile.subtitlePlaceholder', 'fr'), 'alto', 'fr')).toContain('le type de voix alto.');
		// English never elides.
		expect(fillVoiceType('a generic {voiceType}', 'octavist', 'en')).toBe('a generic octavist');
	});

});
