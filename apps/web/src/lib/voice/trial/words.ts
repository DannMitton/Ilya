/**
 * DRAFT words of the trial (`short-path.ts`), English and French. NOT RULED by Dann, so they stay out of `i18n.ts`, which holds ruled words.
 * `{v}` is the vowel. *Ilya* is set in italic by the screen.
 */
import type { Language } from '$lib/i18n';

const WORDS = {
	mark: { en: 'Trial. The wording is a draft.', fr: 'Essai. Le texte est provisoire.' },
	title: { en: 'Your resonance profile', fr: 'Votre profil de résonances' },
	profile: {
		en: 'A map of your voice’s resonances. MELODY and INSIGHTS use it to show how a song fits your voice.',
		fr: 'Une carte des résonances de votre voix. Le CHANT et les APERÇUS s’en servent pour montrer comment une pièce convient à votre voix.'
	},
	what: {
		en: 'Ilya finds your resonances in vocal fry: a low, creaky sound that is gentle on the voice.',
		fr: 'Ilya trouve vos résonances dans la friture vocale\u00a0: un son grave et grésillant, doux pour la voix.'
	},
	play: { en: 'Hear an example', fr: 'Écouter un exemple' },
	playSub: { en: '[i] sung, then [i] in fry', fr: '[i] chanté, puis [i] en friture' },
	stopPlay: { en: 'Stop the example', fr: 'Arrêter l’exemple' },
	standIn: { en: 'Stand-in: a computer sound, until a singer’s recording takes its place.', fr: 'Son provisoire, fait par ordinateur, en attendant l’enregistrement d’une voix.' },
	describe: { en: 'Read a description of the example', fr: 'Lire la description de l’exemple' },
	description: {
		en: 'First, [i] is sung on a low note for two seconds. After a silence, [i] returns in fry: the pitch is gone, and you hear separate, crackling pulses.',
		fr: 'D’abord, [i] est chanté dans le grave pendant deux secondes. Après un silence, [i] revient en friture\u00a0: la hauteur a disparu, et on entend des impulsions distinctes, qui crépitent.'
	},
	seven: { en: 'Seven vowels, one at a time, in one sitting. Each takes about 15 seconds:', fr: 'Sept voyelles, une à la fois, dans la même séance. Chacune prend environ 15 secondes\u00a0:' },
	tryFry: { en: 'Try vocal fry', fr: 'Essayer la friture vocale' },
	mic: {
		en: 'Your browser will ask to use your microphone. Ilya measures the fry, then erases the sound on your device.',
		fr: 'Votre navigateur vous demandera l’accès au microphone. Ilya mesure la friture, puis efface le son sur votre appareil.'
	},
	turn: { en: 'Your turn: a vocal fry', fr: 'À vous\u00a0: une friture vocale' },
	how: { en: 'Let your voice sink until it creaks, then sustain the creak.', fr: 'Laissez descendre votre voix jusqu’au grésillement, puis prolongez-le.' },
	listening: { en: 'Ilya is listening.', fr: 'Ilya écoute.' },
	noFry: { en: 'Ilya hasn’t heard a vocal fry yet.', fr: 'Ilya n’a pas encore entendu de friture vocale.' },
	noFryHow: {
		en: 'Listen to the example, then let your voice sink below your lowest note, without pushing.',
		fr: 'Écoutez l’exemple, puis laissez votre voix descendre sous votre note la plus grave, sans pousser.'
	},
	vowels: { en: 'Your vowels', fr: 'Vos voyelles' },
	count: { en: '{n} of 7', fr: '{n} sur 7' },
	next: { en: 'Next up, {v}.', fr: 'Au tour de {v}.' },
	breathe: { en: 'Breathe in.', fr: 'Inspirez.' },
	sing: { en: 'Sing {v} on a low or middle note.', fr: 'Chantez {v} dans le grave ou le médium.' },
	shape: { en: 'Stop. Maintain that shape, silently.', fr: 'Arrêtez. Maintenez cette forme, en silence.' },
	fry: { en: 'Now {v} in vocal fry.', fr: 'Maintenant, {v} en friture vocale.' },
	takeNoFry: { en: 'Ilya heard no vocal fry at the end of that take.', fr: 'Ilya n’a pas entendu de friture vocale à la fin de cette prise.' },
	takeNoFryHow: {
		en: 'Listen to the example. When the fry comes, let your voice sink below your lowest note, without pushing.',
		fr: 'Écoutez l’exemple. Au moment de la friture, laissez votre voix descendre sous votre note la plus grave, sans pousser.'
	},
	start: { en: 'Start {v}', fr: 'Commencer {v}' },
	again: { en: 'Record {v} again', fr: 'Refaire {v}' },
	core: { en: 'The seven core vowels', fr: 'Les sept voyelles de base' },
	later: { en: 'For later', fr: 'Pour plus tard' }
} as const satisfies Record<string, Record<Language, string>>;

export type TrialWord = keyof typeof WORDS;
export const TRIAL_WORDS: Record<TrialWord, Record<Language, string>> = WORDS;

export function say(key: TrialWord, language: Language, vars: Record<string, string | number> = {}): string {
	return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), TRIAL_WORDS[key][language]);
}
