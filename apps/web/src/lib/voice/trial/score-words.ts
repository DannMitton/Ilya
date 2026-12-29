/**
 * THE TRIAL (`short-path.ts`): INPUT's own two lines after the first page's Score, in the places and sizes they have after Text (Dann, 2026-12-29
 * 15:13 UTC: "Why can't the interface look the same as text but with. purple perimeter around input?"). The singer's question is "Where does my
 * score go?". NOT RULED: the words. `[…]` is the link that opens the file picker. A phone cannot drop a file, so its line does not say so.
 */
import type { Language } from '$lib/i18n';

const WORDS = {
	en: {
		field: 'Add your score here: a PDF, a photo, or a MusicXML file.',
		mouse: 'Drop it in this box, or [choose a file].',
		phone: 'To add it, [choose a file].'
	},
	fr: {
		field: 'Ajoutez ici votre partition\u00a0: un PDF, une photo ou un fichier MusicXML.',
		mouse: 'Déposez-la dans ce cadre, ou [choisissez un fichier].',
		phone: 'Pour l’ajouter, [choisissez un fichier].'
	}
} as const;

export function scoreWords(language: Language, coarse: boolean): { field: string; caption: string; link: string } {
	const w = WORDS[language];
	const line = coarse ? w.phone : w.mouse;
	return { field: w.field, caption: line.replace(/[[\]]/g, ''), link: line.slice(line.indexOf('[') + 1, line.indexOf(']')) };
}
