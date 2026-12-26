/** The phone's half of `e2e/over-page-notices.test.ts`: the same three, on a phone's screen. */
import { test } from '@playwright/test';
import { failedExportIsSaid, lostNotesAreSaid, otherTabIsSaid } from '../e2e/refused-save-rig';
import { raiseControls } from './phone-view';

for (const lang of ['en', 'fr'] as const) {
	test.describe(lang, () => {
		test.beforeEach(async ({ page }) => page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang).then(() => undefined));
		test('another tab changed this song', ({ page }) => otherTabIsSaid(page, lang, () => raiseControls(page)));
		test('syllables whose note the new score does not have', ({ page }) => lostNotesAreSaid(page, lang));
		test('an export that made no file', ({ page }) => failedExportIsSaid(page, lang, () => raiseControls(page)));
	});
}
