/**
 * Lane 149, the A gate (brief r4, section 3): across the poem library, zero blanks on the page in French where
 * English prints a gloss, and zero word cards that show English for want of French, except the words listed here
 * with a reason. Measured through the app's own path (`french-gloss-repertoire.measure.ts`).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { measureRepertoire, type RepertoireMeasure } from './french-gloss-repertoire.measure';
import { loadWholeDictionary } from './shipped-dictionary.support';

/** Page blanks that stay, each with its reason (desk to review with Dann). */
const PAGE_EXCEPTIONS: Record<string, string> = {
	б: 'the letter бэ; the page’s English “would” is the particle бы’s clitic reading',
	должно: 'до́лжно, "it is necessary", once the print’s own accent is read; French « il faut » is drafted and waits for Dann (2026-12-24)',
};

let m: RepertoireMeasure;
beforeAll(() => {
	loadWholeDictionary();
	m = measureRepertoire();
}, 120_000);

describe('French gloss parity across the poem library (lane 149, A gate)', () => {
	it('reads every poem', () => {
		expect(m.poems).toBe(327);
	});
	it('the page: no French blank where English prints a gloss, except the listed words', () => {
		expect(m.pageGaps.map((g) => g.word).filter((w) => !(w in PAGE_EXCEPTIONS))).toEqual([]);
	});
	it('every listed exception is still a gap (the list shrinks as the data improves)', () => {
		const gaps = new Set(m.pageGaps.map((g) => g.word));
		expect(Object.keys(PAGE_EXCEPTIONS).filter((w) => !gaps.has(w))).toEqual([]);
	});
	it('the word card: no entry shows English for want of French', () => {
		expect(m.cardGaps.map((g) => g.word)).toEqual([]);
	});
});
