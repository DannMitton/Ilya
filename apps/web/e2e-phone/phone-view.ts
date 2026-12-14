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

/**
 * Lane 154: a drop of a score whose poem is in Ilya's poem library fills POEM and lays LYRICS out in the poem's lines (poem library build 1,
 * `text/poem-offer.svelte.ts`). A spec written before the library, that starts from the drop's one line of LYRICS and an empty POEM, taps
 * « Not this poem », which empties POEM and puts LYRICS back exactly as the drop left it. CONTROLS is raised to reach the card.
 */
export async function declineLibraryPoem(page: Page): Promise<void> {
	await raiseControls(page);
	const notThis = page.getByTestId('poem-library-card').getByRole('button', { name: /^(Not this poem|Pas ce poème)$/ });
	await notThis.waitFor({ timeout: 30_000 });
	await notThis.tap();
	await expect(page.getByTestId('poem-library-removed')).toBeVisible();
}
