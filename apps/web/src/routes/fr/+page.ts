/**
 * The French address, for a shared link or a search result: its served page carries French tags (`lib/share-tags.ts`).
 * In the browser it opens Ilya at `/`, in French on a first visit. A language the singer chose earlier stands.
 */
import { browser } from '$app/environment';
import { redirect } from '@sveltejs/kit';
import { LANGUAGE_KEY, recall, remember } from '$lib/device-store';

/** Built as `fr/index.html`, which the host serves at `/fr`. */
export const trailingSlash = 'always';

export const load = (): void => {
	if (!browser) return;
	if (recall(LANGUAGE_KEY) === null) remember(LANGUAGE_KEY, 'fr');
	redirect(307, '/');
};
