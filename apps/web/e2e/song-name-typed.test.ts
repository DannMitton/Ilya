/** A song's name grows with the words typed by hand, and stops the moment the singer names it. Typed key by key: `.fill()` arrives whole and hid the fault. */
import { expect, test, type Page } from '@playwright/test';
import { expandStation } from './helpers';

const names = async (page: Page): Promise<string[]> => {
	await expandStation(page, 'Repertoire');
	return (await page.locator('.song-open').allInnerTexts()).map((s) => s.trim());
};
const field = (page: Page) => page.locator('textarea.text-input');

async function start(page: Page): Promise<void> {
	await page.addInitScript(() => localStorage.setItem('ilya:welcomeSeen', '1'));
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}

test('a poem typed slowly names its song by its first words, and the name is stored', async ({ page }) => {
	await start(page);
	await field(page).click();
	await page.keyboard.type('На заре ты её не буди', { delay: 200 });
	await expect.poll(async () => (await names(page)).join('|')).toContain('На заре ты её');
	await page.waitForTimeout(1500);
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	expect((await names(page)).join('|')).toContain('На заре ты её');
});

test('a name the singer chose stays while she goes on typing', async ({ page }) => {
	await start(page);
	await field(page).click();
	await page.keyboard.type('На заре', { delay: 60 });
	await names(page);
	await page.locator('.song-row.is-open .song-btn').first().click();
	await page.keyboard.press('ControlOrMeta+a');
	await page.keyboard.type('На заре');
	await page.keyboard.press('Enter');
	await expandStation(page, 'Input');
	await field(page).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.type(' ты её не буди', { delay: 60 });
	await page.waitForTimeout(500);
	const listed = (await names(page)).join('|');
	expect(listed).toContain('На заре');
	expect(listed).not.toContain('ты её');
});

/** The page closes and comes back, as a reload does, once the song so far is stored. */
async function comeBack(page: Page): Promise<void> {
	await page.waitForTimeout(1500);
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await expandStation(page, 'Input');
	await field(page).click();
	await page.keyboard.press('ControlOrMeta+End');
}

test('a page closed in the middle of the first words goes on with the name', async ({ page }) => {
	await start(page);
	await field(page).click();
	await page.keyboard.type('На зар', { delay: 60 });
	await comeBack(page);
	await page.keyboard.type('е ты её не буди', { delay: 60 });
	await expect.poll(async () => (await names(page)).join('|')).toContain('На заре ты её');
});

test('a name the singer chose is still hers after a reload, in the very words Ilya used', async ({ page }) => {
	await start(page);
	await field(page).click();
	await page.keyboard.type('На заре', { delay: 60 });
	await names(page);
	await page.locator('.song-row.is-open .song-btn').first().click();
	await page.keyboard.press('ControlOrMeta+a');
	await page.keyboard.type('На заре');
	await page.keyboard.press('Enter');
	await comeBack(page);
	await page.keyboard.type(' ты её не буди', { delay: 60 });
	await page.waitForTimeout(500);
	const listed = (await names(page)).join('|');
	expect(listed).toContain('На заре');
	expect(listed).not.toContain('ты её');
});

test('songs already named by one letter have their whole name after the next opening', async ({ page }) => {
	await start(page);
	await field(page).click();
	await page.keyboard.type('Выхожу один я на дорогу', { delay: 40 });
	await page.waitForTimeout(1500);
	await page.goto('/manifest.webmanifest').catch(() => {}); // away from the app, so no open song writes its own name back
	await page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((r) => { const q = indexedDB.open('ilya-library'); q.onsuccess = () => r(q.result); });
		await new Promise<void>((r) => {
			const tx = db.transaction('songs', 'readwrite');
			const all = tx.objectStore('songs').getAll();
			all.onsuccess = () => all.result.forEach((s) => tx.objectStore('songs').put({ ...s, name: 'В' }));
			tx.oncomplete = () => r();
		});
		db.close();
		localStorage.removeItem('ilya:oneLetterNamesMended');
	});
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	expect((await names(page)).join('|')).toContain('Выхожу один я на');
});
