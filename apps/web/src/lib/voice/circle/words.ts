/**
 * The breathing circle's words, English and French. RULED means by Dann, with the time (UTC, 2026-12-29). APPROVED means as Dann used the
 * whole screen, with all ten vowels recorded: "It seems good to go" (2026-12-30 01:45). The French since 2026-12-29 is Claude's, by Dann's delegation.
 * Words already ruled for the capture screen are read from `i18n.ts` where the screen needs them. `{v}` is the vowel, `{rest}` the vowels not recorded.
 */
import type { Language } from '$lib/i18n';

const WORDS = {
	// RULED 18:08 as the opening's last step, with "about 15 seconds". The ratified take is 20 seconds, so the number here is 20: APPROVED.
	seven: { en: 'Seven vowels', fr: 'Sept voyelles' },
	sitting: { en: 'Record them in one sitting, about 20 seconds each.', fr: 'Captez-les en une seule séance, environ 20 secondes chacune.' },
	// APPROVED: what the press starts, and the one thing the singer keeps through it. Said before the first vowel only.
	first: {
		en: 'Press the circle to begin. Maintain the shape of your vocal tract from the sung vowel through to the fry.',
		fr: 'Appuyez sur le cercle pour commencer. Maintenez la forme de votre conduit vocal, de la voyelle chantée jusqu’à la friture.'
	},
	// APPROVED: one word for each stage.
	breathe: { en: 'Breathe', fr: 'Respirez' },
	sing: { en: 'Sing', fr: 'Chantez' },
	silence: { en: 'Silence', fr: 'Silence' },
	fry: { en: 'Fry', fr: 'Friture' },
	// THE THREE CUES, *Ilya*'s own words: RULED 2026-12-30 01:51 and 01:52, in Dann's order. The French is Claude's, under Dann's delegation. `fry-cues.svelte.ts` says which one a try gets.
	door: { en: 'Make your voice creak, like an old door opening slowly.', fr: 'Faites grincer votre voix, comme une vieille porte qui s’ouvre lentement.' }, // `opening.turnHow` is the same line
	pops: { en: 'Relax your voice until it sounds in separate pops.', fr: 'Relâchez votre voix jusqu’à ce qu’elle sonne en petits claquements distincts.' },
	bubbles: {
		en: 'Stay loose, as if you’re about to speak, and let a little air bubble through, pop by pop.',
		fr: 'Restez souple, comme juste avant de parler, et laissez un peu d’air passer en bulles qui éclatent une à une.'
	},
	// RULED 18:04.
	settle: { en: 'Rest', fr: 'Relâchez' },
	// RULED 17:57.
	plenty: { en: 'That’s plenty.', fr: 'C’est amplement suffisant.' },
	plenty3: {
		en: 'Ilya can calculate the remaining three from the seven you recorded. You can also record {rest} yourself, now or later.',
		fr: 'Ilya peut calculer les trois voyelles restantes à partir des sept que vous avez captées. Vous pouvez aussi capter {rest} vous-même, maintenant ou plus tard.'
	},
	// APPROVED, after the ruled line, for two vowels left and for one.
	plenty2: {
		en: 'Ilya can calculate the remaining two from the seven you recorded. You can also record {rest} yourself, now or later.',
		fr: 'Ilya peut calculer les deux voyelles restantes à partir des sept que vous avez captées. Vous pouvez aussi capter {rest} vous-même, maintenant ou plus tard.'
	},
	plenty1: {
		en: 'Ilya can calculate the remaining one from the seven you recorded. You can also record {rest} yourself, now or later.',
		fr: 'Ilya peut calculer la voyelle restante à partir des sept que vous avez captées. Vous pouvez aussi capter {rest} vous-même, maintenant ou plus tard.'
	},
	// APPROVED.
	ten: { en: 'All ten captured', fr: 'Dix voyelles captées' },
	noFry: { en: 'No fry yet', fr: 'Pas encore de friture' },
	// RULED 2026-12-30 01:03: the test fry was accepted. The French is Claude's, under Dann's delegation of 2026-12-29.
	success: { en: 'Success', fr: 'Réussi' },
	// THE REFUSED TEST FRY: RULED 2026-12-30 02:22.
	notYet: { en: 'Not yet', fr: 'Pas encore' },
	hear: { en: 'Hear an example', fr: 'Écouter un exemple' },
	// Claude's: what the circle's press does, for a screen reader.
	record: { en: 'Record {v}', fr: 'Capter {v}' },
	stop: { en: 'Stop recording {v}', fr: 'Arrêter la prise de {v}' }
} as const satisfies Record<string, Record<Language, string>>;

export type CircleWord = keyof typeof WORDS;

export function say(key: CircleWord, language: Language, vars: Record<string, string> = {}): string {
	return Object.entries(vars).reduce<string>((s, [k, v]) => s.split(`{${k}}`).join(v), WORDS[key][language]);
}
