/** LEARN's table of contents and its page name the same sections, in the same order, in both languages. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { LEARN_OUTLINE } from './learn-outline';
import { foldingIds, outlineLabel, outlineNodes, outlineParents } from './reading-outline';

const page = readFileSync(new URL('./components/Reading/LearnContent.svelte', import.meta.url), 'utf8');
const ids = outlineNodes(LEARN_OUTLINE).map((n) => n.id);

describe('the LEARN outline and the LEARN page', () => {
	it('lists each section once, and each is in the page twice, once for each language', () => {
		expect(new Set(ids).size).toBe(ids.length);
		for (const id of ids) expect(page.split(`id="${id}"`).length - 1, id).toBe(2);
	});

	it('follows the page’s order in both languages', () => {
		const listed = new Set(ids);
		const inPage = [...page.matchAll(/\bid="(learn-[^"]+)"/g)].map((m) => m[1]).filter((id) => listed.has(id));
		expect(inPage).toEqual([...ids, ...ids]);
	});

	it('has a label in both languages for every section', () => {
		for (const n of outlineNodes(LEARN_OUTLINE)) {
			for (const lang of ['en', 'fr'] as const) {
				expect(outlineLabel(n, lang), `${n.id} ${lang}`).toBeTruthy();
				expect(outlineLabel(n, lang), `${n.id} ${lang}`).not.toBe(n.key);
			}
		}
	});

	it('puts each part under its unit, and folds the seven units alone', () => {
		const parents = outlineParents(LEARN_OUTLINE);
		for (const id of ids) {
			const unit = /^learn-u(\d)-/.exec(id)?.[1];
			expect(parents(id), id).toEqual(unit ? [`learn-unit-${unit}`] : []);
		}
		expect([...foldingIds(LEARN_OUTLINE)]).toEqual([1, 2, 3, 4, 5, 6, 7].map((n) => `learn-unit-${n}`));
	});
});
