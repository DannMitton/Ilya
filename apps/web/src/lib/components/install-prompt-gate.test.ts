/**
 * The install banner's line for Chrome on iPhone (QUEUE row 100).
 *
 * A TEXT TEST, NOT A RENDER. It reads `InstallPrompt.svelte` as source, the
 * way `settle-field.test.ts` reads `SavedNote.svelte`, because `apps/web` runs
 * vitest with no DOM. The Playwright run in the row 100 report is the render.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';

const source = readFileSync(new URL('./InstallPrompt.svelte', import.meta.url), 'utf8');

describe('InstallPrompt: Chrome on iOS', () => {
	it('says the two lines Dann ratified (2026-11-09 23:14), English then French', () => {
		expect([t('install.iosChrome', 'en'), t('install.iosChrome', 'fr')]).toEqual([
			'In Chrome, tap the <strong>Share</strong> button at the right inside the address bar, tap <strong>View More</strong>, then choose <strong>Add to Home Screen</strong>.',
			'Dans Chrome, appuyez sur le bouton <strong>Partager</strong>, à droite dans la barre d’adresse, puis sur <strong>Afficher plus</strong>, et choisissez <strong>Sur l’écran d’accueil</strong>.',
		]);
	});

	/* Closing polish lane, step 3 (Amendment 6): the glyph is added by the component, not written into the strings. */
	it('draws the Safari line for Safari and the Chrome line for Chrome, with the glyph aria-hidden after the first Share', () => {
		expect(source).toContain("withGlyph(T(isChrome ? 'install.iosChrome' : 'install.iosSafari'))");
		expect(source).toMatch(/<svg viewBox="0 0 24 24" aria-hidden="true"/);
		expect(source).toContain("html.replace('</strong>', `</strong>${SHARE_GLYPH}`)");
		expect(source).toMatch(/stroke="currentColor"/);
		expect(source).toMatch(/width:1em;height:1em/);
		for (const key of ['install.iosChrome', 'install.iosSafari']) for (const language of ['en', 'fr'] as const) expect(t(key, language)).not.toContain('<svg');
	});
});
