/**
 * What a search result and a shared link say about Ilya, before anyone opens it.
 *
 * Search engines and link previews read the page as it is served, and many run no scripts, so these tags are written into the
 * served page by `hooks.server.ts` and not by the app. One address can carry only one language, so French has its own: `/fr`
 * serves the same app with French tags, and then opens Ilya at `/` (`routes/fr/+page.ts`).
 *
 * The pictures are 1200 by 630, the size Facebook asks for: `static/share/`, drawn by `scripts/share-pictures/draw.mjs`.
 */
import type { Language } from './i18n';

/** The one public address. The `vercel.app` copies name it as canonical, so search engines count one site. */
export const SITE = 'https://ilya.dannmitton.com';

export const SHARE = {
	en: {
		url: `${SITE}/`,
		locale: 'en_CA',
		title: 'Ilya: sung Russian made easier',
		description:
			'Free, meticulously cited for your verification. Paste a Russian poem or add your score for its IPA transcription, each word’s meaning, and the lyric diction rules.',
		picture: `${SITE}/share/ilya-en.png`,
		pictureAlt: 'Ilya. Sung Russian made easier. Part of a vowel chart, with the vowels [ʌ], [a], and [ɑ].',
	},
	fr: {
		url: `${SITE}/fr`,
		locale: 'fr_CA',
		title: 'Ilya\u00a0: le russe chanté, simplifié',
		description:
			'Préparez un chant russe\u00a0: collez le poème ou ajoutez votre partition pour obtenir la transcription en API, le sens de chaque mot et les règles de diction lyrique, pages à l’appui. Gratuit.',
		picture: `${SITE}/share/ilya-fr.png`,
		pictureAlt: 'Ilya. Le russe chanté, simplifié. Détail d’un espace vocalique, avec les voyelles [ʌ], [a] et [ɑ].',
	},
} as const;

/** The language a served address speaks to a reader that runs no scripts. */
export const languageOfPath = (path: string): Language => (/^\/fr\/?$/.test(path) ? 'fr' : 'en');

const attribute = (text: string): string => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The title and every tag, for the served page's `<head>`. */
export function shareTags(language: Language): string {
	const s = SHARE[language];
	const other = SHARE[language === 'en' ? 'fr' : 'en'];
	const named = (name: string, content: string) => `<meta name="${name}" content="${attribute(content)}" />`;
	const graph = (property: string, content: string) => `<meta property="${property}" content="${attribute(content)}" />`;
	return [
		`<title>${attribute(s.title)}</title>`,
		named('description', s.description),
		`<link rel="canonical" href="${s.url}" />`,
		`<link rel="alternate" hreflang="en" href="${SHARE.en.url}" />`,
		`<link rel="alternate" hreflang="fr" href="${SHARE.fr.url}" />`,
		`<link rel="alternate" hreflang="x-default" href="${SHARE.en.url}" />`,
		graph('og:type', 'website'),
		graph('og:site_name', 'Ilya'),
		graph('og:url', s.url),
		graph('og:locale', s.locale),
		graph('og:locale:alternate', other.locale),
		graph('og:title', s.title),
		graph('og:description', s.description),
		graph('og:image', s.picture),
		graph('og:image:type', 'image/png'),
		graph('og:image:width', '1200'),
		graph('og:image:height', '630'),
		graph('og:image:alt', s.pictureAlt),
		named('twitter:card', 'summary_large_image'),
	].join('\n');
}
