/**
 * Lane 113 (brief A1 r2, items 5 to 9): the walk's text batch, pinned as literals in English and French, so a later edit to any of these
 * strings is a visible choice. Every French string here is RULED by Dann 2026-12-08. The English is a DESK DEFAULT except `voiceIntake.appear.count`
 * and `voiceIntake.topics.stem`, whose English Dann also ruled that day.
 */
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';

const ROWS: [string, string, string][] = [
	// Item 5: "What INSIGHTS shares, and how" opens with a sentence.
	[
		'calib.insights.lede',
		'These answers shape what INSIGHTS comments on and how it presents each comment. Change them anytime.',
		'Ces réponses déterminent ce que les APERÇUS commentent et la façon dont ils présentent chaque commentaire. Modifiez-les à tout moment.'
	],
	// Item 6: a full stop, as its five siblings end.
	['voiceIntake.notSure', 'Not sure.', 'Je ne sais pas.'],
	// Item 7: MELODY's count takes the VOICE pane's verb.
	['profile.statusSetMeasuredSingular', 'Your profile is now set with {count} vowel recorded.', 'Votre profil est maintenant établi, avec {count} voyelle captée.'],
	['profile.statusSetMeasuredPlural', 'Your profile is now set with {count} vowels recorded.', 'Votre profil est maintenant établi, avec {count} voyelles captées.'],
	// Item 8: no "simply".
	[
		'calib.characteristics.lede',
		'These optional values sharpen MELODY and INSIGHTS. Any field can stay blank; where a value is missing, the analysis stays broad for that dimension.',
		'Ces valeurs facultatives précisent le CHANT et les APERÇUS. Tout champ peut rester vide. Là où une valeur manque, l’analyse demeure générale pour cette dimension.'
	],
	// Item 9: no "should". Dann's wording, both languages: a legend that ends with a full stop.
	['voiceIntake.appear.count', 'Choose how many suggestions each comment shows.', 'Choisissez combien de suggestions chaque commentaire affiche.'],
	// Dann reopened it 2026-12-08: the companion legend, in the same form.
	['voiceIntake.topics.stem', 'Choose what you would like INSIGHTS to comment on.', 'Choisissez ce que vous aimeriez que les APERÇUS commentent.']
];

describe('the walk’s text batch (lane 113)', () => {
	for (const [key, en, fr] of ROWS) {
		it(key, () => {
			expect(t(key, 'en')).toBe(en);
			expect(t(key, 'fr')).toBe(fr);
		});
	}
	it('the voice-type picker’s own "Not sure" is another key and keeps its words', () => {
		expect(t('voiceType.type.not-sure', 'en')).toBe('Not sure');
		expect(t('voiceType.type.not-sure', 'fr')).toBe('Je ne sais pas');
	});
});
