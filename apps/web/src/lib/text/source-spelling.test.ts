import { beforeAll, expect, it } from 'vitest';
import library from '../../../../../tools/poems/library.json';
import { processText } from '$lib/pipeline';
import { loadShardDictionary } from '../shipped-dictionary.support';
import { withSourceSpelling } from './source-spelling';

beforeAll(loadShardDictionary, 60_000);

/** Every text of the library's old prints, wherever the record has it. */
function oldPrints(of: unknown): string[] {
	if (typeof of === 'string') return of.length > 40 && /[ѣѢ]/u.test(of) && of.includes('\n') ? [of] : [];
	return of && typeof of === 'object' ? Object.values(of).flatMap(oldPrints) : [];
}

it('gives back each old print of the library word for word', () => {
	const prints = oldPrints(library);
	expect(prints.length).toBeGreaterThan(5);
	const letters = (text: string) => text.replace(/[^\p{L}]+/gu, ' ').trim();
	for (const print of prints) {
		const lines = processText(print);
		const page = withSourceSpelling(lines, print);
		expect(letters(page.flatMap((line) => line.words.map((word) => word.sourceSpelling)).join(' '))).toBe(letters(print.replace(/\u0301/gu, '')));
	}
});
