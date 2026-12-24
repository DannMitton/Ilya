/** DRAFT wording for the IPA keyboard prototype. Nothing here is ruled: every line, and all the French, is Dann's. Moves to `i18n.ts` when it is. */
import type { Language } from '$lib/i18n';

const COPY = {
	open: { en: 'Change this sound', fr: 'Modifier ce son' },
	done: { en: 'Close', fr: 'Fermer' },
	chart: { en: 'All Russian vowels', fr: 'Toutes les voyelles russes' },
	consonants: { en: 'All Russian consonants', fr: 'Toutes les consonnes russes' },
	all: { en: 'All IPA symbols', fr: 'Tous les symboles de l’API' },
	find: { en: 'Find a symbol by name', fr: 'Chercher un symbole par son nom' },
	silent: { en: 'silent', fr: 'muet' },
	like: { en: 'as in', fr: 'comme dans' },
	glide: { en: 'With [j]', fr: 'Avec [j]' },
	long: { en: 'Long', fr: 'Long' },
	back: { en: 'Back to', fr: 'Revenir à' },
	yours: { en: 'Your sound. Ilya reads', fr: 'Votre son. Ilya lit' },
	vowels: { en: 'Vowels', fr: 'Voyelles' },
	others: { en: 'Consonants', fr: 'Consonnes' },
	marks: { en: 'Marks to add', fr: 'Signes à ajouter' },
	alsoOne: { en: 'Change it in 1 other place', fr: 'Modifier à 1 autre endroit' },
	also: { en: 'Change it in {n} other places', fr: 'Modifier à {n} autres endroits' },
} as const;

export const say = (key: keyof typeof COPY, language: Language): string => COPY[key][language];
