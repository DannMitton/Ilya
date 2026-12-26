import { test, expect } from '@playwright/test';
import { serveBuiltIlya } from './built-ilya';

/* A shared link: what a reader that runs no scripts is served, and what a singer who follows the French one meets. */

/* A cold dev server compiles the app during the first visit, longer than the 5 s an assertion waits. */
const arrived = { timeout: 30_000 };

const language = (page: import('@playwright/test').Page) => page.evaluate(() => document.documentElement.lang);

test('each address serves its own language to a reader that runs no scripts', async ({ request }) => {
	const en = await (await request.get('/')).text();
	const fr = await (await request.get('/fr/')).text();
	expect(en).toContain('<html lang="en">');
	expect(en).toContain('property="og:image" content="https://ilya.dannmitton.com/share/ilya-en.png"');
	expect(fr).toContain('<html lang="fr">');
	expect(fr).toContain('property="og:image" content="https://ilya.dannmitton.com/share/ilya-fr.png"');
	for (const html of [en, fr]) expect(html).not.toContain('%ilya.');
});

test('the French address opens Ilya in French, and French stays', async ({ page }) => {
	await page.goto('/fr');
	await expect(page).toHaveURL('/', arrived);
	await expect(page.getByRole('tab', { name: 'TEXTE' })).toBeVisible(arrived);
	await page.reload();
	await expect(page.getByRole('tab', { name: 'TEXTE' })).toBeVisible(arrived);
	expect(await language(page)).toBe('fr');
});

test('a language the singer chose earlier stands', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('ilya:language', 'en'));
	await page.goto('/fr');
	await expect(page).toHaveURL('/', arrived);
	await expect(page.getByRole('tab', { name: 'Text', exact: true })).toBeVisible();
	expect(await language(page)).toBe('en');
});

test('with no connection, the French address still opens Ilya for a singer who has been here', async ({ context }) => {
	const ilya = await serveBuiltIlya();
	try {
		const page = await context.newPage();
		await page.goto(ilya.url);
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
		await context.setOffline(true);
		await ilya.stop();
		await page.goto(new URL('/fr', ilya.url).href);
		await expect(page).toHaveURL(new URL('/', ilya.url).href, arrived);
		await expect(page.getByRole('tab', { name: 'TEXTE' })).toBeVisible(arrived);
	} finally {
		await ilya.stop();
	}
});
