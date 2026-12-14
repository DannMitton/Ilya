/**
 * Lane 148 (Dann 2026-12-14) changed two things a phone spec meets: a score read or a real paste lowers CONTROLS (fix 1), and TEXT
 * opens in the reading view on a phone held upright once there is text (fix 2). These two steps put a spec back where it stood.
 */
import { expect, type Page } from '@playwright/test';

/** Raise CONTROLS once a score read has lowered it (a read that succeeds lowers it; give it up to 30 s to finish). */
export async function raiseControls(page: Page): Promise<void> {
	const pull = page.locator('.drawer-pull');
	await expect(pull).toHaveAttribute('aria-expanded', 'false', { timeout: 30_000 }).catch(() => undefined);
	if ((await pull.getAttribute('aria-expanded')) !== 'true') await pull.tap();
}

/** Choose the page in TEXT, as a singer does with « The page »; it holds until they leave TEXT. CONTROLS is left as it was. */
export async function choosePage(page: Page): Promise<void> {
	const back = page.locator('.stage-aid:not([inert]) .aid-return');
	if ((await back.count()) === 0) return;
	const pull = page.locator('.drawer-pull');
	const raised = (await pull.getAttribute('aria-expanded')) === 'true';
	if (raised) await pull.tap();
	await back.tap();
	if (raised) await pull.tap();
}
