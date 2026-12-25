import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { waitForDictionary } from './helpers';

/*
 * A POEM SAVED AS A FILE (Dann, 2026-12-25): dropped on INPUT or chosen there, it lands in POEM and TEXT transcribes it, as a paste does.
 * The poem is Lermontov's «На севере диком» (1841), public domain; its two changed words keep the poem library's card out of the way.
 */
test.use({ viewport: { width: 1440, height: 900 } });

const POEM = 'На севере тихом стоит одиноко\nНа голой вершине берёза,\n\nИ дремлет, качаясь, и снегом сыпучим';
const field = (page: Page) => page.locator('textarea.text-input');
const picker = (page: Page) => page.locator('input.hidden-input[type="file"]');

async function open(page: Page): Promise<void> {
	await page.goto('/');
	await waitForDictionary(page);
}
async function drop(page: Page, name: string, bytes: Buffer): Promise<void> {
	const data = await page.evaluateHandle(
		([n, b64]) => {
			const transfer = new DataTransfer();
			transfer.items.add(new File([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], n));
			return transfer;
		},
		[name, bytes.toString('base64')] as const,
	);
	await field(page).dispatchEvent('drop', { dataTransfer: data });
}
/** Windows-1251: А to я are 0xC0 to 0xFF, ё is 0xB8. */
const windows1251 = (text: string) =>
	Buffer.from([...text].map((c) => (c === 'ё' ? 0xb8 : c >= 'А' && c <= 'я' ? c.charCodeAt(0) - 0x410 + 0xc0 : c.charCodeAt(0))));

test('a dropped text file lands in POEM and is transcribed, old Windows files too', async ({ page }) => {
	await open(page);
	await drop(page, 'poem.txt', windows1251(POEM.replaceAll('\n', '\r\n')));
	await expect(page.locator('#intake-tab-poem')).toHaveAttribute('aria-selected', 'true');
	await expect(field(page)).toHaveValue(POEM);
	await expect(page.locator('[data-word-index="0-0"]')).toContainText('На');
	await expect(page.locator('.uploader')).toHaveText('');
});

test('a second file asks before it replaces the poem', async ({ page }) => {
	await open(page);
	await picker(page).setInputFiles({ name: 'poem.txt', mimeType: 'text/plain', buffer: Buffer.from(POEM) });
	await expect(field(page)).toHaveValue(POEM);
	await picker(page).setInputFiles({ name: 'other.txt', mimeType: 'text/plain', buffer: Buffer.from('Другой стих') });
	const dialog = page.getByRole('dialog').or(page.locator('dialog[open]')).first();
	await dialog.getByRole('button', { name: 'Keep the poem' }).click();
	await expect(field(page)).toHaveValue(POEM);
	await picker(page).setInputFiles({ name: 'other.txt', mimeType: 'text/plain', buffer: Buffer.from('Другой стих') });
	await dialog.getByRole('button', { name: 'Replace the poem' }).click();
	await expect(field(page)).toHaveValue('Другой стих');
});

test('a score misnamed .txt is still a score, and what is neither is refused with the way on', async ({ page }) => {
	await open(page);
	await picker(page).setInputFiles({ name: 'photo.txt', mimeType: 'text/plain', buffer: Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0, 0, 1]) });
	await expect(page.locator('.uploader')).toContainText('For a poem, please paste the text here.');
	await picker(page).setInputFiles({ name: 'song.txt', mimeType: 'text/plain', buffer: readFileSync('src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml') });
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 30_000 });
});

test.describe('documents and web pages', () => {
	const STANZAS = /^Сосна\n\nНа севере ди\u0301ком стоит одиноко\nНа голой вершине сосна,\n[^]*Одета, как ризой, она\.\n\nИ снится ей всё/;

	for (const name of ['poem.docx', 'poem.doc', 'poem.odt', 'poem.rtf']) {
		test(`${name} lands in POEM with its stanzas`, async ({ page }) => {
			await open(page);
			await drop(page, name, readFileSync(`src/lib/score/ingestion/fixtures/poem/${name}`));
			await expect(field(page)).toHaveValue(STANZAS);
			await expect(page.locator('[data-word-index="0-0"]').first()).toContainText('Сосна');
		});
	}

	// The first is the shape Google Docs downloads: a paragraph to a line, letters as numbers, an empty paragraph for a blank line.
	const PAGES: [string, string][] = [
		['Google Docs', '<html><head><meta content="text/html; charset=UTF-8" http-equiv="content-type"><style>p{margin:0}</style></head><body class="doc-content"><h1><span>&#1057;&#1086;&#1089;&#1085;&#1072;</span></h1><p><span>«Раз»&nbsp;два</span></p><p><span>&#1058;&#1088;&#1080;&hellip;</span></p><p><span></span></p><p><span>Четыре</span></p></body></html>'],
		['stanzas of one paragraph', '<!DOCTYPE html>\n<title>нет</title><nav>нет</nav><script>document.title = "ran"</script>\n<h1>Сосна</h1>\n<p>«Раз»\u00a0два<br>\nТри…</p>\n<p>Четыре</p>'],
		['preformatted text', '<html><body><pre>Сосна\n\n«Раз»\u00a0два\nТри…\n\nЧетыре</pre></body></html>'],
	];
	for (const [name, html] of PAGES) {
		test(`a web page: ${name}`, async ({ page }) => {
			await open(page);
			await drop(page, 'poem.html', Buffer.from(html));
			await expect(field(page)).toHaveValue(/^Сосна\n+«Раз»\u00a0два\nТри…\n\nЧетыре$/);
			expect(await page.title()).not.toBe('ran');
		});
	}

	test('a link from Google Drive says how to go on, in both languages', async ({ page }) => {
		await open(page);
		await drop(page, 'Сосна.gdoc', Buffer.from('{"doc_id":"x"}'));
		await expect(page.locator('.uploader')).toContainText('Please open your document, copy the poem, and paste it here.');
		await page.evaluate(() => localStorage.setItem('ilya:language', 'fr'));
		await open(page);
		await drop(page, 'Сосна.gdoc', Buffer.from('{"doc_id":"x"}'));
		await expect(page.locator('.uploader')).toContainText('Veuillez ouvrir votre document, copier le poème et le coller ici.');
	});
});

test('a paste keeps the line breaks inside a paragraph, as Google Docs and Word send them', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await open(page);
	await page.evaluate(() => navigator.clipboard.writeText('На севере тихом\vНа голой вершине\u2028И дремлет'));
	await field(page).focus();
	await page.keyboard.press('ControlOrMeta+V');
	await expect(field(page)).toHaveValue('На севере тихом\nНа голой вершине\nИ дремлет');
	expect(await field(page).evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(42);
});
