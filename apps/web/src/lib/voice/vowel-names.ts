import type { Vowel } from '$lib/voice/engine/types';
import { fill } from '$lib/phrasing';
import { t, type Language } from '$lib/i18n';

// Each vowel's name in words, for button labels and what a screen reader says: read aloud, [ɪ] and [ɨ] both come out as "ee".
// The names are Mitton (2020, §4.6)'s; [i] is Dann's 'cardinal-i' (Cardinal Vowel 1), and [o] and [u], which have no name there,
// keep the plain letter. The capture screen and the wizard both read them here, so a vowel is called one thing.
export const spokenName = (g: Vowel, lang: Language): string => t(`vowel.name.${g}`, lang);
export const spoken = (g: Vowel, lang: Language): string =>
	fill(t('vowel.spoken', lang), { name: spokenName(g, lang) });
