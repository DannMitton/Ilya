/**
 * What `SaveNotice` says besides a refused save: another tab changed this song, syllables whose note is gone, and an export that made
 * no file. The first two stood in VOICE, where a closed band hid them; the phone's half is `e2e-phone/over-page-notices.test.ts`.
 */
import { test } from '@playwright/test';
import { failedExportIsSaid, lostNotesAreSaid, otherTabIsSaid } from './refused-save-rig';

for (const lang of ['en', 'fr'] as const) {
	test.describe(lang, () => {
		test.beforeEach(async ({ page }) => page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang).then(() => undefined));
		test('another tab changed this song', ({ page }) => otherTabIsSaid(page, lang));
		test('syllables whose note the new score does not have', ({ page }) => lostNotesAreSaid(page, lang));
		test('an export that made no file', ({ page }) => failedExportIsSaid(page, lang));
	});
}
