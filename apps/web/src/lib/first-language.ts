import type { Language } from './i18n';

/**
 * THE FIRST VISIT'S LANGUAGE (phone fixes, lane 148, fix 7; Dann 2026-12-14). With no saved `ilya:language`, a device
 * whose browser prefers French opens Ilya in French. The browser's list is read in order, and the first entry whose
 * primary subtag is `fr` or `en` decides: `['de-CH', 'fr-CA', 'en']` opens in French, `['en-GB', 'fr']` in English.
 * Nothing is saved, so a saved choice always wins and this rule only ever speaks on a visit that has none.
 */
export function firstLanguage(saved: string | null, preferred: readonly string[] | undefined): Language {
	if (saved === 'en' || saved === 'fr') return saved;
	for (const tag of preferred ?? []) {
		const primary = tag.split('-')[0].toLowerCase();
		if (primary === 'fr' || primary === 'en') return primary;
	}
	return 'en';
}
