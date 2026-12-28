/**
 * Runs while the site is built (and in `vite dev`), never for a singer: Ilya is a static site.
 * It writes the served page's language, title, and link preview into `app.html` (`lib/share-tags.ts`).
 */
import type { Handle } from '@sveltejs/kit';
import { languageOfPath, shareTags } from '$lib/share-tags';

export const handle: Handle = ({ event, resolve }) => {
	const language = languageOfPath(event.url.pathname);
	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('%ilya.lang%', () => language).replace('%ilya.share%', () => shareTags(language)),
	});
};
