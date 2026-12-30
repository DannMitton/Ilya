/**
 * The breathing circle's words, English and French. RULED means by Dann, with the time (UTC, 2026-12-29); the rest are DRAFTS, so nothing here is in `i18n.ts` yet.
 * Words already ruled for the capture screen are read from `i18n.ts` where the screen needs them. `{v}` is the vowel, `{rest}` the vowels not recorded.
 */
import type { Language } from '$lib/i18n';

const WORDS = {
	// RULED 18:08 as the opening's last step, with "about 15 seconds". The ratified take is 20 seconds, so the number here is 20: NOT RULED yet.
	seven: { en: 'Seven vowels', fr: 'Sept voyelles' },
	sitting: { en: 'Record them in one sitting, about 20 seconds each.', fr: 'Captez-les en une seule séance, environ 20 secondes chacune.' },
	// DRAFT: what the press starts, and the one thing the singer keeps through it. Said before the first vowel only.
	first: {
		en: 'Press the circle to begin. Maintain the shape of your vocal tract from the sung vowel through to the fry.',
		fr: 'Appuyez sur le cercle pour commencer. Maintenez la forme de votre conduit vocal, de la voyelle chantée jusqu’à la friture.'
	},
	// DRAFTS: one word for each stage.
	breathe: { en: 'Breathe', fr: 'Respirez' },
	sing: { en: 'Sing', fr: 'Chantez' },
	silence: { en: 'Silence', fr: 'Silence' },
	fry: { en: 'Fry', fr: 'Friture' },
	// RULED 18:08 as the opening's line; its use here, under a fry that hasn't come, is a draft.
	sink: { en: 'Let your voice sink until it creaks.', fr: 'Laissez descendre votre voix jusqu’au grésillement.' },
	// RULED 18:04.
	settle: { en: 'Rest', fr: 'Relâchez' },
	// RULED 17:57.
	plenty: { en: 'That’s plenty.', fr: 'C’est amplement suffisant.' },
	plenty3: {
		en: 'Ilya can calculate the remaining three from the seven you recorded. You can also record {rest} yourself, now or later.',
		fr: 'Ilya peut calculer les trois voyelles restantes à partir des sept que vous avez captées. Vous pouvez aussi capter {rest} vous-même, maintenant ou plus tard.'
	},
	// DRAFTS, after the ruled line, for two vowels left and for one.
	plenty2: {
		en: 'Ilya can calculate the remaining two from the seven you recorded. You can also record {rest} yourself, now or later.',
		fr: 'Ilya peut calculer les deux voyelles restantes à partir des sept que vous avez captées. Vous pouvez aussi capter {rest} vous-même, maintenant ou plus tard.'
	},
	plenty1: {
		en: 'Ilya can calculate the remaining one from the seven you recorded. You can also record {rest} yourself, now or later.',
		fr: 'Ilya peut calculer la voyelle restante à partir des sept que vous avez captées. Vous pouvez aussi capter {rest} vous-même, maintenant ou plus tard.'
	},
	// DRAFTS.
	ten: { en: 'All ten captured', fr: 'Dix voyelles captées' },
	noFry: { en: 'No fry yet', fr: 'Pas encore de friture' },
	noFryHow: { en: 'Let your voice sink gently below your lowest note.', fr: 'Laissez descendre doucement votre voix sous votre note la plus grave.' },
	// RULED 2026-12-30 01:03: the test fry was accepted. The French is Claude's, under Dann's delegation of 2026-12-29.
	success: { en: 'Success', fr: 'Réussi' },
	// THE REFUSED TEST FRY: DRAFTS, both before Dann (2026-12-30). Nothing else reads these two, so the ruled words go here and nowhere else.
	notYet: { en: 'Not yet', fr: 'Pas encore' },
	notYetHow: { en: 'Let your voice sink gently below your lowest note.', fr: 'Laissez descendre doucement votre voix sous votre note la plus grave.' },
	hear: { en: 'Hear an example', fr: 'Écouter un exemple' },
	// DRAFTS: what the circle's press does, for a screen reader.
	record: { en: 'Record {v}', fr: 'Capter {v}' },
	stop: { en: 'Stop recording {v}', fr: 'Arrêter la prise de {v}' }
} as const satisfies Record<string, Record<Language, string>>;

export type CircleWord = keyof typeof WORDS;

export function say(key: CircleWord, language: Language, vars: Record<string, string> = {}): string {
	return Object.entries(vars).reduce<string>((s, [k, v]) => s.split(`{${k}}`).join(v), WORDS[key][language]);
}
