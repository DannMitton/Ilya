/** N.204 unit d, D1: on a phone the update notice stands above the DRAWER pull, which is fixed at the bottom. Read from the two files' styles. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

it('clears the DRAWER pull by its whole height', () => {
	const pull = Number(/\.drawer-pull \{[^}]*height: (\d+)px/.exec(read('./components/Drawer/Drawer.svelte'))?.[1]);
	const page = read('../routes/+page.svelte');
	const phone = /@media \(max-width: 767px\) \{\s*\.update-toast \{\s*bottom: calc\((\d+)px/.exec(page);
	expect(Number(phone?.[1])).toBeGreaterThanOrEqual(pull);
});
