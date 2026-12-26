/** Words typed while the next song is still being read belong to the open song, and are kept (N.204 unit m, after D6). */
import { expect, test, type Page } from '@playwright/test';
import { expandStation } from './helpers';

const field = (page: Page) => page.locator('textarea.text-input');

test('words typed while another song is being read are in the first song after the switch', async ({ page }) => {
	// A slow store: each read answers half a second late once the test says so.
	await page.addInitScript(() => {
		localStorage.setItem('ilya:welcomeSeen', '1');
		const w = window as unknown as { slowReads: boolean };
		w.slowReads = false;
		const begin = IDBDatabase.prototype.transaction;
		IDBDatabase.prototype.transaction = function (this: IDBDatabase, ...args: Parameters<typeof begin>) {
			const tx = begin.apply(this, args);
			if (w.slowReads && tx.mode === 'readonly') {
				let handler: ((e: Event) => void) | null = null;
				Object.defineProperty(tx, 'oncomplete', { set: (fn) => (handler = fn), get: () => handler });
				tx.addEventListener('complete', (e) => setTimeout(() => handler?.(e), 500));
			}
			return tx;
		};
	});
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await field(page).fill('Я тебя любил');
	await page.waitForTimeout(1500);
	await page.getByRole('button', { name: 'REPERTOIRE' }).click();
	await page.locator('.new-btn').click();
	await expect(field(page)).toHaveValue('');
	await field(page).fill('Средь');
	await page.waitForTimeout(1500);

	await expandStation(page, 'Repertoire');
	await page.evaluate(() => ((window as unknown as { slowReads: boolean }).slowReads = true));
	await page.locator('.song-open:not([aria-current="true"])').click();
	await page.waitForTimeout(250);
	await expect(field(page)).toHaveValue('Средь');
	await field(page).fill('Средь шумного бала');
	await expect(field(page)).toHaveValue('Я тебя любил', { timeout: 10_000 });
	await page.evaluate(() => ((window as unknown as { slowReads: boolean }).slowReads = false));
	await page.waitForTimeout(3000); // the switch's own slow reads run out; a press during a switch is ignored

	await expandStation(page, 'Repertoire');
	await page.locator('.song-open:not([aria-current="true"])').click();
	await expect(field(page)).toHaveValue('Средь шумного бала');
});
