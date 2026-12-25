/** The sentence `VoiceTypeHeard.svelte` prints. Pure, so both states are tested without a browser. */
import { t, type Language } from '$lib/i18n';
import { chosenTypeLabel } from './voiceTypes';
import type { Heard } from './engine/type-guess';

/** "mezzo-soprano or tenor", "soprano, mezzo-soprano, or tenor"; « de soprano, de mezzo-soprano ou de ténor » (none of the five begins with a vowel). */
const either = (ids: readonly string[], language: Language): string =>
	new Intl.ListFormat(language, { type: 'disjunction' }).format(ids.map((id) => (language === 'fr' ? 'de ' : '') + (chosenTypeLabel(id, language) ?? '')));

export function heardSentence(heard: Heard, voiceType: string | undefined, language: Language): string {
	return t(heard.kind === 'differs' ? 'voiceType.heard.differs' : 'voiceType.heard.guess', language)
		.replace('{chosen}', () => chosenTypeLabel(voiceType, language) ?? '')
		.replace('{types}', () => either(heard.types, language));
}
