/** What a search result and a shared link show: both languages complete, and the pictures the size the tags say. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { t } from './i18n';
import { SHARE, SITE, languageOfPath, shareTags } from './share-tags';

const at = (path: string) => new URL(`../../${path}`, import.meta.url);

describe('the share tags', () => {
	it.each(['en', 'fr'] as const)('carry the ruled title, and a picture 1200 by 630 (%s)', (language) => {
		expect(SHARE[language].title).toBe(t('app.title', language));
		const png = readFileSync(at(`static${SHARE[language].picture.slice(SITE.length)}`));
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
		const tags = shareTags(language);
		expect(tags).toContain(`<link rel="canonical" href="${SHARE[language].url}" />`);
		expect(tags).toContain(`<meta property="og:image" content="${SHARE[language].picture}" />`);
		expect(tags).toContain('<meta property="og:image:width" content="1200" />');
	});

	it('speak French at /fr alone', () => {
		expect(['/fr', '/fr/', '/', '/french', '/notation-font-lab'].map(languageOfPath)).toEqual(['fr', 'fr', 'en', 'en', 'en']);
	});

	it('have their two places in app.html, once each', () => {
		const html = readFileSync(at('src/app.html'), 'utf8');
		for (const place of ['%ilya.lang%', '%ilya.share%']) expect(html.split(place)).toHaveLength(2);
		expect(html).not.toContain('<title>');
	});
});
